import http from 'node:http';
import {readFile} from 'node:fs/promises';
const port=8787, origin='http://127.0.0.1:'+port, upstream='http://127.0.0.1:11434';
const files=new Map([['/','nexus.html'],...['nexus.html','nexus.js','studio.css','index.html','studio.js','cinema.js','production.html','production.js'].map(x=>['/'+x,x])]);
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8'};
const send=(res,status,data)=>{if(!res.destroyed&&!res.writableEnded){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}};
async function call(path,options){let r=await fetch(upstream+path,options);if(!r.ok)throw Error('Ollama respondeu HTTP '+r.status);return r.json()}
let running=false;
http.createServer(async(req,res)=>{try{
if(req.headers.host!=='127.0.0.1:'+port||req.headers.origin&&req.headers.origin!==origin){send(res,403,{error:'Somente acesso local'});return}
const path=new URL(req.url,origin).pathname;
if(req.method==='GET'&&files.has(path)){let f=files.get(path);res.writeHead(200,{'Content-Type':mime[f.split('.').pop()],'X-Content-Type-Options':'nosniff'});res.end(await readFile(new URL(f,import.meta.url)));return}
if(req.method==='GET'&&path==='/api/models'){let p=await call('/api/tags',{signal:AbortSignal.timeout(10000)});send(res,200,{models:(p.models||[]).map(m=>m.name).filter(Boolean)});return}
if(req.method==='POST'&&path==='/api/chat'){
if(req.headers.origin!==origin||!req.headers['content-type']?.startsWith('application/json')){send(res,403,{error:'Origem ou formato inválido'});return}
if(running){send(res,409,{error:'Outro agente está executando'});return}
running=true;const ac=new AbortController();res.on('close',()=>ac.abort());try{let body='',size=0;for await(let chunk of req){size+=chunk.length;if(size>400000){send(res,413,{error:'Missão muito extensa'});return}body+=chunk.toString()}let p=JSON.parse(body);if(typeof p.model!=='string'||typeof p.prompt!=='string'||!p.prompt.trim()){send(res,400,{error:'Modelo ou missão inválida'});return}let list=await call('/api/tags',{signal:AbortSignal.timeout(10000)});if(!(list.models||[]).some(m=>m.name===p.model)){send(res,400,{error:'Modelo não instalado'});return}let answer=await call('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:p.model,stream:false,messages:[{role:'system',content:'Responda como agente de planejamento. Não execute comandos nem alegue ações externas.'},{role:'user',content:p.prompt}]}),signal:AbortSignal.any([ac.signal,AbortSignal.timeout(600000)])});send(res,200,{result:answer.message?.content||''})}finally{running=false}return}
send(res,404,{error:'Rota inexistente'});
}catch(e){send(res,503,{error:'Falha local: '+e.message})}}).listen(port,'127.0.0.1',()=>console.log('KYOFRAME NEXUS: '+origin));