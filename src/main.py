import asyncio
import os
import tornado.web

from root.root_handler import RootHandler
from root.websocket.websocket_handler import WebsocketHandler


async def main():
    settings = {
        "static_path": os.path.join(os.path.dirname(__file__), "root")
    }
    app = tornado.web.Application([
        (r"/", RootHandler),
        (r"/websocket", WebsocketHandler),
    ], **settings)  # type: ignore

    app.listen(8888)
    shutdown_event = asyncio.Event()
    await shutdown_event.wait()

if __name__ == "__main__":
    asyncio.run(main())
