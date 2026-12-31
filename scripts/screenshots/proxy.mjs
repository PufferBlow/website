import https from "node:https"; import http from "node:http"; import fs from "node:fs"; import net from "node:net";
const port=h=>h?.startsWith("kelp")?7602:7601;
const s=https.createServer({key:fs.readFileSync("s.key"),cert:fs.readFileSync("s.crt")},(q,r)=>{
 const p=http.request({host:"127.0.0.1",port:port(q.headers.host),method:q.method,path:q.url,headers:{...q.headers,"x-forwarded-proto":"https"}},x=>{r.writeHead(x.statusCode,x.headers);x.pipe(r)});
 p.on("error",()=>{r.writeHead(502);r.end()});q.pipe(p)});
s.on("upgrade",(q,sock,head)=>{const c=net.connect(port(q.headers.host),"127.0.0.1",()=>{c.write(`${q.method} ${q.url} HTTP/1.1\r\n`+Object.entries(q.headers).map(([k,v])=>`${k}: ${v}\r\n`).join("")+"\r\n");c.write(head);sock.pipe(c).pipe(sock)});c.on("error",()=>sock.destroy());sock.on("error",()=>c.destroy())});
s.listen(443);
