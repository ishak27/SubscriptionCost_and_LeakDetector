import {createContext,useContext,useEffect,useState} from 'react';
import {api,json,TOKEN_KEY} from '../services/api';
const AuthContext=createContext(null);
export function AuthProvider({children}){
 const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('cove_user'))}catch{return null}});
 const [checking,setChecking]=useState(Boolean(localStorage.getItem(TOKEN_KEY)));
 useEffect(()=>{let live=true; if(!localStorage.getItem(TOKEN_KEY)){setChecking(false);return;} api('/auth/me').then(d=>{if(live){setUser(d.user);localStorage.setItem('cove_user',JSON.stringify(d.user));}}).catch(()=>{if(live){setUser(null);localStorage.removeItem('cove_user');}}).finally(()=>live&&setChecking(false));return()=>{live=false}},[]);
 const login=async(credentials,expectedRole='user')=>{const d=await api('/auth/login',json('POST',{...credentials,expectedRole}));localStorage.setItem(TOKEN_KEY,d.token);localStorage.setItem('cove_user',JSON.stringify(d.user));setUser(d.user);return d.user};
 const register=async(details)=>{const d=await api('/auth/register',json('POST',details));localStorage.setItem(TOKEN_KEY,d.token);localStorage.setItem('cove_user',JSON.stringify(d.user));setUser(d.user);return d.user};
 const logout=()=>{localStorage.removeItem(TOKEN_KEY);localStorage.removeItem('cove_user');setUser(null)};
 return <AuthContext.Provider value={{user,checking,login,register,logout}}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext);
