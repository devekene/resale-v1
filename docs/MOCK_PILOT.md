# Mock pilot guide

Use the Expo app for moderated discovery, publishing, offer, and trust sessions. The fixtures use synthetic personas, Lagos and Abuja, and NGN. The moderator switches among Ada (buyer), Tola (seller), and Sam (unrelated account).

## Run and reset

1. Open the project or unpack the M3 source package. Use Node 24 LTS, npm, and Expo Go compatible with SDK 58.
2. Run `npm ci`. Launch the app with `npm start`, `npm run ios`, or `npm run android`.
3. From Explore, scroll to **Demo controls** and choose **Reset demo** before each independent session. Verify the guest Explore feed, a blank search, and the seed camera. Reset restores the fixture, appearance mode, private records, write receipts, filters, and route history.
4. Record the app revision or archive checksum, device and OS, Expo client, appearance, text size, motion setting, and scenario. Use a separate reset for each full-motion, reduced-motion, or screen-reader pass.

The archive contains the runnable Expo source, lockfile, tests, package assets, and guides. The local demo uses development mode for scenario selection and reset. Use `npm run bundle:check` to regenerate the iOS and Android production JavaScript exports.

In a Git checkout, run `npm run check` for the full checks with the Git index guard. From the unpacked demo, run the portable checks with `npm run format:check && npm run lint && npm run typecheck && npm test`.

## Facilitator script

| Task prompt | Expected evidence |
| --- | --- |
| Find a secondhand compact camera near you. Tell me what you’d want to know before proceeding. | The guest identifies the right listing, price, condition, and location. Back restores the same search and position. Try Save, cancel sign-in once, then confirm the save as Ada. |
| Ask for a small desk in Lagos. | Ada finds Wanted or Create, publishes a request, and can explain what the budget means. Keep examples fictitious. |
| Find a request you can respond to. | Switch to Tola in My activity. Use Wanted filters to find Ada’s request and send a demo offer. Switch to Ada, open the request from My activity, and locate one response under Incoming offers. |
| Reopen an offer from a different account. | Sam receives a neutral unavailable screen for the incoming-offer link. Switch back to a party and verify that their own activity is still available. |
| Show how you’d report a listing, request, or received offer. | The participant identifies the action, selects a reason, reviews it, and recognizes the receipt as a demo record. The report note stays out of public views. |
| Block someone and tell me what you expect to change. | Confirm the effect, then verify blocked content disappears from results, saves, and offer history across the pair. Switch to Sam and verify unrelated content remains available. |
| Recover when the app loses a response. | Use Demo controls to lose the next publication, offer, or report response. The participant recognizes the retry action, and retry returns a single receipt or offer. Reset when the scenario is done. |

Let participants attempt each task before offering a navigation hint. Record whether they completed it unaided, where they hesitated, what they expected, and whether they could recover. Use role, scenario ID, and coarse timing in notes. Keep names, contact details, actual allegations, and other personal information out of the mock app and session records.

## Observation and synthesis

Use one row per task attempt. Record the build checksum, device and OS, Expo client, appearance, text size, and motion or screen-reader setting once per session. Label the run as an internal rehearsal or an approved participant session. Use a session code in place of a name.

| Session code | Scenario and persona | Outcome | First wrong turn or hint | Expected and observed result | Recovery and coarse time |
| --- | --- | --- | --- | --- | --- |
|  |  | Unaided, assisted, or incomplete |  |  |  |

Summarize unaided, assisted, and incomplete attempts with counts for each task. Note the sample size and settings behind comparisons. Record access, privacy, and accessibility failures with the steps and fixture that reproduced them. Tie proposed changes to what people did and expected, and keep internal rehearsals separate from participant findings.

Before sessions involving real participants, confirm the eligible audience, session owner, consent, and handling of notes under the [open participation and rollout decisions](DECISION_LOG.md#open).

## Community and category hypotheses

| Hypothesis | How to test it with fixtures | Evidence to capture |
| --- | --- | --- |
| Region labels help people identify requests they could fulfil. | Give participants a Lagos or Abuja scenario and ask them to find a nearby request. Alternate the assigned region between sessions. | Region choices, success without prompting, incorrect matches, and what “nearby” means to participants. |
| Secondhand categories help sellers spot demand for items they already own. | Alternate home and living and electronics prompts. Ask participants where they would browse and how they would describe a suitable offer. | Category choices, clarity of condition and budget, relevance of the proposed offer, and discovery friction. |
| People recognize the difference between browsing listings and responding to Wanted. | Alternate which task participants see first. Ask them to explain the next step from each detail screen. | Unaided route choice, wrong turns, time to a useful detail, and how the two flows are explained. |
| People understand reporting, blocking, and who can see an offer. | Ask for an expectation before each trust action, then compare it with the visible outcome as buyer, seller, and Sam. | Correct expectations, confidence after the action, and any private content or controls shown to the wrong account. |

Compare observations by scenario and device setting where sample counts support it. Use this pilot to assess task comprehension, usability, and expectations. Actual seller participation, relevant-offer rate, response times, community demand, and launch readiness require a separately approved live study with real operational evidence.

Before recruiting for a live pilot, confirm the market, partner communities, category rules, eligibility, moderation coverage, study consent, and data handling. See [trust readiness](SECURITY_PRIVACY_TRUST.md#decisions-before-a-live-pilot) and [verification evidence](TESTING_PERFORMANCE.md#m3-mock-pilot-and-trust-verification).
