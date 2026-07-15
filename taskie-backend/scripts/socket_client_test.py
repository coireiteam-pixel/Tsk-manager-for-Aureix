import asyncio

import socketio


async def main() -> None:
    client = socketio.AsyncClient()

    @client.event
    async def connection_status(data):
        print("connection_status", data)

    @client.on("task_created")
    async def task_created(data):
        print("task_created", data)

    await client.connect("http://localhost:8000", socketio_path="/ws/socket.io")
    await asyncio.sleep(10)
    await client.disconnect()


if __name__ == "__main__":
    asyncio.run(main())
