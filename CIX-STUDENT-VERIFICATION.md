# CIX student verification process

## Purpose

This process confirms that a student is genuinely enrolled or recently enrolled at a legitimate Sierra Leonean or recognized institution before CIX unlocks applications and funding requests. It is an additional trust check, not proof of every future project or outcome.

## Recommended status

Use these statuses:

| Status | Meaning |
| --- | --- |
| `unverified` | The account exists, but CIX has not approved the evidence. |
| `pending` | A verification request is awaiting a CIX administrator. |
| `verified` | CIX approved the account evidence and unlocked applications and funding. |
| `rejected` | CIX could not approve the request. The student must submit a new or corrected request. |
| `suspended` | CIX blocked the account because of a separate safety or trust concern. |

## Fastest pilot workflow

1. Student creates a CIX account.
2. Student opens **Trust & Verification**.
3. Student submits:
   - institution name;
   - course or programme;
   - year or level;
   - optional student number or index number;
   - optional HTTPS proof link.
4. CIX keeps the request in `cix_requests` with `type: account_verification`.
5. A National administrator reviews the request, institution, and evidence.
6. The administrator approves or rejects it.
7. Approval changes the student profile to `verificationStatus: verified`.
8. The student can apply to challenges, funding, competitions, mentor sessions, labs, teams, and other CIX opportunities.

Students who are not verified can still browse the platform, maintain their profile, and submit an account-verification request. All student application and request submissions are blocked in the interface and by Firestore security rules until a National administrator approves the account. The dedicated Admin command centre shows the verification queue; approval updates the student profile, request status, and audit log together.

## Evidence accepted during the pilot

Use two or more independent checks when available:

- an official student portal result or login screenshot with identifiers safely masked;
- an admission letter or current student letter issued by the institution;
- a student ID showing the student's name and institution, with its number and date of birth masked;
- an official institution email address or portal verification;
- written confirmation from a verified institutional representative;
- a list of current students supplied through an institution administrator, with written consent and only the fields CIX needs.

Do not require a national identity card, password, PIN, bank statement, full address, or complete student number unless a formal later pilot and approved legal/privacy process clearly requires it.

## Institution check

The reviewer should confirm:

1. The institution exists and is legitimate.
2. The institution-issued evidence has a realistic issue date and issue authority.
3. The student name matches the CIX account or the student explains a legitimate name difference.
4. The course and level are plausible.
5. The evidence has not been reused for an unrelated or duplicate account.
6. If the proof cannot be verified, CIX marks the request as rejected or asks for a stronger source rather than guessing.

## Funding verification

Before a student sees a funding opportunity as eligible, CIX should separately check:

- the funding call is real and currently open;
- the applicant meets the official age and business or organization rules;
- the student's identity and enrolment are verified;
- the project evidence, team members, and proposal are accurate;
- there is no conflict or duplicate application;
- CIX has not implied a guarantee of funding.

A verified CIX account should mean “CIX reviewed this account,” not “CIX guarantees eligibility or that funding will be awarded.”

## Organization verification

Organizations should use the same approved process:

- legal or registered name;
- official registration number;
- official website;
- sector;
- optional HTTPS registration or authorization proof;
- a named organization representative.

Review organizations against an official registry or an authorized local institution, then mark them verified. Only verified organizations should publish challenges or funding listings.

## Privacy and security

- Collect only what CIX needs for review.
- Keep review documents private and restrict administrator access.
- Mask student numbers, dates of birth, and unrelated identity details.
- Use HTTPS links; do not accept public links that expose files without consent.
- Keep a timestamped approval or rejection reason.
- Do not store passwords or email reset codes.
- Tell users how long CIX retains evidence and how to request deletion where applicable.
- Reverify accounts after long inactivity or suspicious changes.
- Log verification actions through the existing CIX audit or administrator workflow.

## Minimum pilot controls

For a one-campus pilot:

1. Name one National administrator and one institution contact.
2. Use a small, written verification checklist.
3. Verify a pilot list of students first.
4. Test one student application through the full approval process.
5. Test one organization challenge through organization verification.
6. Review privacy and evidence handling after the first cohort.
7. Add batch institutional verification only after the pilot process is reliable.
