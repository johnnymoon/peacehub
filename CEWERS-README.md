# Conflict Early Warning and Early Response System (CEWERS)

CEWERS is a separate React application that shares the existing Peace Knowledge and Learning Hub's Node/Express API, MongoDB Atlas database, user accounts, organisations, role-definition collection, notifications and audit records. The CEWERS user interface runs separately on port **5174**; the Hub remains on **5173**; the shared API remains on **5000**.

## Architecture

```text
Knowledge & Learning Hub (React :5173) ─┐
                                        ├── Shared Node/Express API (:5000) ── MongoDB Atlas
CEWERS (React :5174) ───────────────────┘          │
                                                   ├── Shared: users, roles, organisations,
                                                   │   peaceactions, notifications, auditlogs,
                                                   │   activities, states, lgas, settings
                                                   └── CEWERS: cewersAccess, cewersReports,
                                                       reportCategories, reportSubcategories, reportVerifications,
                                                       reportAssignments, reportWorkflowHistory, reportAttachments,
                                                       responders, responderCategories, responses, responseCategories,
                                                       responseAssignments, responseUpdates, responseAttachments,
                                                       peaceActors, peaceActionCategories, peaceActionUpdates,
                                                       peaceActionAttachments, conflictGroups (optional report grouping)
```

CEWERS access is application-specific. A Hub user signs in with the same email and password, but a separate `cewersAccess` membership grants CEWERS roles and geographic/category scope. This avoids changing the user's Hub role when assigning CEWERS roles. CEWERS role definitions are also seeded into the shared `roles` collection with the `application: "CEWERS"` marker.

The existing Hub `peaceactions` collection is reused. CEWERS-specific fields (`cewersReport`, `peaceActor`, category, reference, progress, outcome and attachments) extend the existing PeaceAction schema without replacing Hub records.

## Roles

- **Reporter** — submit early warnings/incidents and view own reports.
- **Reviewer** — view reports within assigned jurisdiction, verify and assess reports, request information, assign responders/peace actors, monitor interventions and close reports.
- **Responder** — view assigned reports and record/update official responses.
- **Peace Actor** — record and update peace actions, including actions linked to reports or independently initiated.
- **Organisation Administrator** — manage CEWERS roles for members of their own organisation, within the limited role-assignment rules.
- **CEWERS Administrator** — manage CEWERS access, reference data, responder and peace actor records, and audit information.
- **System Administrator** — full access.

A user may hold more than one CEWERS role. Their Hub role remains independent. CEWERS access records can also restrict states, LGAs, allowed report subcategories and reviewer approval responsibilities.

## Terminology

**Responses** are official security, law-enforcement, military, enforcement or government interventions undertaken by Responders. **Peace Actions** are peacebuilding, prevention, dialogue, mediation, reconciliation, humanitarian or community interventions undertaken by Peace Actors. They are recorded separately and can both be linked to the same report. One does not automatically become the other.

## Setup

1. Preserve the existing Hub project and its `server/.env` file. Back up MongoDB before initialization.
2. Confirm `MONGODB_URI` points to the **same database name** used by the existing Knowledge Hub. The sample URI uses `peace_knowledge_hub`; do not accidentally point CEWERS to a different database.
3. In `server/.env`, allow both frontends:

   ```env
   CLIENT_URL=http://localhost:5173
   CEWERS_URL=http://localhost:5174
   # Or set CLIENT_URLS=http://localhost:5173,http://localhost:5174
   ```

4. Install the additional frontend dependencies:

   ```bash
   npm install --prefix cewers
   ```

5. Run the CEWERS database initialization from the project root:

   ```bash
   npm run init-cewers --prefix server
   ```

   The script is idempotent. It creates missing CEWERS collections/indexes, reuses shared Hub collections, seeds role definitions, categories, statuses/settings, sample responder/peace-actor organisations, and labelled development sample reports/responses/peace actions. It does not drop or replace existing Hub data.

6. Start the shared API and Hub as usual, then start CEWERS separately:

   ```bash
   npm run dev --prefix server
   npm run dev:cewers
   ```

   CEWERS: `http://localhost:5174`

   API health: `http://localhost:5000/api/health`

   To run the API and both frontends together:

   ```bash
   npm run dev:all
   ```

## Nigerian states and LGAs

All 37 state/FCT names are seeded. The initializer attempts to download and cache a complete 774-LGA JSON dataset at `server/data/nigeria_all_lgas.json`. If outbound internet is unavailable, it seeds North-Central LGAs as a fallback and prints a warning. For a complete national LGA list, download the dataset from the URL below, save it to that exact path, and rerun the initializer:

https://raw.githubusercontent.com/open-admin-data/nigeria-administrative-divisions/master/data/all-lga.json

The data source describes 37 states and 774 LGAs, including the six FCT Area Councils. Verify administrative naming with the relevant official Nigerian authority before operational use. Source and dataset notes: `server/data/README.md`.

## Sample accounts

The initializer seeds clearly labelled development sample records by default. Set `CEWERS_SEED_SAMPLE_DATA=false` in production to skip those sample organisation/agency/report/intervention records. The initializer does not create weak default passwords. To create three optional sample users, set `CEWERS_DEMO_PASSWORD` in `server/.env` to a strong password of at least 12 characters before running the initializer. It creates `cewers.reporter@example.test`, `cewers.reviewer@example.test`, and `cewers.responder@example.test`, with CEWERS roles assigned through `cewersAccess`. These are development-only accounts; remove them before production.

A Hub System Administrator is automatically granted CEWERS Administrator access by the initializer. Other users must be granted CEWERS roles through CEWERS Administration.

## Implemented interfaces and APIs

- Dashboard with report totals, warning/incident breakdown, verification, responses and peace action indicators, state/type charts, latest reports and mapped report locations.
- Report submission and My Reports; report detail; verification history; assignment to responders, reviewers or peace actors; workflow history; report closure.
- Separate Responses module for official interventions and progress updates.
- Separate Peace Actions module reusing the Hub's `peaceactions` collection.
- Responders and Peace Actors list/map directories.
- Notifications and CEWERS access administration.
- Reference data endpoints for states, LGAs, report categories and subcategories, responder categories, response categories, peace actor categories and peace action categories.
- Analytics endpoint for reporting trends, subcategories, severity, verification, response categories/agencies, peace action categories, integrated intervention counts and average verification time.
- Protected upload/download endpoints for report, response and peace action attachments. Metadata is indexed in the dedicated attachment collections; development file storage is local disk under `UPLOAD_DIR/cewers`.

Main CEWERS API paths (all require the shared JWT bearer token):

- `GET /api/cewers/access/me`
- `GET /api/cewers/dashboard`, `GET /api/cewers/analytics`
- `GET/POST /api/cewers/reports`, `GET /api/cewers/reports/:id`
- `PATCH /api/cewers/reports/:id/verify`, `POST /api/cewers/reports/:id/assign`, `PATCH /api/cewers/reports/:id/close`
- `GET/POST /api/cewers/responses`, `PATCH /api/cewers/responses/:id`
- `GET/POST /api/cewers/peace-actions`, `PATCH /api/cewers/peace-actions/:id`
- `GET/POST/PATCH /api/cewers/responders`, `GET/POST/PATCH /api/cewers/peace-actors`
- `GET /api/cewers/reference`, `GET /api/cewers/notifications`
- `GET/POST /api/cewers/access`, `DELETE /api/cewers/access/:id`
- `GET /api/cewers/admin/audit`, `GET /api/cewers/admin/audit-summary`

## Important production requirements / current boundaries

This is an initial integrated application build, not a production security certification. Before operational deployment:

- Configure private cloud object storage (S3/Azure Blob or equivalent), malware scanning, file retention and backups. Local disk upload is intended for development/testing.
- Review report confidentiality and sensitive operational data handling; add field-level encryption, stronger audit retention, incident response and penetration testing as appropriate.
- Configure HTTPS, strict CORS, rate limits for all sensitive routes, secure secrets, least-privilege MongoDB credentials and Atlas IP restrictions.
- Complete full end-to-end tests for all roles, jurisdiction/category restrictions, notifications, attachments and concurrent workflow updates.
- The current administration UI supports CEWERS membership, organisation creation, responder/peace-actor registration and category creation. Organisation Administrators have a separate Organisation Members page for scoped role assignment. Edit/deactivate APIs exist for organisations, directories and reference data; full edit screens, notification delivery by email/SMS, exports and advanced analytics filter controls can be expanded in the next iteration.
- The application does not automate operational/security decisions. Human reviewers and authorised responders remain responsible for verification, prioritisation and action.


## Version 3.5 update

CEWERS now shares its Peace Actors Directory with the Hub's `organisations` collection and includes report detail dialogs, a report-linked peace action page, and Admin → Import & Export. See `VERSION-3.5-CHANGELOG.md`.


### Version 3.5 installation

From the project root run `npm run install:all`, then `npm run dev:all` to start the Hub, API and CEWERS. To build the CEWERS frontend use `npm run build:cewers`. Preserve your existing environment files and upload folders. No database initialization is required for this version.

## Version 3.6.0 updates

- Conflict Groups is an optional grouping layer for interrelated warnings and incidents. Each report remains an independent record and keeps its own workflow.
- Group association is available from the report detail page; the Conflict Groups page lists groups and opens their associated reports.
- No group activity/escalation collections or new permission system were added.
- State and LGA/Area Council filters and List/Map switches are available across Reports, My Reports, Responses, Peace Actions, Responders and Peace Actors. Map markers appear where coordinates are stored.
