from app.schemas.notifications import NotificationCreate


def test_notification_create_schema() -> None:
    payload = NotificationCreate(user_id="u1", message="Hello")
    assert payload.type == "info"
