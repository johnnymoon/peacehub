# Version 3.5 — CEWERS workflow, shared directory and data transfer

## CEWERS platform
- Added the Federal Republic of Nigeria coat of arms in the CEWERS sidebar and sign-in page, with a bundled fallback asset.
- Removed the “NORTH-CENTRAL NIGERIA” sidebar text.
- Set the dashboard statistics to four columns and two rows (eight KPI boxes).
- The Peace Actors Directory now reads the Hub's shared `organisations` collection. Legacy CEWERS-only peace actor records are migrated/matched to Hub organisation records when the directory is opened; assignment reference records are synchronized to those Hub organisations.
- Added a direct link from CEWERS Peace Actors Directory to the Hub directory.

## Report details
- Added **Verify and assess** and **Assign intervention** buttons beneath report information. Each opens its respective pop-up form.
- Official responses and Peace actions are displayed beneath those buttons.
- The right-hand details panel contains Workflow history only.
- Fixed the Record peace action workflow: it opens a dedicated page where users can search and attach an existing unlinked peace action or create a new peace action linked to the current report.
- Added an API endpoint for attaching an existing peace action to a report, including workflow history and audit records.

## Administration
- Added an Administration submenu with **Admin dashboard** and **Import & Export**.
- Import/export supports JSON datasets for reports, official responses, peace actions, Hub peace actor/organisation records, responder agencies, assignments, workflow history, verification assessments and response assignments.
- Imports update records with matching IDs and create records without IDs. Validation failures are reported by record index.
- Admin import is limited to 2,000 records per file and JSON request body size is configured to 25 MB.
- Peace actor registration in CEWERS creates a Hub organisation and a linked CEWERS assignment reference.

## Update notes
- No database initialization is required.
- Restart the Node.js backend and rebuild/restart the CEWERS frontend after updating.
- The coat-of-arms image is served from Wikimedia Commons with a local fallback; see `cewers/public/THIRD-PARTY-ASSETS.md`.
