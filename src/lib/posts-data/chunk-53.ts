import type { BlogPost } from './types';

export const postsChunk53: BlogPost[] = [
  {
    "slug": "convert-pubg-battlegrounds-sensitivity-to-cs2-and-tarkov",
    "title": "Convert PUBG Sensitivity to CS2 and Tarkov (Log Math)",
    "excerpt": "Decode PUBG's logarithmic sensitivity slider and GameUserSettings.ini decimals to match your exact turn distance in CS2 and Escape from Tarkov.",
    "date": "Oct 19, 2026",
    "updated": "2026-12-14",
    "readTime": "6 min read",
    "category": "Guide",
    "image": "/blog/120_convert-pubg-battlegrounds-sensitivity-to-cs2-and-tarkov.webp",
    "summary": "PUBG maps its 0 to 100 sensitivity menu logarithmically into LastConvertedMouseSensitivity inside GameUserSettings.ini, which breaks naive linear ratios when transferring aim to CS2 or Escape from Tarkov. Decoding that exponential curve lets you preserve identical physical turn distances across Unreal Engine 4, Source 2, and Unity at both 800 and 1600 DPI.",
    "faqs": [
      {
        "q": "Why does halving my PUBG menu slider not match moving from 800 DPI to 1600 DPI?",
        "a": "Because PUBG uses a base-10 exponential curve rather than a linear multiplier. Cutting the internal turn rate exactly in half requires subtracting 15.05 points from your menu slider—so a 38 slider at 800 DPI becomes 23 at 1600 DPI, not 19."
      },
      {
        "q": "Where is LastConvertedMouseSensitivity stored on Windows?",
        "a": "Open AppData\\Local\\TslGame\\Saved\\Config\\WindowsNoEditor\\GameUserSettings.ini and look under CustomInputSettins for the MouseSensitiveName=\"Normal\" entry. Editing LastConvertedMouseSensitivity directly lets you set decimal precision finer than whole menu integers."
      },
      {
        "q": "Should I adjust my converted Escape from Tarkov sensitivity for armor turn penalties?",
        "a": "Start with the unencumbered Tarkov value first so your baseline matches raw mouse input. If you consistently deploy in heavy helmets and plate carriers that impose an 8% to 12% turn-speed debuff, raising hipfire sensitivity by roughly 9% restores your familiar raid turn arc."
      }
    ],
    "content": `<h2>Why PUBG's Logarithmic Slider Breaks Linear Conversions</h2>
<p>Most first-person shooters scale mouse speed linearly: double the slider, halve your centimeters per 360-degree turn. <strong>PUBG: Battlegrounds</strong> breaks that convention. Inside its Unreal Engine 4 input layer, the 0–100 General sensitivity slider follows a base-10 exponential curve that spans two full orders of magnitude from minimum to maximum.</p>
<p>Every 50 slider points multiplies your angular turn velocity by ten. As a consequence, bumping General sensitivity from 30 to 40 multiplies your turn speed by <code>1.5849×</code>, and moving from 50 to 60 applies that exact same <code>1.5849×</code> ratio—except the absolute jump in degrees per mouse count is dramatically larger at the upper end. If you try to plug a raw PUBG menu integer into a simple ratio formula for Counter-Strike 2 or Escape from Tarkov, your converted aim will drift wildly outside the narrow mid-range.</p>
<p>This logarithmic curve also catches players who upgrade from 800 DPI to 1600 DPI. In CS2 or Tarkov, doubling mouse DPI means dividing your in-game sensitivity by <code>2.0</code>. In PUBG, halving the underlying angular turn rate requires subtracting <code>50 × log10(2) = 15.05</code> from the menu slider. Dropping a slider from <code>38</code> to <code>19</code> instead of <code>23</code> leaves your crosshair roughly 17% slower than intended.</p>

<h2>Reading LastConvertedMouseSensitivity in GameUserSettings.ini</h2>
<p>To bypass menu rounding and convert cleanly, pull the decimal value stored in <code>AppData\\Local\\TslGame\\Saved\\Config\\WindowsNoEditor\\GameUserSettings.ini</code>. Locate the <code>MouseSensitiveName="Normal"</code> entry and read its <code>LastConvertedMouseSensitivity</code> parameter (denoted <code>L</code> below). PUBG computes <code>L</code> from your UI slider <code>S</code> using:</p>
<ul>
  <li><strong>Logarithmic Decoder:</strong> <code>L = 0.002 × 10^(S / 50)</code> (equivalently <code>0.02 × 10^((S - 50) / 50)</code>, giving <code>0.002</code> at slider 0, <code>0.020</code> at slider 50, and <code>0.200</code> at slider 100).</li>
  <li><strong>Degrees per Mouse Count:</strong> <code>deg_per_count = L × 2.4691</code> for standard FPP General hipfire.</li>
  <li><strong>Counter-Strike 2 Conversion (0.022° Source 2 Yaw):</strong> <code>CS2_Sens = (L × 2.4691) / 0.022 = L × 112.23</code>.</li>
  <li><strong>Escape from Tarkov Conversion (0.125° Unencumbered Unity Yaw):</strong> <code>EFT_Raw = (L × 2.4691) / 0.125 = L × 19.75</code>.</li>
</ul>
<p>You can cross-check any custom decimal immediately inside the <a href="/">DCPROSENS sensitivity converter</a>, or confirm whether your mouse sensor actually tracks at its nominal count rate using the <a href="/dpi/">DPI guide and calculator</a>.</p>

<h2>PUBG to CS2 and Tarkov Lookup Table (800 &amp; 1600 DPI)</h2>
<p>The reference chart below translates six popular PUBG General settings into exact <code>LastConvertedMouseSensitivity</code> decimals, physical 360-degree swipe distances, Source 2 values, and both unencumbered and mid-kit armored Tarkov figures (accounting for a typical 9% gear turn-rate reduction).</p>
<table>
  <thead>
    <tr>
      <th>PUBG Slider (800 DPI)</th>
      <th>PUBG Slider (1600 DPI)</th>
      <th>INI Value (800 DPI)</th>
      <th>360° Swipe</th>
      <th>CS2 (800 / 1600 DPI)</th>
      <th>Tarkov Raw (800 / 1600)</th>
      <th>Tarkov Armored (800 DPI)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>28</code></td>
      <td><code>12.9</code></td>
      <td><code>0.007262</code></td>
      <td>63.75 cm</td>
      <td><code>0.815</code> / <code>0.407</code></td>
      <td><code>0.143</code> / <code>0.072</code></td>
      <td><code>0.158</code></td>
    </tr>
    <tr>
      <td><code>34</code></td>
      <td><code>18.9</code></td>
      <td><code>0.009573</code></td>
      <td>48.36 cm</td>
      <td><code>1.074</code> / <code>0.537</code></td>
      <td><code>0.189</code> / <code>0.095</code></td>
      <td><code>0.208</code></td>
    </tr>
    <tr>
      <td><code>38</code></td>
      <td><code>22.9</code></td>
      <td><code>0.011509</code></td>
      <td>40.22 cm</td>
      <td><code>1.292</code> / <code>0.646</code></td>
      <td><code>0.227</code> / <code>0.114</code></td>
      <td><code>0.250</code></td>
    </tr>
    <tr>
      <td><code>42</code></td>
      <td><code>26.9</code></td>
      <td><code>0.013837</code></td>
      <td>33.46 cm</td>
      <td><code>1.553</code> / <code>0.776</code></td>
      <td><code>0.273</code> / <code>0.137</code></td>
      <td><code>0.301</code></td>
    </tr>
    <tr>
      <td><code>46</code></td>
      <td><code>30.9</code></td>
      <td><code>0.016635</code></td>
      <td>27.83 cm</td>
      <td><code>1.867</code> / <code>0.934</code></td>
      <td><code>0.329</code> / <code>0.164</code></td>
      <td><code>0.361</code></td>
    </tr>
    <tr>
      <td><code>50</code></td>
      <td><code>34.9</code></td>
      <td><code>0.020000</code></td>
      <td>23.15 cm</td>
      <td><code>2.245</code> / <code>1.122</code></td>
      <td><code>0.395</code> / <code>0.198</code></td>
      <td><code>0.435</code></td>
    </tr>
  </tbody>
</table>

<h2>Matching PUBG Optics to CS2 Zoom and Tarkov LPVOs</h2>
<p>Hipfire parity is only half the transfer. PUBG exposes independent sliders for <code>Scoping</code> (iron sights and red dots) plus discrete multipliers from <code>Scope2X</code> up to <code>Scope15X</code>, each following the same logarithmic curve inside <code>GameUserSettings.ini</code>. Leaving every scope slider identical to your General slider applies PUBG's built-in FOV reduction automatically.</p>
<p>Counter-Strike 2 and Escape from Tarkov handle magnification differently. CS2 scales the AWP and SSG 08 through <code>zoom_sensitivity_ratio</code>—setting it to <code>0.8189</code> reproduces center-screen focal velocity for single zoom rather than Valve's faster <code>1.0</code> default. Tarkov provides only a single <code>Mouse sensitivity (aiming)</code> field for every sight from a 1× EOTech to a 6× Razor LPVO, so aligning your focal ratios with the <a href="/ads/">ADS sensitivity calculator</a> and checking FPP horizontal versus vertical projection in the <a href="/fov-converter/">FOV converter</a> keeps your wrist micro-corrections steady across magnification tiers.</p>

<h2>Practical Config Checklist Before Queuing</h2>
<ul>
  <li><strong>Audit Vertical Sensitivity Multiplier:</strong> Many PUBG rifle players raise <code>Vertical Sensitivity Multiplier</code> to <code>1.15</code> or <code>1.20</code> to ease Beryl and AUG spray control. Remember that CS2 and Tarkov default to a <code>1:1</code> pitch-to-yaw ratio, so set PUBG back to <code>1.0</code> if you want identical vertical pull across all three titles.</li>
  <li><strong>Edit INI Values Cleanly:</strong> After changing <code>LastConvertedMouseSensitivity</code> manually, avoid dragging the in-game slider or PUBG will overwrite your decimal with an integer step.</li>
  <li><strong>Test Tarkov in Hideout First:</strong> Load your typical armor vest and helmet in the shooting range to verify whether the raw or armored column feels natural for snap-aiming targets.</li>
  <li><strong>Refine Outliers Systematically:</strong> If your PUBG setting sits faster than 28 cm/360° and causes micro-flick jitter on long CS2 sightlines, dial in a slightly calmer baseline with the <a href="/sens-finder/">sensitivity finder</a>.</li>
</ul>`
  },
  {
    "slug": "convert-the-finals-sensitivity-to-apex-legends-and-cs2",
    "title": "Convert THE FINALS Sensitivity to Apex Legends and CS2",
    "excerpt": "Translate THE FINALS UE5 focal-length scaling and vertical FOV into exact hipfire and optic multipliers for Apex Legends and Counter-Strike 2.",
    "date": "Oct 19, 2026",
    "updated": "2026-12-14",
    "readTime": "5 min read",
    "category": "Guide",
    "image": "/blog/121_convert-the-finals-sensitivity-to-apex-legends-and-cs2.webp",
    "summary": "THE FINALS uses a linear Unreal Engine 5 look scale and native Focal Length Sensitivity Scaling that translates straight into Apex Legends and CS2 via a single 0.045455 multiplier. Matching Vertical FOV equivalents across all three games prevents visual speed distortion when swapping between destructible arenas, battle royale tracking, and tactical rounds.",
    "faqs": [
      {
        "q": "Should Focal Length Sensitivity Scaling stay enabled in THE FINALS?",
        "a": "Yes for almost every mouse player. Enabling it scales ADS turn velocity by the tangent ratio of zoomed versus hipfire FOV (0% Monitor Distance Match), which mirrors how Apex Legends handles 1x optics at its default 1.0 multiplier and keeps micro-tracking natural."
      },
      {
        "q": "What THE FINALS FOV setting matches Apex Legends 110 FOV?",
        "a": "Apex Legends' 110 menu slider runs at cl_fovScale 1.55, which equals 92.35 degrees vertical FOV on a 16:9 monitor. Setting THE FINALS to 92 vertical FOV yields nearly identical peripheral framing and perceived movement speed."
      },
      {
        "q": "Why do Apex Legends and CS2 share the same converted hipfire number?",
        "a": "Respawn built Apex Legends on a heavily modified Source engine branch that retained Valve's classic 0.022 degrees-per-count yaw constant. As long as your mouse DPI is unchanged, a hipfire sensitivity of 1.364 produces the exact same 38.10 cm/360-degree turn in both games."
      }
    ],
    "content": `<h2>How THE FINALS Scales Mouse Input Inside Unreal Engine 5</h2>
<p>Embark Studios built <strong>THE FINALS</strong> on Unreal Engine 5 with a refreshingly clean linear hipfire scale. Unlike shooters that hide exponential curves behind their UI, THE FINALS maps its 0–100 Mouse Look Sensitivity directly to <code>0.001°</code> of horizontal yaw per mouse count at its base scale. Both <strong>Apex Legends</strong> (Respawn's modified Source branch) and <strong>Counter-Strike 2</strong> (Source 2) retain Valve's <code>0.022°</code> per-count yaw constant.</p>
<p>That shared Source lineage produces a single exact hipfire conversion factor for both destination titles:</p>
<ul>
  <li><strong>THE FINALS to Apex Legends / CS2:</strong> <code>Target_Sens = THE_FINALS_Sens × (0.001 / 0.022) = THE_FINALS_Sens × 0.045455</code></li>
  <li><strong>Apex Legends / CS2 to THE FINALS:</strong> <code>THE_FINALS_Sens = Source_Sens × 22.0</code></li>
</ul>
<p>For instance, a sensitivity of <code>30</code> in THE FINALS converts cleanly to <code>1.364</code> in Apex Legends and CS2. Plug any fractional value into the <a href="/">main sensitivity converter</a> to generate four-decimal precision automatically.</p>

<h2>Translating Vertical FOV Between THE FINALS, Apex, and CS2</h2>
<p>Even when your physical 360-degree swipe distance matches to the millimeter, mismatched field of view makes identical aim feel sluggish or twitchy. These three games label FOV using three completely different coordinate systems:</p>
<ul>
  <li><strong>THE FINALS (True Vertical FOV):</strong> Ranges from <code>71°</code> to <code>100°</code> vertical. On a standard 16:9 screen, <code>71° VFOV</code> equals <code>103.48° HFOV</code>, <code>80° VFOV</code> equals <code>112.33° HFOV</code>, <code>90° VFOV</code> equals <code>121.28° HFOV</code>, and <code>100° VFOV</code> reaches <code>129.47° HFOV</code>.</li>
  <li><strong>Counter-Strike 2 (Fixed 4:3 Horizontal):</strong> Locked to <code>90°</code> on a 4:3 frame, which expands to <code>106.26°</code> horizontal and <code>73.74°</code> vertical on 16:9. Setting THE FINALS to <code>74° VFOV</code> (<code>106.52° HFOV</code>) creates near-exact visual parity with CS2.</li>
  <li><strong>Apex Legends (cl_fovScale on 4:3 Base):</strong> Menu <code>104</code> (<code>cl_fovScale 1.466</code>) renders <code>86.24° VFOV</code> (<code>118.02°</code> 16:9 HFOV), while menu <code>110</code> (<code>cl_fovScale 1.55</code>) renders <code>92.35° VFOV</code> (<code>123.27°</code> 16:9 HFOV).</li>
</ul>
<p>Whenever you run a wider arena FOV in THE FINALS (such as <code>92°</code> to mirror Apex <code>110</code>) and then queue CS2 at <code>73.74° VFOV</code>, objects appear larger on screen in CS2. Use the <a href="/fov-converter/">FOV converter</a> to check exact aspect-ratio equivalents before judging whether a sensitivity feels off.</p>

<h2>800 DPI and 1600 DPI Cross-Game Conversion Matrix</h2>
<p>Because all three engines scale linearly with sensor CPI, switching from 800 DPI to 1600 DPI simply halves every in-game number while cutting initial motion quantization on high-refresh monitors.</p>
<table>
  <thead>
    <tr>
      <th>THE FINALS (800 DPI)</th>
      <th>THE FINALS (1600 DPI)</th>
      <th>Apex / CS2 (800 DPI)</th>
      <th>Apex / CS2 (1600 DPI)</th>
      <th>Physical cm/360°</th>
      <th>Role &amp; Aim Profile</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>20</code></td>
      <td><code>10.0</code></td>
      <td><code>0.909</code></td>
      <td><code>0.455</code></td>
      <td>57.15 cm</td>
      <td>Low-sens tactical rifle anchor</td>
    </tr>
    <tr>
      <td><code>25</code></td>
      <td><code>12.5</code></td>
      <td><code>1.136</code></td>
      <td><code>0.568</code></td>
      <td>45.72 cm</td>
      <td>Precision CS2 &amp; Medium FCAR</td>
    </tr>
    <tr>
      <td><code>30</code></td>
      <td><code>15.0</code></td>
      <td><code>1.364</code></td>
      <td><code>0.682</code></td>
      <td>38.10 cm</td>
      <td>Balanced all-rounder tracking</td>
    </tr>
    <tr>
      <td><code>35</code></td>
      <td><code>17.5</code></td>
      <td><code>1.591</code></td>
      <td><code>0.795</code></td>
      <td>32.66 cm</td>
      <td>Fast Apex Wingman / Light SMG</td>
    </tr>
    <tr>
      <td><code>40</code></td>
      <td><code>20.0</code></td>
      <td><code>1.818</code></td>
      <td><code>0.909</code></td>
      <td>28.57 cm</td>
      <td>High-mobility grapple &amp; zip fights</td>
    </tr>
    <tr>
      <td><code>50</code></td>
      <td><code>25.0</code></td>
      <td><code>2.273</code></td>
      <td><code>1.136</code></td>
      <td>22.86 cm</td>
      <td>Wrist-dominant close-quarters entry</td>
    </tr>
  </tbody>
</table>

<h2>Focal Length Sensitivity Scaling and ADS Parity</h2>
<p>One standout feature inside THE FINALS' mouse settings is the <strong>Focal Length Sensitivity Scaling</strong> toggle. When switched ON with <code>Zoom Sensitivity Multiplier</code> kept at <code>100%</code>, Unreal Engine 5 automatically scales scoped input by <code>tan(FOV_ADS / 2) / tan(FOV_Hip / 2)</code>. Mathematically, this is exact <strong>0% Monitor Distance Match</strong>: the wrist force needed to track a target right beside your center reticle remains constant whether you hold hipfire, a holosight, or the SR-84 sniper scope.</p>
<p>To keep that identical focal feel when switching games:</p>
<ol>
  <li><strong>In Apex Legends:</strong> Leave ADS Mouse Sensitivity Multiplier at <code>1.0</code> (or configure Per Optic ADS Sensitivity to match <code>0% MDM</code> across 2× Bruiser, 3× Ranger, and 4–8× scopes) using the <a href="/ads/">ADS sensitivity calculator</a>.</li>
  <li><strong>In Counter-Strike 2:</strong> Change <code>zoom_sensitivity_ratio</code> from Valve's default <code>1.0</code> down to <code>0.818933</code> so single-zoom AWP and Scout tracking aligns with THE FINALS' focal-length curve.</li>
</ol>

<h2>Bridging High-Velocity Arena Destruction to Tactical Angles</h2>
<p>THE FINALS constantly forces rapid vertical elevation changes—tracking Light dashes off jump pads or snapping upward through collapsed ceilings. That vertical mobility rewards sensitivities between <code>28</code> and <code>38</code> at 800 DPI (<code>30–41 cm/360°</code>), which carry seamlessly into Apex Legends' frantic close-range SMG strafes. If you also grind high-elo CS2 where 180-degree whips matter less than holding tight head-level angles, verify your actual mouse CPI via the <a href="/dpi/">DPI tool</a> and test whether a unified <code>38–42 cm/360°</code> compromise works across all three titles inside the <a href="/sens-finder/">sensitivity finder</a>.</p>`
  },
  {
    "slug": "convert-rust-sensitivity-to-cs2-and-escape-from-tarkov",
    "title": "Convert Rust Sensitivity to CS2 and Escape from Tarkov",
    "excerpt": "Use Rust's 0.05625-degree Unity yaw constant to convert input.sensitivity and input.ads_sensitivity accurately into CS2 and Escape from Tarkov.",
    "date": "Oct 19, 2026",
    "updated": "2026-12-14",
    "readTime": "6 min read",
    "category": "Guide",
    "image": "/blog/122_convert-rust-sensitivity-to-cs2-and-escape-from-tarkov.webp",
    "summary": "Rust's Unity input pipeline rotates the camera 0.05625 degrees per mouse count, meaning multiplying input.sensitivity by 2.5568 transfers hipfire muscle memory directly into CS2 while multiplying by 0.4500 matches unencumbered Escape from Tarkov. Auditing client.cfg crouch-ADS binds and wide 90-degree vertical FOV differences prevents hidden scaling errors between survival wipes and tactical matches.",
    "faqs": [
      {
        "q": "What is the exact console command to set Rust sensitivity precisely?",
        "a": "Press F1 to open the Rust console and type input.sensitivity followed by your decimal (for example, input.sensitivity 0.45), then run writecfg so Facepunch saves the value to client.cfg across restarts."
      },
      {
        "q": "Why does my Rust sensitivity feel slower in CS2 even at the exact same cm/360?",
        "a": "Most Rust players run the maximum 90-degree vertical FOV (121.3 degrees horizontal on 16:9), whereas CS2 locks 16:9 horizontal FOV to 106.26 degrees. Narrower FOV magnifies every degree of camera turn on screen, making identical hand travel look brisker in CS2."
      },
      {
        "q": "Should input.ads_sensitivity in Rust stay at 1.0 when converting to Tarkov?",
        "a": "Keeping input.ads_sensitivity near 0.75 to 0.85 matches focal-plane velocity on Holo and 8x optics more closely than 1.0, and avoids jarring speed drops when transitioning into Escape from Tarkov's separate Mouse sensitivity (aiming) slider."
      }
    ],
    "content": `<h2>Inside Rust's 0.05625-Degree Unity Yaw Constant</h2>
<p>Players migrating from Facepunch's survival sandbox into <strong>Counter-Strike 2</strong> or <strong>Escape from Tarkov</strong> often underestimate how sensitive Rust's slider actually is. Under the hood, Rust's Unity input handler multiplies raw mouse counts by a yaw constant of <code>0.05625°</code> per unit of <code>input.sensitivity</code>—more than two and a half times steeper per slider increment than Valve's Source 2 constant of <code>0.022°</code>.</p>
<p>Because all three engines use linear hipfire scaling (prior to Tarkov's armor debuffs), you can convert directly using exact yaw ratios:</p>
<ul>
  <li><strong>Rust to CS2:</strong> <code>CS2_Sens = Rust_Sens × (0.05625 / 0.022) = Rust_Sens × 2.556818</code></li>
  <li><strong>Rust to Escape from Tarkov (Unencumbered 0.125° Yaw):</strong> <code>EFT_Sens = Rust_Sens × (0.05625 / 0.125) = Rust_Sens × 0.4500</code></li>
  <li><strong>Rust to Escape from Tarkov (Armored Raid Kit, ~9% Penalty):</strong> <code>EFT_Kit = Rust_Sens × 0.4950</code></li>
</ul>
<p>At 800 DPI, a Rust console value of <code>input.sensitivity 0.45</code> yields a physical swipe of <code>45.16 cm/360°</code>, which translates to <code>1.151</code> in CS2 and <code>0.203</code> unencumbered in Escape from Tarkov. To compute arbitrary decimals or reverse-convert back into Rust, use the <a href="/">DCPROSENS sensitivity converter</a>.</p>

<h2>Managing input.ads_sensitivity and Crouch-Spray Binds</h2>
<p>Before copying your Rust number out of the pause menu, inspect <code>Steam\\steamapps\\common\\Rust\\cfg\\client.cfg</code>. Veteran Rust players frequently bind temporary sensitivity drops directly to crouch or right-click—for example, cutting <code>input.sensitivity</code> by 30% while holding <code>mouse1</code> or <code>leftcontrol</code> for long-range AK sprays.</p>
<p>If you rely on a dynamic crouch-sensitivity bind in Rust, converting your base hipfire figure alone will make CS2 and Tarkov feel uncontrollable during crouched sprays. Check two variables inside <code>client.cfg</code>:</p>
<ol>
  <li><code>input.sensitivity</code> — your standing hipfire baseline.</li>
  <li><code>input.ads_sensitivity</code> — your dedicated aiming-down-sights multiplier (introduced so players no longer need messy keybind scripts).</li>
</ol>
<p>Run <code>writecfg</code> in the F1 console after removing legacy crouch overrides, then match <code>input.ads_sensitivity</code> against Tarkov's <code>Mouse sensitivity (aiming)</code> and CS2's <code>zoom_sensitivity_ratio</code> inside the <a href="/ads/">ADS sensitivity calculator</a> so every optic scales predictably.</p>

<h2>Rust to CS2 and Tarkov Reference Chart (800 vs. 1600 DPI)</h2>
<p>The lookup table below maps common Rust <code>input.sensitivity</code> values across both 800 DPI and 1600 DPI setups, including a dedicated column for typical Escape from Tarkov mid-weight armor kits.</p>
<table>
  <thead>
    <tr>
      <th>Rust (800 DPI)</th>
      <th>Rust (1600 DPI)</th>
      <th>Turn Arc (cm/360°)</th>
      <th>CS2 (800 / 1600 DPI)</th>
      <th>Tarkov Naked (800 / 1600)</th>
      <th>Tarkov Armored (800 DPI)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>0.25</code></td>
      <td><code>0.125</code></td>
      <td>81.28 cm</td>
      <td><code>0.639</code> / <code>0.320</code></td>
      <td><code>0.113</code> / <code>0.056</code></td>
      <td><code>0.124</code></td>
    </tr>
    <tr>
      <td><code>0.35</code></td>
      <td><code>0.175</code></td>
      <td>58.06 cm</td>
      <td><code>0.895</code> / <code>0.447</code></td>
      <td><code>0.158</code> / <code>0.079</code></td>
      <td><code>0.173</code></td>
    </tr>
    <tr>
      <td><code>0.45</code></td>
      <td><code>0.225</code></td>
      <td>45.16 cm</td>
      <td><code>1.151</code> / <code>0.575</code></td>
      <td><code>0.203</code> / <code>0.101</code></td>
      <td><code>0.223</code></td>
    </tr>
    <tr>
      <td><code>0.55</code></td>
      <td><code>0.275</code></td>
      <td>36.95 cm</td>
      <td><code>1.406</code> / <code>0.703</code></td>
      <td><code>0.248</code> / <code>0.124</code></td>
      <td><code>0.272</code></td>
    </tr>
    <tr>
      <td><code>0.65</code></td>
      <td><code>0.325</code></td>
      <td>31.26 cm</td>
      <td><code>1.662</code> / <code>0.831</code></td>
      <td><code>0.293</code> / <code>0.146</code></td>
      <td><code>0.322</code></td>
    </tr>
    <tr>
      <td><code>0.80</code></td>
      <td><code>0.400</code></td>
      <td>25.40 cm</td>
      <td><code>2.045</code> / <code>1.023</code></td>
      <td><code>0.360</code> / <code>0.180</code></td>
      <td><code>0.396</code></td>
    </tr>
  </tbody>
</table>

<h2>FOV Mismatches Between Rust, CS2, and Tarkov</h2>
<p>Field of view creates the biggest perceptual shock when switching out of Rust. Nearly every Rust player pushes the Graphics FOV slider to its <code>90°</code> ceiling—and because Rust measures <strong>vertical FOV</strong>, <code>90°</code> expands to a sprawling <code>121.28°</code> horizontal view on a 16:9 monitor. By contrast, CS2 fixes 16:9 horizontal FOV at <code>106.26°</code> (<code>73.74°</code> vertical), and Escape from Tarkov caps vertical FOV at <code>75°</code> (<code>107.5°</code> horizontal).</p>
<p>That 14-degree horizontal squeeze magnifies player models in CS2 and Tarkov, which makes the exact same <code>45.16 cm/360°</code> swipe feel visibly faster across your monitor. Rather than panicking and lowering your hipfire right away, compare the angular projection inside the <a href="/fov-converter/">FOV converter</a> and give your eyes two warm-up sessions to adapt to the tighter zoom.</p>

<h2>Preserving Spray Control Across Survival and Tactical Shooters</h2>
<p>Rust's modern recoil system demands steady downward wrist tension during sustained Assault Rifle bursts, whereas CS2 adds sharp horizontal S-curve shifts after bullet six and Tarkov applies initial vertical camera kick followed by automatic recoil stabilization. Because Rust operates on small decimal steps (like <code>0.225</code> at 1600 DPI), running 1600 DPI instead of 400 or 800 DPI eliminates subtle angle stepping when tracking distant tree-line heads. Double-check your mouse's true CPI step via the <a href="/dpi/">DPI guide</a>, and if your Rust speed sits beyond 55 cm/360° for roaming monuments, test a slightly quicker hybrid baseline with the <a href="/sens-finder/">sensitivity finder</a>.</p>`
  },
  {
    "slug": "convert-arena-fps-and-xdefiant-sensitivity-to-cod-mw4-and-valorant",
    "title": "Convert Arena FPS and XDefiant Sens to MW4 and Valorant",
    "excerpt": "Bridge Quake 0.022 and XDefiant Snowdrop yaw scales into Call of Duty MW4 and Valorant while tuning FOV and tracking speed for lower TTK fights.",
    "date": "Oct 19, 2026",
    "updated": "2026-12-14",
    "readTime": "5 min read",
    "category": "Guide",
    "image": "/blog/123_convert-arena-fps-and-xdefiant-sensitivity-to-cod-mw4-and-valorant.webp",
    "summary": "Classic id Tech arena shooters (0.022-degree yaw) and Ubisoft's Snowdrop engine in XDefiant (0.0012-degree yaw) convert linearly into Call of Duty MW4 (0.0066-degree) and Valorant (0.07-degree) by anchoring to physical cm/360 distance. Keeping an identical turn rate works well for CoD respawn playlists, while stepping down 15% to 20% often improves one-tap headshot precision in Valorant.",
    "faqs": [
      {
        "q": "What is the exact multiplier from Call of Duty MW4 sensitivity to Valorant?",
        "a": "Divide your Call of Duty MW4 sensitivity by 10.6061 (which comes from 0.07 divided by 0.0066). For example, 4.33 in MW4 at 800 DPI converts to 0.408 in Valorant for the exact same 40.0 cm/360-degree swipe."
      },
      {
        "q": "Should I use Relative or Legacy ADS sensitivity in Call of Duty MW4?",
        "a": "Use Relative ADS sensitivity so every optic scales smoothly with FOV changes. Setting the Monitor Distance Coefficient to 0.00 gives exact center-crosshair focal matching, while leaving it at 1.33 feels snappier for wide horizontal flicks on 16:9 screens."
      },
      {
        "q": "Why do many Quake and XDefiant players lower their sensitivity when moving to Valorant?",
        "a": "Arena shooters require rapid 180-degree turns and continuous vertical air-tracking, favoring 25 to 36 cm/360. Valorant fights happen in predictable forward cones with instant headshot kills, where 40 to 52 cm/360 reduces micro-correction overshoot."
      }
    ],
    "content": `<h2>Engine Yaw Ratios: Quake, Snowdrop, IW Engine, and Riot UE4</h2>
<p>Moving between hyper-kinetic arena shooters and modern mainstream FPS titles means crossing four completely distinct engine yaw conventions. Fortunately, every one of them rotates the camera linearly per raw mouse count once acceleration is disabled:</p>
<ul>
  <li><strong>Quake Live / Quake Champions / id Tech Lineage:</strong> <code>0.022°</code> per count (the original <code>m_yaw</code> benchmark also shared by Source games).</li>
  <li><strong>XDefiant (Ubisoft Snowdrop Engine):</strong> <code>0.0012°</code> per count across its 1–100 horizontal mouse slider.</li>
  <li><strong>Call of Duty MW4 (IW Engine):</strong> <code>0.0066°</code> per count (identical to Modern Warfare III, Warzone, and Black Ops 6).</li>
  <li><strong>Valorant (Riot UE4):</strong> <code>0.07°</code> per count—the steepest unit scale of the four.</li>
</ul>
<p>From those constants, exact cross-engine formulas fall right out: multiply Quake sensitivity by <code>3.3333</code> for Call of Duty MW4 or by <code>0.3143</code> for Valorant; multiply XDefiant's slider by <code>0.1818</code> for MW4 or by <code>0.01714</code> for Valorant; and divide MW4 sensitivity by <code>10.6061</code> to land directly on Valorant. You can verify any pair instantaneously in the <a href="/">sensitivity converter</a>.</p>

<h2>Should You Keep Identical cm/360° Between MW4 and Valorant?</h2>
<p>Exact mathematical parity is always the right starting point, yet arena mechanics and tactical bomb-defusal mechanics stress different muscle groups. Quake lightning-gun duels, rocket-jump flicks, and XDefiant slide-cancel gunfights reward swift <code>25–35 cm/360°</code> arcs because opponents cross huge visual angles in fractions of a second. Call of Duty MW4's fast respawn cadence and aggressive movement tech fit right inside that same <code>30–38 cm/360°</code> tracking window.</p>
<p>Valorant flips the priority. Crosshair placement covers narrow choke points, movement speed is heavily capped, and a single Vandal bullet ends the exchange. Players who import a blazing <code>26 cm/360°</code> Quake setup straight into Valorant often struggle with micro-jitter on long A-site holds. If you alternate between MW4 and Valorant weekly, either lock a shared <code>38–42 cm/360°</code> middle ground or apply a deliberate <code>15%–20%</code> slowdown exclusively in Valorant—and validate whichever bracket feels cleaner inside the <a href="/sens-finder/">sensitivity finder</a>.</p>

<h2>Multi-Engine Sensitivity Table at 800 DPI and 1600 DPI</h2>
<p>Every row below represents an identical physical 360-degree turn distance across all four engines, shown for both 800 DPI and 1600 DPI hardware baselines.</p>
<table>
  <thead>
    <tr>
      <th>cm/360°</th>
      <th>Quake (800 / 1600)</th>
      <th>XDefiant (800 / 1600)</th>
      <th>CoD MW4 (800 / 1600)</th>
      <th>Valorant (800 / 1600)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>25.0 cm</td>
      <td><code>2.078</code> / <code>1.039</code></td>
      <td><code>38.1</code> / <code>19.1</code></td>
      <td><code>6.93</code> / <code>3.46</code></td>
      <td><code>0.653</code> / <code>0.327</code></td>
    </tr>
    <tr>
      <td>30.0 cm</td>
      <td><code>1.732</code> / <code>0.866</code></td>
      <td><code>31.8</code> / <code>15.9</code></td>
      <td><code>5.77</code> / <code>2.89</code></td>
      <td><code>0.544</code> / <code>0.272</code></td>
    </tr>
    <tr>
      <td>35.0 cm</td>
      <td><code>1.484</code> / <code>0.742</code></td>
      <td><code>27.2</code> / <code>13.6</code></td>
      <td><code>4.95</code> / <code>2.47</code></td>
      <td><code>0.467</code> / <code>0.233</code></td>
    </tr>
    <tr>
      <td>40.0 cm</td>
      <td><code>1.299</code> / <code>0.649</code></td>
      <td><code>23.8</code> / <code>11.9</code></td>
      <td><code>4.33</code> / <code>2.16</code></td>
      <td><code>0.408</code> / <code>0.204</code></td>
    </tr>
    <tr>
      <td>45.0 cm</td>
      <td><code>1.155</code> / <code>0.577</code></td>
      <td><code>21.2</code> / <code>10.6</code></td>
      <td><code>3.85</code> / <code>1.92</code></td>
      <td><code>0.363</code> / <code>0.181</code></td>
    </tr>
    <tr>
      <td>50.0 cm</td>
      <td><code>1.039</code> / <code>0.520</code></td>
      <td><code>19.1</code> / <code>9.5</code></td>
      <td><code>3.46</code> / <code>1.73</code></td>
      <td><code>0.327</code> / <code>0.163</code></td>
    </tr>
  </tbody>
</table>

<h2>CoD Monitor Distance Coefficient and ADS Transition Timing</h2>
<p>Call of Duty MW4 includes three crucial ADS controls that determine whether zoomed aim feels coherent with Valorant and Quake:</p>
<ol>
  <li><strong>ADS Sensitivity Type — Relative:</strong> Always pick <code>Relative</code> over <code>Legacy</code>. Relative mode scales sensitivity mathematically by focal distance rather than applying arbitrary optic curves.</li>
  <li><strong>Monitor Distance Coefficient:</strong> Setting <code>0.00</code> locks pure 0% center-reticle focal parity (ideal for smooth SMG tracking and matching Valorant's <code>1.0</code> scoped feel on Operator/Marshal zooms via the <a href="/ads/">ADS sensitivity calculator</a>). Leaving the IW default at <code>1.33</code> preserves faster flick speed toward screen edges on 16:9 displays.</li>
  <li><strong>ADS Sensitivity Transition Timing — Instant:</strong> Avoid <code>Gradual</code>, which ramps sensitivity smoothly throughout the weapon-raise animation and causes inconsistent early flicks while snapping onto targets.</li>
</ol>

<h2>Eliminating Raw Input Bottlenecks on High-Polling Mice</h2>
<p>Arena FPS veterans often experiment with custom mouse acceleration curves (such as <code>cl_mouseAccel</code> in Quake or RawAccel drivers). If you disable acceleration when entering Valorant or MW4, make sure your flat baseline matches the unaccelerated curve rather than your peak flick speed. In MW4, set <code>ADS Field of View</code> to <code>Affected</code> alongside a <code>103–115</code> horizontal FOV so visual recoil stays tame—compare how that framing stacks up against Valorant's fixed <code>103°</code> horizontal FOV in the <a href="/fov-converter/">FOV converter</a>. Finally, confirm your hardware CPI accuracy through the <a href="/dpi/">DPI guide</a> so 1600 DPI polling stays crisp across every engine.</p>`
  },
  {
    "slug": "convert-dayz-and-arma-reforger-sensitivity-to-tarkov-and-gray-zone",
    "title": "Convert DayZ and Arma Reforger Sens to Tarkov and GZW",
    "excerpt": "Align Enfusion mouse input, free-look ratios, and weapon inertia from DayZ and Arma Reforger with Escape from Tarkov and Gray Zone Warfare.",
    "date": "Oct 19, 2026",
    "updated": "2026-12-14",
    "readTime": "6 min read",
    "category": "Guide",
    "image": "/blog/124_convert-dayz-and-arma-reforger-sensitivity-to-tarkov-and-gray-zone.webp",
    "summary": "Converting mouse sensitivity from Bohemia's Enfusion titles (DayZ and Arma Reforger) into Escape from Tarkov and Gray Zone Warfare requires stripping input smoothing, zeroing aiming deadzones, and matching unencumbered hipfire turn distance first. From there, calibrating Picture-in-Picture LPVO scopes and accounting for Tarkov's armor turn-speed penalties keeps point-firing and magnified engagements consistent across all four tactical sims.",
    "faqs": [
      {
        "q": "Why does Arma Reforger feel floaty compared to Escape from Tarkov or Gray Zone Warfare?",
        "a": "Arma Reforger enables weapon aiming deadzone and subtle camera inertia by default so your rifle shifts slightly inside the viewport before the camera rotates. Reducing Aiming Deadzone to zero and turning off mouse smoothing aligns Reforger's center-screen pivot with Tarkov and Gray Zone Warfare."
      },
      {
        "q": "Should Free-Look sensitivity match hipfire sensitivity in DayZ and Arma Reforger?",
        "a": "Many mil-sim players intentionally run Free-Look (Alt head-turn) 20% to 35% faster than weapon-ready hipfire so they can scan tree lines while sprinting without disturbing their rifle aim. Always convert from your weapon-ready hipfire value, never your boosted Free-Look slider."
      },
      {
        "q": "How do Picture-in-Picture scopes affect sensitivity conversion in Tarkov and Gray Zone Warfare?",
        "a": "Dual-render PiP scopes magnify the image inside the optic glass while keeping peripheral FOV unchanged, which makes the outer screen appear to pan faster than the reticle inside the lens. Calibrating ADS to match the magnified center reticle via 0% focal matching keeps 1x and 6x micro-adjustments predictable."
      }
    ],
    "content": `<h2>Why Mil-Sim Engines Feel Inconsistent Across Titles</h2>
<p>Tactical military simulators rarely deliver the sterile, instantaneous camera rotation of an arena shooter. When transitioning from Bohemia Interactive's Enfusion ecosystem (<strong>DayZ</strong> and <strong>Arma Reforger</strong>) into Battlestate's Unity-based <strong>Escape from Tarkov</strong> or Madfinger's Unreal Engine 5 extraction shooter <strong>Gray Zone Warfare</strong>, four different base yaw scales collide with weapon inertia, aiming deadzones, and gear-weight turn penalties.</p>
<p>To build a clean cross-sim profile, always anchor your math to <strong>unencumbered, standing hipfire turn distance</strong> before layering optics or armor loadouts on top:</p>
<ul>
  <li><strong>DayZ (Enfusion):</strong> Base yaw of approximately <code>0.179°</code> per count on its normalized 0–1 aim slider.</li>
  <li><strong>Arma Reforger (Enfusion 2):</strong> Base look scale of approximately <code>0.045°</code> per count on its default <code>1.0</code> mouse sensitivity slider.</li>
  <li><strong>Escape from Tarkov (Unity):</strong> Unencumbered hipfire yaw of <code>0.125°</code> per count (before helmet, rig, and plate-carrier turn modifiers).</li>
  <li><strong>Gray Zone Warfare (UE5):</strong> Base look yaw of approximately <code>0.02857°</code> per count, where a <code>1.00</code> setting at 800 DPI lands right on <code>40.0 cm/360°</code>.</li>
</ul>
<p>Enter your current source figure into the <a href="/">sensitivity converter</a> to calculate exact decimal targets without guessing between slider ticks.</p>

<h2>Stripping Smoothing and Aligning Free-Look in Enfusion</h2>
<p>Before measuring anything in DayZ or Arma Reforger, remove non-linear camera filters that prevent one-to-one hand translation:</p>
<ol>
  <li><strong>Kill Mouse Smoothing in DayZ:</strong> Open your profile configuration inside <code>Documents\\DayZ\\</code> (look for <code>mouseSmoothing</code> in your user profile file) and verify that smoothing is set to <code>0</code>. Even minor smoothing introduces velocity lag during rapid 90-degree room clears.</li>
  <li><strong>Zero Out Aiming Deadzone in Arma Reforger:</strong> In Gameplay and Controls settings, drag <code>Aiming Deadzone</code> to <code>0%</code> if you want Reforger's barrel pivot to mirror the center-locked behavior of Tarkov and Gray Zone Warfare.</li>
  <li><strong>Decouple Free-Look From Rifle Aim:</strong> Both DayZ and Reforger expose separate multipliers for Alt Free-Look versus shouldered camera movement. Keep your weapon-ready hipfire synced to your Tarkov and GZW baseline, and only boost Free-Look independently if you want quicker flank checks while sprinting across open fields.</li>
</ol>

<h2>Mil-Sim Hipfire Conversion Table (800 DPI &amp; 1600 DPI)</h2>
<p>The conversion table below aligns unencumbered standing turn arcs from <code>30 cm/360°</code> through <code>50 cm/360°</code> across all four simulators at both 800 DPI and 1600 DPI.</p>
<table>
  <thead>
    <tr>
      <th>Baseline cm/360°</th>
      <th>DayZ (800 / 1600)</th>
      <th>Arma Reforger (800 / 1600)</th>
      <th>Tarkov Base (800 / 1600)</th>
      <th>Gray Zone Warfare (800 / 1600)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>30.0 cm</td>
      <td><code>0.213</code> / <code>0.106</code></td>
      <td><code>0.847</code> / <code>0.423</code></td>
      <td><code>0.305</code> / <code>0.152</code></td>
      <td><code>1.33</code> / <code>0.67</code></td>
    </tr>
    <tr>
      <td>35.0 cm</td>
      <td><code>0.182</code> / <code>0.091</code></td>
      <td><code>0.726</code> / <code>0.363</code></td>
      <td><code>0.261</code> / <code>0.131</code></td>
      <td><code>1.14</code> / <code>0.57</code></td>
    </tr>
    <tr>
      <td>40.0 cm</td>
      <td><code>0.160</code> / <code>0.080</code></td>
      <td><code>0.635</code> / <code>0.318</code></td>
      <td><code>0.229</code> / <code>0.114</code></td>
      <td><code>1.00</code> / <code>0.50</code></td>
    </tr>
    <tr>
      <td>45.0 cm</td>
      <td><code>0.142</code> / <code>0.071</code></td>
      <td><code>0.564</code> / <code>0.282</code></td>
      <td><code>0.203</code> / <code>0.102</code></td>
      <td><code>0.89</code> / <code>0.44</code></td>
    </tr>
    <tr>
      <td>50.0 cm</td>
      <td><code>0.128</code> / <code>0.064</code></td>
      <td><code>0.508</code> / <code>0.254</code></td>
      <td><code>0.183</code> / <code>0.091</code></td>
      <td><code>0.80</code> / <code>0.40</code></td>
    </tr>
  </tbody>
</table>

<h2>Handling Weapon Weight, Turn Penalties, and PiP Scopes</h2>
<p>Unlike competitive arena shooters, extraction sims deliberately alter turn velocity based on gear loadouts and dual-render optics:</p>
<ul>
  <li><strong>Escape from Tarkov Armor Modifiers:</strong> Heavy ballistic plates, helmets, and bulky tactical rigs apply cumulative turn-speed debuffs ranging from <code>-4%</code> to <code>-18%</code>. If you run mid-tier armored kits almost every raid (roughly <code>-9%</code> combined penalty), bumping your Tarkov hipfire slider by <code>+10%</code> above the unencumbered table value brings your live raid swipe right back onto your DayZ and Gray Zone baseline.</li>
  <li><strong>Picture-in-Picture (PiP) LPVO Optics:</strong> Arma Reforger, Tarkov, and Gray Zone Warfare all render variable-power optics (such as 1–6× Vudu and Razor scopes) inside a secondary camera lens while preserving peripheral FOV outside the scope ring. Because your eyes still see unmagnified surroundings moving around the bezel, naive ADS multipliers feel sluggish at 6× and twitchy at 1×. Tune per-magnification velocity with the <a href="/ads/">ADS sensitivity calculator</a> and verify vertical FOV parity (for example, matching Tarkov's <code>63°–70° VFOV</code> with GZW's horizontal FOV) via the <a href="/fov-converter/">FOV converter</a>.</li>
</ul>

<h2>Field Verification Routine for Extraction Shooters</h2>
<p>Because Enfusion and UE5 extraction titles periodically adjust camera curves during major engine patches, validate your settings with a quick three-minute desk check rather than trusting menu labels blindly. Confirm your mouse sensor's actual count output using the <a href="/dpi/">DPI guide</a>, load naked into Tarkov's Hideout and Gray Zone Warfare's Forward Operating Base to check a clean 180-degree corner snap against a fixed wall post, and fine-tune your personal <code>38–46 cm/360°</code> point-fire sweet spot using the <a href="/sens-finder/">sensitivity finder</a>.</p>`
  }
];
