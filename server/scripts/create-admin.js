import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Role } from '../src/models/index.js';
import { DEFAULT_ROLES } from '../src/utils/permissions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const { MONGODB_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Missing MONGODB_URI, ADMIN_EMAIL or ADMIN_PASSWORD in server/.env.');
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 10) {
  console.error('ADMIN_PASSWORD must contain at least 10 characters.');
  process.exit(1);
}
try {
  await mongoose.connect(MONGODB_URI);
  for (const role of DEFAULT_ROLES) await Role.updateOne({ name: role.name }, { $setOnInsert: role }, { upsert: true });
  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existing = await User.findOne({ email }).select('+password');
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  if (existing) {
    existing.name = ADMIN_NAME?.trim() || existing.name || 'System Administrator';
    existing.password = password;
    existing.role = 'System Administrator';
    existing.active = true;
    existing.organisation = null;
    existing.mustChangePassword = false;
    await existing.save();
    console.log(`Updated existing account and granted System Administrator access: ${email}`);
  } else {
    await User.create({ name: ADMIN_NAME?.trim() || 'System Administrator', email, password, role: 'System Administrator', organisation: null, active: true, mustChangePassword: false });
    console.log(`Created System Administrator account: ${email}`);
  }
  console.log('You can now sign in using ADMIN_EMAIL and ADMIN_PASSWORD from server/.env.');
} catch (error) {
  console.error('Administrator setup failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
