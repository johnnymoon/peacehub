import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import {fileURLToPath} from 'url';
import {connectDB} from './config/db.js';
import auth from './routes/auth.js';import api from './routes/api.js';import {Setting} from './models/index.js';import admin from './routes/admin.js';import cewers from './routes/cewers.js';import {seedDefaultRoles} from './utils/seedRoles.js';
const app=express();
const defaultLandingSlides=[
 {eyebrow:'NORTH-CENTRAL NIGERIA · CONFLICT AND RESILIENCE',title:'Understanding conflict. Supporting communities. Building peace.',text:'Explore knowledge, community initiatives and learning that strengthen peacebuilding across North-Central Nigeria.',image:'https://commons.wikimedia.org/wiki/Special:Redirect/file/Photo_of_Ruined_Akpanta_Community_in_Benue_State.jpg',credit:'Photo of ruined Akpanta Community, Benue State · Wikimedia Commons',creditUrl:'https://commons.wikimedia.org/wiki/File:Photo_of_Ruined_Akpanta_Community_in_Benue_State.jpg'},
 {eyebrow:'COMMUNITIES AFFECTED BY VIOLENCE',title:'Conflict affects homes, livelihoods and community life.',text:'The Hub connects peace actors with resources and practical experience to support prevention, recovery and social cohesion.',image:'https://commons.wikimedia.org/wiki/Special:Redirect/file/Photo_from_ruined_Akpanta_village_in_Benue_State.jpg',credit:'Ruined Akpanta village, Benue State · Wikimedia Commons',creditUrl:'https://commons.wikimedia.org/wiki/File:Photo_from_ruined_Akpanta_village_in_Benue_State.jpg'},
 {eyebrow:'PEACEBUILDING AND RECOVERY',title:'From early warning to action and lasting recovery.',text:'Share knowledge, discover peace actions and connect with organisations working for safer, more resilient communities.',image:'https://commons.wikimedia.org/wiki/Special:Redirect/file/Image_of_ruined_Akpanta_Community_in_Nigeria.jpg',credit:'Ruined Akpanta Community, Benue State · Wikimedia Commons',creditUrl:'https://commons.wikimedia.org/wiki/File:Image_of_ruined_Akpanta_Community_in_Nigeria.jpg'}
];
const here=path.dirname(fileURLToPath(import.meta.url));
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));const allowedOrigins=(process.env.CLIENT_URLS||`${process.env.CLIENT_URL||'http://localhost:5173'},${process.env.CEWERS_URL||'http://localhost:5174'}`).split(',').map(x=>x.trim()).filter(Boolean);app.use(cors({origin:(origin,cb)=>{if(!origin||allowedOrigins.includes(origin))return cb(null,true);return cb(new Error('Origin not allowed by CORS'));}}));app.use(express.json({limit:'25mb'}));app.use(morgan('dev'));app.use('/api/auth',rateLimit({windowMs:15*60*1000,max:100}),auth);app.get('/api/health',(q,s)=>s.json({ok:true,service:'Peace Knowledge Hub API'}));
app.get('/api/landing-slider',async(q,s)=>{try{const setting=await Setting.findOne({key:'landingSlider'}).lean();s.json({slides:Array.isArray(setting?.value)&&setting.value.length?setting.value:defaultLandingSlides});}catch(e){s.json({slides:defaultLandingSlides});}});app.use('/api/admin',admin);app.use('/api/cewers',cewers);app.use('/api',api);app.use('/uploads',express.static(path.resolve(process.env.UPLOAD_DIR||'uploads')));app.use((e,q,s,n)=>{console.error(e);s.status(e.status||500).json({message:e.message||'Server error'});});
const port=process.env.PORT||5000;connectDB().then(async()=>{await seedDefaultRoles();await Setting.updateOne({key:'approvalWorkflow'},{$setOnInsert:{value:true,description:'Require review before publication'}},{upsert:true});app.listen(port,()=>console.log(`API running on ${port}`));}).catch(e=>{console.error(e);process.exit(1);});
