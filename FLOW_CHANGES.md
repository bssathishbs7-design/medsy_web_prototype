# Flow Changes

## 2026-11-27

- During practice and proctored assessments, one Info & Instructions button now opens faculty instructions and exam details together. Previously students used separate Instructions and Info popups. The combined popup still opens automatically when instructions previously appeared at exam start.

- Exiting a proctored assessment before the student starts now returns directly to My Assessment. Previously the lobby showed the in-progress warning with "Finish the Test". Started, unsubmitted attempts retain that confirmation so students are warned only when leaving an active attempt.

## 2026-11-25

- Phone proctored exams now use the same lock-and-report handling as tablets for browser-observed restricted attempts. Browser-visible gestures with three or more simultaneous touches also lock tablet/phone exams and report a restricted gesture, not a confirmed screenshot. Start-page rules explain this; one-finger scrolling and two-finger zoom are not intercepted by this rule. OS-intercepted gestures and hardware screenshots remain outside browser detection.

- During tablet proctored exams, browser-observed restricted attempts now use the existing invigilator lock and violation-reporting API instead of log-only reporting. Fullscreen exit, hidden-page and focus-loss locks remain active. Staff must use the existing resume controls; failed reports stay queued for retry. OS screenshot gestures that produce no browser event cannot trigger this flow.

- Tablet question navigation is now always visible beside the question in landscape and below it in portrait, in both practice and proctored exams. Previously students opened a Questions dialog on tablets. Phone-sized viewports retain the existing dialog; question selection and answer saving are unchanged.

- Successful phone/password and email/password logins now request fullscreen on tablets before continuing to the existing destination. Previously login navigated without a fullscreen request. Unsupported or denied fullscreen requests leave login and navigation working normally; desktop, phone, and superadmin login behavior is unchanged.

- Proctored exams on tablets now require fullscreen before starting or resuming and use the existing invigilator lock when fullscreen is exited. Previously tablets could attend in a normal browser window. Tablet browsers without fullscreen support cannot start the exam; portrait orientation remains allowed. This applies the required fullscreen attendance flow to tablets while preserving phone behavior.

## 2026-11-11

- The My Assessment list route always opens the new assessment UI, including when stored New UI state is cleared. Sidebar module clicks still select Logbook or Skill Assessment normally. Back To Dashboard now navigates to the institution dashboard instead of exposing the old assessment list at the current URL. Individual exam routes retain their existing flow.

## 2026-10-12

- Study Mode now turns lesson content into a focused objective-by-objective flow: one LO card remains open at a time, the toolbar shows objective progress, direct section navigation focuses the selected objective, and Related Questions closes when Study Mode starts.

- Added search and clear controls to Related Questions. Question previews now show two lines until opened; opening an answer closes the previous one, and navigating directly to a question expands its full text and answer.

- Related Questions in "On this page" now expands on demand to show individual question links and a section link. The navigation group starts closed, and answer headings remain excluded.

- Related Questions now starts collapsed behind its section title. Users can expand the group to access individual questions; choosing Related Questions from "On this page" opens the group before navigating to it.

- Simplified the lesson "On this page" dropdown to a single Related Questions destination per section, excluding individual question and answer headings. Selecting it navigates to the Related Questions title.

- Added a hide/show control on the left edge of the Learn activity sidebar, allowing learners to expand the lesson reading area and restore activities from the same position.

## 2026-08-13

- Replaced the old public landing/company/policy page flow with the new exported HTML landing pages at the existing public URLs: `/`, `/aboutus`, `/blog`, `/our-team`, `/terms-and-conditions`, `/privacy-policy`, `/cancelpolicy`, and `/refundpolicy`.
- Kept the exported HTML source under `app/UpdateUI/Landingpage/export` and use the existing render route as the iframe source for the public pages.

## 2026-08-17

- Changed the company-page header CTA on `/aboutus`, `/our-team`, and `/blog` from the student sign-up flow to the in-page demo request modal flow.
- Changed unauthenticated unknown one-segment/stale URLs to fall back to the landing page instead of the login wall, while protected app sections still route to login.
- Added dedicated public audience URLs: `/institution` opens the institution landing tab and `/student` opens the student landing tab; switching tabs now updates the browser URL to the matching path.
- Replaced the public header's single `Log in` link with an audience chooser: Institution opens the admin console and Student opens the learner sign-in.
- Preserved student audience context from the landing Company menu to `/aboutus`, `/our-team`, and `/blog`, so those company pages show the student `Start free` CTA instead of the institution demo CTA.

## 2026-10-10

- Added an �On this page� section list to lesson content. Selecting an entry scrolls to and focuses its heading within the current lesson.
- Moved lesson text-size and section-navigation controls into the existing lesson toolbar beside its actions; section links now open in an overlay dropdown instead of expanding the reading area.
- Lesson h3/h4 sections now open as independent expandable cards: the first card starts expanded and the remaining cards start collapsed. Section-navigation links expand the destination before scrolling to it.
- Added a top-level Expand all / Collapse all control for lesson section cards, synchronized with individual card toggles and section-navigation actions.
- Organized lesson section navigation into nested topics and subsections, adding direct links to h5/h6 subheadings, including those inside collapsed cards.
- Topic groups in "On this page" now start collapsed; selecting a group reveals its nested topics and a link to the parent section.
- Reverted expandable navigation groups; "On this page" again shows all nested topic links in an indented list.
- Added topic search and current-section highlighting, an expanded-section count, and Back to top. Lesson cards now restore their saved open/closed state in this browser; Resume reading opens and navigates to the last-read heading when available.
- Removed the Back to top shortcut and expanded-section count; topic search, current-section highlighting, saved card states, and Resume reading remain available.
- Replaced the bulk expand/collapse text button with a right-aligned list/cards icon toggle: List closes all sections, Cards opens all sections; mixed states leave both options unselected.
- The first lesson card now opens on entry even if previously saved closed; other cards retain their saved states, and users can still collapse the first card afterward.
- Lessons now default to List with only the first card open; previous card states are no longer restored. Partial expansion keeps List selected; saved last-read headings remain available through Resume reading.
- Removed Resume reading and last-read position storage; current-section highlighting and the first-card-open default remain.
- On small screens, the activity menu starts collapsed behind an Activities toggle above the lesson. Expanding it reveals the existing activity links in the page layout.
- Extended the collapsed activity menu to tablet widths through 1024px and replaced the text toggle with a left-aligned arrow-only button.

## 2026-10-13

- Match Maker now uses tap-to-connect pairs instead of dragging rows. Learners can select either column first, change or reset pairs, and submit once all items are connected; results and the existing Show Answer flow remain available.
- Match Maker also supports drawing a connection with mouse, touch, or pen from either column. Releasing on an opposite-column item connects the pair; cancelling or releasing elsewhere preserves existing pairs. Tap and keyboard matching remain available.

- In tablet and mobile portrait layouts, the activity menu now opens as a left-edge drawer. Its handle supports tap or horizontal drag to open/close, and Escape closes the drawer.

- Corrected the portrait activity drawer to the right edge: drag left to open and right to close; the handle stays on the right edge.

- Match Maker Show Answer now preserves the submitted connections and score, overlays correct connections, and shows a comparison of incorrect answers with their corrections.

- Match Maker now uses mouse/touch/pen drag-and-drop into question answer slots instead of drawing lines. Dropping a replacement releases prior matches; keyboard pairing, reset, submission and comparison of submitted versus correct answers remain available.

- Match Maker now keeps questions fixed while users reorder the shuffled answers vertically with mouse, touch, pen, arrow keys or move buttons. Submit evaluates the current row alignment; Reset order restores the starting shuffle, and Show Answer preserves the submitted arrangement alongside corrections.

## 2026-10-14

- My Assessment adds a featured carousel entry point for eligible live exams using the existing start handler. Upcoming exams show their schedule; locked and completed exams are excluded from the carousel. Status chips reuse the existing assessment filters.

## 2026-10-15

- Student navigation now has a desktop header button to collapse the sidebar to icons and expand it again. Existing mobile drawer controls and navigation destinations remain unchanged.

- Proctored split exams now read the admin duration/sequence fields. Expiry saves the first section with finalize:false and advances to the second; only final-section or overall expiry finalizes the assessment. A failed timed save keeps expired inputs locked and retries without navigating away. Overall and section countdowns are shown separately with the configured section order.

## 2026-10-16

- Proctored descriptive exams now show one main question (including its subquestions) at a time instead of a scrolling paper. Previous/Next and numbered navigation move between questions and sections while preserving answers and the existing section submission sequence.

- Descriptive attendance now supports Try Later: mark the current question for review and advance, or clear its flag on return. Numbered navigation shows saved viewed/review states and answer completion, with an attended count and status legend like MCQ.

- Practice exams now start without fullscreen and continue when switching tabs, changing focus, or using browser controls. Proctored monitoring remains unchanged. Practice API failures show a dismissible error rather than a fullscreen prompt.

## 2026-11-13

- Manual submission in practice and proctored assessments now lists unanswered or incomplete questions in the existing confirmation popup. Previously it showed only the submission summary. Students can Submit anyway or Cancel to continue answering; read-only questions are excluded and timed submission is unchanged.

## 2026-11-14

- Proctored exams now require invigilator approval after page hiding, window focus loss, refresh/close attempts, or detectable screenshot/tab-switch shortcuts. Returning to the page no longer resumes a locked attempt. Violation reports retain the answer snapshot and retry through the existing API while pending; stale resume flags cannot clear a new lock. Practice flow is unchanged. OS screenshot prevention and server-side rejection of locked submissions require separate device/backend enforcement.

- Descriptive navigation now follows the configured response mode in both practice and proctored assessments: read-only questions appear together on one scrollable page, while Answer Input shows one main question with its subquestions and Previous/Next navigation. Previously practice showed all questions and proctored paginated every mode. Practice saves the current descriptive question for resume; MCQ navigation, answer storage keys, and submission APIs are unchanged.

## 2026-11-16

- Student exam submission uses a persistent bottom bar, with section tabs above the questions and Try Later / Previous / Next directly below the question. On tablet and mobile, students open Questions to select a question and the navigator closes after selection; previously the navigator occupied the page layout. Existing answer saving, section submission, timers, and proctoring rules are retained.

## 2026-11-23

- Removed the 15-minute early-entry lobby to restore the previous assessment flow. Upcoming assessments keep Start Assessment disabled until the scheduled start; students then open the guidelines, agree, and start the exam. The early Enter Lobby action and waiting countdown are removed.

## 2026-11-24

- Next on the last MCQ now opens the first descriptive question in hybrid assessments without separate section timers. Previously Next was disabled and students had to select the Descriptive tab. Separate timed sections retain their sequential submission flow.

- Resume Exam now requests fullscreen from the dashboard click and automatically confirms the server resume before opening the first question of the available section. It skips the guidelines page and automatic faculty-instructions popup; the Instructions button remains available. Previously resume could show the start page and instructions again. A brief loading state covers resume preparation, and failures retain the existing error handling.

- Request Access on the proctored exam lock screen now waits for the server to accept the request, shows a confirmation for two seconds, and automatically returns to My Assessment. Previously students had to return manually. Failed requests stay on the lock screen with a retry message.

- Hybrid assessments without separate section timers now use one Submit Assessment action and a combined confirmation for MCQ and descriptive answers. Previously students submitted each section separately. Both sections remain accessible until final submission; proctored exams with separate section timers retain their sequential section submissions and timers.

- Faculty instructions appear below the standard instructions on practice and proctored start pages. Previously they were available only before starting; entering or resuming the exam now opens them automatically in a dismissible popup, and an Instructions header button reopens them during the exam. This keeps faculty guidance accessible while answering. Exams without faculty instructions show neither the popup nor its button.

## 2026-12-01

- Practice and proctored descriptive sections now open in Single question view, with an All questions switch and numbered navigation within each section. Previously read-only descriptions appeared together, while answer-input descriptions had no display-mode switch. Students can now choose the reading layout and jump directly to a question; existing section locks, Try Later, saving, and submission behavior remain in place.

- In All questions view, scrolling now selects the descriptive question currently beneath the fixed header in both exam modes. Previously the selected number stayed at the last clicked question (practice read-only tracked section headings only). The navigator, viewed state, and footer now follow the visible question; dialogs and locked sessions suspend tracking.

- Practice and non-split proctored exams now use one combined MCQ/descriptive navigator, a whole-exam Single/All view, and Previous/Next navigation across the section boundary in both directions. Previously sections were selected separately and the view switch applied only to descriptive questions. Split proctored exams retain their existing section sequence, timers, locks, and separate section submission.

- Temporarily allow screenshot and tab-switch shortcuts during proctored exams via TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH. Related focus, fullscreen-loss, top-edge and multi-touch enforcement is bypassed while the flag is enabled, so testing can leave and return to the exam without a new lock. Set the flag to false to restore enforcement. Existing submission and server-controlled locks remain unchanged.

- In All questions view, the sidebar now expands only the section of the focused question as students scroll through MCQ, Short Answer and Long Answer questions. Previously MCQ stayed expanded and split descriptive maps opened every group. Students can still expand a different section to navigate; the next section change restores the focused section and resets the sidebar scroll so its controls remain visible.

- All questions focus now follows Sathish's reading position immediately below the header and selects the last question at the document end, including short final questions. Previously the 90px threshold could advance early and the last question could remain unselected.

- Reopening an in-progress practice or proctored exam restores the latest viewed question and Single/All questions mode, scrolls it into view, and expands its navigator section. Previously view mode reset to Single and direct proctored resume forced question 1. The existing per-student attempt snapshot replaces the previous position as navigation changes; answers are retained. Split-section availability and clear-attempt resets still take precedence.


## 2026-12-02 ? Result report save destination
- Previously the PDF export started an automatic browser download.
- Result PDF exports now open Save As before generation in supported browsers, then write and close the selected file. Cancel stops the export. Unsupported browsers retain the download fallback.

## 2026-12-02 - Subject tablet navigation
- Previously the left navigation occupied a permanent tablet rail and the right topic panel had no dedicated tablet toggle.
- At tablet widths, Menu opens the existing navigation drawer. Topics and exams are visible by default and can be hidden or reopened with the adjacent toggle. Desktop and phone navigation retain their existing behavior.


## 2026-12-02 - Proctored fullscreen on all devices
- Previously phones could start and resume proctored assessments without fullscreen; tablets and desktops required it.
- Phones, tablets, and desktops now require fullscreen before starting or resuming. Unsupported browsers cannot start, and fullscreen exits use the existing invigilator lock flow. This applies the same fullscreen requirement to every device while preserving phone orientation behavior.


## 2026-12-02 - Landing-page section navigation
- Previously the institution hero offered only the campus-demo action. It now also offers See how it works, linking to the learning-loop section on the same page.
- The institution and student chapter navigation now includes their respective Digital logbook sections so visitors can reach the new feature explanations. Existing public routes, audience switching, signup/login destinations, and demo/subscription submission flows are retained.

## 2026-12-03 - Published skill activity results
- Previously students could open published skill activity results only after student completion, leaving checklist-only evaluations on Yet to Start.
- Published activities now offer View Results and appear under Completed and Activity Results regardless of student submission or activity schedule. This allows students to view published checklist evaluations; unpublished activity restrictions remain unchanged.

## 2026-12-04 - Proctored display verification
- Previously proctored entry relied on screen.isExtended and cached attempts could reopen without a fresh display permission check.
- Start and resume now require browser display verification. Unsupported browsers or denied permission block entry; students with multiple extended displays must disable additional displays before starting. The same Start click continues to fullscreen and exam entry after a successful permission and single-display check. Saved answers are retained.
- During the exam, display connection events and a periodic check use the existing invigilator violation lock. Disconnecting an extra display before starting clears the restriction; a mid-exam violation still requires invigilator approval. Mirrored physical displays cannot be reliably identified by the browser API.


## 2026-12-05 - Proctored readiness popup
- Previously a failed pre-entry display check appeared inline below Start.
- Failed checks now open a modal with device guidance, Cancel, and Check again & continue. Retry runs the existing strict verification and fullscreen flow before starting; cancelling stays in the lobby.
- Unsupported or denied verification and multiple detected displays still block entry. Mid-exam invigilator locking is unchanged. Browser verification cannot reliably detect mirrored physical displays.


## 2026-12-07 - Proctored entry without display permission
- Previously Start and resume required Window Management permission and blocked entry when display verification was unavailable or denied.
- Start and resume now use screen.isExtended without requesting permission. Detected additional displays still block entry; unavailable detection allows entry with a notice in the exam rules. This reduces permission friction while retaining the single-display rule.
- Active exams retain display-change monitoring and periodic checks, but no longer lock for revoked display permission. Existing fullscreen, activity monitoring, answers, and submission behavior are preserved. Browser support and policy settings limit display detection.


## 2026-12-07 - Proctored header and sidebar long-press warning
- Previously a context menu attempt on the header or question sidebar locked phone/tablet exams and logged a desktop attempt.
- These areas now suppress the context menu and show a non-blocking top-right warning for five seconds on all devices, with repeated attempts restarting the timer. Students can continue without an invigilator unlock or violation log for this action.
- Question-area context menus retain existing phone/tablet locking and desktop attempt logging. Other proctoring rules are unchanged.

### Question-area long press and right-click warnings
Previously, question context-menu attempts locked mobile/tablet exams immediately and were logged on desktop. Now the first two attempts show warnings; the third uses the existing faculty-resume lock on all devices. The count is kept per student/assessment in the existing exam-control state and resets on faculty resume. Header, sidebar, footer and empty-layout warnings do not count. Other proctoring rules stay unchanged.

### Practice exit and resume status
Exiting an unsubmitted practice exam continues to save a draft. Student cards now use the same explicit practice closing deadline as the exam page, so an earlier duration does not incorrectly show Completed or block Resume Exam. Submitted/evaluated attempts show Completed; an elapsed, unsubmitted practice window shows Closed — not submitted and prevents restarting until extended. Faculty/proctored flows are unchanged.
