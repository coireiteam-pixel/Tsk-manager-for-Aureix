from app.sockets import sio


def test_socket_server_exists() -> None:
    assert sio.async_mode == "asgi"
