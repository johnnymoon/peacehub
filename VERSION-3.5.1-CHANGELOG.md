# Version 3.5.1 – CEWERS and Knowledge Hub fixes

## CEWERS
- Fixed the Peace Actions form crash caused by referencing an undefined LGA list. The LGA dropdown now uses the peace-action form's state-filtered LGA list.
- Reorganised report details into a two-column layout: report information and intervention cards on the left, workflow history on the right.
- Kept “Verify and assess” and “Assign intervention” side by side when both are available.
- Stacked the Official responses card above the Peace actions card in the left column.

## Knowledge and Learning Hub
- Added a CEWERS link to the landing-page top navigation beside “News & updates”. Set `VITE_CEWERS_URL` to the deployed CEWERS URL; the local default is `http://localhost:5174`.
- Updated root `install:all` to install root development dependencies (including `concurrently`) before installing the three applications.
- Removed the live Google News RSS feed from the public landing-page `/news` endpoint. The landing page now loads recent items from the Hub's `NewsItem` collection (`isExternal: false`) only.

## Validation
- Node syntax check passed for the updated backend API route.
- TypeScript JSX transpile syntax checks passed for both updated React page files.
- Full frontend production builds and live MongoDB workflow tests were not run in this environment.
