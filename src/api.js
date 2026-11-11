const request = async (path, options={}) => {
  const response = await fetch(`/api${path}`, {headers:{"Content-Type":"application/json",...(options.headers||{})},...options});
  const data = await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.detail || `Request failed (${response.status})`);
  return data;
};
export const getMeetings=()=>request("/meetings");
export const getExecutives=()=>request("/executives");
export const createMeeting=(body)=>request("/meetings",{method:"POST",body:JSON.stringify(body)});
export const runMeeting=(id)=>request(`/meetings/${id}/run`,{method:"POST"});
export const recordDecision=(id,body)=>request(`/meetings/${id}/decision`,{method:"POST",body:JSON.stringify(body)});
