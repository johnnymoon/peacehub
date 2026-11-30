import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Navigate,useLocation} from 'react-router-dom';
import {AuthProvider,useAuth} from './context/Auth';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import {HomePage,Dashboard,Repository,ContentDetail,Actions,PeaceActionDetail,Actors,PeaceActorDetail,Profile,Organisations,Contribute,Review,Admin,NewsManagement,LandingSliderManagement} from './pages/Pages';
import {UserManagement,RoleManagement,ChangePassword} from './pages/AdminPages';
import {OrganisationManagement,InvitationManagement,AdminDashboard,ForgotPassword,ResetPassword,AcceptInvitation} from './pages/AdvancedAdminPages';
import './style.css';

function Guard({children,roles,permission}){
  const {user,ready}=useAuth();
  const location=useLocation();
  if(!ready)return <div className="loading">Loading Peace Hub…</div>;
  if(!user)return <Navigate to="/login" replace/>;
  if(user.mustChangePassword && location.pathname !== '/change-password') return <Navigate to="/change-password" replace/>;
  if(roles&&!roles.includes(user.role))return <Navigate to="/" replace/>;
  if(permission && !(user.permissions?.includes('*')||user.permissions?.includes(permission)))return <Navigate to="/" replace/>;
  return children;
}
function App(){
  return <AuthProvider><BrowserRouter><Routes>
    <Route path="/" element={<HomePage/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/forgot-password" element={<ForgotPassword/>}/><Route path="/reset-password" element={<ResetPassword/>}/><Route path="/accept-invitation" element={<AcceptInvitation/>}/>
    <Route element={<Guard><Layout/></Guard>}>
      <Route path="dashboard" element={<Guard permission="dashboard.view"><Dashboard/></Guard>}/>
      <Route path="repository" element={<Repository/>}/><Route path="content/:id" element={<ContentDetail/>}/>
      <Route path="actions" element={<Guard permission="actions.view"><Actions/></Guard>}/><Route path="actions/:id" element={<Guard permission="actions.view"><PeaceActionDetail/></Guard>}/><Route path="actors" element={<Guard permission="organisations.view"><Actors/></Guard>}/><Route path="actors/:id" element={<Guard permission="organisations.view"><PeaceActorDetail/></Guard>}/>
      <Route path="organisations" element={<Guard permission="organisations.view"><Organisations/></Guard>}/><Route path="contribute" element={<Guard permission="content.create"><Contribute/></Guard>}/>
      <Route path="review" element={<Guard permission="content.review"><Review/></Guard>}/>
      <Route path="admin" element={<Guard permission="settings.view"><Admin/></Guard>}/>
      <Route path="users" element={<Guard permission="users.view"><UserManagement/></Guard>}/>
      <Route path="roles" element={<Guard roles={['System Administrator']}><RoleManagement/></Guard>}/><Route path="news-management" element={<Guard roles={['System Administrator']}><NewsManagement/></Guard>}/><Route path="landing-slider-settings" element={<Guard roles={['System Administrator']}><LandingSliderManagement/></Guard>}/><Route path="organisation-admin" element={<Guard permission="organisations.manage"><OrganisationManagement/></Guard>}/><Route path="invitations" element={<Guard permission="users.create"><InvitationManagement/></Guard>}/><Route path="reports" element={<Guard permission="reports.view"><AdminDashboard/></Guard>}/>
      <Route path="profile" element={<Profile/>}/><Route path="change-password" element={<ChangePassword/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/"/>}/>
  </Routes></BrowserRouter></AuthProvider>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
