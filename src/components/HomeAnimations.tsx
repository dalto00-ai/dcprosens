'use client';

import { useState, useEffect } from 'react';

/* ======================================================
   ANIMATED COUNTER — Renders real figure immediately (zero CLS / SEO-ready)
   ====================================================== */
export function AnimatedCounter({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
    return <span>{prefix}{target}{suffix}</span>;
}

/* ======================================================
   LIVE ACTIVITY FEED — Deprecated / Removed for AdSense compliance
   ====================================================== */
export function LiveActivityFeed() {
    return null;
}

/* ======================================================
   FLOATING PARTICLES — Background animation for hero
   ====================================================== */
export function FloatingParticles() {
    // Random values are generated client-side only, after mount: computing
    // them during render would make the server-rendered markup (fixed at
    // build time) and the first client render disagree, triggering a
    // hydration mismatch on every page load.
    const [particles, setParticles] = useState<React.CSSProperties[] | null>(null);

    useEffect(() => {
        // Skip decorative particles on mobile viewports or when reduced motion is preferred
        if (
            typeof window === 'undefined' ||
            window.innerWidth < 768 ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: only known after mount
        setParticles(
            Array.from({ length: 8 }).map(() => ({
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 6}s`,
                animationDuration: `${6 + Math.random() * 6}s`,
                width: `${2 + Math.random() * 3}px`,
                height: `${2 + Math.random() * 3}px`,
                opacity: 0.15 + Math.random() * 0.2,
            }))
        );
    }, []);

    return (
        <div className="home-particles" aria-hidden="true">
            {particles?.map((style, i) => (
                <div key={i} className="home-particle" style={style} />
            ))}
        </div>
    );
}

/* ======================================================
   COMPETITOR COMPARISON TABLE
   ====================================================== */
export function CompetitorTable() {
    // "otherSites" is a generic yes/no — does at least one typical
    // competitor site offer this — kept deliberately unnamed rather than
    // calling out specific competitors by name.
    const features = [
        { name: '1:1 Sensitivity Converter', dcprosens: true, otherSites: true },
        { name: 'PSA Method Calculator', dcprosens: true, otherSites: false },
        { name: 'Pro Settings Database', dcprosens: true, otherSites: true },
        { name: 'Crosshair Generator', dcprosens: true, otherSites: false },
        { name: 'Mouse Spec Database', dcprosens: true, otherSites: true },
        { name: 'Online Aim Trainer', dcprosens: true, otherSites: true },
        { name: 'Sensitivity Test Mini-Game', dcprosens: true, otherSites: false },
        { name: 'DPI Analyzer', dcprosens: true, otherSites: false },
        { name: 'Scopes/ADS 1:1 Matching', dcprosens: true, otherSites: true },
        { name: 'Mousepad Friction Chart', dcprosens: true, otherSites: false },
        { name: 'Visual Pro Comparator', dcprosens: true, otherSites: false },
        { name: 'No Ads / Clean UI', dcprosens: true, otherSites: false },
        { name: 'Free Core Tools', dcprosens: true, otherSites: true },
    ];

    const dcTotal = features.filter((f) => f.dcprosens).length;
    const otherTotal = features.filter((f) => f.otherSites).length;

    return (
        <div className="home-compare-table-wrap">
            <div className="home-compare-table-scroll">
                <table className="home-compare-table">
                    <thead>
                        <tr>
                            <th>Feature</th>
                            <th className="home-compare-highlight">DCPROSENS</th>
                            <th>Other Sites</th>
                        </tr>
                    </thead>
                    <tbody>
                        {features.map((f) => (
                            <tr key={f.name}>
                                <td className="home-compare-feature">{f.name}</td>
                                <td className="home-compare-highlight">{f.dcprosens ? '✅' : '—'}</td>
                                <td>{f.otherSites ? '✅' : '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td className="home-compare-feature"><strong>Total</strong></td>
                            <td className="home-compare-highlight"><strong className="home-compare-score">{dcTotal}/{features.length}</strong></td>
                            <td><strong>{otherTotal}/{features.length}</strong></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
}

/* ======================================================
   SCROLL REVEAL WRAPPER — Renders visibly without layout shift (zero CLS)
   ====================================================== */
export function ScrollReveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`home-scroll-reveal home-scroll-visible ${className}`}>
            {children}
        </div>
    );
}
