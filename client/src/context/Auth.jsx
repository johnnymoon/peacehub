import React,{createContext,useContext,useEffect,useState} from 'react';
import api from '../api';
const C=createContext(null);
export const useAuth=()=>useContext(C);
export function AuthProvider({children}){
  const [user,setUser]=useState(null),[ready,setReady]=useState(false);
  useEffect(()=>{
    if(localStorage.getItem('ph_token')) api.get('/auth/me').then(x=>setUser(x.data.user)).catch(()=>localStorage.removeItem('ph_token')).finally(()=>setReady(true));
    else setReady(true);
  },[]);
  const login=async(email,password)=>{const x=await api.post('/api/auth/login',{email,password});localStorage.setItem('ph_token',x.data.token);setUser(x.data.user);return x.data.user;};
  const logout=()=>{localStorage.removeItem('ph_token');setUser(null);};
  const hasPermission=permission=>!!user&&(user.permissions?.includes('*')||user.permissions?.includes(permission));
  return <C.Provider value={{user,ready,login,logout,setUser,hasPermission}}>{children}</C.Provider>;
}
