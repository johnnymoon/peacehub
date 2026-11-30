import { CewersAccess } from '../models/cewers.js';
import { Role } from '../models/index.js';
export async function loadCewersAccess(req,res,next){
  try{
    req.cewersAccess = await CewersAccess.findOne({user:req.user._id,active:true}).lean();
    req.cewersRoles = new Set([...(req.cewersAccess?.roles||[]), ...(req.user.role==='System Administrator'?['System Administrator','Reviewer','Responder','Reporter','Organisation Administrator','CEWERS Administrator']:[])]);
    if(req.user.role==='System Administrator')req.cewersPermissions=new Set(['*']);else{const names=[...(req.cewersAccess?.roles||[])].map(x=>`CEWERS: ${x}`);const definitions=await Role.find({application:'CEWERS',name:{$in:names},isSystem:true}).select('permissions').lean();req.cewersPermissions=new Set(definitions.flatMap(x=>x.permissions||[]));}
    next();
  }catch(e){next(e);}
}
export const hasCewersPermission=(req,permission)=>req.cewersPermissions?.has('*')||req.cewersPermissions?.has(permission);
export const cewersPermission=(permission)=>(req,res,next)=>hasCewersPermission(req,permission)?next():res.status(403).json({message:'You do not have the required CEWERS permission.'});
export const hasCewersRole=(req,...roles)=>req.user?.role==='System Administrator'||roles.some(r=>req.cewersRoles?.has(r));
export const cewersRole=(...roles)=>(req,res,next)=>hasCewersRole(req,...roles)?next():res.status(403).json({message:'You do not have the required CEWERS role.'});
export const cewersAdmin=(req,res,next)=>hasCewersRole(req,'System Administrator','CEWERS Administrator')?next():res.status(403).json({message:'CEWERS administrator access required.'});
export const hasReportClearance=(req,report)=>{const rank={Standard:1,Restricted:2,Confidential:3};const granted=req.user.role==='System Administrator'?3:(rank[req.cewersAccess?.confidentialityClearance||'Standard']||1);return granted>=(rank[report.confidentiality||'Standard']||1);};
export const canAccessReport=(req,report)=>{
  if(req.user.role==='System Administrator')return true;
  if(hasCewersRole(req,'Reporter')&&String(report.reporter)===String(req.user._id))return true;
  if(!hasReportClearance(req,report))return false;
  if(hasCewersRole(req,'Reviewer','CEWERS Administrator')){
    const states=req.cewersAccess?.states||[]; const lgas=req.cewersAccess?.lgas||[]; const categories=req.cewersAccess?.allowedCategories||[];
    if(states.length && !states.includes(report.state)) return false;
    if(lgas.length && !lgas.includes(report.lga)) return false;
    if(categories.length && !categories.includes(report.subcategory)) return false;
    return true;
  }
  if(hasCewersRole(req,'Reporter')) return String(report.reporter)===String(req.user._id)&&hasReportClearance(req,report);
  if(hasCewersRole(req,'Organisation Administrator')) return String(report.organisation||'')===String(req.cewersAccess?.organisation||'')&&hasReportClearance(req,report);
  return false;
};
