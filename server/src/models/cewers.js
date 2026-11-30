import mongoose from 'mongoose';
const {Schema, model} = mongoose;
const base = {timestamps:true};
const make = (name, schema, collection) => mongoose.models[name] || model(name, new Schema(schema, base), collection);

export const CewersPermission = make('CewersPermission', {key:{type:String,required:true,unique:true},application:{type:String,default:'CEWERS'},description:String,active:{type:Boolean,default:true}}, 'permissions');
export const CewersAccess = make('CewersAccess', {
  user:{type:Schema.Types.ObjectId,ref:'User',required:true,unique:true,index:true},
  roles:{type:[String],default:[]}, organisation:{type:Schema.Types.ObjectId,ref:'Organisation',default:null},
  states:{type:[String],default:[]}, lgas:{type:[String],default:[]}, allowedCategories:{type:[String],default:[]}, approvalCategories:{type:[String],default:[]}, confidentialityClearance:{type:String,enum:['Standard','Restricted','Confidential'],default:'Standard'}, active:{type:Boolean,default:true},
  assignedBy:{type:Schema.Types.ObjectId,ref:'User'}
}, 'cewersAccess');
export const State = make('CewersState', {name:{type:String,required:true,unique:true},code:String,region:String,active:{type:Boolean,default:true}}, 'states');
export const Lga = make('CewersLga', {name:{type:String,required:true},state:{type:Schema.Types.ObjectId,ref:'CewersState',required:true},stateName:String,areaCouncil:{type:Boolean,default:false},latitude:Number,longitude:Number,active:{type:Boolean,default:true}}, 'lgas');
Lga.schema.index({name:1,state:1},{unique:true});
export const ReportCategory = make('CewersReportCategory', {name:{type:String,required:true,unique:true},type:{type:String,enum:['Warning','Incident'],required:true},active:{type:Boolean,default:true},sortOrder:Number}, 'reportCategories');
export const ReportSubcategory = make('CewersReportSubcategory', {name:{type:String,required:true},type:{type:String,enum:['Warning','Incident'],required:true},active:{type:Boolean,default:true},sortOrder:Number}, 'reportSubcategories');
ReportSubcategory.schema.index({name:1,type:1},{unique:true});
export const ReportAttachment = make('CewersReportAttachment', {report:{type:Schema.Types.ObjectId,ref:'CewersReport',required:true,index:true},name:String,storedName:String,mimeType:String,size:Number,uploadedBy:{type:Schema.Types.ObjectId,ref:'User'}}, 'reportAttachments');
export const Report = make('CewersReport', {
  reference:{type:String,unique:true,index:true},type:{type:String,enum:['Warning','Incident'],required:true},subcategory:{type:String,required:true},
  title:{type:String,required:true},description:{type:String,required:true},incidentAt:Date,submittedAt:{type:Date,default:Date.now},
  state:{type:String,required:true},lga:String,community:String,region:String,latitude:Number,longitude:Number,conflictGroup:{type:Schema.Types.ObjectId,ref:'CewersConflictGroup',default:null,index:true},
  reporter:{type:Schema.Types.ObjectId,ref:'User',required:true},organisation:{type:Schema.Types.ObjectId,ref:'Organisation'},
  attachments:[{name:String,url:String,mimeType:String,size:Number}],priority:{type:String,enum:['Low','Medium','High','Critical'],default:'Medium'},
  severity:{type:String,enum:['Low','Medium','High','Critical'],default:'Medium'},status:{type:String,default:'Pending Review',index:true},
  verificationStatus:{type:String,default:'Unverified'},verificationNotes:String,verifiedBy:{type:Schema.Types.ObjectId,ref:'User'},verifiedAt:Date,
  confidentiality:{type:String,enum:['Standard','Restricted','Confidential'],default:'Standard'},closedAt:Date,closedBy:{type:Schema.Types.ObjectId,ref:'User'}
}, 'cewersReports');
Report.schema.index({state:1,lga:1,createdAt:-1});
Report.schema.index({type:1,subcategory:1,status:1});
Report.schema.index({reporter:1,createdAt:-1});
export const ConflictGroup = make('CewersConflictGroup', {
  groupReference:{type:String,required:true,unique:true,index:true},
  groupName:{type:String,required:true},
  description:String,
  groupType:{type:String,enum:['Conflict Group','Incident Group'],default:'Conflict Group'},
  category:String,
  primaryState:String,
  primaryLga:String,
  communities:[String],
  status:{type:String,enum:['Emerging','Active','De-escalating','Dormant','Resolved','Closed'],default:'Active'},
  severity:{type:String,enum:['Low','Medium','High','Critical'],default:'Medium'},
  createdBy:{type:Schema.Types.ObjectId,ref:'User'}
}, 'cewersConflictGroups');
ConflictGroup.schema.index({primaryState:1,primaryLga:1,status:1});
export const Verification = make('CewersVerification', {report:{type:Schema.Types.ObjectId,ref:'CewersReport',required:true,index:true},status:String,notes:String,source:String,evidence:[Schema.Types.Mixed],priority:String,severity:String,reviewer:{type:Schema.Types.ObjectId,ref:'User',required:true}}, 'reportVerifications');
export const Assignment = make('CewersAssignment', {report:{type:Schema.Types.ObjectId,ref:'CewersReport',required:true,index:true},assignee:{type:Schema.Types.ObjectId,ref:'User'},agency:{type:Schema.Types.ObjectId,ref:'CewersResponder'},assignmentType:{type:String,enum:['Responder','Reviewer','Peace Actor'],default:'Responder'},peaceActor:{type:Schema.Types.ObjectId,ref:'CewersPeaceActor'},notes:String,status:{type:String,default:'Assigned'},assignedBy:{type:Schema.Types.ObjectId,ref:'User'},dueAt:Date}, 'reportAssignments');
export const Workflow = make('CewersWorkflow', {report:{type:Schema.Types.ObjectId,ref:'CewersReport',required:true,index:true},fromStatus:String,toStatus:String,note:String,actor:{type:Schema.Types.ObjectId,ref:'User'},event:String,metadata:Schema.Types.Mixed}, 'reportWorkflowHistory');
export const ResponderCategory = make('CewersResponderCategory', {name:{type:String,unique:true},active:{type:Boolean,default:true}}, 'responderCategories');
export const Responder = make('CewersResponder', {name:{type:String,required:true},category:String,description:String,email:String,phone:String,contactPerson:String,organisation:{type:Schema.Types.ObjectId,ref:'Organisation'},states:[String],lgas:[String],areasOfResponsibility:[String],latitude:Number,longitude:Number,assignedUsers:[{type:Schema.Types.ObjectId,ref:'User'}],operationalStatus:{type:String,default:'Active'},seedTag:String,createdBy:{type:Schema.Types.ObjectId,ref:'User'}}, 'responders');
export const ResponseCategory = make('CewersResponseCategory', {name:{type:String,unique:true},active:{type:Boolean,default:true}}, 'responseCategories');
export const Response = make('CewersResponse', {reference:{type:String,unique:true},report:{type:Schema.Types.ObjectId,ref:'CewersReport',required:true,index:true},title:String,description:String,category:String,priority:{type:String,enum:['Low','Medium','High','Critical'],default:'Medium'},agency:{type:Schema.Types.ObjectId,ref:'CewersResponder'},responsibleUser:{type:Schema.Types.ObjectId,ref:'User'},date:Date,state:String,lga:String,community:String,latitude:Number,longitude:Number,status:{type:String,default:'Assigned'},attachments:[Schema.Types.Mixed],progressUpdates:[{note:String,status:String,by:{type:Schema.Types.ObjectId,ref:'User'},at:Date}],outcome:String,furtherActionRequired:{type:Boolean,default:false},completedAt:Date,createdBy:{type:Schema.Types.ObjectId,ref:'User'}}, 'responses');
Response.schema.index({report:1,status:1});
export const PeaceActor = make('CewersPeaceActor', {name:{type:String,required:true},category:String,description:String,mandate:String,email:String,phone:String,website:String,organisation:{type:Schema.Types.ObjectId,ref:'Organisation'},states:[String],lgas:[String],themes:[String],areasOfIntervention:[String],latitude:Number,longitude:Number,contactPerson:String,seedTag:String,active:{type:Boolean,default:true}}, 'peaceActors');
export const PeaceActionCategory = make('CewersPeaceActionCategory', {name:{type:String,unique:true},active:{type:Boolean,default:true}}, 'peaceActionCategories');
export const PeaceActorCategory = make('CewersPeaceActorCategory', {name:{type:String,unique:true},active:{type:Boolean,default:true}}, 'peaceActorCategories');
export const ResponseUpdate = make('CewersResponseUpdate', {response:{type:Schema.Types.ObjectId,ref:'CewersResponse',required:true,index:true},note:String,status:String,by:{type:Schema.Types.ObjectId,ref:'User'},at:Date}, 'responseUpdates');
export const ResponseAssignment = make('CewersResponseAssignment', {response:{type:Schema.Types.ObjectId,ref:'CewersResponse',required:true,index:true},assignee:{type:Schema.Types.ObjectId,ref:'User'},agency:{type:Schema.Types.ObjectId,ref:'CewersResponder'},assignedBy:{type:Schema.Types.ObjectId,ref:'User'},status:String}, 'responseAssignments');
export const ResponseAttachment = make('CewersResponseAttachment', {response:{type:Schema.Types.ObjectId,ref:'CewersResponse',required:true,index:true},name:String,storedName:String,mimeType:String,size:Number,uploadedBy:{type:Schema.Types.ObjectId,ref:'User'}}, 'responseAttachments');
// The Hub already owns the peaceactions collection. Extend its existing model in models/index.js and reuse it here.
export const PeaceAction = mongoose.models.PeaceAction || make('PeaceAction', {title:String}, 'peaceactions');
export const PeaceActionUpdate = make('CewersPeaceActionUpdate', {peaceAction:{type:Schema.Types.ObjectId,ref:'PeaceAction',required:true,index:true},note:String,status:String,by:{type:Schema.Types.ObjectId,ref:'User'},at:Date}, 'peaceActionUpdates');
export const PeaceActionAttachment = make('CewersPeaceActionAttachment', {peaceAction:{type:Schema.Types.ObjectId,ref:'PeaceAction',required:true,index:true},name:String,storedName:String,mimeType:String,size:Number,uploadedBy:{type:Schema.Types.ObjectId,ref:'User'}}, 'peaceActionAttachments');
export const Notification = make('CewersNotification', {user:{type:Schema.Types.ObjectId,ref:'User',index:true},title:String,message:String,link:String,readAt:Date,kind:String}, 'notifications');
Notification.schema.index({user:1,createdAt:-1});
