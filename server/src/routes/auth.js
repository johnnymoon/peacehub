import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Role, Organisation, Invitation, PasswordReset, AuditLog } from '../models/index.js';
import crypto from 'crypto';
import { sendMail } from '../utils/mailer.js';
import { protect } from '../middleware/auth.js';
import { DEFAULT_ROLES } from '../utils/permissions.js';

const r = Router();
const token = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const permissionsFor = async roleName => {
  const role = await Role.findOne({ name: roleName }).lean();
  return role?.permissions || DEFAULT_ROLES.find(item => item.name === roleName)?.permissions || [];
};
const payload = async user => ({
  id: user._id, name: user.name, email: user.email, role: user.role,
  organisation: user.organisation || null,
  mustChangePassword: !!user.mustChangePassword,
  permissions: await permissionsFor(user.role),
  allowedCategories: (await Role.findOne({name:user.role}).lean())?.allowedCategories || [],
  approvalCategories: (await Role.findOne({name:user.role}).lean())?.approvalCategories || []
});


const hashToken = value => crypto.createHash('sha256').update(value).digest('hex');
r.post('/accept-invitation', async (req,res) => {
  const raw=String(req.body.token||''), password=String(req.body.password||'');
  if(password.length<10) return res.status(400).json({message:'Password must contain at least 10 characters.'});
  const invite=await Invitation.findOne({tokenHash:hashToken(raw),acceptedAt:null,expiresAt:{$gt:new Date()}});
  if(!invite) return res.status(400).json({message:'This invitation is invalid or has expired.'});
  if(await User.exists({email:invite.email})) return res.status(409).json({message:'An account already exists for this email. Please sign in or request password recovery.'});
  const user=await User.create({name:invite.name||invite.email.split('@')[0],email:invite.email,password:await bcrypt.hash(password,12),role:invite.role,organisation:invite.organisation,active:true,mustChangePassword:false});
  invite.acceptedAt=new Date(); await invite.save();
  await AuditLog.create({action:'Accepted invitation',entity:'User',entityId:user._id,user:user._id,details:{email:user.email}});
  res.status(201).json({message:'Your account is active. You can now sign in.'});
});
r.post('/forgot-password', async (req,res) => {
  const email=String(req.body.email||'').trim().toLowerCase();
  const generic={message:'If an active account exists for that email, a password recovery link has been sent.'};
  const user=await User.findOne({email,active:true}); if(!user) return res.json(generic);
  const raw=crypto.randomBytes(32).toString('hex');
  await PasswordReset.deleteMany({user:user._id,usedAt:null});
  await PasswordReset.create({user:user._id,tokenHash:hashToken(raw),expiresAt:new Date(Date.now()+60*60*1000)});
  const url=`${process.env.APP_URL||'http://localhost:5173'}/reset-password?token=${raw}`;
  try { await sendMail({to:user.email,subject:'Reset your Peace Knowledge Hub password',text:`Use this link within one hour to reset your password: ${url}`,html:`<p>A password reset was requested for your Peace Knowledge Hub account.</p><p><a href="${url}">Reset your password</a></p><p>This link expires in one hour. If you did not request this, ignore this email.</p>`}); }
  catch(error){console.error('Password recovery email failed:',error.message);return res.status(503).json({message:'Password recovery email could not be sent. Please contact the hub administrator.'});}
  res.json(generic);
});
r.post('/reset-password', async (req,res) => {
  const raw=String(req.body.token||''), password=String(req.body.password||'');
  if(password.length<10) return res.status(400).json({message:'Password must contain at least 10 characters.'});
  const reset=await PasswordReset.findOne({tokenHash:hashToken(raw),usedAt:null,expiresAt:{$gt:new Date()}}).populate('user');
  if(!reset||!reset.user?.active) return res.status(400).json({message:'This password reset link is invalid or has expired.'});
  reset.user.password=await bcrypt.hash(password,12);reset.user.mustChangePassword=false;await reset.user.save();reset.usedAt=new Date();await reset.save();
  await PasswordReset.updateMany({user:reset.user._id,usedAt:null},{$set:{usedAt:new Date()}});
  await AuditLog.create({action:'Password recovered',entity:'User',entityId:reset.user._id,user:reset.user._id,details:{email:reset.user.email}});
  res.json({message:'Password reset successfully. You can now sign in.'});
});

r.post('/register', async (req, res) => {
  try {
    const { name, email, password, organisation } = req.body;
    if (!name || !email || !password || password.length < 8) return res.status(400).json({ message: 'Name, email and password (minimum 8 characters) are required' });
    if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });
    if (organisation && !(await Organisation.exists({ _id: organisation }))) return res.status(400).json({ message: 'Organisation not found.' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), organisation: organisation || null, role: 'General User' });
    res.status(201).json({ token: token(user), user: await payload(user) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

r.post('/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() }).select('+password').populate('organisation');
    if (!user || !user.active || !await bcrypt.compare(req.body.password || '', user.password)) return res.status(401).json({ message: 'Invalid email or password' });
    await AuditLog.create({action:'User login',entity:'User',entityId:user._id,user:user._id,details:{email:user.email}});
    res.json({ token: token(user), user: await payload(user) });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

r.get('/me', protect, async (req, res) => res.json({ user: { ...await payload(req.user), permissions: req.permissions } }));

r.post('/change-password', protect, async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  if (newPassword.length < 10) return res.status(400).json({ message: 'New password must contain at least 10 characters.' });
  const user = await User.findById(req.user._id).select('+password');
  if (!await bcrypt.compare(currentPassword, user.password)) return res.status(400).json({ message: 'Current password is incorrect.' });
  user.password = await bcrypt.hash(newPassword, 12);
  user.mustChangePassword = false;
  await user.save();
  res.json({ message: 'Password changed successfully.' });
});

export default r;
