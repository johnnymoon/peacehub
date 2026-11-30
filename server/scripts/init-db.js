import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Role } from '../src/models/index.js';
import { DEFAULT_ROLES } from '../src/utils/permissions.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Set MONGODB_URI in server/.env before running database initialization.');
  process.exit(1);
}

const states = ['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
const collections = ['users','organisations','contents','peaceactions','settings','activities','newsitems','auditlogs','categories','geographies','roles'];
const themes = ['Conflict Prevention','Peacebuilding','Early Warning','Mediation','Community Dialogue','Women, Peace and Security','Youth, Peace and Security','Human Rights','Reconciliation','Social Cohesion','Peace Education','Trauma Healing','Displacement','Farmer-Herder Relations'];

try {
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  for (const name of collections) {
    if (!(await db.listCollections({ name }).hasNext())) {
      try { await db.createCollection(name); console.log('Created collection:', name); }
      catch (error) { if (error.codeName !== 'NamespaceExists') throw error; }
    }
  }
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('organisations').createIndex({ name: 1 });
  await db.collection('contents').createIndex({ title: 'text', description: 'text', summary: 'text', keywords: 'text' });
  await db.collection('contents').createIndex({ status: 1, createdAt: -1 });
  await db.collection('peaceactions').createIndex({ state: 1, lga: 1, status: 1 });
  await db.collection('activities').createIndex({ createdAt: -1 });
  await db.collection('newsitems').createIndex({ eventDate: -1, createdAt: -1 });

  const now = new Date();
  await db.collection('settings').updateOne({ key: 'approvalWorkflow' }, { $setOnInsert: { key: 'approvalWorkflow', value: true, description: 'Require administrator review before publication', createdAt: now, updatedAt: now } }, { upsert: true });
  await db.collection('categories').updateOne({ key: 'peaceActionCategories' }, { $setOnInsert: { key: 'peaceActionCategories', items: ['Community Dialogue and Mediation','Peace Education and Awareness','Early Warning and Conflict Prevention','Reconciliation and Social Cohesion','Livelihoods and Economic Empowerment','Women, Peace and Security','Youth, Peace and Security','Trauma Healing and Psychosocial Support','Displacement and Reintegration','Human Rights and Protection','Farmer-Herder Engagement','Advocacy and Policy','Capacity Building','Research and Documentation','Other'], description: 'Available categories for peace action and project entries', createdAt: now, updatedAt: now } }, { upsert: true });
  await db.collection('categories').updateOne({ key: 'contentTypes' }, { $set: { key: 'contentTypes', items: ['Document','Video','Audio','External Link','Article','Post'], updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection('categories').updateOne({ key: 'thematicAreas' }, { $set: { key: 'thematicAreas', items: themes, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection('categories').updateOne({ key: 'conflictTypes' }, { $set: { key: 'conflictTypes', items: ['Farmer-Herder Conflict','Communal Conflict','Banditry','Insurgency','Resource Conflict','Political Violence','Gender-Based Violence','Inter-communal Tensions','Displacement-related Conflict','Other'], updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection('roles').updateOne({ key: 'systemRoles' }, { $set: { key: 'systemRoles', items: DEFAULT_ROLES.map(role => role.name), updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  await db.collection('geographies').updateOne({ key: 'nigeriaStates' }, { $set: { key: 'nigeriaStates', country: 'Nigeria', states, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
  for (const role of DEFAULT_ROLES) await Role.updateOne({ name: role.name }, { $setOnInsert: role }, { upsert: true });
  // Keep the delegated Organisation Administrator permission in existing installations.
  await Role.updateOne({ name: 'Organisation Administrator' }, { $addToSet: { permissions: 'actions.manage' } });

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const existing = await db.collection('users').findOne({ email });
    if (!existing) {
      await db.collection('users').insertOne({ name: process.env.ADMIN_NAME || 'System Administrator', email, password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: 'System Administrator', organisation: null, active: true, mustChangePassword: false, createdAt: now, updatedAt: now });
      console.log('Created initial System Administrator:', email);
    } else console.log('Administrator account already exists:', email);
  } else console.log('ADMIN_EMAIL/ADMIN_PASSWORD not set; use npm run create-admin --prefix server after configuring server/.env.');

  console.log('Database initialization complete. Existing data was not deleted.');
} catch (error) {
  console.error('Database initialization failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
