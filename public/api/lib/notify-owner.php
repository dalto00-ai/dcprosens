<?php
// Central owner notification helper — sends instant HTML email alerts to
// support@dcprosens.com whenever a lead, waitlist signup, match profile,
// checkout attempt, completed sale, or payment failure occurs.
//
// Always fails silently (logs only) so an email transport hiccup can NEVER
// block a real customer checkout or form submission.

require_once __DIR__ . '/secrets.php';

/**
 * Extracts and sanitizes attribution metadata passed from the browser
 * (`attribution` object) or HTTP headers.
 */
function extract_attribution_meta(array $input = []): array
{
    $raw = isset($input['attribution']) && is_array($input['attribution']) ? $input['attribution'] : [];
    $clean = static function ($val, int $max = 180): string {
        $s = trim((string)$val);
        $s = preg_replace('/[\r\n]+/', ' ', $s);
        return mb_substr($s ?? '', 0, $max);
    };

    $channel = $clean($raw['traffic_channel'] ?? '', 120);
    $utmSource = $clean($raw['utm_source'] ?? '', 80);
    $utmMedium = $clean($raw['utm_medium'] ?? '', 80);
    $utmCampaign = $clean($raw['utm_campaign'] ?? '', 100);
    $referrer = $clean($raw['referrer'] ?? ($_SERVER['HTTP_REFERER'] ?? ''), 250);
    $landingPage = $clean($raw['landing_page'] ?? '', 180);
    $currentPage = $clean($raw['current_page'] ?? '', 180);

    if ($channel === '') {
        if ($utmSource !== '') {
            $channel = $utmSource . ' / ' . ($utmMedium !== '' ? $utmMedium : 'referral');
        } elseif ($referrer !== '') {
            $host = parse_url($referrer, PHP_URL_HOST) ?: $referrer;
            $channel = $host . ' / referral';
        } else {
            $channel = 'direct / none';
        }
    }

    return [
        'traffic_channel' => $channel,
        'utm_source' => $utmSource,
        'utm_medium' => $utmMedium,
        'utm_campaign' => $utmCampaign,
        'referrer' => $referrer,
        'landing_page' => $landingPage,
        'current_page' => $currentPage,
        'country' => $clean($_SERVER['HTTP_CF_IPCOUNTRY'] ?? '', 16),
    ];
}

/**
 * Dispatches an instant alert email to support@dcprosens.com via Hostinger Mail API,
 * falling back to native PHP mail() if the API token is absent or returns non-2xx.
 */
function notify_owner_event(string $badge, string $subject, array $details, array $attribution = []): bool
{
    try {
        $toEmail = getenv('OWNER_ALERT_EMAIL') ?: 'support@dcprosens.com';
        $fromEmail = 'support@dcprosens.com';
        $hostingerMcpToken = getenv('HOSTINGER_MCP_TOKEN') ?: '';

        $esc = static function ($v): string {
            return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
        };

        $rowsHtml = '';
        foreach ($details as $label => $value) {
            if ($value === null || $value === '') {
                continue;
            }
            $rowsHtml .= '<tr>'
                . '<td style="padding:8px 12px;border-bottom:1px solid #1f2937;color:#94a3b8;font-weight:600;width:180px;">' . $esc($label) . '</td>'
                . '<td style="padding:8px 12px;border-bottom:1px solid #1f2937;color:#f8fafc;">' . $esc($value) . '</td>'
                . '</tr>';
        }

        $attrHtml = '';
        if (!empty($attribution)) {
            $attrMap = [
                'Canal / Origem' => $attribution['traffic_channel'] ?? '',
                'UTM Source' => $attribution['utm_source'] ?? '',
                'UTM Medium' => $attribution['utm_medium'] ?? '',
                'UTM Campaign' => $attribution['utm_campaign'] ?? '',
                'Página de Entrada' => $attribution['landing_page'] ?? '',
                'Página da Ação' => $attribution['current_page'] ?? '',
                'Referrer' => $attribution['referrer'] ?? '',
                'País (CF)' => $attribution['country'] ?? '',
            ];
            $attrRows = '';
            foreach ($attrMap as $k => $v) {
                if ($v === '') continue;
                $attrRows .= '<tr>'
                    . '<td style="padding:6px 12px;border-bottom:1px solid #1e293b;color:#94a3b8;width:180px;">' . $esc($k) . '</td>'
                    . '<td style="padding:6px 12px;border-bottom:1px solid #1e293b;color:#38bdf8;">' . $esc($v) . '</td>'
                    . '</tr>';
            }
            if ($attrRows !== '') {
                $attrHtml = '<h3 style="color:#38bdf8;margin:22px 0 8px;font-size:14px;text-transform:uppercase;letter-spacing:0.06em;">Origem do Visitante (Atribuição)</h3>'
                    . '<table style="width:100%;border-collapse:collapse;background:#090d16;border-radius:8px;overflow:hidden;font-size:13px;">'
                    . $attrRows
                    . '</table>';
            }
        }

        $timestampBrt = (new DateTimeImmutable('now', new DateTimeZone('America/Sao_Paulo')))->format('d/m/Y H:i:s') . ' BRT';

        $htmlBody = '<!DOCTYPE html><html><head><meta charset="utf-8"></head>'
            . '<body style="font-family:Arial,sans-serif;background:#050507;color:#f8fafc;padding:24px;margin:0;">'
            . '<div style="max-width:620px;margin:0 auto;background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:26px;">'
            . '<div style="display:inline-block;background:rgba(0,255,157,0.14);border:1px solid rgba(0,255,157,0.4);color:#00ff9d;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">' . $esc($badge) . '</div>'
            . '<h2 style="margin:0 0 6px;color:#ffffff;font-size:20px;">' . $esc($subject) . '</h2>'
            . '<p style="margin:0 0 18px;color:#94a3b8;font-size:12px;">Horário: ' . $esc($timestampBrt) . ' · DCPROSENS Real-Time Monitor</p>'
            . '<table style="width:100%;border-collapse:collapse;background:#0b1120;border-radius:8px;overflow:hidden;font-size:13px;">'
            . $rowsHtml
            . '</table>'
            . $attrHtml
            . '<p style="margin:20px 0 0;color:#64748b;font-size:11px;">Alerta automático enviado por dcprosens.com</p>'
            . '</div></body></html>';

        $fullSubject = '[DCPROSENS ' . $badge . '] ' . $subject;

        if ($hostingerMcpToken !== '') {
            $ch = curl_init('https://mcp.mail.hostinger.com/api/v1/send');
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 3);
            curl_setopt($ch, CURLOPT_TIMEOUT, 6);
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
                'from' => ['email' => $fromEmail, 'name' => 'DCPROSENS Alerts'],
                'to' => [['email' => $toEmail]],
                'subject' => $fullSubject,
                'html' => $htmlBody,
            ]));
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Authorization: Bearer ' . $hostingerMcpToken,
                'Content-Type: application/json',
            ]);
            curl_exec($ch);
            $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            curl_close($ch);

            if ($httpCode >= 200 && $httpCode < 300) {
                return true;
            }
            error_log("notify_owner_event: Hostinger API returned HTTP {$httpCode}, falling back to mail()");
        }

        $headers = "MIME-Version: 1.0\r\n"
            . "Content-type: text/html; charset=UTF-8\r\n"
            . "From: DCPROSENS Alerts <{$fromEmail}>\r\n"
            . "Reply-To: {$fromEmail}\r\n";

        return (bool)@mail($toEmail, $fullSubject, $htmlBody, $headers);
    } catch (Throwable $e) {
        error_log('notify_owner_event exception: ' . $e->getMessage());
        return false;
    }
}
