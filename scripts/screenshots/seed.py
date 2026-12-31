import httpx,time,subprocess,json,sys,datetime as dt
PW="demo-pass-123"
A="https://tidepool.example";B="https://kelp.example"
c=httpx.Client(verify="/tmp/demo/ca.crt",trust_env=False,timeout=30)
def rq(m,u,**k):
    r=c.request(m,u,**k)
    if r.status_code>=300: print("!!",m,u,r.status_code,r.text[:300])
    try:return r.json()
    except Exception:return {}
class U:
    def __init__(s,base,name,new=True,**prof):
        s.b,s.n=base,name
        r=rq("POST",base+"/api/v1/users/signup",json=dict(username=name,password=PW)) if new else rq("GET",base+"/api/v1/users/signin",params=dict(username=name,password=PW))
        s.t=r["auth_token"]; 
        me=rq("POST",base+"/api/v1/users/profile",json=dict(auth_token=s.t)); s.id=me["user_data"]["user_id"]
        about={k:prof.pop(k) for k in("about","pronouns","custom_status") if k in prof}
        if about: rq("PUT",base+"/api/v1/users/profile",json=dict(auth_token=s.t,**about))
        if prof: rq("PUT",base+"/api/v1/users/profile/appearance",json=dict(auth_token=s.t,profile_settings=prof))
    def j(s,m,p,**b): return rq(m,s.b+p,json=dict(auth_token=s.t,**b))
    def q(s,m,p,body=None,**q): return rq(m,s.b+p,params=dict(auth_token=s.t,**q),json=body)
    def say(s,ch,text,reply="",file=None,desc=None):
        d=dict(auth_token=s.t,message=text,sent_at=dt.datetime.now(dt.timezone.utc).isoformat(),reply_to_message_id=reply)
        if desc:d["attachment_descriptions"]=json.dumps([desc])
        r=rq("POST",f"{s.b}/api/v1/channels/{ch}/send_message",data=d,files=[("attachments",(file.split('/')[-1],open(file,'rb'),"image/png"))] if file else [("x",("",b""))][:0] or None)
        time.sleep(.05); 
        return r.get("message_id") or (r.get("message_data") or r.get("data") or r.get("message") or {}) and r
maya=U(A,"maya",False,about="Runs this place from a cupboard in the hallway. Tides, boats, bad puns.",custom_status="patching the dinghy",tone="brass",tone2="coral",frame="spines",banner_pattern="school",card_theme="tinted",name_effect="colour",expression="happy",links=[{"label":"Tide tables","url":"https://tides.example/harbour"}])
theo=U(A,"theo",tone="sky",frame="bubbles",banner_pattern="ripple",expression="wink",about="Sensors, solder, sea.",card_theme="fade")
inez=U(A,"inez",tone="rose",tone2="violet",frame="duo",banner_pattern="peek",expression="default",about="Draws maps of places that keep moving.",card_theme="duo",card_effect="bubbles",name_effect="gradient",name_font="marcellus",custom_status="redrawing the north shore",pronouns="she/her")
sam=U(A,"sam",tone="sage",expression="sleepy",about="Up before the gulls.")
priya=U(A,"priya",tone="violet",frame="ring",expression="surprised",about="Radio, mostly.")
jonas=U(A,"jonas",tone="coral",expression="grumpy")
wren=U(A,"wren",tone="brass",expression="happy",frame="scales")
otto=U(B,"otto",False,tone="sage",frame="fins",expression="happy",about="Keeps the Kelp Forest server running.")
lena=U(B,"lena",tone="sky",expression="wink",about="Night ferry crew.")
al=[maya,theo,inez,sam,priya,jonas,wren]
maya.j("PUT","/api/v1/system/server-info",server_name="Tidepool",server_description="A harbour town that chats on its own server.",welcome_message="Welcome in. Say hello in #general.")
maya.j("PUT","/api/v1/system/server-appearance",look=dict(tone="sky",tone2="violet",banner_pattern="school",banner_fill="gradient",icon_style="crop",icon_face="happy",banner_line="members",theme="tinted"))
otto.j("PUT","/api/v1/system/server-appearance",look=dict(tone="sage",tone2="brass",banner_pattern="fish",banner_fill="gradient",icon_style="crop",icon_face="wink"))
def cat(n):
    r=maya.j("POST","/api/v1/channels/categories",name=n); return (r.get("category") or r).get("category_id") or (r.get("category") or r).get("id")
harb=cat("Harbour"); wk=cat("Workshop"); 
def ch(n,topic=None,kind="text",cat=None,priv=False,**k):
    r=maya.j("POST","/api/v1/channels/create/",channel_name=n,channel_type=kind,is_private=priv)
    i=r["channel_data"]["channel_id"]; b=dict(k)
    if topic:b["topic"]=topic
    if cat:b["category_id"]=cat
    if b: maya.j("PUT",f"/api/v1/channels/{i}/update",**b)
    return i
C=dict(general=ch("general","The harbour wall. Lean on it.",cat=harb),news=ch("announcements","Read this one.",cat=harb),tides=ch("tide-gauge","The sensor at the slipway, and arguments about it.",cat=wk),maps=ch("maps","Charts, sketches, coastlines.",cat=wk),crew=ch("crew","Moderators only.",cat=wk,priv=True),lounge=ch("Boathouse",kind="voice"),radio=ch("Radio room",kind="voice"))
for u in (theo,inez): maya.q("PUT",f"/api/v1/channels/{C['crew']}/add_user",to_add_user_id=u.id)
r1=maya.j("POST","/api/v1/system/roles",role_name="Harbour watch",privileges_ids=["moderate_content","mute_users","kick_users","view_audit_logs"],badge=dict(tier="staff",tone="sky",glyph="lifebuoy"))
r2=maya.j("POST","/api/v1/system/roles",role_name="Mapmaker",privileges_ids=["upload_files"],badge=dict(tier="community",tone="rose",glyph="brush"))
r3=maya.j("POST","/api/v1/system/roles",role_name="Radio crew",privileges_ids=[],badge=dict(tier="community",tone="violet",glyph="broadcast"))

rid=lambda r:(r.get("role") or r).get("role_id")
for u,rs in((theo,[r1]),(inez,[r2]),(priya,[r3]),(wren,[r3])): maya.j("PUT",f"/api/v1/system/users/{u.id}/roles",roles_ids=["user"]+[rid(x) for x in rs])
json.dump(dict(C=C,ids={u.n:u.id for u in al+[otto,lena]}),open("/tmp/demo/ids.json","w"))
g,t=C["general"],C["tides"]
S=[(sam,g,"Morning. Fog so thick I walked into my own boat."),(jonas,g,"which boat"),(sam,g,"The one I walked into, Jonas."),
(priya,g,"Radio check at 18:00 tonight if anyone wants to listen in. We found an old marine set in the shed and it works."),
(wren,g,"I'm in. Bringing the good headphones."),
(inez,g,"Finished the north shore redraw. The sandbar moved about forty metres since autumn, so the old map is wrong now."),
(theo,g,"That matches the gauge. Low tide has been creeping lower all week."),
(maya,g,"Chart from the gauge, for anyone planning the weekend. **Saturday 11:20** is the lowest one."),
(inez,g,"Perfect, I can walk out and measure it."),(wren,g,"Can I come? I will hold the tape."),(theo,g,"@inez take the spare sensor with you? It logs on its own, just switch it on.")]
ids=[]
for i,(u,chn,txt) in enumerate(S):
    r=u.say(chn,txt,file="/tmp/demo/tides.png" if i==7 else None,desc="Line chart of tide heights over a week" if i==7 else None,reply=ids[5] if i==6 else "")

    ids.append(r if isinstance(r,str) else "")
json.dump(ids,open("/tmp/demo/msgs.json","w"))
for u,x in((theo,"Gauge firmware is on v3 now. Battery should last the winter."),(jonas,"it said that last winter"),(theo,"Last winter it was in a jam jar.\n\n```python\ndef height(mm: int) -> float:\n    return round((SENSOR_MM - mm) / 1000, 2)\n```\n\nThis bit was the bug: it subtracted the wrong way round, so high tide was low tide."),(sam,"That explains a lot about Tuesday.")): u.say(t,x)
maya.say(C["news"],"Server moved to the new machine. Same address, quieter fan."); inez.say(C["maps"],"North shore, second draft. Tell me what I got wrong."); maya.say(C["crew"],"Keep an eye on the join requests this week.")

maya.j("PUT","/api/v1/federation/mode",mode="allowlist"); otto.j("PUT","/api/v1/federation/mode",mode="open")
maya.j("POST","/api/v1/federation/peers",host="kelp.example",status="federating")
maya.j("POST","/api/v1/federation/peers",host="spamreef.example",status="blocked",reasons=["spam"])
inez.j("POST","/api/v1/dms/send",peer="lena@kelp.example",message="Lena! Are you on the night ferry on Friday?")
for u,o in((theo,inez),(sam,inez),(maya,inez),(inez,wren)):
    r=u.q("POST","/api/v1/friends/requests",body=dict(target_user_id=o.id)); fid=(r.get("friendship") or r).get("friendship_id")
    if u is not sam: o.q("POST",f"/api/v1/friends/requests/{fid}/accept")
for u,o,x in((theo,inez,"Spare sensor is in the blue box by the door."),(inez,theo,"Got it. Does it need the long cable?"),(theo,inez,"No, that one is for the big gauge.")): u.j("POST","/api/v1/dms/send",peer=o.n,message=x)
bot=maya.j("POST","/api/v1/bots",name="Tidekeeper",scopes=["send_messages"]); json.dump(bot,open("/tmp/demo/bot.json","w"))
time.sleep(2)
lena.j("POST","/api/v1/dms/send",peer="inez@tidepool.example",message="I am. Leaving 22:40 if the fog lifts."); time.sleep(1.5)
inez.j("POST","/api/v1/dms/send",peer="lena@kelp.example",message="Then wave at the north shore. I will be the one with the tape measure."); time.sleep(1.5)
lena.j("POST","/api/v1/dms/send",peer="inez@tidepool.example",message="I will use the big torch."); time.sleep(2)

# ── times and reactions ──
import asyncio
from pypufferblow.realtime import ProtocolClient
D=json.load(open("ids.json"));C=D["C"];M=json.load(open("msgs.json"))
def sql(q): subprocess.run(["psql","-q","postgresql://postgres:postgres@127.0.0.1/tidepool","-c",q],check=True)
# spread the conversation over the last few hours
mins=[212,208,207,150,146,95,88,63,58,31,12]
for m,i in zip(mins,M): sql(f"update messages set sent_at=now()-interval '{m} minutes' where message_id='{i}'")
sql(f"with o as (select message_id,row_number() over (order by sent_at) n from messages where channel_id='{C['tides']}') update messages m set sent_at=now()-interval '300 minutes'+o.n*interval '4 minutes' from o where o.message_id=m.message_id")
async def main():
    async def live(name):
        u=U(A,name,False); p=ProtocolClient(u.t,A); await p.connect() if hasattr(p,"connect") else None; return p
    G=C["general"]
    R=[("theo",M[0],"puff:happy"),("inez",M[0],"puff:happy"),("maya",M[0],"puff:sleepy"),("maya",M[2],"puff:wink"),("theo",M[2],"puff:wink"),("wren",M[2],"puff:wink"),("sam",M[3],"puff:surprised"),("maya",M[5],"puff:happy"),("theo",M[5],"puff:happy"),("wren",M[5],"puff:happy"),("sam",M[5],"puff:surprised"),("inez",M[7],"puff:happy"),("sam",M[7],"puff:happy"),("wren",M[9],"puff:happy")]
    for n in {r[0] for r in R}:
        u=U(A,n,False)
        async with ProtocolClient(u.t,A) as p:
            for a,m,e in R:
                if a==n: await p.add_reaction(G,m,e)
asyncio.run(main())
maya=U(A,"maya",False); maya.q("PUT",f"/api/v1/channels/{C['general']}/messages/{M[7]}/pin")
