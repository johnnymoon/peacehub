import jwt from 'jsonwebtoken';
import { User, Role } from '../models/index.js';
import { DEFAULT_ROLES } from '../utils/permissions.js';

export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Authentication required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate('organisation');
    if (!user || !user.active) return res.status(401).json({ message: 'Account unavailable' });
    const role = await Role.findOne({ name: user.role }).lean();
    const fallback = DEFAULT_ROLES.find(item => item.name === user.role);
    req.user = user;
    req.role = role || fallback || null;
    req.permissions = role?.permissions || fallback?.permissions || [];
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid or expired session' });
  }
}

export const hasPermission = (req, permission) => req.permissions?.includes('*') || req.permissions?.includes(permission);
export const requirePermission = (...permissions) => (req, res, next) => {
  if (permissions.some(permission => hasPermission(req, permission))) return next();
  return res.status(403).json({ message: 'You do not have permission for this action' });
};
export const allow = (...roles) => (req, res, next) => roles.includes(req.user.role)
  ? next()
  : res.status(403).json({ message: 'You do not have permission for this action' });
