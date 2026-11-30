# Peace Knowledge Hub – Version 2.0

## Administration and Access Control

### Delivered
- User management UI for creating accounts, editing profile information, assigning roles, linking organisations, activating/deactivating accounts and resetting passwords.
- Organisation Administrators are restricted to their own organisation and can assign only Contributor and General User roles. They cannot manage System Administrator or peer Organisation Administrator accounts.
- Role management UI for reviewing built-in roles, creating custom roles, editing permission sets and deleting unused custom roles.
- Permission catalogue covering dashboard, knowledge content, peace actions, organisations, users, roles, settings and audit history.
- API-level permission middleware; frontend route and navigation visibility are supplementary, not the security boundary.
- Temporary password reset sets `mustChangePassword`; the user is redirected to a password-change screen on their next login.
- Audit log entries for user creation/updates, password resets and role changes.
- Default role definitions are seeded automatically after the API connects to MongoDB.

### Existing database upgrade
No collection drop, database reinitialisation or sample-data reseed is required. Stop the server, update the code, then restart it. The API creates missing built-in role definition documents on startup. Keep your existing `server/.env` and `server/uploads` directory.

### Built-in roles
- System Administrator – full access.
- Organisation Administrator – organisation-scoped user administration and content review.
- Contributor – submit knowledge and create peace actions.
- General User – view published knowledge and directories.

### Important limitations
- User invitations are not emailed automatically. The administrator provides the initial password securely.
- Password reset is performed by an administrator and the temporary password must be shared securely.
- Custom role creation and permission editing are reserved for the System Administrator.
- Organisation-scoped boundaries are enforced for user management and content approval. Further per-record scope enforcement for future modules should use the same middleware pattern.
