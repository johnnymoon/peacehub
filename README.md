# Peace Knowledge and Learning Hub + CEWERS — Version 3.7.0

A modular React + Node.js/Express + MongoDB Atlas application for the North-Central Nigeria Knowledge and Learning Hub.

## Included in this build

- JWT authentication and four roles: System Administrator, Organisation Administrator, Contributor and General User.
- Dashboard statistics and community activity feed.
- Organisation directory and organisation registration (administrator).
- Knowledge repository with search, type filtering, file upload/download, external links, articles and posts.
- Peace actions/projects directory and registration, including multi-file evidence upload and evidence links.
- Peace actors list and map view (organisations with coordinates).
- Peace actions and peace actors include state and LGA/Area Council filters.
- CEWERS includes additive Conflict Groups for associating interrelated reports, plus geographic filters and List/Map views for reports, responses, peace actions and directories.
- Optional approval workflow switch, pending queue, approve/reject and review comments.
- Basic audit trail, database indexes and MongoDB initialization script.
- Administration workspace for user management, organisation-scoped administrators, role assignment and configurable permissions.
- Custom role creation, account activation/deactivation, temporary password resets and forced password change.
- Modular backend models, routes, middleware and React pages/components.

## Requirements

- Node.js 20 or newer (Node 18.18+ should also work)
- npm
- MongoDB Atlas database user and network access configured for your machine

## 1. Configure MongoDB

The supplied Atlas URI contains a placeholder. Do **not** put your real password in source code or share it in chat. Create `server/.env` from `server/.env.example` and replace `<password>` with your database user's password. URL-encode special characters in the password. The database name in this build is `peace_knowledge_hub`.

Example:

```env
PORT=5000
MONGODB_URI=mongodb+srv://johnyisa:YOUR_URL_ENCODED_PASSWORD@cluster0.gespmwj.mongodb.net/peace_knowledge_hub?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
UPLOAD_DIR=uploads
ADMIN_NAME=Hub Administrator
ADMIN_EMAIL=admin@example.org
ADMIN_PASSWORD=Choose-A-Strong-Password
```

For the first administrator, add `ADMIN_EMAIL` and `ADMIN_PASSWORD` to `server/.env` before initializing. The script creates the administrator only if that email does not already exist. Keep `.env` private and out of source control.

## 2. Install dependencies

From the project root:

```bash
npm install
npm run install:all
```

Or install each package separately with `npm install` in `server` and `client`.

## 3. Initialize MongoDB collections

From the project root:

```bash
npm run init-db --prefix server
```

This creates the collections and indexes for users, organisations, contents, peace actions, settings, activities, audit logs, categories, geographies and roles. It seeds the approval setting, role names, content types, thematic areas, conflict types and Nigeria's 36 states plus FCT. It does not destructively drop existing data. The LGA dataset is deliberately left extensible; add an authoritative LGA seed file in a later build rather than relying on an incomplete list.

## 4. Start the application

From the project root:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API health: http://localhost:5000/api/health

To build the production frontend:

```bash
npm run build --prefix client
```

## 5. First login and roles

Sign in using the administrator email/password configured in `server/.env`. New public registrations receive the `General User` role. System Administrators can manage all accounts and roles from User Management and Roles & Permissions. Organisation Administrators can manage members belonging to their own organisation and assign Contributor or General User roles.

## Notes / current MVP boundaries

- The approval workflow defaults to ON. Turn it OFF in Administration to auto-publish new contributions.
- When workflow is ON, contributions are not shown to ordinary users until approved. Review decisions are recorded.
- File uploads are limited to 50 MB and common document, image, audio and video formats. For production, use managed object storage (S3/Azure Blob) and malware scanning rather than local disk.
- Map markers are displayed for organisations with valid latitude/longitude. Map tiles require internet access; enter coordinates in organisation records through the API or database for now.
- Document summary currently uses the submitted description (or a short fallback); automatic PDF/Office text extraction and LLM summarisation are future modules.
- Search and filters are a first iteration; advanced faceted search, comments, notifications, version history, email invitations, full 774-LGA dataset and finer per-record permissions remain planned extension points.
- The frontend and backend are separate deployable applications. Configure `CLIENT_URL` and `VITE_API_URL` for deployed environments.

## API outline

All `/api/*` routes except `/api/auth/login`, `/api/auth/register` and `/api/health` require `Authorization: Bearer <token>`.

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard`, `GET/POST /api/organisations`
- `GET/POST /api/content`, `GET /api/content/:id`, `PATCH /api/content/:id/review`, `GET /api/files/:id`
- `GET/POST /api/actions`, `GET /api/activities`, `GET /api/pending`
- `GET /api/settings`, `PUT /api/settings/approval-workflow`, `GET /api/audit`

## Security checklist before deployment

1. Rotate any database credentials that have been shared in messages or documents.
2. Use a strong unique `JWT_SECRET`, HTTPS, a restricted Atlas IP allowlist and a least-privilege database user.
3. Set upload storage outside the public web root, scan files, back up MongoDB and configure retention.
4. Add email verification, password reset, CSRF strategy where applicable, stronger audit retention and automated tests before production use.

## Create or reset the initial System Administrator

1. Set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `MONGODB_URI` in `server/.env`.
2. From the project root, run:

   ```powershell
   npm run create-admin --prefix server
   ```

The helper creates the administrator if the email does not exist. If the email already exists, it updates that account's password and grants it the System Administrator role. Keep `server/.env` private and use a strong password.


## Version 2.0 – Administration and access control

This iteration adds an administration workspace for user accounts, roles and permissions. Existing collections and records are preserved.

### What changed

- User Management at `/users`: create accounts, edit profile and organisation assignment, assign roles, activate/deactivate accounts and reset passwords.
- Roles & Permissions at `/roles` (System Administrator only): view built-in roles, create custom roles, configure module permissions and delete unused custom roles.
- Organisation Administrators can manage users belonging to their own organisation and can assign only Contributor or General User roles. They cannot manage peer Organisation Administrators or System Administrators.
- System Administrators can manage users across organisations and assign all available roles. The last active System Administrator cannot be deactivated or demoted.
- Temporary password reset requires the user to change the password on next login.
- Role permission checks are enforced by the API, not just by hiding frontend navigation.
- Role definitions are automatically seeded when the API starts. No destructive database reinitialisation is required.
- User, role, permission and password-reset changes are written to the audit log.

### Upgrade an existing local copy

1. Back up the project folder.
2. Replace the project files with the contents of the Version 2.0 ZIP, preserving your existing `server/.env` and `server/uploads/` folder.
3. From the project root run `npm run install:all` if dependencies are not already installed. No new npm packages were added in this iteration.
4. Start the API and frontend with `npm run dev`. On startup, the API seeds the four built-in role definitions without deleting existing users or data.
5. Sign in as the System Administrator and open **User Management** and **Roles & Permissions**.

### Built-in roles

- System Administrator: full platform access.
- Organisation Administrator: user and content administration limited to their organisation; can assign Contributor and General User.
- Contributor: can submit knowledge materials and create peace actions.
- General User: read-only access to published materials and directories.

### Notes

- Creating a user does not send an email invitation yet. The administrator sets an initial password and shares it securely. Email invitations and password-reset email delivery can be added as a later module.
- Custom roles are created and assigned by the System Administrator. Their permissions are enforced by the backend. Organisation-scoped access is applied to organisation user management and content review.
- This iteration has passed Node.js syntax checks for the backend and JSX parsing checks for the frontend. A full Vite production build and live Atlas integration test were not run in this environment.

## Server-side scripts (Version 2.0)

Database scripts now live in `server/scripts/`, next to the server dependencies and Mongoose models. This avoids Node.js resolving packages from the wrong `node_modules` directory.

From the project root, use:

```powershell
npm run init-db --prefix server
npm run create-admin --prefix server
npm run seed-data --prefix server
```

The older `scripts/` entry points remain as compatibility wrappers, but the recommended commands above execute the scripts from `server/scripts/`. Keep your actual `server/.env` private; the ZIP contains only `.env.example`.


## Version 3.0 additions

- Organisation profiles and organisation-scoped member directory at `/organisation-admin`. System Administrators register organisations; Organisation Administrators maintain their own profile and view/manage their organisation's members within their permissions.
- Email invitations at `/invitations`, invitation acceptance at `/accept-invitation`, and password recovery at `/forgot-password` / `/reset-password`. Invitation links expire after 7 days; password recovery links expire after 1 hour and are single-use.
- SMTP email delivery is required. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, and `APP_URL` in `server/.env` using `server/.env.example`.
- Role definitions support allowed content categories and approval categories in addition to module permissions. Empty category lists mean all categories.
- Administrative dashboard at `/reports` summarises users, organisations, materials, peace actions, organisation participation, recent activity and audit events.
- Sidebar clean-up: removed Contribute and Organisations navigation links and the WORKSPACE label; removed the North-Central Nigeria eyebrow from the dashboard header. Dashboard statistics remain in a four-column row on desktop.

## Upgrade notes

1. Back up your existing project and MongoDB database.
2. Copy the Version 3.0 project files over the prior version, preserving `server/.env` and `server/uploads`.
3. Run `npm install` in `server` (this version adds `nodemailer`) and install client dependencies if prompted.
4. Configure SMTP values before testing invitations or password recovery.
5. Start the application as described below. Built-in role permissions are refreshed at API startup; custom role definitions are retained.

The SMTP server, email deliverability, MongoDB Atlas integration, and production deployment settings must be tested in your own environment.

---

# CEWERS companion application

This build now includes a separate Conflict Early Warning and Early Response System frontend under `cewers/`. It uses the same Node/Express backend, MongoDB database, Hub user accounts, organisations, role definitions, notifications and audit records. CEWERS is served on port `5174`; the Knowledge Hub remains on `5173`.

See **[CEWERS-README.md](./CEWERS-README.md)** for architecture, roles, setup, API endpoints, data initialization, sample accounts, geography dataset and production requirements.

Quick start for the separate CEWERS frontend:

```bash
npm install --prefix cewers
npm run init-cewers --prefix server
npm run dev:cewers
```

To start all three services (API, Hub frontend and CEWERS frontend):

```bash
npm run dev:all
```

The CEWERS database initialization is separate from the Hub initialization. Run it against the same `MONGODB_URI` database used by the Knowledge Hub. It does not drop or replace existing Hub records.

## Feedback update: dashboard, news and directory functionality

The authenticated Hub home page now includes a rotating feature slider, a conflict/peace news feed and quick links to the Hub, Dashboard and CEWERS. The separate Dashboard page retains statistics and clickable community activity, and includes the news capture form. The news feed combines user-submitted items with Google News RSS results queried for the last seven days; the backend applies a seven-day date filter. RSS availability and thumbnail availability depend on Google News. When no thumbnail is available, the interface shows a colored source-initial avatar. Any authenticated user with `dashboard.view` can create a Hub news item from the dashboard news capture form.

Peace Actions now support permission-controlled creation, editing and deletion, clickable details, list/map modes and state filtering. Peace Actor names link to organisation detail pages. Profile initials link to a profile page, and the header shows the user's access group/role. Admin functions are grouped under the Admin navigation section. Published repository content is available to all authenticated Hub users; pending/unpublished submissions remain access-restricted.

After applying this feedback update to an existing database, run `npm run init-db --prefix server` once to create/index the `newsitems` collection and add the delegated `actions.manage` permission to the Organisation Administrator role (the script is non-destructive).

The CEWERS launch URL can be configured using `VITE_CEWERS_URL` in the client environment. The Peace Hub shortcut can be configured using `VITE_PEACE_HUB_URL`. The Nigeria coat of arms is referenced from Wikimedia Commons; attribution and licensing notes are in `client/public/THIRD-PARTY-ASSETS.md`.

Note: The news feed requires outbound internet access from the Node.js server to Google News RSS. If that source is unavailable, user-submitted news still appears. Production deployments should configure the CEWERS URL, confirm the coat-of-arms image is permitted and reachable, and run the frontend production build and live API tests.


## Version 3.1 — Landing, news and repository filters

- Removed the dashboard's "YOUR COMMUNITY AT A GLANCE" eyebrow.
- Added side-by-side Add Material and Add News actions on the dashboard.
- Added the North-Central news list and state filter below the Learn About the Hub section on the public landing page.
- News captured from the dashboard can optionally be tagged to a North-Central state or the FCT.
- Added thematic-area filtering alongside content-type filtering in the Knowledge Repository.
- Added Federal Government of Nigeria coat-of-arms branding to the landing and sign-in pages, plus a site favicon.
- Added the UK International Development, SPRiNG and Tetra Tech partner logos from the user-provided image to the landing and sign-in page footers.

No database initialization is required for this version. The news state field is added to the existing NewsItem schema without requiring a collection reset.


## Version 3.2 — Workspace header and News Management

- Removed the workspace top header from authenticated pages, including the "Knowledge and Learning Hub" title and the group/avatar header display.
- Dashboard heading is now capitalized as **Dashboard**.
- Aligned Add Material and Add News to the right; both use the same green primary-button style.
- Added a System Administrator-only News Management page under Admin.
- Added Google News RSS import into the `newsitems` collection with URL-based duplicate detection and update/skip counts.
- Added news item create, read, update and delete operations, search, state filtering, select-all and batch delete.
- Added an indexed state field for news collection filtering.

No database reset or seed operation is required. Mongoose will create the new state index automatically when the server starts.


## Version 3.3 — Landing page news and slider settings

- Removed news thumbnails from the public landing page; news items display as text-only listings.
- Added Admin → Landing Page Slider for System Administrators.
- Administrators can add, remove, reorder and edit slides, including image path/URL, eyebrow, title, description and image credit fields.
- Slider settings are stored in MongoDB in the `settings` collection under the `landingSlider` key.
- Public landing page retrieves the saved slider configuration through a public read-only endpoint. The update endpoint requires System Administrator access.
- Existing default slider slides remain as fallback when no saved configuration exists.

No database reset or initialization is required.


### Configure slider images

In the Hub, sign in as a System Administrator and open **Admin → Landing Page Slider**. Add or edit a slide and enter either:
- A full public HTTPS image URL; or
- A path to an image placed in the React client's `public` folder, for example `/slider/slide-one.jpg`.

For local paths, copy the image to `client/public/slider/slide-one.jpg` before building/deploying the frontend. The admin page provides a preview and the public landing page uses the saved settings. Keep image files reasonably sized and use images you have permission to publish.


## Version 3.4

See `VERSION-3.4-CHANGELOG.md` for this update. Run `npm run init-db --prefix server` once to seed the `peaceActionCategories` list in the existing MongoDB `categories` collection. The Peace Action LGA coordinate lookup calls OpenStreetMap Nominatim from the server and caches successful results in `settings`.


## Version 3.5 — CEWERS workflow and data management

See `VERSION-3.5-CHANGELOG.md` for details.

### Import and export
After signing in with a CEWERS Administrator or System Administrator account, open **Administration → Import & Export**. Select a dataset and choose Export to download JSON. To import, choose the matching dataset, select a compatible JSON export, and confirm. Records with matching MongoDB IDs are updated; records without IDs are inserted. Import validation errors are shown in the result panel. Back up the database before importing operational data.

The Peace Actors Directory is shared with the Knowledge & Learning Hub through the MongoDB `organisations` collection. Do not maintain a separate CEWERS-only directory.


### Updating to Version 3.5

1. Back up the current project and MongoDB database.
2. Extract Version 3.5 over the existing source folder.
3. Keep the existing `server/.env`, `client/.env`, `cewers/.env` and upload directories.
4. From the project root, run:

```bash
npm run install:all
npm run dev:all
```

For a production CEWERS frontend build:

```bash
npm run build:cewers
```

No database initializer is needed for Version 3.5. The first visit to CEWERS → Peace Actors Directory reconciles legacy CEWERS actor records with the Hub's shared `organisations` collection. Review and back up the organisation data before first use if the database contains duplicate organisation names.


## Version 3.5.1 update

See `VERSION-3.5.1-CHANGELOG.md` for the CEWERS peace-action form fix, report details layout, Hub CEWERS navigation link, and collection-only landing-page news feed.


## Version 3.5.2 update

Peace actions support multiple evidence attachments in common document, spreadsheet, presentation, image, audio, video, text and archive formats. See `VERSION-3.5.2-CHANGELOG.md`.


## Version 3.7.0

See `VERSION-3.7.0-CHANGELOG.md` for CEWERS administration, control-data CRUD, North-Central state restrictions, LGA coordinate lookup, printable reports, dashboard analytics and Knowledge Hub landing-page updates.

## Version 3.8.0 update

- CEWERS navigation is grouped under Reports, Response and Admin. Notifications are opened from the bell icon in the top bar.
- Reports, My Reports, Responses and Peace Actions support start/end date, status and priority filters.
- Run the optional North-Central demo directory/map seed with `npm run seed:northcentral` from the project root (requires `server/.env` with `MONGODB_URI`). It is idempotent.
- The seed includes city/town reference markers and directory records. These are demonstration/reference pins only; verify agency contacts, coverage and current presence before using the records operationally.

Public reference sources used to identify programme partners and formations: SPRiNG partners (https://www.spring-nigeria.com/partners/); Nigerian Army divisional area announcements reported by Voice of Nigeria / NAN (https://von.gov.ng/president-tinubu-approves-army-expansion-to-twelve-divisions-nationwide/; https://nannews.ng/tinubu-expands-army-to-12-divisions/); public reporting on the new brigades (https://www.premiumtimesng.com/news/top-news/899085-army-chief-appoints-general-officers-commanding-for-newly-established-nigerian-army-divisions.html); NSCDC zonal commands (https://nscdc.gov.ng/wp-content/uploads/2025/09/ZONAL-COMMANDS.pdf); WANEP-Nigeria (https://wanepnigeria.org/); Benue State Commission for Peace and Reconciliation (https://peacecommission.be.gov.ng/); and Plateau State Peace Building Agency (https://radionigerianorthcentral.gov.ng/2026/09/23/plateau-state-government-reaffirms-partnership-with-csos-to-promote-peace/).
