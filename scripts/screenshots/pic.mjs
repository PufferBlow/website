import { chromium } from "playwright";
import fs from "node:fs";
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1200,height:760}});
const pts=(ph,a,o)=>Array.from({length:241},(_,i)=>`${i*5},${(o+Math.sin(i*2*Math.PI*13.5/240+ph)*a*(1+.35*Math.sin(i/38))).toFixed(1)}`).join(" L");
await p.setContent(`<body style="margin:0;background:#10151a;font-family:Barlow,Helvetica,sans-serif;color:#e8eef2"><div style="padding:44px 56px"><div style="font:600 40px Helvetica">Harbour tides, week 1</div><div style="color:#8fa3b0;font-size:22px;margin-top:6px">Height at the slipway gauge, metres</div></div>
<svg width="1200" height="560" style="position:absolute;top:170px;left:0"><g stroke="#24303a">${[60,160,260,360].map(y=>`<path d="M0 ${y}H1200"/>`).join("")}</g>
<path d="M${pts(.8,95,215)} L1200,560 L0,560Z" fill="#1d3b4a"/><path d="M${pts(.8,95,215)}" fill="none" stroke="#8cc9d6" stroke-width="5"/>
<g fill="#8fa3b0" font-size="20">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d,i)=>`<text x="${60+i*165}" y="500">${d}</text>`).join("")}</g></svg></body>`);
await p.screenshot({path:"tides.png"}); await b.close();
