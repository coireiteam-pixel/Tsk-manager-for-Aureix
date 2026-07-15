import socketio

from app.config import get_settings


settings = get_settings()
sio = socketio.AsyncServer(
    async_mode="asgi",
    cors_allowed_origins=settings.parsed_cors_origins,
)
socket_app = socketio.ASGIApp(sio)


@sio.event
async def connect(sid, environ):
    await sio.emit("connection_status", {"status": "connected"}, to=sid)


@sio.event
async def disconnect(sid):
    return None


async def broadcast(event: str, payload: dict) -> None:
    await sio.emit(event, payload)
