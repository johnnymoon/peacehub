export const PERMISSIONS = [
  { key: 'dashboard.view', label: 'View dashboard', group: 'Workspace' },
  { key: 'content.view', label: 'View knowledge materials', group: 'Knowledge' },
  { key: 'content.create', label: 'Submit knowledge materials', group: 'Knowledge' },
  { key: 'content.review', label: 'Review and approve submissions', group: 'Knowledge' },
  { key: 'content.manage', label: 'Edit and delete knowledge materials', group: 'Knowledge' },
  { key: 'content.review.all', label: 'Approve all content categories', group: 'Knowledge' },
  { key: 'organisations.members.manage', label: 'Manage organisation members', group: 'Organisations' },
  { key: 'reports.view', label: 'View administrative analytics', group: 'Administration' },
  { key: 'actions.view', label: 'View peace actions and projects', group: 'Peace actions' },
  { key: 'actions.create', label: 'Create peace actions and projects', group: 'Peace actions' },
  { key: 'actions.manage', label: 'Edit and delete peace actions and projects', group: 'Peace actions' },
  { key: 'organisations.view', label: 'View organisation directory', group: 'Organisations' },
  { key: 'organisations.manage', label: 'Create and manage organisations', group: 'Organisations' },
  { key: 'users.view', label: 'View users in permitted scope', group: 'Administration' },
  { key: 'users.create', label: 'Create users in permitted scope', group: 'Administration' },
  { key: 'users.update', label: 'Update users in permitted scope', group: 'Administration' },
  { key: 'users.deactivate', label: 'Activate and deactivate users', group: 'Administration' },
  { key: 'roles.view', label: 'View role definitions', group: 'Administration' },
  { key: 'roles.manage', label: 'Create and manage roles and permissions', group: 'Administration' },
  { key: 'settings.view', label: 'View system settings', group: 'Administration' },
  { key: 'settings.manage', label: 'Change system settings', group: 'Administration' },
  { key: 'audit.view', label: 'View audit history', group: 'Administration' }
];

export const DEFAULT_ROLES = [
  {
    name: 'System Administrator',
    description: 'Full access to all platform modules, users, organisations, roles and settings.',
    scope: 'global',
    isSystem: true,
    permissions: ['*']
  },
  {
    name: 'Organisation Administrator',
    description: 'Manages users and contributions belonging to their own organisation.',
    scope: 'organisation',
    isSystem: true,
    permissions: ['dashboard.view','content.view','content.create','content.review','actions.view','actions.create','organisations.view','organisations.manage','organisations.members.manage','users.view','users.create','users.update','users.deactivate','roles.view','settings.view','actions.manage']
  },
  {
    name: 'Contributor',
    description: 'Creates knowledge contributions and peace action records.',
    scope: 'organisation',
    isSystem: true,
    permissions: ['dashboard.view','content.view','content.create','actions.view','actions.create','organisations.view']
  },
  {
    name: 'General User',
    description: 'Discovers and reads published knowledge and peace action information.',
    scope: 'global',
    isSystem: true,
    permissions: ['dashboard.view','content.view','actions.view','organisations.view']
  }
];
