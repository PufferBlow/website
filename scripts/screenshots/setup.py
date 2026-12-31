import sys,os,json
from pathlib import Path
name,api,sfu,mc,title,welcome=sys.argv[1:7]
home=Path("/tmp/demo")/name; (home/".pufferblow").mkdir(parents=True,exist_ok=True)
(home/".pufferblow"/"config.toml").write_text(f'''[server]
public_host = "PH"
public_scheme = "https"
api_host = "127.0.0.1"
api_port = {api}

[media-sfu]
bootstrap_config_url = "http://127.0.0.1:{api}/api/internal/v1/voice/bootstrap-config"
bootstrap_secret = "e2e-bootstrap-secret"
internal_secret = "e2e-internal-secret"
join_secret = "e2e-join-secret"
bind_addr = "127.0.0.1:{sfu}"
max_total_peers = 100
max_room_peers = 20
room_end_grace_seconds = 5
udp_port_min = 52000
udp_port_max = 52100

[security]
cors_origin_regex = ".*"
cors_allow_credentials = true
''')
p=home/".pufferblow"/"config.toml"; p.write_text(p.read_text().replace("PH","tidepool.example" if name=="tidepool" else "kelp.example"))
from pufferblow.core.bootstrap import api_initializer as a
a.load_objects(database_uri=os.environ["PUFFERBLOW_DATABASE_URI"])
if not a.server_manager.check_server_exists():
    a.server_manager.create_server(server_name=title,server_welcome_message=welcome)
owner="maya" if name=="tidepool" else "otto"
u=a.user_manager.sign_up(username=owner,password="demo-pass-123",is_owner=True)
print("ok",u.user_id)
