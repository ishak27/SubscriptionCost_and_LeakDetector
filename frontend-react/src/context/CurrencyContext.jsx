
import {createContext,useContext,useState} from 'react';
const CurrencyContext=createContext(null);
export function CurrencyProvider({children}){const [currency,setCurrencyState]=useState(()=>localStorage.getItem('cove_currency')||'INR');const setCurrency=(value)=>{if(!['INR','USD','EUR','GBP'].includes(value))return;localStorage.setItem('cove_currency',value);setCurrencyState(value)};return <CurrencyContext.Provider value={{currency,setCurrency}}>{children}</CurrencyContext.Provider>}
export const useCurrency=()=>useContext(CurrencyContext);
