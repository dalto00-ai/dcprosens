export const AMAZON_TRACKING_ID = 'dcprosens-20';

export function buildAmazonSearchLink(query: string): string {
    const encoded = encodeURIComponent(query).replace(/%20/g, '+');
    return `https://www.amazon.com/s?k=${encoded}&tag=${AMAZON_TRACKING_ID}&linkCode=ll2&language=en_US&ref_=as_li_ss_tl`;
}

export interface AffiliateProduct {
    id: string;
    category: 'mouse' | 'mousepad' | 'keyboard' | 'controller' | 'audio';
    badge: string;
    title: string;
    description: string;
    link: string;
}

export const mouseProducts: AffiliateProduct[] = [
    {
        id: 'superlight2',
        category: 'mouse',
        badge: '🏆 #1 Pro Player Choice (60g)',
        title: 'Logitech G Pro X Superlight 2',
        description: 'The most winning wireless mouse in competitive esports. Iconic symmetrical shape, HERO 2 sensor, and 8000Hz LIGHTSPEED polling.',
        link: `https://www.amazon.com/s?k=Logitech+G+Pro+X+Superlight+2&crid=2W05ETDSY5A47&sprefix=logitech+g+pro+x+superlight+2%2Caps%2C283&linkCode=ll2&tag=${AMAZON_TRACKING_ID}&linkId=241a3b086376d576196fe5cb5965d762&language=en_US&ref_=as_li_ss_tl`,
    },
    {
        id: 'viper-v3-pro',
        category: 'mouse',
        badge: '⚡ Ultralight FPS Champion (54g)',
        title: 'Razer Viper V3 Pro',
        description: 'Flagship Focus Pro 35K Gen-2 optical sensor with native 8,000Hz wireless dongle and locked-in symmetrical tracking shape.',
        link: `https://www.amazon.com/dp/B0D6PBTCGV?tag=${AMAZON_TRACKING_ID}&linkCode=ll1&language=en_US&ref_=as_li_ss_tl`,
    },
    {
        id: 'lamzu-maya-x',
        category: 'mouse',
        badge: '🎯 Sub-50g 8KHz Claw Favorite (47g)',
        title: 'Lamzu Maya X Wireless 8K',
        description: 'PAW3950 sensor in an ultra-agile 47g solid shell with included 8K receiver. Built for fast micro-adjustments and claw/fingertip grip.',
        link: buildAmazonSearchLink('Lamzu Maya X Wireless 8K Gaming Mouse'),
    },
    {
        id: 'deathadder-v3-pro',
        category: 'mouse',
        badge: '👑 Best Ergonomic FPS Mouse (63g)',
        title: 'Razer DeathAdder V3 Pro',
        description: 'Engineered for palm and relaxed-claw players needing ergonomic support with zero sensor smoothing or spin-out.',
        link: `https://www.amazon.com/s?k=Razer+DeathAdder+V3+Pro&crid=2Z1ISXDJ31S3Q&sprefix=razer+deathadder+v3+pro%2Caps%2C306&linkCode=ll2&tag=${AMAZON_TRACKING_ID}&linkId=54c54461303a0b73ee33a986c2278f5a&language=en_US&ref_=as_li_ss_tl`,
    },
];

export const mousepadProducts: AffiliateProduct[] = [
    {
        id: 'wallhack-sp-004',
        category: 'mousepad',
        badge: '🧊 #1 Tempered Glass Speed Pad',
        title: 'WALLHACK SP-004 Glass Mousepad',
        description: 'Micro-etched aluminosilicate glass surface with near-zero static friction and zero humidity wear. Ideal for tracking-heavy FPS games.',
        link: buildAmazonSearchLink('WALLHACK SP-004 Glass Gaming Mousepad'),
    },
    {
        id: 'artisan-fx-zero-soft',
        category: 'mousepad',
        badge: '🏆 Pro Control Standard (Poron)',
        title: 'Artisan Ninja FX Zero (Soft XL)',
        description: 'The benchmark balanced-control cloth weave used across Valorant and CS2 LANs. Crisp stopping power with Japanese Poron base.',
        link: buildAmazonSearchLink('Artisan Ninja FX Zero Soft XL Mousepad'),
    },
    {
        id: 'lgg-saturn-pro',
        category: 'mousepad',
        badge: '🎯 Smooth Control & Humidity Resistant',
        title: 'Lethal Gaming Gear Saturn Pro',
        description: 'Low-static-friction control weave on a genuine Poron base for effortless micro-corrections without losing tactical flick stopping.',
        link: buildAmazonSearchLink('Lethal Gaming Gear Saturn Pro Mousepad'),
    },
];

export const keyboardProduct: AffiliateProduct = {
    id: 'huntsman-v3-pro',
    category: 'keyboard',
    badge: '⚡ Analog Optical + Rapid Trigger',
    title: 'Razer Huntsman V3 Pro TKL',
    description: 'Gen-2 analog optical switches with 0.1mm Rapid Trigger actuation and instant reset for crisp CS2 counter-strafing and Valorant deadzoning.',
    link: `https://www.amazon.com/s?k=Razer+Huntsman+V3+Pro+TKL&linkCode=ll2&tag=${AMAZON_TRACKING_ID}&language=en_US&ref_=as_li_ss_tl`,
};

export const keyboardProducts: AffiliateProduct[] = [
    keyboardProduct,
    {
        id: 'wooting-60he-80he',
        category: 'keyboard',
        badge: '🏆 Hall-Effect Counter-Strafe King',
        title: 'Wooting 60HE+ / 80HE Magnetic Keyboard',
        description: 'True Hall-Effect magnetic switches with Wootility web configuration, adjustable 0.1–4.0mm actuation, and tournament-legal Rapid Trigger.',
        link: buildAmazonSearchLink('Wooting 60HE 80HE Hall Effect Gaming Keyboard'),
    },
    {
        id: 'steelseries-apex-pro-tkl',
        category: 'keyboard',
        badge: '⚙️ OmniPoint 3.0 Magnetic TKL',
        title: 'SteelSeries Apex Pro TKL Gen 3',
        description: 'Adjustable magnetic switches with Rapid Trigger, per-key dual actuation, and compact tenkeyless footprint for extra mousepad sweep room.',
        link: buildAmazonSearchLink('SteelSeries Apex Pro TKL Gen 3 Keyboard'),
    },
];

export const controllerProducts: AffiliateProduct[] = [
    {
        id: 'flydigi-vader-4-pro',
        category: 'controller',
        badge: '🎯 Adjustable Tension Hall-Effect Sticks',
        title: 'Flydigi Vader 4 Pro Wireless Controller',
        description: 'Zero-drift Hall-Effect thumbsticks with 40gf–100gf mechanical tension rings, 1000Hz polling, and 4 back paddles for Apex, CoD, and GTA VI.',
        link: buildAmazonSearchLink('Flydigi Vader 4 Pro Controller'),
    },
    {
        id: 'dualsense-edge',
        category: 'controller',
        badge: '🏆 Native 1000Hz USB Pro Controller',
        title: 'PlayStation DualSense Edge',
        description: 'Ultra-low-latency wired USB polling, swappable stick modules, trigger stops, and rear paddles trusted by top ALGS and Warzone pros.',
        link: buildAmazonSearchLink('PlayStation DualSense Edge Wireless Controller'),
    },
];

export const audioProducts: AffiliateProduct[] = [
    {
        id: 'truthear-zero-blue',
        category: 'audio',
        badge: '🎧 Pro LAN Footstep IEM ($50)',
        title: 'TRUTHEAR x Crinacle ZERO IEMs',
        description: 'Dual dynamic driver in-ear monitors with razor-sharp directional footstep separation and passive noise isolation for competitive FPS.',
        link: buildAmazonSearchLink('TRUTHEAR Crinacle ZERO IEM Headphones'),
    },
    {
        id: 'sennheiser-hd560s',
        category: 'audio',
        badge: '🔊 Reference Open-Back Soundstage',
        title: 'Sennheiser HD 560S Open-Back',
        description: 'Neutral studio frequency response and wide natural soundstage that pinpoints distant vertical and flanking footsteps with zero muddy bass.',
        link: buildAmazonSearchLink('Sennheiser HD 560S Open Back Headphones'),
    },
];

export interface GearShelfConfig {
    category: AffiliateProduct['category'];
    icon: string;
    heading: string;
    subheading: string;
    ctaLabel: string;
    products: AffiliateProduct[];
}

export function getContextualGearShelf(slug: string): GearShelfConfig | null {
    const s = slug.toLowerCase();
    if (
        s.includes('mousepad') ||
        s.includes('glass-pad') ||
        s.includes('artisan') ||
        s.includes('wallhack') ||
        s.includes('cordura') ||
        s.includes('skate') ||
        s.includes('ptfe') ||
        s.includes('humidity')
    ) {
        return {
            category: 'mousepad',
            icon: '🧊',
            heading: 'Pro-Tested Mousepads for Consistent Glide',
            subheading: 'Match your cm/360 sensitivity with tournament-grade glass or Japanese Poron control surfaces:',
            ctaLabel: 'Check Price on Amazon →',
            products: mousepadProducts,
        };
    }
    if (
        s.includes('keyboard') ||
        s.includes('keybind') ||
        s.includes('rapid-trigger') ||
        s.includes('hall-effect') ||
        s.includes('wooting') ||
        s.includes('snap-tap') ||
        s.includes('counter-straf')
    ) {
        return {
            category: 'keyboard',
            icon: '⌨️',
            heading: 'Pro-Recommended Magnetic Rapid Trigger Keyboards',
            subheading: 'Instant actuation reset for pixel-accurate counter-strafing and zero movement inertia:',
            ctaLabel: 'Check Price on Amazon →',
            products: keyboardProducts,
        };
    }
    if (
        s.includes('controller') ||
        s.includes('stick-drift') ||
        s.includes('thumbstick') ||
        s.includes('deadzone') ||
        s.includes('aim-assist') ||
        s.includes('linear') ||
        s.includes('dualsense') ||
        s.includes('vader-4') ||
        s.includes('free-aim')
    ) {
        return {
            category: 'controller',
            icon: '🎮',
            heading: 'Zero-Drift Pro Controllers for Competitive Aim',
            subheading: 'Upgrade to 1000Hz polling, rear paddles, and magnetic sticks for tighter deadzone control:',
            ctaLabel: 'Check Price on Amazon →',
            products: controllerProducts,
        };
    }
    if (
        s.includes('headset') ||
        s.includes('headphone') ||
        s.includes('iem') ||
        s.includes('footstep') ||
        s.includes('audio') ||
        s.includes('surround-sound')
    ) {
        return {
            category: 'audio',
            icon: '🎧',
            heading: 'Competitive FPS Audio Gear for Footstep Imaging',
            subheading: 'Hear flanking cues clearly without bloated bass masking mid-high directional details:',
            ctaLabel: 'Check Price on Amazon →',
            products: audioProducts,
        };
    }
    if (
        s.includes('mouse') ||
        s.includes('dpi') ||
        s.includes('sensor') ||
        s.includes('polling') ||
        s.includes('8000hz') ||
        s.includes('8khz') ||
        s.includes('weight') ||
        s.includes('grip') ||
        s.includes('viper') ||
        s.includes('superlight') ||
        s.includes('zowie') ||
        s.includes('finalmouse') ||
        s.includes('switch') ||
        s.includes('setup')
    ) {
        return {
            category: 'mouse',
            icon: '🖱️',
            heading: 'Pro-Recommended Ultralight FPS Mice',
            subheading: 'Flawless optical sensors, zero spin-out, and tournament-tested wireless latency:',
            ctaLabel: 'Check Price on Amazon →',
            products: mouseProducts,
        };
    }
    return null;
}
