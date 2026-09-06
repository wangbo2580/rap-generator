# Rap Generator Design QA

- Visual source of truth: `D:\AILHJH\ReqMiningSEO\2026\202609\2026-09-04\ship-design\selected-visual-user-confirmed.png`
- Implementation screenshot: `qa/home-desktop-final.png`
- Same-viewport comparison: `qa/home-desktop-comparison-final.webp`
- Desktop viewport: 1487 × 1058
- Mobile viewport: 390 × 844

## Visible comparison

The implementation preserves the locked composition: restrained cream canvas, navy editorial headline, orange primary action, one real friend-group image, an arched photo frame, and a lyric ribbon that shows Verse and Hook as the product proof. It avoids the rejected metallic, crowded, or generic SaaS-tool treatment.

The hero headline uses the locked two-line break and the responsive version becomes three lines on a narrow phone. The sample area uses only the verified MiniMax test outputs already approved for on-site listening; paid generation remains behind its release gates.

## Interaction and responsive checks

- Header navigation, primary CTA, mobile menu, pricing links, FAQ accordion, tool modes, lyric form, result editing, result copy feedback, and rap-name generation are interactive.
- Desktop and mobile screenshots show no horizontal overflow.
- P0 pages retain the same typography, colors, borders, spacing rhythm, and light music cues.
- Paid controls are visibly disabled; no false checkout, testimonials, or unverified provider output is presented.
- Local fixture-backed lyric generation returns a real API result in the browser; paid audio remains disabled.

## Iterations

1. Matched the approved hero with the provided rooftop and brand-mark assets.
2. Reduced headline scale and locked the desktop line break after visual comparison.
3. Kept the provider-dependent audio state locked and explicit.
4. Verified the mobile header, hero, menus, forms, and overflow at 390 px.

## 2026-09-06 first-fold refinement

- User reference: `C:\Users\WANGBO\AppData\Local\Temp\codex-clipboard-5e04d613-9bfb-4122-89f4-7fcb9634d36e.png` at 1920 x 1021 px.
- Homepage implementation: `http://localhost:3001/?qa=desktop-first-fold`, captured in the in-app browser at 1280 x 720 CSS px, DPR 1.25.
- Tool-page implementation: `http://localhost:3001/ai-rap-lyrics-generator?qa=compact-first-fold`, captured in the in-app browser at 1280 x 720 CSS px, DPR 1.25.
- Comparison method: the supplied screenshot and the live 1280 x 720 implementation were rendered side by side in one in-app-browser comparison view before final review.

The supplied reference exposed the bottom of the homepage example card below the fold. The revised desktop capture keeps the complete positioning statement, headline, supporting copy, free CTA, trust microcopy, use-case line, story image, prompt context, hook, and playable sample card inside the first viewport.

The revised tool-page capture keeps the page-specific title and explanation concise and exposes the primary form, starting mode, writing mode, and first task field in the first viewport. The tool is no longer displaced by an oversized introduction.

### Theme and hierarchy

- Retained the approved warm editorial rap direction; no unrelated metal or rock styling was added.
- Added a restrained stage-microphone icon to the primary CTA.
- Added a small waveform icon to the generated-rap label.
- Kept the existing beat-bar mark as the recurring product signature.
- Reduced announcement, header, hero spacing, image height, and sample-card height without removing product evidence.
- Reduced shared tool-page hero and direct-form spacing while preserving readable labels and touch targets.

### Responsive review

- Desktop 1280 x 720: primary homepage information and complete example card fit without scrolling.
- Desktop 1280 x 720 tool page: core tool begins and the primary task field is visible without scrolling.
- Narrow 910 x 794: content follows a single-column reading order; the value proposition and CTA remain visible first, while the richer example continues below because forcing both columns into that width would damage readability.
- Mobile rules retain full-width CTA, single-column form fields, and compact header spacing.

### Functional checks

- Homepage CTA navigates to `#studio`.
- Featured sample changes from Play to Pause and can be paused again.
- Production check passed: TypeScript, 22 tests, and Next.js production build.

### Issue log

- P0: none
- P1: none
- P2: none
- P3: none

## 2026-09-06 homepage second-pass review

- Source visual truth: `C:\Users\WANGBO\AppData\Local\Temp\codex-clipboard-0092b694-5a90-4042-b23c-bfc14836d87c.png`
- Source pixels and CSS target: 1920 x 1021 px at the supplied desktop state.
- Implementation route: `http://localhost:3001/?qa=second-pass`
- Implementation capture: in-app-browser session capture at 1920 x 1021 CSS px, DPR 1.25; the browser capture is session evidence and is not persisted as a workspace file.
- Comparison state: signed-out homepage, top of page, no consent overlay.
- Comparison method: the source and implementation were rendered together in one 1920 x 1021 side-by-side comparison view.

### Earlier findings and fixes

- [P1] The persistent top strip looked like a non-dismissible notice. Removed it from the global header and moved the same message beside the homepage CTA as a small music-note promise.
- [P1] Vertically centering a fixed viewport-height hero created a large empty band and pushed the lyric/audio card below the visible fold. Removed the viewport-height centering contract and reduced the hero, image, and card dimensions.
- [P2] The prior live deployment did not show the microphone and waveform cues because the Worker deployment reused an old `.open-next` artifact. The local implementation visibly contains microphone, music-note, beat-mark, and waveform cues; the next release must run `build:worker` before deploy.
- [P2] The rooftop group photo did not explain the product well enough. Replaced it with a generated editorial home-studio scene of friends writing and performing a playful rap together.

### Post-fix evidence

- At 1920 x 1021 the full homepage proposition, CTA, moved promise, use-case line, complete hero image, prompt context, hook, and playable audio card are visible without scrolling.
- Follow-up [P2]: the first compact pass exposed the heading and form from the second section inside the first viewport, making the homepage feel over-compressed. The desktop hero now uses `min-height: calc(100svh - 80px)` and reserves the complete first viewport for the hero only; the next section begins after the first scroll.
- The hero content was enlarged from the compact pass while keeping its full image and audio card safely inside the 1920 x 1021 viewport.
- At 390 x 844 the hierarchy remains readable: brand and navigation, headline, explanation, full-width CTA, moved promise, and the top of the new image appear in logical order without horizontal overflow.
- Homepage CTA and sample player were previously interaction-tested; this pass introduced no behavior changes to either control.
- Browser console review at the final desktop state returned no warnings or errors.

### Required fidelity surfaces

- Fonts and typography: approved Fraunces/Manrope system retained; headline scale and wrapping remain readable at desktop and mobile.
- Spacing and layout rhythm: top notification and artificial mid-page gap removed; desktop hero height follows the viewport minus the header, while narrower layouts remain content-driven; the audio card clears the desktop fold and the next section no longer leaks into it.
- Colors and visual tokens: existing cream, navy, orange, and sage tokens retained; new music cues use existing orange/navy semantics.
- Image quality and asset fidelity: new 1672 x 941 generated photograph is saved as an optimized 219 KB JPEG and crops cleanly inside the arch at desktop and mobile.
- Copy and content: the removed strip's message is preserved verbatim in the CTA context; the lead paragraph avoids repeating the same promise.
- Focused-region evidence: the direct 1920 x 1021 capture was reviewed at readable scale for the CTA/promise cluster and lyric/audio card, so no separate crop was required.

### Remaining findings

- P0: none
- P1: none
- P2: none
- P3: none

final result: passed
