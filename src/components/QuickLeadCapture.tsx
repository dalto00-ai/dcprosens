"use client";

import React, { useState } from "react";
import { getAttribution, trackEvent } from "@/lib/analytics";

interface QuickLeadCaptureProps {
    source: "blog_cheat_sheet" | "converter_post_result";
    game?: string;
    compact?: boolean;
}

export default function QuickLeadCapture({
    source,
    game = "fps",
    compact = false,
}: QuickLeadCaptureProps) {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
    const [errorMsg, setErrorMsg] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = email.trim();
        if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setErrorMsg("Enter a valid email address.");
            setStatus("error");
            return;
        }
        setStatus("submitting");
        setErrorMsg("");

        try {
            const attr = getAttribution();
            const res = await fetch("/api/lead.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: trimmed,
                    game,
                    source,
                    attribution: attr,
                }),
            });
            if (!res.ok) {
                throw new Error("Request failed");
            }
            trackEvent("generate_lead", {
                lead_source: source,
                game,
                method: "email_cheatsheet",
            });
            setStatus("success");
            setEmail("");
        } catch {
            setErrorMsg("Could not submit right now. Please try again.");
            setStatus("error");
        }
    };

    return (
        <section
            aria-label="Free Pro Sensitivity Cheat-Sheet"
            style={{
                marginTop: compact ? "1.25rem" : "2.5rem",
                background: "rgba(0, 242, 254, 0.04)",
                border: "1px solid rgba(0, 242, 254, 0.22)",
                borderRadius: "10px",
                padding: compact ? "1.15rem 1.25rem" : "1.5rem 1.75rem",
            }}
        >
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                }}
            >
                <div>
                    <span
                        style={{
                            fontSize: "0.72rem",
                            fontWeight: 800,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                            color: "var(--primary, #00f2fe)",
                        }}
                    >
                        FREE PRO CONFIG CHECKLIST
                    </span>
                    <h3
                        style={{
                            margin: "0.25rem 0 0.35rem 0",
                            fontSize: compact ? "1.05rem" : "1.2rem",
                            fontWeight: 800,
                            color: "var(--text-primary, #fff)",
                        }}
                    >
                        {compact
                            ? "Save Your Sensitivity & Get Our Free Pro Setup Sheet"
                            : "Get the Free Pro Sensitivity & 0% MDM Cheat-Sheet"}
                    </h3>
                    <p
                        style={{
                            margin: 0,
                            fontSize: "0.9rem",
                            color: "var(--text-secondary, #a1a1aa)",
                            lineHeight: 1.5,
                        }}
                    >
                        Receive our 1-page Windows input-lag checklist, pro eDPI ranges, and 1:1 scope multipliers straight to your inbox.
                    </p>
                </div>

                {status === "success" ? (
                    <p
                        role="status"
                        style={{
                            margin: 0,
                            padding: "0.65rem 0.9rem",
                            borderRadius: "6px",
                            background: "rgba(0, 255, 157, 0.12)",
                            border: "1px solid rgba(0, 255, 157, 0.35)",
                            color: "#00ff9d",
                            fontSize: "0.9rem",
                            fontWeight: 600,
                        }}
                    >
                        ✓ You&apos;re in! Check your inbox for the DCPROSENS Pro Config Checklist (and grab our full game playbooks anytime at /ebooks/).
                    </p>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        style={{
                            display: "flex",
                            gap: "0.6rem",
                            flexWrap: "wrap",
                            alignItems: "center",
                        }}
                    >
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com"
                            aria-label="Email address"
                            required
                            style={{
                                flex: "1 1 220px",
                                padding: "0.65rem 0.9rem",
                                borderRadius: "6px",
                                border: "1px solid var(--border-color, #2a2a30)",
                                background: "rgba(0, 0, 0, 0.45)",
                                color: "#fff",
                                fontSize: "0.92rem",
                            }}
                        />
                        <button
                            type="submit"
                            disabled={status === "submitting"}
                            style={{
                                padding: "0.65rem 1.25rem",
                                borderRadius: "6px",
                                border: "none",
                                background: "var(--primary, #00f2fe)",
                                color: "#050507",
                                fontWeight: 800,
                                fontSize: "0.9rem",
                                cursor: status === "submitting" ? "wait" : "pointer",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {status === "submitting" ? "Sending..." : "Send Free Sheet →"}
                        </button>
                    </form>
                )}

                {status === "error" && errorMsg && (
                    <p role="alert" style={{ margin: 0, fontSize: "0.82rem", color: "#ff6b6b" }}>
                        {errorMsg}
                    </p>
                )}
            </div>
        </section>
    );
}
