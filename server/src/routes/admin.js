import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User, Organisation, Role, AuditLog, Invitation, Content, PeaceAction, Activity } from '../models/index.js';
import crypto from 'crypto';
import { sendMail } from '../utils/mailer.js';
import { protect, requirePermission, allow } from '../middleware/auth.js';
import { PERMISSIONS, DEFAULT_ROLES } from '../utils/permissions.js';

const router = Router();
router.use(protect);
const safeUser = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  active: user.active,
  mustChangePassword: user.mustChangePassword,
  organisation: user.organisation || null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});
const isSystemAdmin = req => req.user.role === 'System Administrator';
const sameId = (a, b) => String(a || '') === String(b || '');

async function assertUserScope(req, target) {
  if (isSystemAdmin(req)) return true;
  return !isSystemAdmin(req)
    && req.user.organisation
    && sameId(target.organisation?._id || target.organisation, req.user.organisation._id);
}

async function log(req, action, entity, entityId, details = {}) {
  await AuditLog.create({ action, entity, entityId, user: req.user._id, details });
}

router.get('/permissions', requirePermission('roles.view', 'roles.manage'), (req, res) => res.json(PERMISSIONS));

router.get('/roles', requirePermission('roles.view', 'roles.manage'), async (req, res) => {
  let roles = await Role.find({ name: { $exists: true } }).sort({ isSystem: -1, name: 1 }).lean();
  if (!isSystemAdmin(req)) roles = roles.filter(role => ['Contributor', 'General User'].includes(role.name));
  res.json(roles);
});

router.post('/roles', allow('System Administrator'), async (req, res) => {
  const name = String(req.body.name || '').trim();
  const description = String(req.body.description || '').trim();
  const permissions = Array.isArray(req.body.permissions) ? [...new Set(req.body.permissions)] : [];
  const valid = new Set(PERMISSIONS.map(item => item.key));
  if (name.length < 3) return res.status(400).json({ message: 'Role name must contain at least 3 characters.' });
  if (permissions.some(item => !valid.has(item))) return res.status(400).json({ message: 'One or more permissions are invalid.' });
  if (await Role.exists({ name })) return res.status(409).json({ message: 'A role with this name already exists.' });
  const role = await Role.create({ name, description, permissions, scope: req.body.scope === 'organisation' ? 'organisation' : 'global', allowedCategories: Array.isArray(req.body.allowedCategories) ? [...new Set(req.body.allowedCategories.map(String))] : [], approvalCategories: Array.isArray(req.body.approvalCategories) ? [...new Set(req.body.approvalCategories.map(String))] : [], isSystem: false, createdBy: req.user._id });
  await log(req, 'Created role', 'Role', role._id, { name, permissions });
  res.status(201).json(role);
});

router.patch('/roles/:id', allow('System Administrator'), async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).json({ message: 'Role not found.' });
  const valid = new Set(PERMISSIONS.map(item => item.key));
  if (req.body.permissions !== undefined) {
    if (!Array.isArray(req.body.permissions) || req.body.permissions.some(item => !valid.has(item))) return res.status(400).json({ message: 'One or more permissions are invalid.' });
    role.permissions = role.name === 'System Administrator' ? ['*'] : [...new Set(req.body.permissions)];
  }
  if (req.body.description !== undefined) role.description = String(req.body.description).trim();
  if (req.body.allowedCategories !== undefined) role.allowedCategories = Array.isArray(req.body.allowedCategories) ? [...new Set(req.body.allowedCategories.map(String))] : [];
  if (req.body.approvalCategories !== undefined) role.approvalCategories = Array.isArray(req.body.approvalCategories) ? [...new Set(req.body.approvalCategories.map(String))] : [];
  await role.save();
  await log(req, 'Updated role permissions', 'Role', role._id, { name: role.name, permissions: role.permissions });
  res.json(role);
});

router.delete('/roles/:id', allow('System Administrator'), async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) return res.status(404).json({ message: 'Role not found.' });
  if (role.isSystem) return res.status(400).json({ message: 'Built-in system roles cannot be deleted.' });
  if (await User.exists({ role: role.name })) return res.status(409).json({ message: 'This role is assigned to users. Reassign those users before deleting it.' });
  await role.deleteOne();
  await log(req, 'Deleted role', 'Role', role._id, { name: role.name });
  res.json({ message: 'Role deleted.' });
});

router.get('/users', requirePermission('users.view'), async (req, res) => {
  const filter = {};
  if (!isSystemAdmin(req)) {
    if (!req.user.organisation) return res.status(403).json({ message: 'Your account is not linked to an organisation.' });
    filter.organisation = req.user.organisation._id;
  }
  if (req.query.role) filter.role = req.query.role;
  if (req.query.active === 'true') filter.active = true;
  if (req.query.active === 'false') filter.active = false;
  if (req.query.q) {
    const q = String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }];
  }
  const users = await User.find(filter).populate('organisation', 'name').sort({ createdAt: -1 }).limit(300);
  res.json(users.map(safeUser));
});

router.post('/users', requirePermission('users.create'), async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const roleName = String(req.body.role || 'General User');
  if (!name || !email || password.length < 10) return res.status(400).json({ message: 'Name, valid email and a password of at least 10 characters are required.' });
  if (await User.exists({ email })) return res.status(409).json({ message: 'This email address is already registered.' });
  const role = await Role.findOne({ name: roleName });
  if (!role) return res.status(400).json({ message: 'Select a valid role.' });
  let organisationId = req.body.organisation || null;
  if (!isSystemAdmin(req)) {
    if (!req.user.organisation) return res.status(403).json({ message: 'Your account is not linked to an organisation.' });
    if (!['Contributor', 'General User'].includes(roleName)) return res.status(403).json({ message: 'Organisation Administrators may assign only Contributor or General User roles.' });
    organisationId = req.user.organisation._id;
  } else if (organisationId && !(await Organisation.exists({ _id: organisationId }))) {
    return res.status(400).json({ message: 'Selected organisation was not found.' });
  }
  if (role.scope === 'organisation' && !organisationId) return res.status(400).json({ message: 'This role requires the user to be linked to an organisation.' });
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), role: roleName, organisation: organisationId, active: req.body.active !== false, mustChangePassword: req.body.mustChangePassword !== false });
  await log(req, 'Created user', 'User', user._id, { email, role: roleName, organisation: organisationId });
  const result = await User.findById(user._id).populate('organisation', 'name');
  res.status(201).json(safeUser(result));
});

router.patch('/users/:id', requirePermission('users.update'), async (req, res) => {
  const target = await User.findById(req.params.id).populate('organisation', 'name');
  if (!target) return res.status(404).json({ message: 'User not found.' });
  if (!(await assertUserScope(req, target))) return res.status(403).json({ message: 'You can only manage users belonging to your organisation.' });
  if (!isSystemAdmin(req) && target.role === 'Organisation Administrator') return res.status(403).json({ message: 'Only the System Administrator can manage an Organisation Administrator account.' });
  const updates = {};
  if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
  if (req.body.email !== undefined) updates.email = String(req.body.email).trim().toLowerCase();
  if (req.body.role !== undefined) {
    const role = await Role.findOne({ name: req.body.role });
    if (!role) return res.status(400).json({ message: 'Selected role does not exist.' });
    if (!isSystemAdmin(req) && !['Contributor', 'General User'].includes(role.name)) return res.status(403).json({ message: 'Organisation Administrators cannot assign elevated roles.' });
    if (['System Administrator', 'Organisation Administrator'].includes(target.role) && !isSystemAdmin(req)) return res.status(403).json({ message: 'You cannot change an administrator account role.' });
    if (target.role === 'System Administrator' && role.name !== 'System Administrator') {
      const count = await User.countDocuments({ role: 'System Administrator', active: true });
      if (count <= 1) return res.status(400).json({ message: 'The last active System Administrator cannot be demoted.' });
    }
    updates.role = role.name;
  }
  if (isSystemAdmin(req) && req.body.organisation !== undefined) {
    if (req.body.organisation && !(await Organisation.exists({ _id: req.body.organisation }))) return res.status(400).json({ message: 'Selected organisation was not found.' });
    updates.organisation = req.body.organisation || null;
  }
  if (req.body.active !== undefined) {
    if (!isSystemAdmin(req) && !req.permissions.includes('users.deactivate')) return res.status(403).json({ message: 'You do not have permission to activate or deactivate accounts.' });
    if (typeof req.body.active !== 'boolean') return res.status(400).json({ message: 'Active must be true or false.' });
    if (sameId(target._id, req.user._id) && req.body.active === false) return res.status(400).json({ message: 'You cannot deactivate your own account.' });
    if (target.role === 'System Administrator' && req.body.active === false) {
      const count = await User.countDocuments({ role: 'System Administrator', active: true });
      if (count <= 1) return res.status(400).json({ message: 'The last active System Administrator cannot be deactivated.' });
    }
    updates.active = req.body.active;
  }
  const resultingRoleName = updates.role || target.role;
  const resultingRole = await Role.findOne({ name: resultingRoleName });
  const resultingOrganisation = updates.organisation !== undefined ? updates.organisation : target.organisation?._id || target.organisation;
  if (resultingRole?.scope === 'organisation' && !resultingOrganisation) return res.status(400).json({ message: 'This role requires the user to be linked to an organisation.' });
  if (updates.email && await User.exists({ email: updates.email, _id: { $ne: target._id } })) return res.status(409).json({ message: 'That email address is already in use.' });
  Object.assign(target, updates);
  await target.save();
  await log(req, 'Updated user', 'User', target._id, updates);
  const result = await User.findById(target._id).populate('organisation', 'name');
  res.json(safeUser(result));
});

router.post('/users/:id/reset-password', requirePermission('users.update'), async (req, res) => {
  const target = await User.findById(req.params.id).populate('organisation', 'name');
  if (!target) return res.status(404).json({ message: 'User not found.' });
  if (!(await assertUserScope(req, target))) return res.status(403).json({ message: 'You can only reset passwords for users belonging to your organisation.' });
  if (!isSystemAdmin(req) && target.role === 'Organisation Administrator') return res.status(403).json({ message: 'Only the System Administrator can reset an Organisation Administrator password.' });
  const temporaryPassword = String(req.body.temporaryPassword || '');
  if (temporaryPassword.length < 10) return res.status(400).json({ message: 'Temporary password must contain at least 10 characters.' });
  target.password = await bcrypt.hash(temporaryPassword, 12);
  target.mustChangePassword = true;
  await target.save();
  await log(req, 'Reset user password', 'User', target._id, { email: target.email });
  res.json({ message: 'Temporary password set. Share it securely with the user; they must change it at next login.' });
});


const tokenHash = value => crypto.createHash('sha256').update(value).digest('hex');
const canManageOrg = (req, id) => isSystemAdmin(req) || (req.user.organisation && sameId(req.user.organisation._id, id));

// Organisation profiles and member directory
router.get('/organisations', requirePermission('organisations.view'), async (req,res) => {
  const filter=isSystemAdmin(req)?{}:{_id:req.user.organisation?._id};
  const items=await Organisation.find(filter).sort({name:1}).lean();
  const counts=await User.aggregate([{$match:{active:true}},{$group:{_id:'$organisation',members:{$sum:1},administrators:{$sum:{$cond:[{$eq:['$role','Organisation Administrator']},1,0]}}}}]);
  const byId=new Map(counts.map(x=>[String(x._id),x]));
  res.json(items.map(x=>({...x,memberCount:byId.get(String(x._id))?.members||0,administratorCount:byId.get(String(x._id))?.administrators||0})));
});
router.post('/organisations', requirePermission('organisations.manage'), async (req,res) => {
  if(!isSystemAdmin(req)) return res.status(403).json({message:'Only the System Administrator can register new organisations.'});
  const name=String(req.body.name||'').trim();if(name.length<2)return res.status(400).json({message:'Organisation name is required.'});
  const org=await Organisation.create({...req.body,name,createdBy:req.user._id});await log(req,'Created organisation','Organisation',org._id,{name});res.status(201).json(org);
});
router.patch('/organisations/:id', requirePermission('organisations.manage'), async (req,res) => {
  const org=await Organisation.findById(req.params.id);if(!org)return res.status(404).json({message:'Organisation not found.'});
  if(!canManageOrg(req,org._id))return res.status(403).json({message:'You can only update your own organisation profile.'});
  const fields=['name','description','email','phone','website','organisationType','thematicFocus','states','lgas','latitude','longitude','contactPerson','address','logoUrl'];
  for(const field of fields)if(req.body[field]!==undefined)org[field]=req.body[field];
  await org.save();await log(req,'Updated organisation profile','Organisation',org._id,{fields:Object.keys(req.body)});res.json(org);
});
router.get('/organisations/:id/members', requirePermission('organisations.members.manage','users.view'), async (req,res) => {
  if(!canManageOrg(req,req.params.id))return res.status(403).json({message:'You can only view members of your own organisation.'});
  const users=await User.find({organisation:req.params.id}).populate('organisation','name').sort({createdAt:-1});res.json(users.map(safeUser));
});
router.get('/invitations', requirePermission('users.view'), async (req,res) => {
  const filter=isSystemAdmin(req)?{}:{organisation:req.user.organisation?._id};
  const items=await Invitation.find(filter).populate('organisation','name').populate('invitedBy','name').sort({createdAt:-1}).limit(200).lean();
  res.json(items.map(x=>({...x,tokenHash:undefined})));
});
router.post('/invitations', requirePermission('users.create'), async (req,res) => {
  const email=String(req.body.email||'').trim().toLowerCase(),name=String(req.body.name||'').trim(),roleName=String(req.body.role||'General User');
  if(!email||!/^\S+@\S+\.\S+$/.test(email))return res.status(400).json({message:'A valid email address is required.'});
  if(await User.exists({email}))return res.status(409).json({message:'This email already has an account.'});
  if(await Invitation.exists({email,acceptedAt:null,expiresAt:{$gt:new Date()}}))return res.status(409).json({message:'An active invitation already exists for this email.'});
  const role=await Role.findOne({name:roleName});if(!role)return res.status(400).json({message:'Select a valid role.'});
  let organisation=req.body.organisation||null;
  if(!isSystemAdmin(req)){if(!req.user.organisation)return res.status(403).json({message:'Your account is not linked to an organisation.'});if(!['Contributor','General User'].includes(roleName))return res.status(403).json({message:'Organisation Administrators may invite Contributors and General Users only.'});organisation=req.user.organisation._id;}
  if(role.scope==='organisation'&&!organisation)return res.status(400).json({message:'This role requires an organisation.'});
  if(organisation&&!(await Organisation.exists({_id:organisation})))return res.status(400).json({message:'Organisation not found.'});
  const raw=crypto.randomBytes(32).toString('hex'),expiresAt=new Date(Date.now()+7*24*60*60*1000);
  const invite=await Invitation.create({email,name,role:roleName,organisation,tokenHash:tokenHash(raw),expiresAt,invitedBy:req.user._id});
  const url=`${process.env.APP_URL||'http://localhost:5173'}/accept-invitation?token=${raw}`;
  try{await sendMail({to:email,subject:'You are invited to the Peace Knowledge and Learning Hub',text:`You have been invited to join the Peace Knowledge and Learning Hub. Accept your invitation within 7 days: ${url}`,html:`<p>You have been invited to join the Peace Knowledge and Learning Hub.</p><p><a href="${url}">Accept invitation and activate your account</a></p><p>This invitation expires in 7 days.</p>`});}
  catch(error){await invite.deleteOne();return res.status(503).json({message:error.message});}
  await log(req,'Sent user invitation','Invitation',invite._id,{email,role:roleName,organisation});res.status(201).json({message:`Invitation sent to ${email}.`,expiresAt});
});
router.post('/invitations/:id/resend', requirePermission('users.create'), async (req,res) => {
  const invite=await Invitation.findById(req.params.id);if(!invite||invite.acceptedAt||invite.expiresAt<new Date())return res.status(404).json({message:'Active invitation not found.'});
  if(!isSystemAdmin(req)&&!sameId(invite.organisation,req.user.organisation?._id))return res.status(403).json({message:'You can only resend invitations for your organisation.'});
  const raw=crypto.randomBytes(32).toString('hex');invite.tokenHash=tokenHash(raw);invite.expiresAt=new Date(Date.now()+7*24*60*60*1000);await invite.save();
  const url=`${process.env.APP_URL||'http://localhost:5173'}/accept-invitation?token=${raw}`;
  await sendMail({to:invite.email,subject:'Your Peace Knowledge Hub invitation',text:`Accept your invitation within 7 days: ${url}`,html:`<p><a href="${url}">Accept your invitation</a></p><p>This link expires in 7 days.</p>`});
  await log(req,'Resent user invitation','Invitation',invite._id,{email:invite.email});res.json({message:'Invitation resent.'});
});
router.get('/reports/overview', requirePermission('reports.view'), async (req,res) => {
  const since=new Date(Date.now()-30*24*60*60*1000);
  const [users,activeUsers,orgs,materials,actions,contributions,orgParticipation,audit]=await Promise.all([
    User.countDocuments(),User.countDocuments({active:true}),Organisation.countDocuments(),Content.countDocuments(),PeaceAction.countDocuments(),
    Content.aggregate([{$match:{createdAt:{$gte:since}}},{$group:{_id:{$dateToString:{format:'%Y-%m-%d',date:'$createdAt'}},count:{$sum:1}}},{$sort:{_id:1}}]),
    Organisation.aggregate([{$lookup:{from:'users',localField:'_id',foreignField:'organisation',as:'members'}},{$lookup:{from:'contents',localField:'_id',foreignField:'organisation',as:'materials'}},{$lookup:{from:'peaceactions',localField:'_id',foreignField:'organisation',as:'actions'}},{$project:{name:1,members:{$size:'$members'},materials:{$size:'$materials'},actions:{$size:'$actions'}}},{$sort:{members:-1}}]),
    AuditLog.find().sort({createdAt:-1}).limit(15).populate('user','name email').lean()
  ]);
  const [activity,logins]=await Promise.all([Activity.aggregate([{$match:{createdAt:{$gte:since}}},{$group:{_id:'$type',count:{$sum:1}}},{$sort:{count:-1}}]),AuditLog.aggregate([{$match:{createdAt:{$gte:since},action:'User login'}},{$count:'count'}])]);
  if(logins[0]?.count)activity.unshift({_id:'User logins',count:logins[0].count});
  res.json({summary:{users,activeUsers,organisations:orgs,materials,actions},contributions,organisationParticipation:orgParticipation,activity,recentAudit:audit});
});

export default router;
