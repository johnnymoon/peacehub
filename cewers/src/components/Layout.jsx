import React from 'react';
import {NavLink,Outlet,useNavigate} from 'react-router-dom';
import {Activity,LayoutDashboard,FileText,Shield,HandHeart,Building2,Users,Settings,LogOut,Bell,ClipboardList,Database,Layers} from 'lucide-react';
import {useAuth} from '../context/Auth';

function Group({title,icon:Icon,children}){return <details className="navgroup"><summary><Icon size={17}/><span>{title}</span></summary><div className="navgroup-links">{children}</div></details>}
export default function Layout(){
 const{user,logout,hasRole,roles}=useAuth();const nav=useNavigate();
 const canAdmin=hasRole('System Administrator','CEWERS Administrator');
 const reports=[['/reports','Reports',FileText],['/my-reports','My Reports',ClipboardList]];
 if(hasRole('Reviewer','CEWERS Administrator'))reports.push(['/conflict-groups','Conflict Groups',Layers]);
 const responseLinks=[];
 if(hasRole('Reviewer','Responder','CEWERS Administrator'))responseLinks.push(['/responses','Responses',Shield]);
 if(hasRole('Reviewer','Peace Actor','CEWERS Administrator','Organisation Administrator'))responseLinks.push(['/peace-actions','Peace Actions',HandHeart]);
 if(hasRole('Reviewer','Responder','CEWERS Administrator','Organisation Administrator'))responseLinks.push(['/responders','Responders',Building2],['/peace-actors','Peace Actors',Users]);
 return <div className="shell"><aside className="sidebar"><div className="brand"><img className="brandmark federal-logo" src="https://upload.wikimedia.org/wikipedia/commons/b/bc/Coat_of_arms_of_Nigeria.svg" alt="Federal Government of Nigeria coat of arms" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src="/nigeria-coat-of-arms.svg"}}/><div><b>CEWERS</b><small>Early Warning &amp; Response</small></div></div>
 <nav className="primary-nav">{hasRole('Reviewer','Responder','CEWERS Administrator','Organisation Administrator')&&<NavLink end to="/"><LayoutDashboard size={18}/>Dashboard</NavLink>}
 <Group title="Reports" icon={FileText}>{reports.map(([to,label,Icon])=><NavLink end to={to} key={to}><Icon size={16}/>{label}</NavLink>)}</Group>
 {responseLinks.length>0&&<Group title="Response" icon={Shield}>{responseLinks.map(([to,label,Icon])=><NavLink end to={to} key={to}><Icon size={16}/>{label}</NavLink>)}</Group>}
 {(canAdmin||roles.includes('Organisation Administrator'))&&<Group title="Admin" icon={Settings}>{canAdmin&&<><NavLink to="/admin">Admin dashboard</NavLink><NavLink to="/admin/access">Access &amp; administration</NavLink><NavLink to="/admin/control-data">Control data</NavLink><NavLink to="/admin/import-export"><Database size={15}/>Import &amp; Export</NavLink></>}{roles.includes('Organisation Administrator')&&<NavLink to="/organisation-members"><Users size={15}/>Organisation Members</NavLink>}</Group>}
 </nav><div className="sidebottom"><div className="avatar">{user?.name?.slice(0,1)||'U'}</div><div className="userbox"><b>{user?.name}</b><small>{user?.role==='System Administrator'?'System Administrator':(user?.role||'CEWERS User')}</small></div><button className="iconbtn" title="Sign out" onClick={()=>{logout();nav('/login')}}><LogOut size={17}/></button></div></aside>
 <main className="main"><header className="topbar"><div><h2>Conflict Early Warning &amp; Early Response System</h2><small>Reporting · Verification · Coordinated intervention</small></div><div className="topuser"><span>{user?.organisation?.name||'Peace and security network'}</span><button className="iconbtn notification-top-button" title="Notifications" aria-label="Open notifications" onClick={()=>nav('/notifications')}><Bell size={20}/></button><div className="avatar small">{user?.name?.slice(0,1)}</div></div></header><section className="content"><Outlet/></section></main></div>
}
