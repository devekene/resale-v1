# Motion and interaction

Motion should show a cause, carry an object across a transition, or acknowledge an action. Put immediate feedback on common controls and reserve the most expressive sequences for first run and a small number of meaningful transitions.

## Proposed choreography

| Interaction | Full motion | Reduced motion or fallback |
| --- | --- | --- |
| Cold launch | Display the launch surface while required local setup runs. When ready, proceed immediately | Same route and timing without a decorative sequence |
| Optional first-run intro | Bring an object into view, follow it between people, then reveal the marketplace invitation. Keep skip available from the first frame | Static scenes or a single accessible welcome with the same meaning and actions |
| Listing to detail | Preserve item identity through the same image and crop bridge. Restore the list position on return | Native or brief fade transition with the same final focus and scroll |
| Save | Brief press and selected-state feedback. Optional light haptic after success | Immediate visible and accessible saved state |
| Send an offer or publish a request | Press feedback on tap, explicit pending state, then a brief state change on service success | Immediate status update on completion. Error keeps the draft and offers retry |
| Open filters | Sheet animates from its trigger area when feasible. Gesture is interruptible | Standard sheet presentation with labelled Apply and Close actions |

## Starting values

| Motion | Proposed value |
| --- | --- |
| Press response | Starts on touch with immediate visual feedback |
| Microinteraction | 100–200 ms |
| Component or sheet | 200–350 ms |
| Screen transition | 250–450 ms |
| Frame pacing | Aim for a stable 60 Hz on the reference devices. Measure higher refresh rates only on supported hardware |

These are targets to validate, with approximately 16.7 ms per frame at 60 Hz and 8.3 ms at 120 Hz. Keep timing values centralized and tune springs against their visible settling time.

## M0 motion policy

Read `useMotion()` from [the shared provider](../src/ui/motion.tsx). It starts with reduced motion while the native preference is loading and listens for changes. With reduced motion enabled, both duration tokens are zero. Full motion uses 120 ms for quick feedback and 250 ms as the transition token.

Explore opens immediately. The development-only Demo controls route exercises the native stack fade. iOS uses the transition token for its duration, while Android uses the platform’s native fade timing. With Reduce Motion enabled, navigation to and from Demo controls is immediate and the same actions remain available.

## M1 photo continuity prototype

Opening a listing from Explore measures the card photo in the window. The detail photo uses the same crop and animates a native-driver transform from the measured position and scale as the detail screen enters. Back uses the native fade and the existing Explore screen retains its position. Direct links, Saved entries, missing or partly offscreen photos, and slow image or layout measurements use the native fallback. With Reduce Motion enabled the detail opens immediately with static imagery. Keep the effect provisional until the physical iOS and low-end Android performance gate passes.

## M2 draft and offer feedback

Wanted, Create, and offer routes use the stack’s immediate navigation. Buttons respond on press and a pending write disables inputs and reports its status. A successful write moves the draft to a visible, announced receipt. Close and persona dialogs use the shared native fade in full motion and appear immediately with Reduce Motion enabled.

## M3 trust actions

Report review and block confirmation use stable screen changes with no additional choreography. Feedback uses visible, accessible status and receipt text. Established navigation and dialog fallbacks remain available with Reduce Motion enabled.

## Implementation rules

- Respect system reduced-motion preferences at startup and on change. Stop or simplify non-essential motion when the preference changes. Keep focus, content, action availability, and success feedback equivalent.
- Use transform and opacity where they preserve semantics and layout. Keep recycled feed items free of perpetual animation. Limit image decoding and asset warming to what the current transition needs.
- If the item image or origin is unavailable, a native transition proceeds immediately. Handle interrupted gestures, fast back, screen rotation if supported, and service changes while a detail is open.
- Keep haptics optional and limited to meaningful outcomes. Navigation and state updates must complete without haptic hardware.
- Prototype continuity on one listing detail before extending it across the app. Evaluate neutral artwork first. Brand approval determines the final logo, visual assets, and choreography. See [testing and performance](TESTING_PERFORMANCE.md).
