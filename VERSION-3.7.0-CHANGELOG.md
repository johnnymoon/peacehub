# Version 3.7.0 – CEWERS Administration, North-Central Controls and Printable Reports

## CEWERS
- Set the CEWERS and Knowledge Hub browser favicon to the Federal Government of Nigeria coat of arms (Wikimedia-hosted official coat-of-arms SVG).
- Added automatic LGA/Area Council coordinate lookup for CEWERS report, response, peace-action and report-linked peace-action forms. Latitude and longitude are populated after the selected LGA is resolved.
- Added latitude/longitude fields to response records and extended the LGA reference model to cache coordinates after a successful lookup. The geocoding service requires server internet access on first lookup; saved coordinates are reused afterwards.
- Restricted the CEWERS reference endpoint and state dropdowns to North-Central states and FCT. FCT/Federal Capital Territory values are normalised for selection and filtering.
- Added a dedicated Administration landing page that lists administrative destinations, including access administration, control data and Import/Export.
- Added Control Data Management CRUD for thematic areas, report categories/subcategories, response categories, peace-action categories, responder categories, peace-actor categories, North-Central states and LGAs/Area Councils. Geographic records are soft-deactivated to protect existing report references. Thematic areas are also included in Import/Export.
- Added LGA-based coordinate capture to responder and peace-actor registration forms, while preserving their multi-state coverage fields.
- Conflict Group category is now a dropdown populated from thematic areas. The thematic-area list is administrator-maintainable.
- Added printable report generation to Reports and My Reports. Users can set a document title, order records by date/state/type/severity and optionally group by state. The browser print dialog supports Save as PDF.
- Fixed Integrated Intervention Analysis by loading the existing CEWERS analytics endpoint into the dashboard analytics state.
- Added Conflict Groups to the existing JSON Import/Export dataset list.

## Knowledge and Learning Hub
- Changed the landing-page footer label from “Peace Hub · North-Central Nigeria” to “Peace Hub”.
- Removed image-credit captions and the image-credit link from the landing page.
- Retained North-Central-only state selection for Hub peace-action and peace-actor areas.

## Compatibility and validation
- Changes are additive; existing report references and report workflow endpoints remain in place.
- No database reset or reseeding is required. New coordinate fields are optional; coordinates are cached in existing LGA records when looked up.
- Node syntax checks passed for server routes and models.
- JSX transpile syntax checks passed for CEWERS and Hub pages/routing.
- Package JSON files validated and ZIP integrity checked.
- Full Vite production builds and live MongoDB/geocoding end-to-end tests were not run in this environment.
