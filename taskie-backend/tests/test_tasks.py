from app.models import TaskStatus
from app.schemas.tasks import TaskCreate


def test_task_create_schema_defaults() -> None:
    payload = TaskCreate(title="Ship login")
    assert payload.status == TaskStatus.not_started
