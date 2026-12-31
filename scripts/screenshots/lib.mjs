import { chromium } from "playwright"; import fs from "node:fs";
import "./np.mjs";
export const CLIENT=process.env.CLIENT??"http://localhost:5200", PW="demo-pass-123";
export const launch=()=>chromium.launch({args:["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream","--allow-loopback-in-peer-connection","--ignore-certificate-errors","--proxy-bypass-list=localhost;127.0.0.1;tidepool.example;kelp.example"]});
export async function person(b,name,host="tidepool.example",{w=1360,h=850,scale=1,...o}={}){
  const f=`/tmp/demo/state52-${name}.json`;
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:scale,ignoreHTTPSErrors:true,permissions:["microphone"],colorScheme:"dark",...(fs.existsSync(f)?{storageState:f}:{}),...o});
  const p=await c.newPage(); p.on("pageerror",e=>console.log(name,"pageerror",e.message.slice(0,200)));
  if(!fs.existsSync(f)){
    await p.goto(CLIENT+"/login"); await p.getByPlaceholder("name@chat.example.com").fill(`${name}@${host}`);
    await p.getByPlaceholder("Enter your password").fill(PW); await p.getByRole("button",{name:/^sign in$/i}).click();
    await p.waitForURL(/dashboard/,{timeout:30000}); await c.storageState({path:f});
  }
  return p;
}
export async function open(p,r){await p.goto(CLIENT+r);await (r.startsWith("/control-panel")?p.getByRole("navigation",{name:"Control panel sections"}):p.getByRole("button",{name:"Settings"}).first()).waitFor({timeout:12000});await p.waitForTimeout(1200)}
export const C=JSON.parse(fs.readFileSync("/tmp/demo/ids.json")).C, ids=JSON.parse(fs.readFileSync("/tmp/demo/ids.json")).ids;
