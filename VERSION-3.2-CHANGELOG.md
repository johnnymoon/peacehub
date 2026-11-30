# Version 3.2 — Workspace and News Management

## Workspace layout
- Removed the authenticated topbar showing “Knowledge and Learning Hub” and the user group/avatar display from all pages in the navigation layout.
- Changed the dashboard heading to **Dashboard**.
- Aligned Add Material and Add News to the right and applied the same green primary-button style to both.

## News administration
- Added Admin → News Management for System Administrators.
- Added Google News RSS import for current conflict and peace-related news from the last seven days.
- Imported items are saved to MongoDB's `newsitems` collection.
- Import matches existing articles by URL and reports added, updated and unchanged items.
- Added news-item create, read, update and delete operations.
- Added keyword/source filtering and a North-Central state/FCT filter.
- Added select-all and batch deletion.
- Added an indexed state field and state/event-date compound index.

## Update notes
- No database reset or seed script is required.
- Restart the Node.js server so Mongoose can create the news state index.
- Google News import requires server-side internet access.
- News Management is restricted to System Administrator accounts.


## Version 3.3 — Landing page news and slider settings

- Removed landing-page news thumbnails and initials; news is now text-only.
- Added Admin → Landing Page Slider settings for System Administrators.
- Added slide create/remove, reorder, preview and edit controls for image path/URL, eyebrow, title, description and image credits.
- Persisted slider configuration in the MongoDB Settings collection (`landingSlider`).
- Added a public read-only slider configuration endpoint and protected administrator update endpoint.
- Default slider content is retained as a fallback.
