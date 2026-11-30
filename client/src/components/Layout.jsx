import React from 'react';
import {NavLink,Outlet,useNavigate,Link} from 'react-router-dom';
import {BookOpen,LayoutDashboard,MapPinned,FolderKanban,Users,Settings,LogOut,ShieldCheck,KeyRound,Mail,Building2,BarChart3,UserCircle,ChevronDown,Newspaper,SlidersHorizontal} from 'lucide-react';
import {useAuth} from '../context/Auth';
export default function Layout(){
 const {user,logout,hasPermission}=useAuth();const nav=useNavigate();
 const links=[];
 if(hasPermission('dashboard.view'))links.push(['/dashboard','Dashboard',LayoutDashboard]);
 links.push(['/repository','Knowledge Repository',BookOpen]);
 if(hasPermission('actions.view'))links.push(['/actions','Peace Actions',FolderKanban]);
 if(hasPermission('organisations.view'))links.push(['/actors','Peace Actors',MapPinned]);
 const adminLinks=[];
 if(hasPermission('content.review'))adminLinks.push(['/review','Approvals',ShieldCheck]);
 if(hasPermission('users.view'))adminLinks.push(['/users','User Management',Users]);
 if(hasPermission('users.create'))adminLinks.push(['/invitations','User Invitations',Mail]);
 if(hasPermission('organisations.manage'))adminLinks.push(['/organisation-admin','Organisation Management',Building2]);
 if(hasPermission('reports.view'))adminLinks.push(['/reports','Administrative Dashboard',BarChart3]);
 if(user?.role==='System Administrator')adminLinks.push(['/roles','Access Control',KeyRound]);
 if(user?.role==='System Administrator')adminLinks.push(['/news-management','News Management',Newspaper]);
 if(user?.role==='System Administrator')adminLinks.push(['/landing-slider-settings','Landing Page Slider',SlidersHorizontal]);
 if(hasPermission('settings.view'))adminLinks.push(['/admin','Settings',Settings]);
 return <div className="shell"><aside className="sidebar"><div className="brand"><div className="brandmark governmentmark"><img src="https://upload.wikimedia.org/wikipedia/commons/b/bc/Coat_of_arms_of_Nigeria.svg" alt="Federal Government of Nigeria" onError={e=>{e.currentTarget.src="/nigeria-coat-of-arms.svg"}}/></div><div><b>Peace Hub</b><small>Knowledge & Learning</small></div></div><nav>{links.map(([to,label,Icon])=><NavLink end={to==='/'} to={to} key={to}><Icon size={18}/>{label}</NavLink>)}{adminLinks.length>0&&<details className="navadmin" open><summary><Settings size={18}/>Admin <ChevronDown size={15}/></summary><div className="adminnavlinks">{adminLinks.map(([to,label,Icon])=><NavLink to={to} key={to}><Icon size={16}/>{label}</NavLink>)}</div></details>}</nav><div className="sidebottom"><Link to="/profile" className="avatar" title="My profile">{user?.name?.slice(0,1)||'U'}</Link><div className="userbox"><b>{user?.name}</b><small>{user?.role}</small></div><button className="iconbtn" title="Sign out" onClick={()=>{logout();nav('/login')}}><LogOut size={17}/></button></div></aside><main className="main"><section className="content"><Outlet/></section></main></div>;
}
