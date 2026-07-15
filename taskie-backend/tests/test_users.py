from app.schemas.users import UserUpdate


def test_user_update_schema() -> None:
    payload = UserUpdate(name="New Name")
    assert payload.name == "New Name"
