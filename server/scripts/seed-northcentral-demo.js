import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Organisation } from '../src/models/index.js';
import { Responder, PeaceActor } from '../src/models/cewers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const uri = process.env.MONGODB_URI;
if (!uri) { console.error('MONGODB_URI is missing. Check server/.env.'); process.exit(1); }
const ncStates = ['Benue','Kogi','Kwara','Nasarawa','Niger','Plateau','FCT'];
const seedTag = 'CEWERS-NORTHCENTRAL-DEMO-3.8';

// Publicly known peacebuilding institutions and SPRiNG partners. The state list
// records North-Central programme relevance, not verified local office/field deployment.
const peaceActors = [
 {name:'Tetra Tech International Development',category:'Development Partner',description:'SPRiNG programme lead. Demo directory profile for regional coordination; confirm current programme contacts and exact coverage before operational use.',website:'https://www.spring-nigeria.com/partners/',states:ncStates,lgas:[],themes:['Peacebuilding','Conflict Prevention','Programme Coordination'],latitude:9.0579,longitude:7.4951,state:'FCT',lga:'Abuja Municipal Area Council'},
 {name:'Nextier SPD',category:'Research and Policy Organisation',description:'SPRiNG partner; policy research and convening organisation. Demo map pin is an Abuja city reference, not a verified office or field deployment.',website:'https://www.spring-nigeria.com/partners/',states:ncStates,lgas:[],themes:['Policy Research','Conflict Analysis','Peacebuilding'],latitude:9.0579,longitude:7.4951,state:'FCT',lga:'Abuja Municipal Area Council'},
 {name:'Centre for Democracy and Development (CDD)',category:'Civil Society Organisation',description:'SPRiNG partner working in research, advocacy, capacity development and conflict-sensitive communications. Demo regional profile; verify current state activities.',website:'https://www.spring-nigeria.com/partners/',states:ncStates,lgas:[],themes:['Research','Advocacy','Conflict-sensitive Communications'],latitude:9.0579,longitude:7.4951,state:'FCT',lga:'Abuja Municipal Area Council'},
 {name:'Centre for Humanitarian Dialogue (HD)',category:'Peacebuilding Organisation',description:'SPRiNG partner and international diplomacy/peacebuilding organisation. Demo regional profile; confirm current activities and contact details.',website:'https://www.spring-nigeria.com/partners/',states:ncStates,lgas:[],themes:['Dialogue','Mediation','Peacebuilding'],latitude:9.0579,longitude:7.4951,state:'FCT',lga:'Abuja Municipal Area Council'},
 {name:'West Africa Network for Peacebuilding – Nigeria (WANEP-Nigeria)',category:'Peacebuilding Network',description:'National peacebuilding network with early warning and preventive peacebuilding work. North-Central demo map pin at Abuja city level; verify current state focal points.',website:'https://wanepnigeria.org/',states:ncStates,lgas:[],themes:['Early Warning','Conflict Prevention','Women, Peace and Security','Peacebuilding'],latitude:9.0579,longitude:7.4951,state:'FCT',lga:'Abuja Municipal Area Council'},
 {name:'Institute for Peace and Conflict Resolution (IPCR)',category:'Government Peacebuilding Institution',description:'Federal peace and conflict research/institutional resource. Demo map pin at Abuja city level; check official directory for current contacts.',website:'https://ipcr.gov.ng/',states:ncStates,lgas:[],themes:['Conflict Analysis','Peacebuilding','Research'],latitude:9.0579,longitude:7.4951,state:'FCT',lga:'Abuja Municipal Area Council'},
 {name:'Plateau State Peace Building Agency (PSPBA)',category:'State Peacebuilding Agency',description:'State peacebuilding institution in Plateau State. City-level demo pin in Jos; verify agency contact and current programmes.',website:'',states:['Plateau'],lgas:[],themes:['Conflict Prevention','Dialogue','Peacebuilding'],latitude:9.8965,longitude:8.8583,state:'Plateau',lga:'Jos North'},
 {name:'Benue State Commission for Peace and Reconciliation',category:'State Peacebuilding Commission',description:'Statutory Benue peace and reconciliation institution. City-level demo pin in Makurdi; verify current contacts and activity details.',website:'https://peacecommission.be.gov.ng/',states:['Benue'],lgas:[],themes:['Early Warning','Dialogue','Mediation','Reconciliation'],latitude:7.7322,longitude:8.5391,state:'Benue',lga:'Makurdi'},
 {name:'Women for Positive Peace Building Initiative (WOPPI)',category:'Civil Society Organisation',description:'Women-led peacebuilding initiative publicly reported among Plateau peacebuilding stakeholders. Demo pin in Jos; verify current coverage.',website:'',states:['Plateau'],lgas:[],themes:['Women, Peace and Security','Community Peacebuilding'],latitude:9.8965,longitude:8.8583,state:'Plateau',lga:'Jos North'},
 {name:'Plateau Peace Practitioners Network',category:'Peacebuilding Network',description:'Peace practitioners network referenced in public Plateau peacebuilding reporting. Demo pin in Jos; confirm current membership and contacts.',website:'',states:['Plateau'],lgas:[],themes:['Coordination','Peacebuilding','Community Dialogue'],latitude:9.8965,longitude:8.8583,state:'Plateau',lga:'Jos North'}
];

// Publicly reported formations and responder institutions. Military entries are
// formation/HQ city-level directory records only, not deployment or unit locations.
const responders = [
 {name:'3 Division, Nigerian Army – Jos',category:'Military Formation',description:'Publicly reported divisional headquarters in Jos; area of responsibility includes Plateau, Bauchi and Gombe. City-level demo map pin only.',states:['Plateau'],lgas:[],areasOfResponsibility:['Plateau State (formation area of responsibility; consult official sources for current operational details)'],latitude:9.8965,longitude:8.8583,state:'Plateau',lga:'Jos North'},
 {name:'5 Division, Nigerian Army – Makurdi',category:'Military Formation',description:'Publicly reported divisional headquarters in Makurdi; area of responsibility includes Benue, Nasarawa and Kogi. City-level demo map pin only.',states:['Benue','Nasarawa','Kogi'],lgas:[],areasOfResponsibility:['Benue','Nasarawa','Kogi'],latitude:7.7322,longitude:8.5391,state:'Benue',lga:'Makurdi'},
 {name:'9 Division, Nigerian Army – Ilorin',category:'Military Formation',description:'Publicly reported divisional headquarters in Ilorin; area of responsibility includes Kwara and Niger. City-level demo map pin only.',states:['Kwara','Niger'],lgas:[],areasOfResponsibility:['Kwara','Niger'],latitude:8.4799,longitude:4.5418,state:'Kwara',lga:'Ilorin West'},
 {name:'10 Brigade, Nigerian Army – Lafia',category:'Military Formation',description:'Publicly reported brigade headquarters in Lafia. City-level demo map pin only; no operational deployment information is included.',states:['Nasarawa'],lgas:[],areasOfResponsibility:['Nasarawa State'],latitude:8.4939,longitude:8.5153,state:'Nasarawa',lga:'Lafia'},
 {name:'11 Brigade, Nigerian Army – Gboko',category:'Military Formation',description:'Publicly reported brigade headquarters in Gboko. City-level demo map pin only; no operational deployment information is included.',states:['Benue'],lgas:[],areasOfResponsibility:['Benue State'],latitude:7.3221,longitude:9.0013,state:'Benue',lga:'Gboko'},
 {name:'29 Brigade, Nigerian Army – Kainji',category:'Military Formation',description:'Publicly reported brigade formation associated with Kainji, Niger State. Town-level demo map pin only; confirm current administrative details.',states:['Niger'],lgas:[],areasOfResponsibility:['Niger State'],latitude:9.8667,longitude:4.3833,state:'Niger',lga:'Borgu'},
 ...['Benue','Kogi','Kwara','Nasarawa','Niger','Plateau','FCT'].map((state,i)=>({name:`Nigeria Police Force – ${state} Command`,category:'Police',description:`State police command directory sample for ${state}. Map pin is at the state capital/city reference, not a station or operational location.`,states:[state],lgas:[],areasOfResponsibility:[state],latitude:[7.7322,7.8023,8.4799,8.4939,9.6152,9.8965,9.0579][i],longitude:[8.5391,6.7333,4.5418,8.5153,6.5569,8.8583,7.4951][i],state,lga:['Makurdi','Lokoja','Ilorin West','Lafia','Chanchaga','Jos North','Abuja Municipal Area Council'][i]})),
 {name:'Nigeria Security and Civil Defence Corps – Zone 8',category:'Civil Defence',description:'NSCDC Zone 8 is publicly listed with Benue and Kogi commands and zonal headquarters in Makurdi. City-level demo pin only.',states:['Benue','Kogi'],lgas:[],areasOfResponsibility:['Benue','Kogi'],latitude:7.7322,longitude:8.5391,state:'Benue',lga:'Makurdi'},
 {name:'Nigeria Security and Civil Defence Corps – Zone 16',category:'Civil Defence',description:'NSCDC Zone 16 is publicly listed with Nasarawa and Plateau commands and zonal headquarters in Lafia. City-level demo pin only.',states:['Nasarawa','Plateau'],lgas:[],areasOfResponsibility:['Nasarawa','Plateau'],latitude:8.4939,longitude:8.5153,state:'Nasarawa',lga:'Lafia'},
 {name:'Nigeria Security and Civil Defence Corps – Zone 4',category:'Civil Defence',description:'NSCDC Zone 4 is publicly listed with Niger and Kwara commands and zonal headquarters in Minna. City-level demo pin only.',states:['Niger','Kwara'],lgas:[],areasOfResponsibility:['Niger','Kwara'],latitude:9.6152,longitude:6.5569,state:'Niger',lga:'Chanchaga'},
 {name:'Nigeria Security and Civil Defence Corps – Zone 14 (FCT)',category:'Civil Defence',description:'NSCDC Zone 14 is publicly listed for the Federal Capital Territory. Abuja city-level demo pin only.',states:['FCT'],lgas:[],areasOfResponsibility:['FCT'],latitude:9.0579,longitude:7.4951,state:'FCT',lga:'Abuja Municipal Area Council'},
 {name:'Operation Rainbow – Plateau State',category:'State Security / Peace Support Institution',description:'Publicly referenced Plateau State security coordination institution. Demo directory profile and Jos city reference pin only; no operational deployment details included.',states:['Plateau'],lgas:[],areasOfResponsibility:['Plateau State'],latitude:9.8965,longitude:8.8583,state:'Plateau',lga:'Jos North'},
 {name:'Federal Road Safety Corps – North Central state commands (directory sample)',category:'Road Safety / Emergency Support',description:'Regional directory sample for public road-safety coordination. Pin represents Abuja city-level reference, not an operational deployment.',states:ncStates,lgas:[],areasOfResponsibility:ncStates,latitude:9.0579,longitude:7.4951,state:'FCT',lga:'Abuja Municipal Area Council'}
];

const markerPoints = [
 ['Demo map marker – Makurdi','Benue','Makurdi',7.7322,8.5391,'City reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Gboko','Benue','Gboko',7.3221,9.0013,'Town reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Otukpo','Benue','Otukpo',7.1906,8.1340,'Town reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Jos','Plateau','Jos North',9.8965,8.8583,'City reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Barkin Ladi','Plateau','Barkin Ladi',9.5333,8.8833,'LGA reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Lafia','Nasarawa','Lafia',8.4939,8.5153,'City reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Keffi','Nasarawa','Keffi',8.8483,7.8736,'Town reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Lokoja','Kogi','Lokoja',7.8023,6.7333,'City reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Okene','Kogi','Okene',7.5512,6.2359,'Town reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Ilorin','Kwara','Ilorin West',8.4799,4.5418,'City reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Minna','Niger','Chanchaga',9.6152,6.5569,'City reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Bida','Niger','Bida',9.0804,6.0100,'Town reference pin; not a reported incident or unit location.'],
 ['Demo map marker – Abuja','FCT','Abuja Municipal Area Council',9.0579,7.4951,'City reference pin; not a reported incident or unit location.']
];

async function upsertByName(Model, record, filter={name:record.name}) {
 const {state,lga,...fields}=record;
 return Model.findOneAndUpdate(filter,{$set:{...fields,lgas:(fields.lgas&&fields.lgas.length)?fields.lgas:(lga?[lga]:[])}}, {upsert:true,new:true,runValidators:true,setDefaultsOnInsert:true});
}
async function run(){
 await mongoose.connect(uri);console.log('Connected to MongoDB.');
 let actorsAdded=0,respondersAdded=0,orgsAdded=0;
 let actorsSkipped=0,respondersSkipped=0,orgsSkipped=0;
 for(const record of peaceActors){
  const {state,lga,...actorFields}=record;
  const existingOrg=await Organisation.findOne({name:record.name}).lean();
  let org;
  const orgFields={name:record.name,description:record.description,website:record.website||'',organisationType:record.category,thematicFocus:record.themes||[],states:record.states||[],lgas:record.lgas||[],latitude:record.latitude,longitude:record.longitude,seedTag};
  if(existingOrg){org=existingOrg;if(existingOrg.seedTag===seedTag){await Organisation.updateOne({_id:existingOrg._id},{$set:orgFields});}else{orgsSkipped++;}}
  else{org=await Organisation.create(orgFields);orgsAdded++;}
  const existingActor=await PeaceActor.findOne({name:record.name}).lean();
  if(existingActor&&existingActor.seedTag!==seedTag){actorsSkipped++;continue;}
  await PeaceActor.findOneAndUpdate({name:record.name},{$set:{...actorFields,lgas:(record.lgas&&record.lgas.length)?record.lgas:(lga?[lga]:[]),organisation:org._id,active:true,seedTag}},{upsert:true,new:true,setDefaultsOnInsert:true});actorsAdded++;
 }
 for(const record of responders){
  const existing=await Responder.findOne({name:record.name}).lean();
  if(existing&&existing.seedTag!==seedTag){respondersSkipped++;continue;}
  await upsertByName(Responder,{...record,seedTag});respondersAdded++;
 }
 // Seed the common markers collection used by map integrations. These are
 // illustrative geographic reference points, never incident or deployment pins.
 const markerCollection=mongoose.connection.collection('markers');let markersUpserted=0;
 for(const [name,state,lga,latitude,longitude,description] of markerPoints){
  const markerKey=name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  await markerCollection.updateOne({markerKey},{$set:{markerKey,name,title:name,markerType:'sample-reference',type:'sample-reference',state,lga,latitude,longitude,lat:latitude,lng:longitude,description,isDemo:true,source:'seed-northcentral-demo.js',updatedAt:new Date()},$setOnInsert:{createdAt:new Date()}},{upsert:true});markersUpserted++;
 }
 console.log('\nNorth-Central demo seed complete (idempotent upserts).');
 console.log(`Peace actor demo profiles upserted: ${actorsAdded} (skipped existing non-demo records: ${actorsSkipped}); organisation demo profiles created: ${orgsAdded} (existing non-demo organisations preserved: ${orgsSkipped}); responder demo profiles upserted: ${respondersAdded} (skipped existing non-demo records: ${respondersSkipped}); map reference markers upserted: ${markersUpserted}.`);
 console.log('All seeded records are demonstration directory/map data. Verify contacts, geographic coverage and current agency status before production use.');
}
run().catch(error=>{console.error('Seed failed:',error.message);process.exitCode=1;}).finally(async()=>{await mongoose.disconnect();});
