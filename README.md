# CIX setup

CIX uses the Firebase web app in project `dd-decor-booking` (shown in Firebase Console as `SCHOOL-MANAGEMENT`). The web configuration is in `firebase.js`; Firebase API keys identify a web app and are not server credentials. CIX stores its records in `cix_`-prefixed collections in this shared project.

## Firebase Console setup

1. In Authentication, enable **Email/Password** and **Google** sign-in.
2. Add each hostname used to open the app under Authentication → Settings → Authorized domains. For local development, add both `localhost` and `127.0.0.1` if you use both addresses; they are separate hosts. Add the production hostname too.
3. Confirm Firestore and Storage are already configured in this shared project; do not create duplicate databases.
4. The standalone CIX rules are now the active Firestore ruleset. They deny access to non-CIX collections; the School Management app's Firestore operations will remain blocked until that app has its own secure rules. Do not restore the previous public catch-all rule.
5. To grant National admin access, set `admin: true` on the account's `cix_users/{uid}` profile in Firestore, then sign in again.
6. Organizations can publish campaigns as soon as they create an account. Their dashboard provides proposal review, team selection, and progress tracking for accepted projects. The active Firestore rules grant CIX access only to CIX collections; verify workflows in CIX after signing in. School Management access remains blocked as described above.

Run the app over HTTP; Firebase modules do not load reliably from `file://`. For example, from this folder run `python -m http.server 8765` and open `http://localhost:8765` or `http://localhost:8765/index%20(1).html`. The root `index.html` forwards to the existing app entry point. If you instead open `http://127.0.0.1:8765`, authorize `127.0.0.1` separately in Firebase Authentication. Email/password account creation and Google sign-in both require the current hostname to be authorized; Google sign-in also requires the Google provider to be enabled.

## Vercel deployment

Import this folder into Vercel as a static site (Framework Preset: **Other**, no build command, output directory `.`). The root `index.html` forwards to the app entry file. Add the stable production hostname (`cix-campus-innovation-exchange.vercel.app`) to Firebase Console → Authentication → Settings → Authorized domains; this domain is already authorized. Add a custom domain there too if you use one. Add preview hostnames only if you need authentication to work on those preview URLs. Enter hostnames only, without `https://` or a path. Keep the Firebase `authDomain` in `firebase.js` set to `dd-decor-booking.firebaseapp.com`; do not replace it with the Vercel hostname. The CIX Firestore rules are deployed; they replace the prior catch-all rule and deny non-CIX collections. Vercel only serves the app files.

Once deployed, test email/password registration and Google sign-in on the production URL. If a signup appears to fail but the account might have been created, check Firebase Authentication before trying registration again.

If sign-in succeeds but CIX reports that it cannot load the profile, the Firebase Authentication account may already exist while Firestore blocked creation or reading of `cix_users/{uid}`. Check that Firestore is configured and that the deployed CIX rules allow the `cix_users/{uid}` operations; then sign in with the existing account instead of registering again. The active CIX rules intentionally deny access to non-CIX collections; configure separate secure rules for School Management rather than restoring the public catch-all.

## Data collections

All Firestore collections use the `cix_` prefix. The app reads published records from `cix_challenges`, `cix_teams`, `cix_mentors`, `cix_tutors`, `cix_funding`, `cix_competitions`, `cix_labs`, and `cix_showcase`. `cix_users`, `cix_talent`, `cix_apps`, `cix_messages`, `cix_shared/project`, `cix_requests`, and `cix_audit` hold account and workflow data. Uploaded files use `cix_files/{uid}/` in Firebase Storage.

## Account types

| Account | Main purpose |
| --- | --- |
| Student | Discover challenges, apply as an individual or team, track review decisions and accepted-project progress, collaborate on projects, and maintain a portfolio. Talent-directory sharing is optional. |
| Tutor / Lecturer | Supervise student projects, support teams, share expertise, and review project progress. |
| Mentor | Provide expertise and respond to mentorship and team requests. |
| Organization | Publish campaigns immediately; review student proposals; accept teams and track their project progress; discover students who opt in to talent sharing; submit funding and solution-interest requests. |
| University admin | Coordinate institutional innovation activity and submit institutional challenges for review. |
| National admin | Moderate platform activity and approve organization capabilities and workflow requests. Assigned by CIX administrators only. |

Existing Sponsor accounts remain supported for funding and competition pages, but are not a public self-registration option.

Portfolio project entries and GitHub profile links are saved on the signed-in user's `cix_users/{uid}` profile. The portfolio supports up to 25 project entries. Student talent profiles are opt-in and stored separately in `cix_talent/{uid}`; the directory contains no email address and is readable only by the student, a National admin, or a signed-in organization.

Organizations can post challenge campaigns immediately; these appear in the public marketplace and accept student proposals until their deadline. Applications capture individual/team type, solution name, relevant skills, approach, expected impact, a measurable success indicator, baseline, target, delivery timeline, and an optional HTTPS demo link. Team applications also collect a team name and member roles. Students can track review status and accepted-project progress in My applications; the campaign-owning organization posts dated milestones, progress, notes, and optional HTTPS evidence. Accepted-project applicants can record outcome measurements and privacy-safe community feedback in the Impact Tracker. Updates are append-only and readable only by the applicant, the campaign-owning organization, and National admins. Organizations can read and update only their own campaign applications. Students can apply only to published campaigns.

Student talent sharing is opt-in. The student and organization talent directories expose only opted-in profiles; student users can see other opted-in students to request introductions, while contact details remain private. Teammate introduction requests are routed to CIX and do not automatically disclose contact details. Mentor and funding requests can optionally reference an accepted application. Matching is deterministic and explains exact shared terms; it is a suggestion, not an AI score or a guarantee of fit or funding.

Public self-registration is limited to Student, Tutor / Lecturer, Organization, and Mentor accounts. University administrator and National administrator access is assigned by CIX administrators; never grant administrative roles through public signup.  Tutor / Lecturer signup collects an area of specialization, with optional courses and institution. The tutor directory shows only those professional fields and the tutor's display name; it never exposes email addresses. Tutors can update their listing from Tutors, and students can browse published tutor profiles there. Deploy the `cix_tutors` rules in `firestore.rules` before enabling the directory.

Challenge submissions include problem details, desired outcomes, resources, budget, skills, a deadline, and optional HTTPS evidence links or uploaded evidence files. Published challenges are public; do not submit confidential material because restricted challenge access is not implemented.

Published directory records must have `status: "published"`. No example records or sample metrics are created by the app; empty states are shown until real records are published. The deployed Firestore rules validate project ownership, accepted application status, allowed fields, and HTTPS evidence URLs for student-directory reads and Impact Tracker writes.

Email/password and Google sign-in both require their providers to be enabled in the Firebase Console. The AI assistant is explicitly unavailable until an AI provider is configured; it does not display canned responses as generated content.

The AI Lab robot illustration is cropped from the CIX UI showcase image supplied with the project.

## Image sources

Local photo assets are served from `assets/` to avoid low-resolution embedded thumbnails and runtime dependence on a third-party image host. The landing hero uses a cheerful, diverse student team working around a laptop in a lecture hall, photographed by Vitaly Gariev on Unsplash: [photo page](https://unsplash.com/photos/diverse-group-of-students-collaborating-around-a-laptop--X4Qx4_4iMU) (`photo-1758270705518-b61b40527e76`). Sign-in and registration use the student study-group photo supplied by the user. The remaining photos are sourced from Unsplash:

- `photo-1523240795612-9a054b0db644`
- `photo-1500382017468-9049fed747ef`
- `photo-1576091160399-112ba8d25d1d`
- `photo-1521737711867-e3b97375f902`
- `photo-1532996122724-e3c354a0b15b`
- `photo-1498243691581-b145c3f54a5a`
