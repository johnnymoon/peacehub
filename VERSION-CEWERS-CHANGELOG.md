# CEWERS Initial Integrated Build

- Added a separate React/Vite CEWERS frontend at `cewers/` (port 5174), styled to complement the Knowledge and Learning Hub.
- Added shared JWT login through the existing Hub authentication API.
- Added application-specific CEWERS access memberships so Hub roles remain independent of CEWERS roles.
- Added CEWERS role definitions to the shared `roles` collection.
- Added CEWERS backend models and routes for reports, verification, assignment, workflow history, responders, responses, peace actors, peace actions, notifications, geography and access administration.
- Reused existing Hub users, organisations, audit logs, settings, and `peaceactions` collection.
- Added separate official Responses and peacebuilding Peace Actions workflows.
- Added dashboard summaries, report trends/analytics endpoint, state/type summaries and Leaflet/OpenStreetMap map views.
- Added protected attachment upload/download endpoints for reports, responses and peace actions (local development storage).
- Added idempotent `server/scripts/init-cewers.js` and `npm run init-cewers --prefix server`.
- Added role-specific access scopes for states, LGAs, allowed report categories and reviewer approval categories.
- Added sample organisation, responder, peace actor, report, response and peace action records labelled as development samples.
- Added optional sample users only when `CEWERS_DEMO_PASSWORD` is configured.
- Added CORS support for both Hub and CEWERS frontend origins.
- No MongoDB credentials are embedded in the code. Existing `.env` and upload files are not included in the archive.
