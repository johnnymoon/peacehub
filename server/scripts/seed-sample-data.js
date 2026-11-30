import dotenv from 'dotenv';
import path from 'node:path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { Organisation, PeaceAction } from '../src/models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env regardless of the folder from which this script is invoked.
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is missing. Check server/.env.');
  process.exit(1);
}

const today = new Date();
const dateMonthsAgo = (months) => {
  const d = new Date(today);
  d.setMonth(d.getMonth() - months);
  return d;
};
const dateMonthsAhead = (months) => {
  const d = new Date(today);
  d.setMonth(d.getMonth() + months);
  return d;
};

// These are fictional demonstration records, not verified real organisations
// or interventions. Replace them with validated stakeholder information later.
const organisations = [
  {
    name: 'North Central Peace Initiative (DEMO)',
    description: 'Demonstration civil society organisation profile focused on community peacebuilding, dialogue and conflict prevention across North-Central Nigeria.',
    email: 'contact@ncpeace-demo.example.invalid',
    phone: '+234 800 000 0101',
    website: 'https://example.invalid/ncpeace-demo',
    organisationType: 'Civil Society Organisation',
    thematicFocus: ['Peacebuilding', 'Conflict Prevention', 'Community Dialogue', 'Early Warning'],
    states: ['Benue', 'Plateau', 'Nasarawa'],
    lgas: ['Makurdi', 'Gboko', 'Jos North', 'Jos South', 'Lafia'],
    latitude: 8.5364,
    longitude: 8.3150,
    contactPerson: 'Demo Contact – Programme Coordinator'
  },
  {
    name: 'Women for Peace and Resilience Network (DEMO)',
    description: 'Demonstration women-led network supporting women’s participation in peace processes, protection and community reconciliation.',
    email: 'hello@womenpeace-demo.example.invalid',
    phone: '+234 800 000 0102',
    website: 'https://example.invalid/womenpeace-demo',
    organisationType: 'Civil Society Organisation',
    thematicFocus: ['Women, Peace and Security', 'Mediation', 'Social Cohesion', 'Human Rights'],
    states: ['Plateau', 'Benue', 'Kogi'],
    lgas: ['Jos North', 'Bassa', 'Otukpo', 'Idah'],
    latitude: 9.8965,
    longitude: 8.8583,
    contactPerson: 'Demo Contact – Network Lead'
  },
  {
    name: 'Youth Dialogue and Action Forum (DEMO)',
    description: 'Demonstration youth-focused organisation promoting youth participation, peace education and prevention of violence.',
    email: 'info@youthdialogue-demo.example.invalid',
    phone: '+234 800 000 0103',
    website: 'https://example.invalid/youthdialogue-demo',
    organisationType: 'Youth-Led Organisation',
    thematicFocus: ['Youth, Peace and Security', 'Peace Education', 'Conflict Prevention'],
    states: ['Niger', 'Kwara', 'FCT'],
    lgas: ['Bosso', 'Chanchaga', 'Ilorin West', 'Abuja Municipal Area Council'],
    latitude: 9.0579,
    longitude: 7.4951,
    contactPerson: 'Demo Contact – Youth Engagement Officer'
  },
  {
    name: 'Community Mediation Support Centre (DEMO)',
    description: 'Demonstration organisation profile providing community mediation support, dialogue facilitation and reconciliation services.',
    email: 'office@mediation-demo.example.invalid',
    phone: '+234 800 000 0104',
    website: 'https://example.invalid/mediation-demo',
    organisationType: 'Community-Based Organisation',
    thematicFocus: ['Mediation', 'Reconciliation', 'Community Dialogue', 'Farmer-Herder Relations'],
    states: ['Nasarawa', 'Benue', 'Kogi'],
    lgas: ['Akwanga', 'Doma', 'Guma', 'Agatu', 'Lokoja'],
    latitude: 8.4920,
    longitude: 8.5160,
    contactPerson: 'Demo Contact – Mediation Coordinator'
  },
  {
    name: 'Early Warning and Community Resilience Network (DEMO)',
    description: 'Demonstration network collecting and analysing community-level risk information and supporting local early response coordination.',
    email: 'contact@ewcrn-demo.example.invalid',
    phone: '+234 800 000 0105',
    website: 'https://example.invalid/ewcrn-demo',
    organisationType: 'Peacebuilding Network',
    thematicFocus: ['Early Warning', 'Conflict Prevention', 'Displacement', 'Community Resilience'],
    states: ['Benue', 'Plateau', 'Niger', 'Nasarawa'],
    lgas: ['Logo', 'Guma', 'Bassa', 'Barkin Ladi', 'Rafi', 'Keffi'],
    latitude: 9.2182,
    longitude: 9.5179,
    contactPerson: 'Demo Contact – Early Warning Focal Person'
  },
  {
    name: 'Interfaith Harmony and Social Cohesion Centre (DEMO)',
    description: 'Demonstration interfaith and community organisation supporting trust-building, social cohesion and peaceful coexistence.',
    email: 'admin@interfaith-demo.example.invalid',
    phone: '+234 800 000 0106',
    website: 'https://example.invalid/interfaith-demo',
    organisationType: 'Faith-Based Organisation',
    thematicFocus: ['Social Cohesion', 'Interfaith Dialogue', 'Reconciliation', 'Peace Education'],
    states: ['Plateau', 'FCT', 'Nasarawa'],
    lgas: ['Jos North', 'Jos South', 'Abuja Municipal Area Council', 'Karu'],
    latitude: 9.0765,
    longitude: 7.3986,
    contactPerson: 'Demo Contact – Dialogue Facilitator'
  }
];

const actions = [
  {
    title: 'Community Dialogue for Farmer-Herder Conflict Prevention – DEMO',
    description: 'Demonstration peace action bringing together farmers, pastoralists, traditional leaders and local authorities to identify local tensions and agree practical conflict-prevention measures.',
    objectives: 'Improve communication, strengthen local dispute-resolution channels and reduce the risk of escalation around access to land and water.',
    organisationName: 'North Central Peace Initiative (DEMO)',
    state: 'Benue',
    lga: 'Guma',
    location: 'Community meeting venues in Guma LGA, Benue State',
    latitude: 7.9000,
    longitude: 8.7000,
    themes: ['Farmer-Herder Relations', 'Community Dialogue', 'Conflict Prevention'],
    conflictType: 'Farmer-Herder Conflict',
    startDate: dateMonthsAgo(2),
    endDate: dateMonthsAhead(4),
    status: 'Ongoing'
  },
  {
    title: 'Women Mediators Community Peacebuilding Programme – DEMO',
    description: 'Demonstration initiative supporting women peace champions to facilitate community conversations, identify protection concerns and participate in local mediation structures.',
    objectives: 'Increase women’s meaningful participation in community peace processes and improve referral of protection concerns.',
    organisationName: 'Women for Peace and Resilience Network (DEMO)',
    state: 'Plateau',
    lga: 'Jos North',
    location: 'Jos North communities, Plateau State',
    latitude: 9.8965,
    longitude: 8.8583,
    themes: ['Women, Peace and Security', 'Mediation', 'Human Rights'],
    conflictType: 'Inter-communal Tensions',
    startDate: dateMonthsAgo(5),
    endDate: dateMonthsAhead(1),
    status: 'Ongoing'
  },
  {
    title: 'Youth Peace Education and Rumour Management – DEMO',
    description: 'Demonstration youth-led outreach using peer learning and community conversations to address misinformation, hate speech and escalation risks.',
    objectives: 'Build youth capacity to identify harmful rumours, share verified information and promote non-violent responses.',
    organisationName: 'Youth Dialogue and Action Forum (DEMO)',
    state: 'Niger',
    lga: 'Chanchaga',
    location: 'Minna and surrounding communities, Niger State',
    latitude: 9.6139,
    longitude: 6.5569,
    themes: ['Youth, Peace and Security', 'Peace Education', 'Conflict Prevention'],
    conflictType: 'Communal Conflict',
    startDate: dateMonthsAgo(1),
    endDate: dateMonthsAhead(5),
    status: 'Ongoing'
  },
  {
    title: 'Local Mediation and Reconciliation Support – DEMO',
    description: 'Demonstration action to strengthen locally accepted mediation practices and support reconciliation after community disputes.',
    objectives: 'Improve access to impartial mediation and document locally agreed steps for rebuilding trust.',
    organisationName: 'Community Mediation Support Centre (DEMO)',
    state: 'Nasarawa',
    lga: 'Akwanga',
    location: 'Akwanga LGA, Nasarawa State',
    latitude: 8.9081,
    longitude: 8.4067,
    themes: ['Mediation', 'Reconciliation', 'Community Dialogue'],
    conflictType: 'Inter-communal Tensions',
    startDate: dateMonthsAgo(8),
    endDate: dateMonthsAgo(2),
    status: 'Completed'
  },
  {
    title: 'Community Conflict Early Warning and Referral Pilot – DEMO',
    description: 'Demonstration pilot for community focal points to share verified early-warning observations with designated coordination contacts using agreed referral procedures.',
    objectives: 'Improve the timeliness and quality of community risk information and clarify safe referral pathways.',
    organisationName: 'Early Warning and Community Resilience Network (DEMO)',
    state: 'Benue',
    lga: 'Logo',
    location: 'Logo LGA, Benue State',
    latitude: 7.8000,
    longitude: 9.1000,
    themes: ['Early Warning', 'Conflict Prevention', 'Community Resilience'],
    conflictType: 'Farmer-Herder Conflict',
    startDate: dateMonthsAgo(1),
    endDate: dateMonthsAhead(6),
    status: 'Ongoing'
  },
  {
    title: 'Interfaith Dialogue for Social Cohesion – DEMO',
    description: 'Demonstration interfaith initiative convening religious and community leaders to discuss shared concerns and promote peaceful coexistence.',
    objectives: 'Strengthen relationships across faith communities and establish regular channels for dialogue.',
    organisationName: 'Interfaith Harmony and Social Cohesion Centre (DEMO)',
    state: 'FCT',
    lga: 'Abuja Municipal Area Council',
    location: 'Selected communities in the Federal Capital Territory',
    latitude: 9.0579,
    longitude: 7.4951,
    themes: ['Social Cohesion', 'Interfaith Dialogue', 'Peace Education'],
    conflictType: 'Communal Conflict',
    startDate: dateMonthsAgo(3),
    endDate: dateMonthsAhead(3),
    status: 'Planned'
  },
  {
    title: 'Community Resilience and Displacement Support Mapping – DEMO',
    description: 'Demonstration mapping exercise to document community support services, local peace actors and priority concerns affecting displaced and host communities.',
    objectives: 'Improve coordination and identify gaps in peacebuilding and community support services.',
    organisationName: 'Early Warning and Community Resilience Network (DEMO)',
    state: 'Plateau',
    lga: 'Barkin Ladi',
    location: 'Barkin Ladi LGA, Plateau State',
    latitude: 9.5333,
    longitude: 8.8833,
    themes: ['Displacement', 'Community Resilience', 'Early Warning'],
    conflictType: 'Displacement-related Conflict',
    startDate: dateMonthsAgo(4),
    endDate: dateMonthsAhead(2),
    status: 'Ongoing'
  },
  {
    title: 'Community Trust-Building and Peace Clubs – DEMO',
    description: 'Demonstration peace education activity establishing school and community-based peace clubs to promote dialogue, tolerance and non-violent problem solving.',
    objectives: 'Equip young people with practical skills in communication, empathy and peaceful dispute resolution.',
    organisationName: 'Interfaith Harmony and Social Cohesion Centre (DEMO)',
    state: 'Nasarawa',
    lga: 'Karu',
    location: 'Karu LGA, Nasarawa State',
    latitude: 9.0094,
    longitude: 7.6228,
    themes: ['Peace Education', 'Social Cohesion', 'Youth, Peace and Security'],
    conflictType: 'Other',
    startDate: dateMonthsAgo(2),
    endDate: dateMonthsAhead(7),
    status: 'Ongoing'
  }
];

async function run() {
  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');

  const organisationIds = new Map();
  let orgCreated = 0;
  let orgUpdated = 0;

  for (const record of organisations) {
    const { name } = record;
    const existing = await Organisation.findOne({ name }).select('_id').lean();
    await Organisation.findOneAndUpdate(
      { name },
      { $set: record },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    const saved = await Organisation.findOne({ name }).select('_id').lean();
    organisationIds.set(name, saved._id);
    if (existing) orgUpdated += 1;
    else orgCreated += 1;
  }

  let actionCreated = 0;
  let actionUpdated = 0;

  for (const record of actions) {
    const organisation = organisationIds.get(record.organisationName);
    if (!organisation) {
      throw new Error(`Could not resolve organisation for action: ${record.title}`);
    }

    const { organisationName, ...actionFields } = record;
    const filter = { title: actionFields.title, organisation };
    const existing = await PeaceAction.findOne(filter).select('_id').lean();

    await PeaceAction.findOneAndUpdate(
      filter,
      { $set: { ...actionFields, organisation } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    if (existing) actionUpdated += 1;
    else actionCreated += 1;
  }

  console.log('\nSample data seeding completed.');
  console.log(`Organisations: ${orgCreated} created, ${orgUpdated} updated.`);
  console.log(`Peace actions: ${actionCreated} created, ${actionUpdated} updated.`);
  console.log('All seeded records are labelled DEMO and use non-deliverable example.invalid contact details.');
}

run()
  .catch((error) => {
    console.error('\nSeeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
