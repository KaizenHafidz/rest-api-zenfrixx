const catalog=require("../lib/catalog");
const textOps={
"base64-encode":v=>Buffer.from(String(v),"utf8").toString("base64"),
"base64-decode":v=>Buffer.from(String(v),"base64").toString("utf8"),
"url-encode":v=>encodeURIComponent(String(v)),"url-decode":v=>decodeURIComponent(String(v)),
"uppercase":v=>String(v).toUpperCase(),"lowercase":v=>String(v).toLowerCase(),
"title-case":v=>String(v).toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()),
"reverse":v=>[...String(v)].reverse().join(""),
"slug":v=>String(v).toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),
"word-count":v=>String(v).trim()?String(v).trim().split(/\s+/).length:0,
"char-count":v=>[...String(v)].length,
"remove-space":v=>String(v).replace(/\s+/g,""),
"json-format":v=>JSON.stringify(JSON.parse(String(v)),null,2),
"json-minify":v=>JSON.stringify(JSON.parse(String(v)))
};
module.exports=(req,res)=>{
res.setHeader("Access-Control-Allow-Origin",process.env.CORS_ORIGIN||"*");
res.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS");
res.setHeader("Access-Control-Allow-Headers","Content-Type,x-api-key,Authorization");
if(req.method==="OPTIONS")return res.status(204).end();
if(!["GET","POST"].includes(req.method))return res.status(405).json({status:false,message:"Use GET or POST"});
if(process.env.ZENFRIX_API_KEY&&req.headers["x-api-key"]!==process.env.ZENFRIX_API_KEY)return res.status(401).json({status:false,message:"Invalid API key"});
// Resolve the route from Vercel params when present, otherwise parse req.url.
const url = new URL(req.url || "/", "https://zenfrix.local");
let rawPath = req.query && req.query.path;
let parts;
if (Array.isArray(rawPath)) parts = rawPath.map(String);
else if (typeof rawPath === "string" && rawPath) parts = rawPath.split("/").filter(Boolean);
else parts = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
const route = "/" + parts.join("/");
const query = Object.fromEntries(url.searchParams.entries());
const input = { ...query, ...(req.query || {}), ...(req.body || {}) };
if(route==="/"||route==="/index")return res.status(200).json({status:true,name:"ZENFRIX REST API",version:"1.0.0",developers:["KaizenXyz","Febzz_Wibu"],totalEndpoints:catalog.length,docs:"/api/docs"});
if(route==="/health")return res.status(200).json({status:true,name:"ZENFRIX REST API",version:"1.0.0",developers:["KaizenXyz","Febzz_Wibu"],totalEndpoints:catalog.length,message:"ZENFRIX REST API ONLINE",timestamp:new Date().toISOString()});
if(route==="/docs")return res.status(200).json({status:true,developers:["KaizenXyz","Febzz_Wibu"],totalEndpoints:catalog.length,baseUrl:"/api",note:"External provider routes need integration."});
if(route==="/endpoints"){const category=String(input.category||"").toLowerCase();const list=category?catalog.filter(x=>x.category===category):catalog;return res.status(200).json({status:true,total:list.length,endpoints:list,categories:[...new Set(catalog.map(x=>x.category))].sort()})}
const found=catalog.find(x=>x.category===parts[0]&&x.name===parts.slice(1).join("/"));
if(!found)return res.status(404).json({status:false,message:"Endpoint not found",docs:"/api/endpoints"});
const v=input.text??input.value??"";
if(parts[0]==="text"&&textOps[found.name]){try{return res.status(200).json({status:true,endpoint:found.path,result:textOps[found.name](v)})}catch(e){return res.status(400).json({status:false,message:e.message})}}
if(found.path==="/api/utility/calculator"){const a=Number(input.a),b=Number(input.b),op=input.op||"add";if(!Number.isFinite(a)||!Number.isFinite(b))return res.status(400).json({status:false,message:"a and b must be numbers"});const ops={add:a+b,subtract:a-b,multiply:a*b,divide:b?a/b:null};if(!(op in ops)||ops[op]===null)return res.status(400).json({status:false,message:"Invalid operation"});return res.status(200).json({status:true,result:ops[op]})}
if(found.path==="/api/utility/random-number"){const min=Number(input.min??1),max=Number(input.max??100);if(!Number.isInteger(min)||!Number.isInteger(max)||max<min)return res.status(400).json({status:false,message:"Invalid range"});return res.status(200).json({status:true,result:Math.floor(Math.random()*(max-min+1))+min})}
return res.status(501).json({status:false,endpoint:found.path,message:"Endpoint listed but provider integration is not configured yet",developers:["KaizenXyz","Febzz_Wibu"]});
};
