import React,{createContext,useContext,useEffect,useState} from 'react';import api from '../api';
const C=createContext(null);export const useAuth=()=>useContext(C);
export function AuthProvider({children}){const [user,setUser]=useState(null),[roles,setRoles]=useState([]),[ready,setReady]=useState(false);
 useEffect(()=>{const t=localStorage.getItem('cewers_token');if(t){api.get('/auth/me').then(x=>setUser(x.data.user)).then(()=>api.get('/cewers/access/me')).then(x=>{if(!x.data.canAccess)throw new Error('No CEWERS access');setRoles(x.data.roles||[])}).catch(()=>{localStorage.removeItem('cewers_token');setUser(null)}).finally(()=>setReady(true));}else setReady(true);},[]);
 const login=async(email,password)=>{const x=await api.post('/api/auth/login',{email,password});localStorage.setItem('cewers_token',x.data.token);setUser(x.data.user);const a=await api.get('/cewers/access/me');if(!a.data.canAccess){localStorage.removeItem('cewers_token');setUser(null);throw new Error('Your account has no CEWERS access. Contact the system administrator.')}setRoles(a.data.roles||[]);};
 const logout=()=>{localStorage.removeItem('cewers_token');setUser(null);setRoles([])};
 const hasRole=(...r)=>user?.role==='System Administrator'||r.some(x=>roles.includes(x));
 return <C.Provider value={{user,roles,ready,login,logout,hasRole}}>{children}</C.Provider>;
}
