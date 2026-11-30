# Version 3.5.2 – Peace Action Evidence Uploads

## Knowledge and Learning Hub
- The Add/Edit Peace Action form on “Peace actions & projects” now supports selecting and uploading multiple evidence files in one submission.
- Evidence formats supported: PDF; Word, PowerPoint and Excel formats; OpenDocument formats; CSV, TXT and RTF; common image formats; audio; video; and ZIP archives.
- Upload limit: 20 files per submission, maximum 50 MB per file.
- Evidence is stored in the existing PeaceAction `attachments` field with original filename, stored filename, MIME type, size and upload timestamp.
- Peace Action details now display evidence files with links to open or download them.
- Editing a peace action can add further evidence without replacing previously uploaded attachments.

## Validation
- Backend API route passed `node --check`.
- Knowledge Hub React page passed JSX transpile syntax validation.
- ZIP integrity checked successfully.
- Full production build and live upload/download test were not run in this environment.
