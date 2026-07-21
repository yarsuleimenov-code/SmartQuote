import { verifyAdminSession } from "../_auth.js";

const MAX_BODY_BYTES = 1024 * 1024;
const TIMEOUT_MS = 20000;

export async function onRequestGet(context) {
  const config = configuration(context.env);
  if (!config.ok) return json({ success:false, code:"INTEGRATION_NOT_CONFIGURED", error:config.error },503);
  const isAdmin = await verifyAdminSession(context.request, context.env);
  const url = new URL(config.endpoint);
  url.searchParams.set("action","get_vendors_directory");
  url.searchParams.set("include_archived",isAdmin?"true":"false");
  url.searchParams.set("gateway_token",config.token);
  url.searchParams.set("admin_mode",isAdmin?"true":"false");
  return forward(url,{method:"GET"});
}

export async function onRequestPost(context) {
  const config=configuration(context.env);
  if(!config.ok) return json({success:false,code:"INTEGRATION_NOT_CONFIGURED",error:config.error},503);
  if(!await verifyAdminSession(context.request,context.env)) return json({success:false,code:"ADMIN_REQUIRED",error:"Admin role is required."},403);
  const text=await context.request.text();
  if(new TextEncoder().encode(text).length>MAX_BODY_BYTES) return json({success:false,code:"PAYLOAD_TOO_LARGE",error:"Request body is too large."},413);
  let body; try { body=JSON.parse(text); } catch { return json({success:false,code:"INVALID_JSON",error:"Invalid JSON payload."},400); }
  body.gateway_token=config.token; body.admin_mode=true;
  return forward(config.endpoint,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body)});
}

function configuration(env){const endpoint=String(env.VENDORS_DIRECTORY_SCRIPT_URL||env.PRICING_ADMIN_SCRIPT_URL||"");const token=String(env.VENDORS_DIRECTORY_GATEWAY_TOKEN||env.ITEM_CATALOG_GATEWAY_TOKEN||"");return endpoint&&token?{ok:true,endpoint,token}:{ok:false,error:"Vendors Directory integration is not configured."};}
async function forward(url,options){let response;try{response=await fetch(url,{...options,signal:AbortSignal.timeout(TIMEOUT_MS)});}catch(error){return json({success:false,code:"DOWNSTREAM_UNAVAILABLE",error:"Directory backend is unavailable."},502);}const text=await response.text();let data;try{data=JSON.parse(text);}catch{return json({success:false,code:"DOWNSTREAM_INVALID_RESPONSE",error:"Directory backend returned invalid JSON."},502);}return json(data,data?.conflict?409:(!response.ok||data?.success===false?400:200));}
function json(payload,status=200){return new Response(JSON.stringify(payload),{status,headers:{"Content-Type":"application/json;charset=utf-8","Cache-Control":"no-store"}});}
