(function () {
  const endpoint = "/api/vendors-directory";
  const cacheKey = "zaberman-vendors-directory-confirmed-cache-v1";
  const clone = (value) => JSON.parse(JSON.stringify(value));
  function valid(data) { return data && Number(data.schema_version) === 1 && ["catalog_items","vendors","offerings","contacts","lists"].every((key) => Array.isArray(data[key])); }
  function readCache() { try { const value=JSON.parse(localStorage.getItem(cacheKey)||"null"); return value?.cached_at&&valid(value.directory)?value:null; } catch { return null; } }
  function writeCache(directory) { const confirmed={cached_at:new Date().toISOString(),directory}; try { localStorage.setItem(cacheKey,JSON.stringify(confirmed)); } catch {} return confirmed; }
  async function parse(response) { const data=await response.json().catch(()=>null); if(!response.ok||data?.success===false) throw Object.assign(new Error(data?.error||"Directory request failed."),data||{status:response.status}); return data; }
  async function load() {
    try { const directory=await parse(await fetch(endpoint,{headers:{Accept:"application/json"},cache:"no-store",signal:AbortSignal.timeout(15000)})); if(!valid(directory)) throw new Error("Unsupported directory schema."); writeCache(directory); return {directory,source:"remote",readOnly:false}; }
    catch(error) { const cached=readCache(); if(cached) return {directory:cached.directory,source:"cache",readOnly:true,cachedAt:cached.cached_at,error}; return {directory:clone(window.VendorsDirectorySeed),source:"preview",readOnly:true,error}; }
  }
  async function mutate(action,entity,payload,directoryVersion) { const result=await parse(await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({action,entity,payload,expected_directory_version:directoryVersion,request_id:`vendors-${Date.now()}-${Math.floor(Math.random()*100000)}`})})); const directory=await parse(await fetch(endpoint,{headers:{Accept:"application/json"},cache:"no-store"})); writeCache(directory); return {result,directory}; }
  window.VendorsDirectoryRepository={endpoint,cacheKey,load,mutate,readCache};
})();
