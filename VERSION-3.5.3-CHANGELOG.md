# Version 3.5.3 – Evidence Upload Form Fix

## Knowledge and Learning Hub
- Fixed the missing evidence upload component on the Add/Edit Peace Action form.
- The form now displays a multiple-file picker, selected-file list, and remove controls before saving.
- Peace Action create/update requests now submit the form fields and evidence files as multipart FormData using the backend's `evidence` field.
- Existing evidence is listed when editing a peace action; newly uploaded evidence is appended.
- Peace Action detail links now resolve against the configured API server origin, rather than the Hub frontend origin.

## Validation
- React JSX transpile syntax validation passed.
- ZIP integrity checked successfully.
- Live MongoDB upload/download and full production build were not run.
