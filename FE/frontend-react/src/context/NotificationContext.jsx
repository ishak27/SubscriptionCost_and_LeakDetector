import {createContext,useContext,useCallback,useEffect,useState} from 'react';
import {api} from '../services/api';
import {useAuth} from './AuthContext';
const NotificationContext=createContext(null);
export function NotificationProvider({children}){const {user}=useAuth();const [notifications,setNotifications]=useState([]);const refresh=useCallback(async()=>{if(!user){setNotifications([]);return;}try{const d=await api('/intelligence/notifications');setNotifications(d.notifications||[])}catch{}},[user]);useEffect(()=>{refresh()},[refresh]);const markRead=async(id)=>{await api(`/intelligence/notifications/${id}/read`,{method:'PATCH'});refresh()};return <NotificationContext.Provider value={{notifications,unreadCount:notifications.filter(n=>!n.read).length,refresh,markRead}}>{children}</NotificationContext.Provider>}
export const useNotifications=()=>useContext(NotificationContext);
