<?php
// Stripe webhook receiver — this is the ONLY thing that grants/revokes
// premium access. It listens for payment/subscription events, verifies they
// really came from Stripe, and writes the result to the paying user's
// Firestore document.
//
// This endpoint is called by Stripe's servers directly, never by the
// browser — there is no CORS handling here on purpose.

require_once __DIR__ . '/lib/secrets.php';
require_once __DIR__ . '/lib/firestore.php';
require_once __DIR__ . '/lib/notify-owner.php';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

$webhookSecret = getenv('STRIPE_WEBHOOK_SECRET');
$firebaseClientEmail = getenv('FIREBASE_CLIENT_EMAIL');
// Stored as base64 (not a raw multi-line PEM string) because passing a
// value containing real/escaped newlines through Apache's SetEnv proved
// unreliable — base64 has no special characters to mangle in transit.
$firebasePrivateKeyB64 = getenv('FIREBASE_PRIVATE_KEY_B64');
$firebasePrivateKey = $firebasePrivateKeyB64 ? base64_decode($firebasePrivateKeyB64) : false;
$firebaseProjectId = getenv('FIREBASE_PROJECT_ID') ?: 'dcprosens-saas';

if (!$webhookSecret || !$firebaseClientEmail || !$firebasePrivateKey) {
    http_response_code(500);
    error_log('stripe-webhook.php: missing STRIPE_WEBHOOK_SECRET or Firebase service account env vars');
    echo json_encode(['error' => 'Webhook is not configured.']);
    exit();
}

// --- Verify this request actually came from Stripe ---------------------
$rawBody = file_get_contents('php://input');
$sigHeader = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';

function verify_stripe_signature(string $payload, string $sigHeader, string $secret, int $toleranceSeconds = 300): bool
{
    $parts = [];
    foreach (explode(',', $sigHeader) as $pair) {
        $kv = explode('=', $pair, 2);
        if (count($kv) === 2) {
            $parts[$kv[0]] = $kv[1];
        }
    }
    if (!isset($parts['t'], $parts['v1'])) {
        return false;
    }

    $timestamp = (int)$parts['t'];
    if (abs(time() - $timestamp) > $toleranceSeconds) {
        return false; // stale/replayed event
    }

    $signedPayload = $parts['t'] . '.' . $payload;
    $expectedSig = hash_hmac('sha256', $signedPayload, $secret);

    return hash_equals($expectedSig, $parts['v1']);
}

if (!verify_stripe_signature($rawBody, $sigHeader, $webhookSecret)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid signature']);
    exit();
}

$event = json_decode($rawBody, true);
if (!$event || !isset($event['type'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Malformed event']);
    exit();
}

// --- Get a Firestore access token once, reused for this request --------
try {
    $accessToken = firestore_get_access_token($firebaseClientEmail, $firebasePrivateKey);
} catch (Throwable $e) {
    http_response_code(500);
    error_log('stripe-webhook.php: failed to get Firestore access token — ' . $e->getMessage());
    echo json_encode(['error' => 'Internal error']);
    exit();
}

/**
 * Maps a Stripe plan string (as set in create-checkout-session.php's
 * `metadata[plan]`) to what we store in Firestore.
 */
function plan_grants_access(string $plan): bool
{
    return in_array($plan, [
        'monthly', 'annual', 'lifetime',
        'gta6-vip-monthly', 'winback-50', 'winback-lifetime',
        'master-omnibus-18vol', 'master-bundle', 'ebook-bundle'
    ], true);
}

try {
    switch ($event['type']) {
        case 'checkout.session.completed': {
            $session = $event['data']['object'];
            $userId = $session['client_reference_id'] ?? ($session['metadata']['userId'] ?? null);
            $plan = $session['metadata']['plan'] ?? null;
            $meta = is_array($session['metadata'] ?? null) ? $session['metadata'] : [];
            $buyerEmail = $session['customer_details']['email'] ?? ($session['customer_email'] ?? '(não informado)');
            $amountFmt = isset($session['amount_total'])
                ? number_format(((float)$session['amount_total']) / 100, 2) . ' ' . strtoupper((string)($session['currency'] ?? 'USD'))
                : 'N/A';

            notify_owner_event(
                'VENDA APROVADA',
                'Pagamento Confirmado: ' . ($plan ?: 'Checkout') . ' — ' . $amountFmt,
                [
                    'Cliente' => $buyerEmail,
                    'Plano / Produto' => $plan ?: '(Stripe Link)',
                    'Valor Pago' => $amountFmt,
                    'Status' => $session['payment_status'] ?? 'paid',
                    'Stripe Session ID' => $session['id'] ?? '',
                    'User ID' => $userId ?: 'Guest',
                ],
                [
                    'traffic_channel' => (string)($meta['traffic_channel'] ?? ''),
                    'utm_source' => (string)($meta['utm_source'] ?? ''),
                    'utm_medium' => (string)($meta['utm_medium'] ?? ''),
                    'utm_campaign' => (string)($meta['utm_campaign'] ?? ''),
                    'landing_page' => (string)($meta['landing_page'] ?? ''),
                    'current_page' => (string)($meta['current_page'] ?? ''),
                    'referrer' => (string)($meta['referrer'] ?? ''),
                ]
            );

            if (!$userId || !$plan) {
                break; // no linked account, nothing to grant
            }

            // Aim Lab standalone purchase ($1, one-time) grants a narrow
            // feature flag, not full subscriptionStatus — it must NOT unlock
            // the rest of the Pro tools.
            if ($plan === 'aimlab') {
                firestore_update_user($firebaseProjectId, $accessToken, $userId, [
                    'aimLabAccess' => true,
                    'aimLabPurchasedAt' => gmdate('c'),
                ]);
                break;
            }

            // Viral Video Studio credit packs (25 or 100 watermark-free HD exports)
            if ($plan === 'creator-100' || $plan === 'creator-25') {
                $credits = $plan === 'creator-100' ? 100 : 25;
                firestore_update_user($firebaseProjectId, $accessToken, $userId, [
                    'videoCreditsPack' => $plan,
                    'videoCreditsGranted' => $credits,
                    'videoCreditsPurchasedAt' => gmdate('c'),
                ]);
                break;
            }

            // GTA VI Day-One Promo unlocks GTA VI Pro Pack flag on user record
            if ($plan === 'gta6-promo') {
                firestore_update_user($firebaseProjectId, $accessToken, $userId, [
                    'gta6ProPack' => true,
                    'gta6PromoPurchasedAt' => gmdate('c'),
                ]);
                break;
            }

            if (!plan_grants_access($plan)) {
                break; // e.g. the ebook purchase — not a premium plan, nothing to grant
            }

            $normalizedPlan = in_array($plan, ['lifetime', 'winback-lifetime', 'master-omnibus-18vol', 'master-bundle', 'ebook-bundle'], true)
                ? 'lifetime'
                : $plan;

            $fields = [
                'subscriptionStatus' => 'active',
                'subscriptionPlan' => $normalizedPlan,
                'stripeCustomerId' => $session['customer'] ?? '',
                'stripeSubscriptionId' => $session['subscription'] ?? '',
            ];
            if (($session['metadata']['trial'] ?? null) === 'true') {
                // Records that this account has already used its one free
                // trial, so the frontend can hide the trial option next time.
                $fields['trialUsedAt'] = gmdate('c');
            }

            firestore_update_user($firebaseProjectId, $accessToken, $userId, $fields);
            break;
        }

        case 'customer.subscription.updated':
        case 'customer.subscription.deleted': {
            $subscription = $event['data']['object'];
            $userId = $subscription['metadata']['userId'] ?? null;
            if (!$userId) {
                break; // subscription created outside our checkout flow — nothing we can link
            }

            $activeStatuses = ['active', 'trialing'];
            $isActive = in_array($subscription['status'] ?? '', $activeStatuses, true)
                && $event['type'] !== 'customer.subscription.deleted';

            firestore_update_user($firebaseProjectId, $accessToken, $userId, [
                'subscriptionStatus' => $isActive ? 'active' : 'free',
                'stripeSubscriptionId' => $subscription['id'] ?? '',
            ]);
            break;
        }

        case 'checkout.session.expired': {
            $session = $event['data']['object'];
            $meta = is_array($session['metadata'] ?? null) ? $session['metadata'] : [];
            $plan = $meta['plan'] ?? 'Checkout';
            $buyerEmail = $session['customer_details']['email'] ?? ($session['customer_email'] ?? '(não digitou e-mail)');
            $amountFmt = isset($session['amount_total'])
                ? number_format(((float)$session['amount_total']) / 100, 2) . ' ' . strtoupper((string)($session['currency'] ?? 'USD'))
                : 'N/A';

            notify_owner_event(
                'CHECKOUT ABANDONADO',
                'Sessão Expirada: ' . $plan . ' (' . $amountFmt . ')',
                [
                    'Cliente' => $buyerEmail,
                    'Plano / Produto' => $plan,
                    'Valor' => $amountFmt,
                    'Stripe Session ID' => $session['id'] ?? '',
                ],
                [
                    'traffic_channel' => (string)($meta['traffic_channel'] ?? ''),
                    'utm_source' => (string)($meta['utm_source'] ?? ''),
                    'utm_medium' => (string)($meta['utm_medium'] ?? ''),
                    'utm_campaign' => (string)($meta['utm_campaign'] ?? ''),
                    'landing_page' => (string)($meta['landing_page'] ?? ''),
                    'current_page' => (string)($meta['current_page'] ?? ''),
                    'referrer' => (string)($meta['referrer'] ?? ''),
                ]
            );
            break;
        }

        case 'payment_intent.payment_failed':
        case 'invoice.payment_failed': {
            $obj = $event['data']['object'];
            $reason = $obj['last_payment_error']['message'] ?? ($obj['status'] ?? 'Pagamento recusado');
            $emailFailed = $obj['receipt_email'] ?? ($obj['customer_email'] ?? '(não informado)');
            $amtRaw = $obj['amount'] ?? ($obj['amount_due'] ?? null);
            $amountFmt = $amtRaw !== null
                ? number_format(((float)$amtRaw) / 100, 2) . ' ' . strtoupper((string)($obj['currency'] ?? 'USD'))
                : 'N/A';

            notify_owner_event(
                'PAGAMENTO RECUSADO',
                'Falha no Pagamento (' . $amountFmt . ')',
                [
                    'Evento' => $event['type'],
                    'Cliente' => $emailFailed,
                    'Valor' => $amountFmt,
                    'Motivo' => $reason,
                    'ID' => $obj['id'] ?? '',
                ]
            );
            break;
        }

        default:
            // Event we don't act on — acknowledge it so Stripe stops retrying.
            break;
    }
} catch (Throwable $e) {
    http_response_code(500);
    error_log('stripe-webhook.php: failed processing ' . $event['type'] . ' — ' . $e->getMessage());
    echo json_encode(['error' => 'Internal error']);
    exit();
}

echo json_encode(['received' => true]);
