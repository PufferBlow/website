import sys,os
api_port,sfu=int(sys.argv[1]),int(sys.argv[2])
sys.argv=["pufferblow","serve"]
import uvicorn
from pufferblow.api.api import api
from pufferblow.core.bootstrap import api_initializer as a
a.load_objects(database_uri=os.environ["PUFFERBLOW_DATABASE_URI"])
a.config.RTC_SIGNALING_URL=f"ws://127.0.0.1:{sfu}/rtc/v1/ws"
a.config.RTC_INTERNAL_API_BASE=f"http://127.0.0.1:{api_port}/api/internal/v1/voice"
a.voice_session_manager.signaling_url=a.config.RTC_SIGNALING_URL
uvicorn.run(api,host="127.0.0.1",port=api_port,log_level="warning",proxy_headers=True)
