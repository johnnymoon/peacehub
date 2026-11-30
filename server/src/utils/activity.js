import {Activity,AuditLog} from '../models/index.js';
export async function recordActivity(data,user,entity='Content',entityId=null){await Activity.create({...data,user:user._id,organisation:user.organisation?._id||user.organisation});await AuditLog.create({action:data.type,entity,entityId,user:user._id,details:{title:data.title}});}
