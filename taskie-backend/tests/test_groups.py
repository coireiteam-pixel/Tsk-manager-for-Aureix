from app.schemas.groups import GroupCreate


def test_group_create_schema_defaults() -> None:
    payload = GroupCreate(name="Engineering")
    assert payload.member_ids == []
