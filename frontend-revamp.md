Frontend revamp brief: {{ACADEMY_NAME}} (computer academy)

Hand this whole file to the coding agent. Read all of it before writing code. Goal in one line: a Gen Z, clean-but-vibey academy website that feels like using an iPhone or a Mac, built from liquid glass, springy motion and great type. A visitor should think "oh god, this is sexy" within three seconds, then still find the fees and the enroll button within ten.

0. Project variables (detect from the repo, otherwise ask once, then move on)
ACADEMY_NAME: read it from the existing site / logo
Courses, fees, batch timings, contact details, enroll endpoint: keep whatever the current site already has
Logo and brand colors: keep the logo; the palette below is the default if no brand palette exists
Audience: school/college students (15–25), career switchers, parents (secondary)
Primary jobs of the site: (1) book a free demo class, (2) understand courses and fees fast, (3) trust the academy
1. Step zero: audit before you build

This is a revamp of the UI layer, not a content rewrite.

Inspect the existing repo: framework, routing, data sources, forms/APIs, analytics, SEO tags.
Keep the framework if it is already React-based (Next.js, Vite+React). If it is plain HTML/PHP/WordPress, build a Next.js app and port content over.
Preserve every route, form endpoint, meta tag and piece of real content. Do not break URLs.
Move all copy and data into one typed file, src/content/site.ts, so the owner can edit text without touching components.
Never invent facts. No fake placement percentages, fake student counts, fake testimonials, fake logos, fake discounts, fake "only 3 seats left". Where real data is missing, put an obvious TODO(owner) placeholder in site.ts and list all of them in your final report.
2. The concept: the website is an operating system

Apple's liquid glass looks best when it floats over a vivid wallpaper, and a computer academy has a natural metaphor for that: the site behaves like a desktop.

The page sits on a living wallpaper. Content lives in glass windows, sheets and widgets.
Navigation is a macOS Dock that magnifies under the cursor (on phones: an iOS-style floating tab bar).
Courses are app icons in a Launchpad grid. Tapping one expands it into a window, the way an iOS app opens.
Search is Spotlight (⌘K / Ctrl K).
Student projects open in Quick Look. Testimonials look like an iMessage thread. Notifications use iOS-style banners.

Palette story: the translucent iMac G3 (Bondi blue, strawberry, grape, tangerine, lime) reimagined as liquid glass. Each course gets one "flavor" colour, like the G3 shells. That is the identity; it keeps the look from being the generic purple-gradient AI-startup page.

Spend boldness in two places only

The hero desktop (draggable windows + magnifying Dock + one page-load sequence).
The Launchpad-to-window course interaction.

Everything else stays calm, disciplined and fast. Cut anything decorative that does not help someone understand or act.

3. Avoid these tells (they make a page look generated)
A tracked-out ALL-CAPS eyebrow label above every heading
Accenting a single word of a headline in italic or gradient
Numbered markers (01 / 02 / 03) on things that are not a real sequence (the 90-day roadmap IS a sequence, so numbers are fine there)
Meta strings joined with middle dots ("A · B · C") and "→" appended to every button
Monospace for small labels (mono is only for code inside code windows)
Fade-and-slide-up on every section and a hover-lift on every card
Identical rounded cards, one radius everywhere, the same grey shadow under all of them
Purple-to-pink gradient washes used as decoration
Stock photos of people pointing at laptops

Instead: vary card size and radius by hierarchy, use concentric corners (inner radius = outer radius minus padding), and let motion answer the user's actions (dragging, opening, pressing, typing).

4. Stack and libraries

Core

bash
npx create-next-app@latest academy --ts --tailwind --app --eslint --src-dir --import-alias "@/*"
cd academy

# motion + smooth scroll
npm i motion lenis

# UI primitives, sheets, command palette, toasts
npm i @radix-ui/react-accordion @radix-ui/react-tabs @radix-ui/react-dialog @radix-ui/react-tooltip
npm i vaul cmdk sonner next-themes

# forms
npm i react-hook-form zod @hookform/resolvers

# carousel, icons, utils, tiny confetti
npm i embla-carousel-react lucide-react clsx tailwind-merge canvas-confetti
Tailwind CSS v4 (CSS-first config via @theme in globals.css)
motion (the successor to Framer Motion): import { motion } from "motion/react". Springs, drag, layoutId shared-element transitions, useScroll, useTransform.
lenis: buttery inertia scrolling. Disable for reduced-motion users.
vaul: iOS-style bottom sheets (enroll form on mobile).
cmdk: Spotlight-style command palette.
sonner: iOS-notification-style toasts.
next-themes: day/night mode (the wallpaper changes like macOS dynamic wallpapers).
lucide-react: SF-Symbols-like line icons.

Optional, only if the performance budget allows (section 13)

bash
npm i three @react-three/fiber @react-three/drei   # one 3D glass object, closing section only
npm i gsap @gsap/react                              # SplitText / ScrollTrigger if Motion is not enough (GSAP plugins are free)
npm i lottie-react                                  # tiny success animations

Check peer-dependency compatibility with the installed React and Next versions before installing, and use current stable releases.

5. Design tokens
Palette (named, deliberate)
Name	Hex	Role
Bondi	#14B8E6	Primary wallpaper colour, primary actions
Grape	#6D4AFF	Wallpaper depth, focus rings
Strawberry	#FF4F7B	Warm glow, highlights
Tangerine	#FF9A3D	Courses scene, badges
Ink	#0B0C1F	Text on light, night-mode base
Frost	#F5F7FF	Day-mode surfaces

Functional only: Lime #7BE05A (success, "build passed" in code windows).

Course flavors: assign one of Bondi / Grape / Strawberry / Tangerine / Lime to each course icon and keep that colour for the course everywhere (icon, window accent, filter chip).

Wallpaper
One fixed layer behind everything: 4–5 large blurred radial-gradient blobs drifting very slowly (CSS transform keyframes, 40–60 s loops), plus a 4–6% film-grain overlay (SVG feTurbulence as a data-URI, mix-blend-mode: overlay).
Scroll-linked scenes: keep 3 pre-built wallpaper layers (hero: Bondi/Grape, courses: Tangerine/Strawberry, closing: Grape/Bondi/Ink) and crossfade their opacity with useScroll + useTransform. Do not animate filter: hue-rotate on a full-screen layer.
Day mode: bright, saturated, white text on deep wallpaper areas, glass tinted white.
Night mode: Ink base with Grape and Bondi glows, glass tinted with a faint cool white.
Type
Display: Bricolage Grotesque (variable: wght, wdth, opsz). Load the wdth and opsz axes via next/font/google. Its width axis powers the headline effect in section 7.
Body/UI: the Apple system stack first so Apple devices render real SF Pro, Inter as fallback elsewhere: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif.
Mono: Geist Mono, used only inside code windows.
Scale: h1 clamp(2.75rem, 1rem + 8vw, 7.5rem), line-height 0.95, letter-spacing -0.03em. Body 17px / 1.5. Max line length 65ch. Sentence case everywhere, no all-caps.
Shape, space, motion
Radii: window 28px, nested card 20px, button/pill full, input 14px. Enable corner-shape: squircle where supported (progressive enhancement), otherwise plain border-radius.
Spacing: 4px base, generous (sections 96–160px vertical on desktop).
Springs: { type: "spring", stiffness: 260, damping: 28, mass: 0.9 } default; stiffness: 140, damping: 22 for large soft movements.
Easings: iOS sheet cubic-bezier(0.32, 0.72, 0, 1); expo-out cubic-bezier(0.16, 1, 0.3, 1).
Press feedback: scale(0.97) on pointer-down for every button and tappable card.

globals.css starting point:

css
@import "tailwindcss";

@theme {
  --font-display: var(--font-bricolage), ui-sans-serif, system-ui;
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", var(--font-inter), system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, "SF Mono", monospace;

  --color-bondi: #14b8e6;
  --color-grape: #6d4aff;
  --color-strawberry: #ff4f7b;
  --color-tangerine: #ff9a3d;
  --color-lime: #7be05a;
  --color-ink: #0b0c1f;
  --color-frost: #f5f7ff;

  --ease-ios: cubic-bezier(0.32, 0.72, 0, 1);
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
}
6. Liquid glass spec

Layers of the material, from back to front: backdrop blur and saturation, translucent gradient tint, a gradient hairline border that is brighter at the top-left and bottom-right edges, an inner top highlight, a soft outer shadow, and a specular glow that follows the pointer.

css
@layer components {
  .glass {
    position: relative;
    isolation: isolate;
    border-radius: 28px;
    background: linear-gradient(135deg, rgb(255 255 255 / .16), rgb(255 255 255 / .05));
    backdrop-filter: blur(24px) saturate(180%);
    -webkit-backdrop-filter: blur(24px) saturate(180%);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / .38),
      inset 0 -1px 0 rgb(255 255 255 / .06),
      inset 0 0 28px rgb(255 255 255 / .05),
      0 12px 40px rgb(8 10 40 / .28);
  }
  /* gradient hairline border */
  .glass::before {
    content: "";
    position: absolute; inset: 0; border-radius: inherit; padding: 1px;
    background: linear-gradient(160deg, rgb(255 255 255 / .6), rgb(255 255 255 / .06) 40%, rgb(255 255 255 / .03) 60%, rgb(255 255 255 / .4));
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }
  /* pointer-tracked specular highlight: this is the material reacting to light */
  .glass::after {
    content: "";
    position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
    background: radial-gradient(260px circle at var(--mx, 50%) var(--my, 0%), rgb(255 255 255 / .2), transparent 60%);
    opacity: 0;
    transition: opacity .35s var(--ease-ios);
  }
  .glass:hover::after { opacity: 1; }
}

A tiny usePointerGlow hook sets --mx / --my (in px, from getBoundingClientRect) on pointermove, throttled with requestAnimationFrame.

True refraction (progressive enhancement, Chromium only): an inline SVG filter with feTurbulence + feDisplacementMap used as backdrop-filter: url(#liquid) bends the content behind the glass. Wrap it in @supports (backdrop-filter: url(#x)) and fall back to the blur recipe above on Safari and Firefox. Use it on 1–2 hero elements only (the Dock and the main window).

Rules

Never nest glass in glass. A child with its own backdrop-filter inside a glass parent will not blur correctly. Inner elements use flat translucent fills.
Text never sits directly on raw glass: add an inner tint layer so contrast stays at WCAG AA over the brightest and darkest parts of the wallpaper. Test both.
Budget: at most 4 simultaneous backdrop-filter surfaces in the mobile viewport, 8 on desktop. Beyond that, use flat tinted surfaces.
Honor prefers-reduced-transparency (where supported) and prefers-contrast: more by swapping glass for solid tinted surfaces.
7. Text effects (pick these, do not add more)
Variable-font proximity headline (hero h1): each letter's wght (400→800) and wdth (85→100) rises as the pointer gets near it. Only for (pointer: fine) and no reduced motion; touch devices show a static, perfectly set headline. Split by word first, then letters, so line breaks stay natural, and keep an aria-label with the full text.
tsx
"use client";
import { useEffect, useRef } from "react";

export function ProximityText({ text }: { text: string }) {
  const root = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = root.current!;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-l]"));
    const ok = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
    if (!ok) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        for (const l of letters) {
          const r = l.getBoundingClientRect(); // cache centers on resize/scroll if this shows up in profiling
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          const t = Math.max(0, 1 - d / 220);
          l.style.fontVariationSettings = `"wght" ${400 + t * 400}, "wdth" ${85 + t * 15}`;
        }
      });
    };
    addEventListener("pointermove", onMove);
    return () => { removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <h1 ref={root} aria-label={text} className="font-display">
      {text.split(" ").map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap">
          {w.split("").map((c, i) => (
            <span key={i} data-l aria-hidden="true" className="inline-block">{c}</span>
          ))}
          {" "}
        </span>
      ))}
    </h1>
  );
}
Live typing in code windows: types once, runs, prints a green "build passed" line. Not an infinite loop.
Scroll-linked word highlight on the one big statement paragraph (words go from 25% to 100% opacity as you scroll through it, Apple-product-page style).
Scramble-decode on the Spotlight results and course names when they appear (80–300 ms, then settle).
Gradient sheen on the primary CTA label only, passing once on load and on hover.

No other text effects. Restraint is what makes these land.

8. Imagery and assets (relevant to a computer academy)

Build UI instead of screenshotting it. Code editors, terminals, widgets, the Dock, iMessage bubbles and course windows are all HTML/CSS/SVG. They stay razor sharp, weigh almost nothing and can be animated.

Course icons: iOS-style squircle app icons, each in its flavor colour: translucent gradient body, inner highlight, a simple glyph (</> for web, a node graph for AI, a shield for cybersecurity, a snake-like loop for Python, a phone for app dev, a pencil-and-grid for UI/UX, a joystick for game dev, a bracket-cloud for cloud/DevOps, a smiling laptop for kids' coding). Draw them as SVG; do not use emoji.

Photography and renders: where the academy has real photos (classroom, labs, students, events, certificates), use those first, with a consistent grade: slight contrast lift, a soft Bondi/Grape tint in the shadows, and rounded concentric corners. Fill gaps with generated or licensed images that are specific to computing:

Hero/closing 3D object: "A translucent glass microchip floating over a dark navy surface, thin circuit traces glowing Bondi blue inside the glass, soft grape rim light, shallow depth of field, photorealistic 3D render, no text"
"Macro shot of a mechanical keyboard with translucent keycaps and cyan underglow reflecting on a glass desk, cinematic, shallow depth of field, no people"
"Motherboard traces and CPU socket, extreme close-up, cool cyan and magenta lighting, bokeh, no text"
"A bright, modern computer lab with students working at monitors, candid, natural light, shallow depth of field" (replace with real photos of the academy when available)
"Abstract neural network made of glass nodes joined by thin light threads, dark background, depth of field" (AI/ML course)

Sources if no generator is available: Unsplash / Pexels (keywords: mechanical keyboard, circuit board macro, server room, code on screen, computer lab, programming workspace), Sketchfab/Poly Pizza (CC-licensed 3D models), Spline community scenes. Check licences and add images.unsplash.com to next.config remotePatterns only if hot-linking during development; ship local files.

Delivery: next/image, AVIF/WebP, correct sizes, blur placeholders, priority only on the hero image, meaningful alt text. No autoplay video.

9. Page architecture

Single-page flow on /, plus /courses/[slug], /about, /contact. Reuse the same window/sheet components on the inner pages.

9.1 Boot + hero ("the desktop")
DESKTOP >= 1024
+--------------------------------------------------------------------------+
| (logo) {{ACADEMY}}   Courses  Projects  Mentors  Fees   Search  Cmd K  [Book a demo] |  <- slim glass menu bar
|                                                                          |
|   Stop watching tutorials.            +-- o o o  first-app.py ---------+ |
|   Build the thing.                    | def build(idea):               | |
|   (proximity variable-font h1)        |     return ship(idea)          | |
|                                       | > build passed in 3 weeks      | |
|   Mentor-led web, AI, Python and      +--------------------------------+ |
|   cybersecurity courses.                    +-- Next batch ---+ (widget) |
|   [Book a free demo class] [See courses]    +-----------------+          |
|                                                                          |
|          (   Dock: magnifying course icons + Home + Search   )          |
+--------------------------------------------------------------------------+
MOBILE
+----------------------+
| {{ACADEMY}}     Cmd  |
| Stop watching        |
| tutorials. Build     |
| the thing.           |
| [Book a free demo]   |
| [ editor window ]    |
|  ( floating tab bar )|
+----------------------+
Page-load sequence (the one orchestrated moment, about 1.6 s, skippable by any input): wallpaper fades from dark to its scene, the menu bar drops in, the headline resolves, the editor window springs in from slightly below, types its code and prints "build passed", the Dock rises. Never replay on route changes.
Windows are draggable (motion drag, dragMomentum={false}, constrained to the hero, raise to front on pointer-down). Traffic-light buttons work: red closes (the window can be reopened from the Dock), yellow minimizes into the Dock with a scale-to-target spring.
Dock: distance-based magnification (56px → 92px) with useMotionValue + useTransform + useSpring; tooltip labels; active dot under the current section. Desktop only. On mobile use an iOS-style floating tab bar (4–5 items) with no magnification.
tsx
"use client";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

type DockItem = { href: string; label: string; icon: React.ReactNode };

function DockIcon({ mouseX, children }: { mouseX: MotionValue<number>; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const distance = useTransform(mouseX, (x) => {
    const b = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return x - b.x - b.width / 2;
  });
  const size = useSpring(useTransform(distance, [-140, 0, 140], [56, 92, 56]), { stiffness: 380, damping: 28, mass: 0.4 });
  return <motion.div ref={ref} style={{ width: size, height: size }}>{children}</motion.div>;
}

export function Dock({ items }: { items: DockItem[] }) {
  const mouseX = useMotionValue(Infinity);
  return (
    <motion.nav
      onPointerMove={(e) => mouseX.set(e.clientX)}
      onPointerLeave={() => mouseX.set(Infinity)}
      className="glass fixed inset-x-0 bottom-4 mx-auto flex w-fit items-end gap-3 px-3 pb-3 pt-2"
    >
      {items.map((it) => (
        <a key={it.href} href={it.href} aria-label={it.label}>
          <DockIcon mouseX={mouseX}>{it.icon}</DockIcon>
        </a>
      ))}
    </motion.nav>
  );
}
9.2 Proof strip

Real placement partners / certifications / affiliations as a slow marquee with edge fade masks. If none are available, skip this section instead of faking it.

9.3 Courses: "Launchpad" (signature interaction #2)
+--------------------------------------------------------+
|  [ All | Beginner | Career | Kids ]   (iOS segmented)   |
|                                                        |
|   (icon)   (icon)   (icon)   (icon)                    |
|   Web dev  AI & ML  Python   Cybersec                 |
|   (icon)   (icon)   (icon)   (icon)                    |
|   App dev  UI/UX    Cloud    Kids coding               |
+--------------------------------------------------------+
Squircle icons float over the wallpaper with name labels beneath (like a home screen). Filtering is a segmented control with a sliding thumb (layoutId).
Tap an icon: it morphs into a glass window via shared-element layoutId, with the wallpaper dimming behind. The window shows duration, who it is for, tools/tech (as small chips), syllabus accordion, fee/next batch if known, and the buttons "Book a free demo class" and "Download syllabus".
Close with the red dot, Esc, or a drag-down on mobile (vaul sheet on small screens).
9.4 "Your first 90 days" (pinned scroll story, real sequence so numbered steps are fine)

Left: sticky glass editor that types the code for the current step. Right: 4 steps scroll past. Each step progresses a small live preview in a second window (blank page → styled page → deployed link → portfolio). Implement with CSS position: sticky and useScroll({ target }); no heavy pinning library needed. Steps are placeholders; replace them with the academy's real curriculum.

9.5 Student projects: Quick Look

A coverflow-style carousel (Embla) of project cards (real thumbnails, student name, tech used). Select a card and press Space or tap to get a macOS Quick Look overlay: a larger window with the live link and a short description. Only real projects; if there are none yet, this section is deferred and listed as a TODO.

9.6 Mentors

Large portraits, glass name plates, one line about what each mentor has built or shipped. Static, calm, no hover gimmicks.

9.7 Student voices: iMessage thread

Real quotes only, shown as blue/grey chat bubbles. One motion: a typing-indicator bubble appears once when the section enters view, then the replies. If there are no real testimonials, omit the section.

9.8 Fees and batches

Segmented control (weekday / weekend / online if applicable). Clear glass cards: course, duration, fee, timings, what is included. No fake urgency or discounts. A comparison table on desktop that becomes a stacked list on mobile.

9.9 FAQ

Radix accordion with a spring height animation. Plain, honest answers (eligibility, laptop needed?, certificate?, refunds?, demo class).

9.10 Enroll and closing

Big calm glass slab with a short line and the form: name, phone, email, course select, preferred batch. Floating labels, inline validation with zod messages that explain how to fix the problem, loading state on the button, and success as an iOS-style banner (sonner) plus a very small confetti burst (canvas-confetti, once). Mobile: the same form in a vaul bottom sheet opened from every "Book a free demo class" button. Optional 3D: one slow-rotating glass chip here using @react-three/fiber + MeshTransmissionMaterial, lazy-loaded (next/dynamic, ssr: false), only on desktop with no reduced-motion and not saveData. Ship the HDR environment locally instead of the CDN preset.

9.11 Spotlight (global)

⌘K / Ctrl K (and a Search button in the menu bar and Dock) opens a glass command palette: search courses, fees, mentors, contact, theme toggle, "Book a demo". Results scramble-decode in.

9.12 Footer

Oversized academy wordmark, link groups, address/phone/map link, social links. Keep it quiet.

10. Motion choreography
One orchestrated load sequence (9.1). After that, motion is user-triggered (drag, press, open, type, scroll-linked wallpaper and the 90-day story) or draws attention to a single thing.
Sections do not fade-slide in one by one. Content is simply there; scroll reveals happen only in 9.4 and the highlighted paragraph.
Springs for anything physical (windows, dock, sheets). Tween with the iOS curve for opacity and colour.
Animate transform and opacity only. Add will-change only on elements currently moving.
Smooth scroll: Lenis with lerp: 0.1, disabled under reduced motion, and use native scroll inside windows that scroll.
Page transitions: the View Transitions API (cross-fade the glass windows) for route changes, with AnimatePresence as the fallback.
Day/night toggle: circular View Transition reveal from the toggle button.

Reduced motion: no drag-inertia, no typing animation (show final state), no parallax, no wallpaper drift. Layout and content identical.

11. Copy and voice

Plain, specific, friendly, a little cheeky, never cringe. Sentence case. Active voice. Buttons say exactly what happens.

Hero h1 (placeholder): "Stop watching tutorials. Build the thing."
Hero sub (placeholder, verify): "Mentor-led courses in web, AI, Python and cybersecurity. You leave with projects you can show."
Primary CTA: "Book a free demo class". Secondary: "See courses".
Form success: "Demo class booked. We'll text you the details." Form error: say what is wrong and how to fix it ("Phone number needs 10 digits").
Empty/failed states explain the next step; no jokes in errors.
Do not use hype words (revolutionary, world-class, next-gen) or invented statistics.
12. Suggested file structure
src/
  app/            layout.tsx, page.tsx, courses/[slug]/page.tsx, about/, contact/, globals.css
  components/
    glass/        Glass.tsx, GlassButton.tsx, Window.tsx, Sheet.tsx, SegmentedControl.tsx
    desktop/      Wallpaper.tsx, MenuBar.tsx, Dock.tsx, TabBar.tsx, Spotlight.tsx
    fx/           ProximityText.tsx, ScrambleText.tsx, TypedCode.tsx, SmoothScroll.tsx, Grain.tsx
    sections/     Hero, ProofStrip, Launchpad, NinetyDays, QuickLook, Mentors, Messages, Fees, Faq, Enroll, Footer
    three/        GlassChip.tsx (optional, lazy)
  content/        site.ts   <- all copy, courses, fees, TODO(owner) placeholders
  hooks/          usePointerGlow.ts, useReducedMotion.ts, useMediaQuery.ts
  lib/            motion.ts (spring + ease presets), cn.ts
public/img/       optimized local images
13. Performance, accessibility, SEO

Performance: LCP under 2.5 s on a mid-range Android over 4G; CLS under 0.05; first-load JS roughly 200 KB gzipped excluding lazy 3D; 60 fps while dragging windows and scrolling. Two font families, display: swap, preload the display font. Canvas dpr={[1, 1.75]}. Respect navigator.connection.saveData. Pause wallpaper animation when the tab is hidden.

Accessibility: semantic landmarks, real buttons and links, visible focus rings (Grape, 2px offset), full keyboard path (Tab through everything, Esc closes windows, arrow keys in the segmented control and carousel), aria-label on split text, 44px minimum touch targets, AA contrast on glass over both wallpaper extremes, nothing essential only available on hover, form fields with real labels.

SEO: keep existing titles/meta, add EducationalOrganization and Course JSON-LD, OG image (a rendered glass window with the academy name), squircle favicon and theme-color.

14. Build order
Audit, then tokens, fonts, wallpaper, Glass primitives (verify on both themes on a real phone).
Menu bar, Dock/tab bar, Spotlight.
Hero with the load sequence and draggable windows.
Launchpad and course windows (data from site.ts).
90-day story, fees, FAQ, enroll form wired to the existing endpoint.
Projects, mentors, messages (only with real content).
Polish: day/night, route transitions, reduced-motion pass, performance and accessibility pass.
Optional 3D chip.
15. Definition of done

Screenshot the site (Playwright or similar) at 390, 768 and 1440 px in both day and night mode, then critique your own work before reporting:

[ ] First 3 seconds: does the hero create a "wow" without blocking the CTA?
[ ] Can someone find fees and book a demo within 10 seconds on a phone?
[ ] Does it feel like iOS/macOS (spring physics, concentric radii, press feedback, glass that reacts to light) and not like a template?
[ ] None of the section 3 tells are present. Remove one decorative element you are fond of.
[ ] Text is readable on glass in every scene; keyboard-only run-through works; reduced-motion run-through works.
[ ] Lighthouse mobile: Performance 90+, Accessibility 95+, SEO 95+.
[ ] No fabricated facts anywhere.

Final report to the owner: what you kept from the old site, the list of TODO(owner) items (real photos, mentors, projects, testimonials, stats, partner logos), every assumption you made, and the commands to run and deploy.