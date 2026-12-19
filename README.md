# CIX setup

CIX uses its dedicated Firebase project `cixv1-c6794` (display name CIX). The web configuration is in `firebase.js`; Firebase API keys identify a web app and are not server credentials. CIX stores its records in `cix_`-prefixed collections in this project.

Switching from `dd-decor-booking` does not copy Firebase Authentication users, Firestore records, or Storage files. Create or securely migrate the required users and data into `cixv1-c6794`, then deploy and verify its rules before using the app with real users.

## Firebase Console setup

1. In the `cixv1-c6794` project, enable **Email/Password** and **Google** sign-in in Authentication.
2. Add each hostname used to open the app under Authentication → Settings → Authorized domains. For local development, add both `localhost` and `127.0.0.1` if you use both addresses; they are separate hosts. Add the production hostname too.
3. Confirm Firestore and Storage are configured in this dedicated CIX project.
4. `firestore.rules` contains the CIX ruleset. Confirm the deployed Firestore and Storage rules in `cixv1-c6794` match `firestore.rules` and `storage.rules` before enabling a workflow; repository changes are not deployed automatically.
5. The initial National admin is allowlisted by exact Firebase Authentication UID in `firebase.js` and `firestore.rules`; on first sign-in, the app creates or promotes that account's `cix_users/{uid}` profile. Publish the matching rules before using this bootstrap. To change the bootstrap account, update the UID in both files. To add other admins, a trusted project owner must set `admin: true` on their matching `cix_users/{uid}` document in the Firebase Console. Never grant admin based only on an email entered in the UI.
6. Admins sign in from the app's **Administrator sign in** link or directly at `https://cix-campus-innovation-exchange.vercel.app/index%20(1).html#adminLogin`. The page uses Firebase Email/Password authentication, accepts only the bootstrap UID or a provisioned `admin: true` profile, and signs out other accounts. It does not provide public admin signup.
7. Organizations can publish campaigns as soon as they create an account. Their dashboard provides proposal review, team selection, and progress tracking for accepted projects. Keep CIX records in the `cix_` collections and test the app workflows after signing in.

The global `cix_messages` and `cix_shared/project` prototype records are restricted to National admins because they do not yet have per-user or per-project membership controls. Non-admin users cannot read or write those shared records; implement scoped membership before reopening them.

Run the app over HTTP; Firebase modules do not load reliably from `file://`. For example, from this folder run `python -m http.server 8765` and open `http://localhost:8765` or `http://localhost:8765/index%20(1).html`. The root `index.html` forwards to the existing app entry point. If you instead open `http://127.0.0.1:8765`, authorize `127.0.0.1` separately in Firebase Authentication. Email/password account creation and Google sign-in both require the current hostname to be authorized; Google sign-in also requires the Google provider to be enabled.

## Vercel deployment

Import this folder into Vercel as a static site (Framework Preset: **Other**, no build command, output directory `.`). The root `index.html` forwards to the app entry file. The stable production hostname (`cix-campus-innovation-exchange.vercel.app`) must be authorized in Authentication → Settings → Authorized domains in project `cixv1-c6794`. Add a custom domain there too if you use one. Add preview hostnames only if you need authentication to work on those preview URLs. Enter hostnames only, without `https://` or a path. Keep the Firebase `authDomain` in `firebase.js` set to `cixv1-c6794.firebaseapp.com`; do not replace it with the Vercel hostname. Vercel only serves the app files; it does not deploy Firebase rules. Deploy and verify `firestore.rules` and `storage.rules` separately against `cixv1-c6794` using an authorized Firebase project account.

Once deployed, test email/password registration and Google sign-in on the production URL. If a signup appears to fail but the account might have been created, check Firebase Authentication before trying registration again.

If sign-in succeeds but CIX reports that it cannot load the profile, the Firebase Authentication account may already exist while Firestore blocked creation or reading of `cix_users/{uid}`. Check Firestore in `cixv1-c6794` and confirm the deployed CIX rules allow the required `cix_users/{uid}` operations; then sign in with the existing account instead of registering again.

## Data collections

All Firestore collections use the `cix_` prefix. The app reads published records from `cix_challenges`, `cix_teams`, `cix_mentors`, `cix_tutors`, `cix_funding`, `cix_competitions`, `cix_labs`, and `cix_showcase`. `cix_users`, `cix_talent`, `cix_apps`, `cix_messages`, `cix_shared/project`, `cix_requests`, and `cix_audit` hold account and workflow data. Uploaded files use `cix_files/{uid}/` in Firebase Storage.

## Account types

| Account | Main purpose |
| --- | --- |
| Student | Discover challenges, apply as an individual or team, track review decisions and accepted-project progress, collaborate on projects, and maintain a portfolio. Talent-directory sharing is optional. |
| Tutor / Lecturer | Supervise student projects, support teams, share expertise, and review project progress. |
| Mentor | Provide expertise and respond to mentorship and team requests. |
| Organization | Request verification, publish campaigns after verification, review student proposals, accept teams, and track project progress. |
| University admin | Coordinate institutional innovation activity and submit institutional challenges for review. |
| National admin | Moderate platform activity and approve organization capabilities and workflow requests. Assigned by CIX administrators only. |

Existing Sponsor accounts remain supported for funding and competition pages, but are not a public self-registration option.

Portfolio projects and up to eight optional HTTPS profile links are saved on the signed-in user's `cix_users/{uid}` profile. GitHub is optional; links can point to GitHub, LinkedIn, a personal site, or other HTTPS pages. A project can be created with a title and description and no external URL, then edited later to add a link. The portfolio supports up to 25 projects. Student talent profiles are opt-in and stored separately in `cix_talent/{uid}`; opted-in links and project summaries are visible to signed-in directory users, but email addresses are never included. Deploy the updated CIX profile/talent rules before enabling profile-link sharing.

Organizations can post challenge campaigns immediately; these appear in the public marketplace and accept student proposals until their deadline. Applications capture individual/team type, solution name, relevant skills, approach, expected impact, a measurable success indicator, baseline, target, delivery timeline, and an optional HTTPS demo link. Team applications also collect a team name and member roles. Students can track review status and accepted-project progress in My applications; the campaign-owning organization posts dated milestones, progress, notes, and optional HTTPS evidence. Accepted-project applicants can record outcome measurements and privacy-safe community feedback in the Impact Tracker. Updates are append-only and readable only by the applicant, the campaign-owning organization, and National admins. Organizations can read and update only their own campaign applications. Students can apply only to published campaigns.

Student talent sharing is opt-in. The student and organization talent directories expose only opted-in profiles; student users can see other opted-in students to request introductions, while contact details remain private. Teammate introduction requests are routed to CIX and do not automatically disclose contact details. Mentor and funding requests can optionally reference an accepted application. Matching is deterministic and explains exact shared terms; it is a suggestion, not an AI score or a guarantee of fit or funding.

The advanced workflows add explainable skill-fit recommendations, preferred-time mentor scheduling with administrator confirmation, mentor-side session visibility and calendar export, administrator review of accepted-project impact evidence, assigned challenge reviewers with timestamped decisions, real-time funding application statuses, and administrator-reviewed portfolio project badges. Reviews and schedules use the existing `cix_requests` documents; reviewer assignments and decision history are stored on challenge documents. Student-visible badges apply only to the exact project details reviewed by an administrator. The browser does not claim that a project or outcome is verified until an authorized reviewer approves its request. These features require the matching Firestore rules in `firestore.rules` to be deployed.

Public self-registration is limited to Student, Tutor / Lecturer, Organization, and Mentor accounts. University administrator and National administrator access is assigned by CIX administrators; never grant administrative roles through public signup.

## Account and opportunity verification

CIX uses a simple trust model:

- Students and organizations start unverified. They can browse published public information but cannot submit student applications or publish organization challenges until CIX verifies the account.
- Verification requests collect only the minimum review information: institution and programme details for students, or legal name, registration number, official website, and optional HTTPS proof for organizations.
- National administrators approve or reject verification requests from the existing request and administration flow. Approval changes only the account's `verificationStatus`; rejection records a review result and requires a new request.
- Verified students can apply to published challenges and funding opportunities. Verified organizations can publish challenges and submit partnership or funding-listing requests.
- Tutor, mentor, and project records are still reviewed separately. Verification is not a promise that every project outcome, community claim, or opportunity is true.
- Do not collect national IDs, passwords, full bank details, or unrelated personal documents in this workflow. Use HTTPS proof links only and retain evidence according to an approved privacy policy.

The full pilot procedure is in [CIX-STUDENT-VERIFICATION.md](./CIX-STUDENT-VERIFICATION.md).

Tutor / Lecturer signup collects an area of specialization, with optional courses and institution. The tutor directory shows only those professional fields and the tutor's display name; it never exposes email addresses. Tutors can update their listing from Tutors, and students can browse published tutor profiles there. Deploy the `cix_tutors` rules in `firestore.rules` before enabling the directory.

For the mentor session inbox, each published `cix_mentors` record must be linked to its mentor account with a matching `uid` field, or use the mentor's Firebase UID as the document ID. Requests are visible only to the requesting user, that linked mentor, and National admins.

Challenge submissions include problem details, desired outcomes, resources, budget, skills, a deadline, and optional HTTPS evidence links or uploaded evidence files. Published challenges are public; do not submit confidential material because restricted challenge access is not implemented.

Published directory records must have `status: "published"`. No example records or sample metrics are created by the app; empty states are shown until real records are published. Deploy the reviewed Firestore rules before enabling student-directory reads or Impact Tracker writes; the rules validate project ownership, accepted application status, allowed fields, and HTTPS evidence URLs.

Email/password and Google sign-in both require their providers to be enabled in the Firebase Console. The AI assistant is explicitly unavailable until an AI provider is configured; it does not display canned responses as generated content.

## Partnerships and pilot funding

The **Partner with CIX** page presents proposed, quote-based partnership routes: scoped pilots, sponsored challenge cycles, implementation and training, and impact reporting. Student participation is proposed to remain free; no fixed prices or funding commitments are published. Signed-in Organization accounts can send an inquiry, review their inquiry status, and receive follow-up through their account contact details. Firestore rules validate the inquiry role, fields, and length limits. Deploy the updated `firestore.rules` before enabling inquiries in production.

## Pilot advanced features

The pilot build includes dedicated routes for:

- A transparent challenge-to-project brief builder (guided rules until an AI provider is configured).
- A student impact passport and downloadable project evidence export.
- English and Krio language preferences with a clearly identified translation-review pilot.
- Browser-saved offline application and project-update drafts plus a send queue; drafts are not submitted by the queue until production synchronization is deliberately implemented.
- A credential wallet for accepted projects and administrator-reviewed portfolio submissions.
- University and organization programme cohorts.
- Funding and pilot readiness scoring from visible application evidence.
- Consent-based community-testing plans that avoid storing unnecessary participant identifiers.

The existing smart-team matching, live radar, and offline Firestore/cache behavior support the pilot. `enableIndexedDbPersistence` provides Firestore offline caching where the browser supports it. `service-worker.js` caches the application shell and recently fetched same-origin assets; it does not upload draft data. Clearing browser storage removes browser-only pilot records.

The funder-facing working draft and fillable Sierra Leone leone budget are in [CIX-FUNDING-PLAN.md](./CIX-FUNDING-PLAN.md) and [CIX-PILOT-BUDGET.csv](./CIX-PILOT-BUDGET.csv). They contain planning assumptions and placeholders, not approved costs, legal-registration claims, confirmed partners, or a submitted application. Verify local quotes, legal details, partner interest, security controls, and each funding programme's current eligibility and application window before making an external commitment. The TEF FAQ is a possible lead, not confirmation of current availability; SLIEPA is a business-support/investment-promotion channel, not a guaranteed grant.

The AI Lab robot illustration is cropped from the CIX UI showcase image supplied with the project.

## Image sources

Local photo assets are served from `assets/` to avoid low-resolution embedded thumbnails and runtime dependence on a third-party image host. The landing hero uses a cheerful, diverse student team working around a laptop in a lecture hall, photographed by Vitaly Gariev on Unsplash: [photo page](https://unsplash.com/photos/diverse-group-of-students-collaborating-around-a-laptop--X4Qx4_4iMU) (`photo-1758270705518-b61b40527e76`). Sign-in and registration use the student study-group photo supplied by the user. The remaining photos are sourced from Unsplash:

- `photo-1523240795612-9a054b0db644`
- `photo-1500382017468-9049fed747ef`
- `photo-1576091160399-112ba8d25d1d`
- `photo-1521737711867-e3b97375f902`
- `photo-1532996122724-e3c354a0b15b`
- `photo-1498243691581-b145c3f54a5a`
