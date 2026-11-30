import React, { useEffect, useMemo, useState } from 'react';
import { Search, UserPlus, RefreshCw, ShieldCheck, Save, Trash2, KeyRound, Users, LockKeyhole } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/Auth';
import { Empty, SectionTitle } from '../components/Widgets';

const roleCategories = ['Conflict Prevention','Peacebuilding','Early Warning','Mediation','Community Dialogue','Women, Peace and Security','Youth, Peace and Security','Human Rights','Reconciliation','Social Cohesion'];
const errorText = error => error.response?.data?.message || error.message || 'The request could not be completed.';
const makePassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint32Array(18);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, n => chars[n % chars.length]).join('');
};

export function UserManagement() {
  const { user } = useAuth();
  const systemAdmin = user?.role === 'System Administrator';
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [organisations, setOrganisations] = useState([]);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'General User', organisation: '' });

  const load = async () => {
    setError('');
    try {
      const [u, r, o] = await Promise.all([
        api.get('/admin/users', { params: { q: query || undefined } }),
        api.get('/admin/roles'),
        systemAdmin ? api.get('/organisations') : Promise.resolve({ data: [] })
      ]);
      setUsers(u.data);
      setRoles(r.data);
      setOrganisations(o.data);
    } catch (e) { setError(errorText(e)); }
  };
  useEffect(() => { load(); }, []);
  const roleOptions = useMemo(() => roles.map(role => role.name), [roles]);

  async function createUser(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await api.post('/admin/users', { ...form, organisation: systemAdmin ? (form.organisation || null) : undefined });
      setNotice(`Account created for ${form.email}. Share the initial password with the user through a secure channel.`);
      setForm({ name: '', email: '', password: '', role: 'General User', organisation: '' });
      setShowCreate(false); await load();
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  async function saveUser(item) {
    setBusy(true); setError(''); setNotice('');
    try {
      const payload = { name: item.name, email: item.email, active: item.active };
      if (systemAdmin || ['Contributor', 'General User'].includes(item.role)) payload.role = item.role;
      if (systemAdmin) payload.organisation = item.organisation?._id || item.organisation || null;
      await api.patch(`/admin/users/${item.id}`, payload);
      setNotice(`Updated ${item.email}.`); await load();
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  async function resetPassword(item) {
    const password = makePassword();
    if (!window.confirm(`Generate a temporary password for ${item.email}? They will be required to change it at next login.`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await api.post(`/admin/users/${item.id}/reset-password`, { temporaryPassword: password });
      setTemporaryPassword(`${item.email}: ${password}`);
      setNotice('Temporary password generated. Copy it and share it securely; it will not be shown again.');
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  return <>
    <SectionTitle title="User management" sub="Create accounts, assign roles and manage access to the Hub." action={<button className="primary" onClick={() => setShowCreate(v => !v)}><UserPlus size={16}/>{showCreate ? 'Close form' : 'Add user'}</button>} />
    {error && <div className="alert">{error}</div>}
    {notice && <div className="success">{notice}</div>}
    {temporaryPassword && <div className="panel temporary-password"><b>Temporary credentials — copy now</b><code>{temporaryPassword}</code><button className="secondary" onClick={() => navigator.clipboard?.writeText(temporaryPassword)}>Copy credentials</button><button className="iconbtn light-icon" onClick={() => setTemporaryPassword('')}>Dismiss</button></div>}

    {showCreate && <div className="panel admin-form-panel">
      <h3>Create user account</h3>
      <form className="dataform" onSubmit={createUser}>
        <div className="twofields"><div><label>Full name *</label><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></div><div><label>Email address *</label><input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></div></div>
        <div className="twofields"><div><label>Initial password (minimum 10 characters) *</label><input required minLength={10} type="password" autoComplete="new-password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/></div><div><label>Role *</label><select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>{roleOptions.map(role => <option key={role}>{role}</option>)}</select></div></div>
        {systemAdmin && <div><label>Organisation</label><select value={form.organisation} onChange={e => setForm({ ...form, organisation: e.target.value })}><option value="">No organisation</option>{organisations.map(org => <option key={org._id} value={org._id}>{org.name}</option>)}</select></div>}
        <p className="hint">New accounts are required to change this initial password at first login. Share it securely; email invitations are not yet enabled.</p>{!systemAdmin && <p className="hint">The new account will be linked to your organisation. Organisation Administrators can assign Contributor and General User roles.</p>}
        <button className="primary" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
    </div>}

    <div className="filters admin-user-filters"><div className="searchbox"><Search size={17}/><input placeholder="Search by name or email…" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()}/></div><button className="secondary" onClick={load}><RefreshCw size={15}/> Search</button></div>
    <div className="panel user-list-panel">
      <div className="admin-list-heading"><h3><Users size={17}/> Registered users</h3><span className="count">{users.length}</span></div>
      {users.length ? users.map(item => <div className="user-admin-row" key={item.id}>
        <div className="user-admin-ident"><div className="avatar">{item.name?.slice(0,1)?.toUpperCase()}</div><div><b>{item.name}</b><small>{item.email}</small><small>{item.organisation?.name || 'No organisation assigned'} · Joined {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}</small></div></div>
        <div className="user-admin-controls">
          <label>Role<select disabled={!systemAdmin && !['Contributor', 'General User'].includes(item.role)} value={item.role} onChange={e => setUsers(current => current.map(u => u.id === item.id ? { ...u, role: e.target.value } : u))}>{[...new Set([item.role, ...roleOptions])].map(role => <option key={role}>{role}</option>)}</select></label>
          {systemAdmin && <label>Organisation<select value={item.organisation?._id || ''} onChange={e => setUsers(current => current.map(u => u.id === item.id ? { ...u, organisation: organisations.find(o => o._id === e.target.value) || null } : u))}><option value="">No organisation</option>{organisations.map(org => <option key={org._id} value={org._id}>{org.name}</option>)}</select></label>}
          <label className="active-toggle"><input type="checkbox" checked={!!item.active} onChange={e => setUsers(current => current.map(u => u.id === item.id ? { ...u, active: e.target.checked } : u))}/> {item.active ? 'Active' : 'Inactive'}</label>
          <div className="user-row-actions"><button className="secondary" disabled={busy || item.id === user?.id || (!systemAdmin && item.role === 'Organisation Administrator')} onClick={() => saveUser(item)}><Save size={14}/> Save</button><button className="secondary" disabled={busy || (!systemAdmin && item.role === 'Organisation Administrator')} onClick={() => resetPassword(item)}><KeyRound size={14}/> Reset password</button></div>
        </div>
      </div>) : <Empty title="No users found" detail="Try a different search or create the first account."/>}
    </div>
  </>;
}

export function RoleManagement() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', scope: 'organisation', permissions: [], allowedCategories: [], approvalCategories: [] });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [r, p] = await Promise.all([api.get('/admin/roles'), api.get('/admin/permissions')]);
      setRoles(r.data); setPermissions(p.data);
      if (!selected && r.data.length) setSelected(r.data[0]);
      else if (selected) setSelected(r.data.find(x => x._id === selected._id) || r.data[0] || null);
    } catch (e) { setError(errorText(e)); }
  };
  useEffect(() => { load(); }, []);

  const grouped = useMemo(() => permissions.reduce((acc, permission) => { (acc[permission.group] ||= []).push(permission); return acc; }, {}), [permissions]);
  const currentPermissions = creating ? form.permissions : (selected?.permissions || []);
  const setPermission = (key, checked) => {
    const next = checked ? [...currentPermissions.filter(x => x !== '*'), key] : currentPermissions.filter(x => x !== key);
    if (creating) setForm(v => ({ ...v, permissions: next }));
    else setSelected(v => ({ ...v, permissions: next }));
  };

  async function saveRole() {
    setBusy(true); setError(''); setNotice('');
    try {
      let createdRole = null;
      if (creating) {
        const result = await api.post('/admin/roles', form);
        createdRole = result.data;
        setCreating(false); setForm({ name: '', description: '', scope: 'organisation', permissions: [], allowedCategories: [], approvalCategories: [] });
        setNotice('Custom role created.');
      } else {
        const result = await api.patch(`/admin/roles/${selected._id}`, { description: selected.description, permissions: selected.permissions, allowedCategories: selected.allowedCategories || [], approvalCategories: selected.approvalCategories || [] });
        setSelected(result.data); setNotice('Role permissions saved.');
      }
      await load();
      if (createdRole) setSelected(createdRole);
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  async function deleteRole() {
    if (!selected || selected.isSystem || !window.confirm(`Delete the custom role “${selected.name}”?`)) return;
    setBusy(true); setError('');
    try { await api.delete(`/admin/roles/${selected._id}`); setSelected(null); setNotice('Role deleted.'); await load(); }
    catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }

  return <>
    <SectionTitle title="Roles and permissions" sub="Define what each role can see and do across the platform." action={<button className="primary" onClick={() => { setCreating(true); setSelected(null); setForm({ name: '', description: '', scope: 'organisation', permissions: [], allowedCategories: [], approvalCategories: [] }); }}><ShieldCheck size={16}/> Create custom role</button>} />
    {error && <div className="alert">{error}</div>}{notice && <div className="success">{notice}</div>}
    <div className="role-manager">
      <div className="panel role-list"><h3>Available roles</h3>{roles.map(role => <button key={role._id} className={`role-choice ${!creating && selected?._id === role._id ? 'selected' : ''}`} onClick={() => { setCreating(false); setSelected(role); }}><span><b>{role.name}</b><small>{role.description}</small></span><span className="tag">{role.isSystem ? 'Built-in' : 'Custom'}</span></button>)}</div>
      <div className="panel role-editor">
        {creating ? <><h3>New custom role</h3><div className="dataform"><label>Role name *</label><input value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))} placeholder="e.g. Regional Reviewer"/><label>Description</label><textarea rows="2" value={form.description} onChange={e => setForm(v => ({ ...v, description: e.target.value }))}/><label>Scope</label><select value={form.scope} onChange={e => setForm(v => ({ ...v, scope: e.target.value }))}><option value="organisation">Organisation scope</option><option value="global">Global scope</option></select></div></> : selected ? <><div className="role-editor-heading"><div><h3>{selected.name}</h3><p>{selected.description}</p></div><span className="tag">{selected.isSystem ? 'Built-in role' : 'Custom role'}</span></div>{!selected.isSystem && <><label className="role-description-label">Description</label><input className="role-description-input" value={selected.description || ''} onChange={e => setSelected(v => ({ ...v, description: e.target.value }))}/></>}</> : <Empty title="Select a role" detail="Choose a role to review its permissions."/>}
        {(creating || selected) && <><div className="permission-heading"><LockKeyhole size={16}/><b>Module permissions</b><small>{currentPermissions.includes('*') ? 'Full access' : `${currentPermissions.length} permissions selected`}</small></div>{Object.entries(grouped).map(([group, items]) => <div className="permission-group" key={group}><h4>{group}</h4><div className="permission-grid">{items.map(permission => <label key={permission.key}><input type="checkbox" checked={currentPermissions.includes('*') || currentPermissions.includes(permission.key)} disabled={!creating && selected?.name === 'System Administrator'} onChange={e => setPermission(permission.key, e.target.checked)}/><span>{permission.label}</span></label>)}</div></div>)}{selected?.name === 'System Administrator' && <p className="hint">The System Administrator role always retains full access.</p>}<div className="permission-group"><h4>Content category access</h4><p className="hint">Leave access categories empty to allow all categories. Approval categories restrict which submissions this role may approve.</p><div className="permission-grid">{roleCategories.map(category => <label key={`view-${category}`}><input type="checkbox" checked={(creating?form.allowedCategories:selected?.allowedCategories||[]).includes(category)} disabled={!creating && selected?.name === 'System Administrator'} onChange={e=>{const key=creating?'allowedCategories':'allowedCategories';const current=creating?form.allowedCategories:(selected?.allowedCategories||[]);const next=e.target.checked?[...current,category]:current.filter(x=>x!==category);creating?setForm(v=>({...v,[key]:next})):setSelected(v=>({...v,[key]:next}));}}/><span>Access: {category}</span></label>)}</div><h4>Approval responsibilities</h4><div className="permission-grid">{roleCategories.map(category => <label key={`approve-${category}`}><input type="checkbox" checked={(creating?form.approvalCategories:selected?.approvalCategories||[]).includes(category)} disabled={!creating && selected?.name === 'System Administrator'} onChange={e=>{const key='approvalCategories';const current=creating?form.approvalCategories:(selected?.approvalCategories||[]);const next=e.target.checked?[...current,category]:current.filter(x=>x!==category);creating?setForm(v=>({...v,[key]:next})):setSelected(v=>({...v,[key]:next}));}}/><span>Approve: {category}</span></label>)}</div></div><div className="role-actions"><button className="primary" disabled={busy || (creating && !form.name.trim())} onClick={saveRole}><Save size={15}/>{busy ? 'Saving…' : creating ? 'Create role' : 'Save permissions'}</button>{!creating && selected && !selected.isSystem && <button className="danger" disabled={busy} onClick={deleteRole}><Trash2 size={15}/> Delete role</button>}</div></>}
      </div>
    </div>
  </>;
}

export function ChangePassword() {
  const { user, setUser, logout } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError('');
    if (form.newPassword.length < 10) return setError('Use at least 10 characters for the new password.');
    if (form.newPassword !== form.confirmPassword) return setError('The new passwords do not match.');
    try { await api.post('/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword }); setUser({ ...user, mustChangePassword: false }); setDone(true); }
    catch (e) { setError(errorText(e)); }
  }
  return <div className="panel password-panel"><div className="formicon"><LockKeyhole/></div><h2>Change your password</h2><p>Your administrator issued a temporary password. Set a new password to continue.</p>{error && <div className="alert">{error}</div>}{done ? <div className="success">Password changed successfully. You can now continue using the Hub.</div> : <form className="dataform" onSubmit={submit}><label>Temporary / current password</label><input type="password" required autoComplete="current-password" value={form.currentPassword} onChange={e => setForm({ ...form, currentPassword: e.target.value })}/><label>New password</label><input type="password" required minLength={10} autoComplete="new-password" value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })}/><label>Confirm new password</label><input type="password" required minLength={10} autoComplete="new-password" value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })}/><button className="primary">Update password</button></form>}{done && <button className="primary" onClick={() => window.location.assign('/')}>Continue to Hub</button>}<button className="secondary" onClick={logout}>Sign out</button></div>;
}
