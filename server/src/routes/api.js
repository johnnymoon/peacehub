import {Router} from 'express';import multer from 'multer';import path from 'path';import fs from 'fs';
import {User,Organisation,Content,PeaceAction,Setting,Activity,AuditLog,NewsItem,Category} from '../models/index.js';import {protect,allow,requirePermission} from '../middleware/auth.js';import {recordActivity} from '../utils/activity.js';
const r=Router();r.use(protect);
const storage=multer.diskStorage({destination:(q,f,cb)=>cb(null,process.env.UPLOAD_DIR||'uploads'),filename:(q,f,cb)=>cb(null,`${Date.now()}-${f.originalname.replace(/[^a-zA-Z0-9._-]/g,'_')}`)});const upload=multer({storage,limits:{fileSize:50*1024*1024,files:20},fileFilter:(q,f,cb)=>{const ok=/\.(pdf|doc|docx|ppt|pptx|xls|xlsx|csv|txt|rtf|odt|ods|odp|png|jpe?g|gif|webp|mp3|wav|m4a|aac|mp4|mov|webm|zip)$/i.test(f.originalname);cb(ok?null:new Error('Unsupported evidence file type. Allowed: PDF, Office/OpenDocument files, CSV/TXT/RTF, images, audio, video and ZIP.'),ok);}});
const admin=['System Administrator'];const orgAdmin=['System Administrator','Organisation Administrator'];const managers=['System Administrator','Organisation Administrator','Contributor'];
r.get('/dashboard',requirePermission('dashboard.view'),async(q,s)=>{const [contents,actions,orgs,users,feed]=await Promise.all([Content.countDocuments({status:'Approved/Published'}),PeaceAction.countDocuments(),Organisation.countDocuments(),User.countDocuments(),Activity.find().sort({createdAt:-1}).limit(12).populate('user','name').populate('organisation','name')]);s.json({stats:{contents,actions,organisations:orgs,users},feed});});
r.get('/organisations',requirePermission('organisations.view'),async(q,s)=>s.json(await Organisation.find().sort({name:1})));r.get('/organisations/:id',requirePermission('organisations.view'),async(q,s)=>{const o=await Organisation.findById(q.params.id);if(!o)return s.sendStatus(404);s.json(o);});r.post('/organisations',allow('System Administrator'),async(q,s)=>{const o=await Organisation.create({...q.body,createdBy:q.user._id});await recordActivity({type:'Organisation added',title:o.name},q.user,'Organisation',o._id);s.status(201).json(o);});r.put('/organisations/:id',allow('System Administrator'),async(q,s)=>s.json(await Organisation.findByIdAndUpdate(q.params.id,q.body,{new:true,runValidators:true})));r.delete('/organisations/:id',allow('System Administrator'),async(q,s)=>{await Organisation.findByIdAndDelete(q.params.id);s.json({message:'Organisation deleted'});});
r.get('/users',requirePermission('users.view'),async(q,s)=>{const filter=q.user.role==='System Administrator'?{}:{organisation:q.user.organisation?._id};s.json(await User.find(filter).select('-password').populate('organisation','name').sort({createdAt:-1}));});r.patch('/users/:id',allow(...admin),async(q,s)=>s.json(await User.findByIdAndUpdate(q.params.id,{role:q.body.role,active:q.body.active},{new:true}).select('-password')));
r.get('/content',async(q,s)=>{const filter={};if(q.query.q)filter.$or=[{title:new RegExp(q.query.q,'i')},{description:new RegExp(q.query.q,'i')},{keywords:new RegExp(q.query.q,'i')},{summary:new RegExp(q.query.q,'i')}];if(q.query.type)filter.contentType=q.query.type;if(q.user.role!=='System Administrator')filter.status='Approved/Published';if(q.query.status&&q.user.role==='System Administrator')filter.status=q.query.status;if(q.query.organisation&&q.user.role==='System Administrator')filter.organisation=q.query.organisation;if(q.query.theme)filter.themes=q.query.theme;const data=await Content.find(filter).populate('organisation','name').populate('submittedBy','name').sort({createdAt:-1});s.json(data);});
r.post('/content',requirePermission('content.create'),upload.single('file'),async(q,s)=>{const workflow=await Setting.findOne({key:'approvalWorkflow'});const auto=workflow?.value===false;const type=q.body.contentType||'Document';const c=await Content.create({title:q.body.title,description:q.body.description,summary:q.body.description?.slice(0,500)||'',contentType:type,category:q.body.category,themes:q.body.themes?JSON.parse(q.body.themes):[],keywords:q.body.keywords?JSON.parse(q.body.keywords):[],organisation:q.user.role==='System Administrator'?(q.body.organisation||q.user.organisation?._id):q.user.organisation?._id,peaceAction:q.body.peaceAction||null,fileName:q.file?.originalname,filePath:q.file?.filename,mimeType:q.file?.mimetype,externalUrl:q.body.externalUrl,body:q.body.body,status:auto?'Approved/Published':'Pending Approval',submittedBy:q.user._id,publishedAt:auto?new Date():null});if(auto)await recordActivity({type:'New contribution',title:c.title,content:c._id},q.user);else await AuditLog.create({action:'Submitted for approval',entity:'Content',entityId:c._id,user:q.user._id});s.status(201).json(c);});
r.get('/content/:id',async(q,s)=>{const c=await Content.findById(q.params.id).populate('organisation','name').populate('submittedBy','name');if(!c)return s.status(404).json({message:'Not found'});if(c.status!=='Approved/Published'&&q.role?.allowedCategories?.length&&!q.role.allowedCategories.includes(c.category))return s.sendStatus(404);if(c.status!=='Approved/Published'&&q.user.role!=='System Administrator'){const reviewer=q.permissions?.includes('content.review')&&String(c.organisation?._id||c.organisation||'')===String(q.user.organisation?._id||'');const owner=String(c.submittedBy?._id||c.submittedBy||'')===String(q.user._id);if(!reviewer&&!owner)return s.sendStatus(404);}c.views++;await c.save();s.json(c);});
r.patch('/content/:id/review',requirePermission('content.review','content.review.all'),async(q,s)=>{const c=await Content.findById(q.params.id);if(!c)return s.sendStatus(404);if(q.user.role!=='System Administrator'&&String(c.organisation||'')!==String(q.user.organisation?._id||''))return s.status(403).json({message:'You can only review submissions belonging to your organisation.'});if(q.role?.approvalCategories?.length&&!q.role.approvalCategories.includes(c.category))return s.status(403).json({message:'You are not authorised to approve this content category.'});const status=q.body.decision==='approve'?'Approved/Published':'Rejected';c.status=status;c.reviewedBy=q.user._id;c.reviewComment=q.body.comment||'';c.publishedAt=status==='Approved/Published'?new Date():null;await c.save();await AuditLog.create({action:status,entity:'Content',entityId:c._id,user:q.user._id,details:{comment:q.body.comment}});if(status==='Approved/Published')await recordActivity({type:'New contribution',title:c.title,content:c._id},q.user);s.json(c);});
r.delete('/content/:id',requirePermission('content.manage'),async(q,s)=>{const c=await Content.findByIdAndDelete(q.params.id);if(c?.filePath)fs.unlink(path.join(process.env.UPLOAD_DIR||'uploads',c.filePath),()=>{});s.json({message:'Deleted'});});
r.get('/files/:id',async(q,s)=>{const c=await Content.findById(q.params.id);if(!c||!c.filePath)return s.sendStatus(404);if(c.status!=='Approved/Published'&&q.role?.allowedCategories?.length&&!q.role.allowedCategories.includes(c.category))return s.sendStatus(404);if(c.status!=='Approved/Published'&&q.user.role!=='System Administrator'){const reviewer=q.permissions?.includes('content.review')&&String(c.organisation||'')===String(q.user.organisation?._id||'');const owner=String(c.submittedBy||'')===String(q.user._id);if(!reviewer&&!owner)return s.sendStatus(403);}const p=path.resolve(process.env.UPLOAD_DIR||'uploads',c.filePath);if(!fs.existsSync(p))return s.sendStatus(404);s.download(p,c.fileName||c.filePath);});

const defaultPeaceActionCategories=['Community Dialogue and Mediation','Peace Education and Awareness','Early Warning and Conflict Prevention','Reconciliation and Social Cohesion','Livelihoods and Economic Empowerment','Women, Peace and Security','Youth, Peace and Security','Trauma Healing and Psychosocial Support','Displacement and Reintegration','Human Rights and Protection','Farmer-Herder Engagement','Advocacy and Policy','Capacity Building','Research and Documentation','Other'];
r.get('/peace-action-categories',requirePermission('actions.view'),async(q,s)=>{
 const category=await Category.findOne({key:'peaceActionCategories'}).lean();
 s.json({items:Array.isArray(category?.items)&&category.items.length?category.items:defaultPeaceActionCategories});
});
r.get('/geocode/lga',requirePermission('actions.create'),async(q,s)=>{
 const state=String(q.query.state||'').trim(),lga=String(q.query.lga||'').trim();
 const validStates=['Benue','Kogi','Kwara','Nasarawa','Niger','Plateau','FCT'];
 if(!validStates.includes(state)||!lga)return s.status(400).json({message:'Select a North-Central state and local government area.'});
 try{
  const cacheKey=`lgaCoordinates:${state}:${lga.toLowerCase()}`;
  const cached=await Setting.findOne({key:cacheKey}).lean();
  if(cached?.value?.latitude!=null&&cached?.value?.longitude!=null)return s.json(cached.value);
  const query=encodeURIComponent(`${lga}${state==='FCT'?' Area Council':''}, ${state==='FCT'?'Federal Capital Territory':state}, Nigeria`);
  const response=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ng&q=${query}`,{headers:{'User-Agent':'PeaceKnowledgeHub/3.4 (North-Central Nigeria peace action location lookup)','Accept-Language':'en'},signal:AbortSignal.timeout(10000)});
  if(!response.ok)return s.status(502).json({message:'The location service is unavailable. Try again later.'});
  const results=await response.json();
  if(!results.length)return s.status(404).json({message:'Coordinates could not be found for this local government area.'});
  const value={latitude:Number(results[0].lat),longitude:Number(results[0].lon),displayName:results[0].display_name};
  await Setting.updateOne({key:cacheKey},{$set:{key:cacheKey,value,description:'Cached OpenStreetMap local government centroid lookup'}},{upsert:true});
  s.json(value);
 }catch(e){s.status(502).json({message:'Could not look up coordinates. Check server internet access and try again.'});}
});
r.get('/actions',requirePermission('actions.view'),async(q,s)=>{const f={};for(const k of ['state','lga','conflictType','status'])if(q.query[k])f[k]=q.query[k];if(q.query.q)f.title=new RegExp(String(q.query.q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');s.json(await PeaceAction.find(f).populate('organisation','name').populate('peaceActor','name').sort({createdAt:-1}));});
r.get('/actions/:id',requirePermission('actions.view'),async(q,s)=>{const a=await PeaceAction.findById(q.params.id).populate('organisation','name email phone website').populate('peaceActor','name description');if(!a)return s.sendStatus(404);s.json(a);});
const actionPayload=q=>{try{return q.body.payload?JSON.parse(q.body.payload):q.body;}catch{return q.body;}};
const actionEvidence=files=>(files||[]).map(f=>({originalName:f.originalname,storedName:f.filename,mimeType:f.mimetype,size:f.size,uploadedAt:new Date()}));
r.post('/actions',requirePermission('actions.create'),upload.array('evidence',20),async(q,s)=>{const payload=actionPayload(q);const a=await PeaceAction.create({...payload,attachments:actionEvidence(q.files),createdBy:q.user._id,organisation:q.user.role==='System Administrator'?(payload.organisation||q.user.organisation?._id):q.user.organisation?._id});await recordActivity({type:'Peace action added',title:a.title,peaceAction:a._id},q.user,'PeaceAction',a._id);s.status(201).json(a);});
r.put('/actions/:id',requirePermission('actions.manage'),upload.array('evidence',20),async(q,s)=>{const a=await PeaceAction.findById(q.params.id);if(!a)return s.sendStatus(404);if(q.user.role!=='System Administrator'&&String(a.organisation||'')!==String(q.user.organisation?._id||''))return s.status(403).json({message:'You can manage only peace actions belonging to your organisation.'});const payload=actionPayload(q);Object.assign(a,payload);if(q.files?.length)a.attachments=[...(a.attachments||[]),...actionEvidence(q.files)];await a.save();await recordActivity({type:'Peace action updated',title:a.title,peaceAction:a._id},q.user,'PeaceAction',a._id);s.json(a);});
r.delete('/actions/:id',requirePermission('actions.manage'),async(q,s)=>{const a=await PeaceAction.findById(q.params.id);if(!a)return s.sendStatus(404);if(q.user.role!=='System Administrator'&&String(a.organisation||'')!==String(q.user.organisation?._id||''))return s.status(403).json({message:'You can delete only peace actions belonging to your organisation.'});await a.deleteOne();await recordActivity({type:'Peace action deleted',title:a.title},q.user,'PeaceAction',a._id);s.json({message:'Deleted'});});
r.get('/settings',requirePermission('settings.view'),async(q,s)=>s.json(await Setting.find()));r.put('/settings/approval-workflow',requirePermission('settings.manage'),async(q,s)=>{const x=await Setting.findOneAndUpdate({key:'approvalWorkflow'},{value:!!q.body.enabled,description:'Require administrator review before publishing contributions'},{upsert:true,new:true});s.json(x);});
r.get('/activities',requirePermission('dashboard.view'),async(q,s)=>s.json(await Activity.find().sort({createdAt:-1}).limit(50).populate('user','name').populate('organisation','name')));r.get('/pending',requirePermission('content.review','content.review.all'),async(q,s)=>{const filter={status:'Pending Approval'};if(q.user.role!=='System Administrator')filter.organisation=q.user.organisation?._id;if(q.role?.approvalCategories?.length)filter.category={$in:q.role.approvalCategories};s.json(await Content.find(filter).populate('submittedBy','name').populate('organisation','name').sort({createdAt:1}));});r.get('/audit',requirePermission('audit.view'),async(q,s)=>s.json(await AuditLog.find().sort({createdAt:-1}).limit(100).populate('user','name')));

// Public landing-page news comes from the Hub's NewsItem collection only.
r.get('/news',async(q,s)=>{
 const items=await NewsItem.find({isExternal:false})
  .populate('createdBy','name').populate('organisation','name')
  .sort({eventDate:-1,createdAt:-1}).limit(35).lean();
 s.json({items,feedSource:'newsitems'});
});
r.post('/news',requirePermission('dashboard.view'),async(q,s)=>{
 const title=String(q.body.title||'').trim();if(title.length<4)return s.status(400).json({message:'Please enter a news title.'});
 const item=await NewsItem.create({title,summary:String(q.body.summary||''),sourceName:String(q.body.sourceName||'').trim()||q.user.name||'Hub member',imageUrl:String(q.body.imageUrl||''),url:String(q.body.url||''),state:String(q.body.state||''),eventDate:q.body.eventDate?new Date(q.body.eventDate):new Date(),createdBy:q.user._id,organisation:q.user.organisation?._id,isExternal:false});
 await recordActivity({type:'News item added',title:item.title},q.user,'NewsItem',item._id);s.status(201).json(item);
});


const newsManagers=allow('System Administrator');
const northCentralNewsStates=['Benue','Kogi','Kwara','Nasarawa','Niger','Plateau','FCT'];
function inferNewsState(text=''){
 const value=String(text).toLowerCase();
 return northCentralNewsStates.find(st=>new RegExp('\\b'+st.toLowerCase()+'\\b').test(value))||(/\b(fct|abuja)\b/.test(value)?'FCT':'');
}
function decodeNewsXml(value=''){
 return String(value).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(Number(n)));
}
function parseGoogleNewsFeed(xml=''){
 const blocks=String(xml).match(/<item>[\s\S]*?<\/item>/g)||[];
 return blocks.map(block=>{
  const get=tag=>decodeNewsXml((block.match(new RegExp('<'+tag+'[^>]*>([\\s\\S]*?)<\\/'+tag+'>','i'))||[])[1]||'');
  const rawTitle=get('title'),title=rawTitle.replace(/\s-\s[^-]+$/,'').trim();
  const source=(rawTitle.match(/\s-\s([^ -][^-]*)$/)||[])[1]?.trim()||'Google News';
  const summary=get('description').replace(/<[^>]*>/g,'').trim().slice(0,1000);
  const url=get('link');
  const image=(block.match(/<(?:media:content|media:thumbnail)[^>]*url=["']([^"']+)["']/i)||[])[1]||(block.match(/<description>[\s\S]*?<img[^>]*src=["']([^"']+)["']/i)||[])[1]||'';
  const eventDate=new Date(get('pubDate'));
  return {title:title||rawTitle,summary,sourceName:source,url,imageUrl:image,state:inferNewsState(title+' '+summary),eventDate};
 }).filter(item=>item.title&&item.url&&!Number.isNaN(item.eventDate.valueOf()));
}
r.get('/news/manage',newsManagers,async(q,s)=>{
 const filter={};
 if(q.query.state)filter.state=q.query.state;
 if(q.query.q){const term=String(q.query.q).trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');filter.$or=[{title:new RegExp(term,'i')},{summary:new RegExp(term,'i')},{sourceName:new RegExp(term,'i')},{url:new RegExp(term,'i')}];}
 const items=await NewsItem.find(filter).sort({eventDate:-1,createdAt:-1}).limit(500).lean();
 s.json({items,total:items.length});
});
r.post('/news/import-google',newsManagers,async(q,s)=>{
 try{
  const rssUrl='https://news.google.com/rss/search?q=(conflict%20OR%20peacebuilding%20OR%20peace%20agreement%20OR%20peace%20talks%20OR%20peace%20process)%20Nigeria%20when:7d&hl=en-NG&gl=NG&ceid=NG:en';
  const response=await fetch(rssUrl,{headers:{'User-Agent':'PeaceKnowledgeHub/1.0'},signal:AbortSignal.timeout(12000)});
  if(!response.ok)return s.status(502).json({message:'Google News feed is currently unavailable.'});
  const feedItems=parseGoogleNewsFeed(await response.text());let imported=0,updated=0,skipped=0;
  for(const feed of feedItems){
   const existing=await NewsItem.findOne({url:feed.url});
   if(existing){
    const changed=existing.title!==feed.title||existing.summary!==feed.summary||existing.sourceName!==feed.sourceName||existing.imageUrl!==feed.imageUrl||(!existing.state&&!!feed.state);
    if(!changed){skipped++;continue;}
    existing.title=feed.title;existing.summary=feed.summary;existing.sourceName=feed.sourceName;existing.imageUrl=feed.imageUrl;existing.state=feed.state||existing.state;existing.eventDate=feed.eventDate;existing.isExternal=false;await existing.save();updated++;
   }else{
    await NewsItem.create({...feed,isExternal:false,createdBy:q.user._id,organisation:q.user.organisation?._id});imported++;
   }
  }
  s.json({imported,updated,skipped,total:feedItems.length});
 }catch(e){s.status(502).json({message:'Could not import Google News feed. Check server internet access and try again.'});}
});
r.post('/news/manage/bulk-delete',newsManagers,async(q,s)=>{
 const ids=Array.isArray(q.body.ids)?q.body.ids.filter(id=>typeof id==='string'):[];
 if(!ids.length)return s.status(400).json({message:'Select at least one news item.'});
 const result=await NewsItem.deleteMany({_id:{$in:ids}});
 s.json({deleted:result.deletedCount||0});
});
r.post('/news/manage',newsManagers,async(q,s)=>{
 const title=String(q.body.title||'').trim();if(title.length<4)return s.status(400).json({message:'Headline must contain at least 4 characters.'});
 const item=await NewsItem.create({title,summary:String(q.body.summary||''),sourceName:String(q.body.sourceName||'Hub member'),url:String(q.body.url||''),imageUrl:String(q.body.imageUrl||''),state:String(q.body.state||''),eventDate:q.body.eventDate?new Date(q.body.eventDate):new Date(),createdBy:q.user._id,organisation:q.user.organisation?._id,isExternal:false});
 s.status(201).json(item);
});
r.put('/news/manage/:id',newsManagers,async(q,s)=>{
 const item=await NewsItem.findById(q.params.id);if(!item)return s.status(404).json({message:'News item not found.'});
 const title=String(q.body.title||'').trim();if(title.length<4)return s.status(400).json({message:'Headline must contain at least 4 characters.'});
 for(const field of ['title','summary','sourceName','url','imageUrl','state'])item[field]=String(q.body[field]||'');
 item.eventDate=q.body.eventDate?new Date(q.body.eventDate):item.eventDate;
 await item.save();s.json(item);
});
r.delete('/news/manage/:id',newsManagers,async(q,s)=>{
 const item=await NewsItem.findByIdAndDelete(q.params.id);if(!item)return s.status(404).json({message:'News item not found.'});s.json({deleted:true});
});


r.put('/landing-slider',allow('System Administrator'),async(q,s)=>{
 const slides=Array.isArray(q.body.slides)?q.body.slides.slice(0,12):[];
 if(!slides.length)return s.status(400).json({message:'Provide at least one slider slide.'});
 const clean=slides.map(item=>({eyebrow:String(item.eyebrow||'').slice(0,160),title:String(item.title||'').trim().slice(0,240),text:String(item.text||'').slice(0,1200),image:String(item.image||'').trim().slice(0,2000),credit:String(item.credit||'').slice(0,300),creditUrl:String(item.creditUrl||'').slice(0,2000)}));
 if(clean.some(item=>!item.title||!item.image))return s.status(400).json({message:'Every slide requires a title and image path.'});
 const setting=await Setting.findOneAndUpdate({key:'landingSlider'},{value:clean,description:'Public landing page slider slides managed by the System Administrator'},{upsert:true,new:true});
 s.json({slides:setting.value});
});

export default r;
