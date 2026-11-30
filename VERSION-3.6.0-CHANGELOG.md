# Version 3.6.0 – Conflict Groups and Geographic List/Map Views

## CEWERS
- Added a lightweight Conflict Groups module for grouping related warnings and incidents.
- Added an optional `conflictGroup` reference to individual reports. Reports retain their original references and independent verification, assignment, response, peace-action and closure workflows.
- Added group creation, group listing/detail, report association and removal of a group association from the report detail page.
- Conflict group counts are derived from existing reports. No report copies are created.
- Group metadata is stored in the new `cewersConflictGroups` collection.
- No `GroupActivities` or `GroupEscalations` collections were added. No group escalation workflow or additional permission model was introduced.
- Added state and LGA/Area Council filters plus List/Map view switches for Reports, My Reports, Responses, Peace Actions, Responders and Peace Actors.
- Map markers use coordinates available on the existing records; records without coordinates remain visible in List view.

## Knowledge and Learning Hub
- Added state and LGA/Area Council filters to Peace Actions & Projects.
- Added state and LGA/Area Council filters to the Peace Actors directory.
- Existing List/Map views remain in place.

## Compatibility approach
- Changes are additive: existing report fields and workflow routes are retained, and group association is optional.
- No database reset or reseeding is required. MongoDB creates the new group collection when first used.

## Validation
- Node syntax checks passed for CEWERS routes and models.
- JSX transpile syntax checks passed for CEWERS pages, Hub pages and CEWERS routing.
- ZIP integrity checked.
- Full Vite production builds and live MongoDB/API end-to-end tests were not run.
