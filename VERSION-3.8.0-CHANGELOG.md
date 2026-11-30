# Version 3.8.0 – Navigation, list filters and North-Central demo seed

## CEWERS navigation
- Moved Notifications out of the left navigation; a notification bell in the top bar opens the Notifications page.
- Grouped Reports, My Reports and Conflict Groups under Reports.
- Grouped Responses, Responders, Peace Actions and Peace Actors under Response.
- Grouped administrative destinations under Admin.

## List filters
- Added start date, end date, status and priority filters to Reports, My Reports, Responses and Peace Actions.
- Added an optional priority field (default Medium) to official responses and shared peace-action records so the requested priority filter is usable for new and existing records.
- Existing report workflows and role permissions are unchanged.

## Sample data
- Added `server/scripts/seed-northcentral-demo.js` and `npm run seed:northcentral`.
- Idempotently seeds publicly known SPRiNG partners, other documented peacebuilding organisations, publicly reported North-Central-relevant military formations and responder agencies.
- Adds sample `markers` collection records and geolocated peace actor/responder profiles for map testing.
- All map pins are city/town reference points and all seed records are labelled as demo/reference data. They are not live incident locations, exact facilities, or operational deployments.

## Validation
- Node syntax checks passed for the new seed script and modified model files.
- TypeScript JSX transpilation syntax checks passed for CEWERS Pages, Layout and main entry.
- Package JSON validation passed.
- No live MongoDB seed execution or production Vite build was performed in this environment.
