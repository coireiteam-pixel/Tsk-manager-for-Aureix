from app.scheduler import scheduler


def test_scheduler_defined() -> None:
    assert scheduler is not None
