const rawBase = import.meta.env.VITE_API_BASE_URL;
const BASE_URL = rawBase ? rawBase.replace(/\/+$/, "") : null;

const request = async (path, options = {}, token) => {
  const cleanPath = path.replace(/^\/+/, "");
  const url = BASE_URL
    ? BASE_URL.endsWith("/api")
      ? `${BASE_URL}/${cleanPath}`
      : `${BASE_URL}/api/${cleanPath}`
    : `/api${path}`;
  const { headers, ...requestOptions } = options;
  const response = await fetch(url, {
    ...requestOptions,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });
  const data = await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.detail || `Request failed (${response.status})`);
  return data;
};
export const getMeetings=(token)=>request("/meetings",{},token);
export const getExecutives=(token)=>request("/executives",{},token);
export const getMeetingProgress=(id,afterId,token)=>request(`/meetings/${id}/progress?after_id=${afterId}`,{},token);
export const createMeeting=(body,token)=>request("/meetings",{method:"POST",body:JSON.stringify(body)},token);
export const runMeeting=(id,token)=>request(`/meetings/${id}/run`,{method:"POST"},token);
export const recordDecision=(id,body,token)=>request(`/meetings/${id}/decision`,{method:"POST",body:JSON.stringify(body)},token);
