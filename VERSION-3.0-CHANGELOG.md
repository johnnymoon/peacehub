# Peace Knowledge and Learning Hub — Version 3.0

## Design corrections
- Removed the Contribute item from the left navigation.
- Removed the Organisations item from the left navigation (the Peace Actors directory remains available).
- Removed the WORKSPACE sidebar label.
- Kept Knowledge materials, Peace actions, Organisations and Community members on one four-column desktop statistics row.
- Removed the NORTH-CENTRAL NIGERIA label from the dashboard header.

## Main iteration
- Organisation profile management with contact details, website, type, thematic focus, states and member directory.
- Organisation-scoped organisation administrators and membership views.
- Email invitation workflow with seven-day activation links, account activation and invitation resend.
- Forgotten-password recovery with one-hour, single-use reset links.
- SMTP mail integration through environment configuration; no SMTP credentials are included.
- Granular role permissions, including content-category access and category-specific approval responsibilities.
- Administrative dashboard for user activity, organisation participation, content contributions, peace actions and recent audit events.
- Added audit entries for organisation profile updates, invitations, invitation acceptance and password recovery.

## Important configuration
Configure SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM and APP_URL in `server/.env`. The new server dependency is `nodemailer`; run `npm install` in the server directory.

## Verification boundary
Source syntax and JSX parsing are checked in the build environment. A live MongoDB Atlas test, actual SMTP delivery test and full dependency installation/build are environment-dependent and must be completed after installation in the deployment environment.

## Feedback update — Hub dashboard and directories

- Added a feature/content slider to the Hub home page and separated it from the Dashboard page.
- Added a latest conflict/peace news feed using Google News RSS, restricted to the last seven days, with source initials as a colored thumbnail fallback.
- Added news capture on the Dashboard for authenticated users with dashboard access (not on the Home news listing).
- Added quick links to Peace Hub, Dashboard, CEWERS, Peace Actions and Peace Actors.
- Made user initials open the profile page and displayed the user's access group/role in the header.
- Added Peace Action create/edit/delete controls for users with the corresponding permissions, clickable detail pages, list/map modes and state filtering.
- Added Peace Actor detail pages and clickable directory titles.
- Made dashboard activity items clickable.
- Replaced the Peace Hub initials with Nigeria's coat of arms in the brand area (Wikimedia Commons attribution included in client/public/THIRD-PARTY-ASSETS.md).
- Grouped approvals, user administration, invitations, organisation management, access control and settings under Admin navigation.
- Confirmed logout remains visible in the shared layout for all user roles.
- Updated published knowledge repository access so all authenticated Hub users can view published content across organisations; unpublished content remains restricted.


## Public landing page update — November 2026

- Moved the Home page to a public, full-width landing page available before sign-in.
- Removed Home from the authenticated dashboard sidebar navigation.
- Kept the authenticated Dashboard route, community activity feed and key statistics intact.
- Added a public slider with conflict-affected community imagery from Benue State and source/licensing credits.
- Added sign-in and authenticated dashboard entry links on the landing page.


## Version 3.1 — Landing and content discovery updates

- Removed the "YOUR COMMUNITY AT A GLANCE" dashboard label.
- Added Add Material and Add News dashboard actions side by side.
- Added a news feed beneath the Learn About the Hub section with a North-Central state/FCT filter.
- Added state tagging to user-submitted news and state inference for external RSS items.
- Added thematic-area filter to the Knowledge Repository alongside content type.
- Added Federal Government of Nigeria coat-of-arms branding to the landing and login pages and a favicon.
- Added UK International Development, SPRiNG and Tetra Tech partner logos to the landing and login page footers.


## Version 3.2 — Workspace and news administration

- Removed the authenticated workspace topbar showing "Knowledge and Learning Hub" and the user group/avatar.
- Changed the dashboard title to **Dashboard**.
- Right-aligned Add Material and Add News with matching green button styles.
- Added Admin → News Management for System Administrators.
- Added Google News RSS import into MongoDB, deduplication by article URL, and add/update/skip counts.
- Added news CRUD, search, state filtering, selection and batch deletion.
- Added a database index for news state and event date.
