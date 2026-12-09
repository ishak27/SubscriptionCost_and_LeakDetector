const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const TOKEN_KEY = 'cove_auth_token';
export async function api(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = { ...(options.body instanceof FormData ? {} : {'Content-Type':'application/json'}), ...(token ? {Authorization:`Bearer ${token}`} : {}), ...(options.headers||{}) };
  let response;
  try { response = await fetch(`${API_BASE}${path}`, {...options,headers}); }
  catch { throw new Error('Cannot reach Cove API. Start the backend and check VITE_API_BASE_URL.'); }
  const data = await response.json().catch(()=>({}));
  if (!response.ok) { if(response.status===401){localStorage.removeItem(TOKEN_KEY);localStorage.removeItem('cove_user');} throw new Error(data.message || `Request failed (${response.status})`); }
  return data;
}
export const json = (method, body) => ({method,body:JSON.stringify(body)});
