import http from 'http';import fs from 'fs';import os from 'os';import QR from 'qrcode';import {WebSocketServer} from 'ws';
const PORT=process.env.PORT||3000,rooms=new Map();
const lan=Object.values(os.networkInterfaces()).flat().find(i=>i.family==='IPv4'&&!i.internal)?.address;
const srv=http.createServer(async(q,r)=>{
 const u=new URL(q.url,'http://x');
 if(u.pathname==='/qr'){
  let d=u.searchParams.get('d')||'';
  if(lan)d=d.replace(/\/\/(localhost|127\.0\.0\.1)/,'//'+lan);
  r.writeHead(200,{'content-type':'image/svg+xml'});return r.end(await QR.toString(d.slice(0,300),{type:'svg',margin:2}));
 }
 const f={'/':'index.html','/c':'c.html','/shape.js':'shape.js','/data.js':'data.js','/sw.js':'sw.js','/manifest.json':'manifest.json','/192.png':'192.png','/512.png':'512.png'}[u.pathname];
 if(!f){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':{js:'text/javascript',json:'application/manifest+json',png:'image/png'}[f.split('.')[1]]||'text/html;charset=utf-8'});r.end(fs.readFileSync(new URL('public/'+f,import.meta.url)));
});
const send=(ws,m)=>ws?.readyState===1&&ws.send(JSON.stringify(m));
new WebSocketServer({server:srv,maxPayload:2e5}).on('connection',ws=>{
 let room,id;
 ws.on('message',b=>{
  let m;try{m=JSON.parse(b)}catch{return}
  if(!m)return;
  if(m.t==='create'&&!room){
   let c;do c=Math.random().toString(36).slice(2,6).toUpperCase();while(rooms.has(c));
   room={code:c,tv:ws,phones:new Map(),host:null};rooms.set(c,room);return send(ws,{t:'room',code:c});
  }
  if(m.t==='join'&&!room){
   const r=rooms.get(String(m.code).toUpperCase());
   if(!r)return send(ws,{t:'err',msg:'Sala não encontrada. Escaneie o QR Code de novo.'});
   const cid=String(m.id);
   if(!r.phones.has(cid)&&r.phones.size>=(r.max||3))return send(ws,{t:'err',msg:'A sala está cheia.'});
   room=r;id=cid;r.host??=cid;r.phones.set(cid,ws);
   send(ws,{t:'joined',host:r.host===cid});return send(r.tv,{t:'join',cid});
  }
  if(!room)return;
  if(ws===room.tv){if(m.t==='cd')send(room.phones.get(m.cid),m);if(m.t==='win')room.phones.forEach(p=>send(p,m));return}
  if(['map','cmd'].includes(m.t)&&id!==room.host)return;
  if(m.c==='cfg')room.max=Math.min(10,m.max||3);
  if(['map','cmd','in','players'].includes(m.t))send(room.tv,{...m,cid:id});
 });
 ws.on('close',()=>{
  if(!room)return;
  if(ws===room.tv){room.phones.forEach(p=>send(p,{t:'err',msg:'A tela principal foi fechada.'}));rooms.delete(room.code)}
  else if(room.phones.get(id)===ws)send(room.tv,{t:'leave',cid:id});
 });
});
srv.listen(PORT,()=>console.log(`Abra http://${lan||'localhost'}:${PORT}`));
