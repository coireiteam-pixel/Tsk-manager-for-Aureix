from apscheduler.schedulers.background import BackgroundScheduler

from app.config import get_settings
from app.database import SessionLocal
from app.services.task_service import sync_tasks_from_huggingface


settings = get_settings()
scheduler = BackgroundScheduler(timezone="UTC")


def run_huggingface_sync() -> None:
    db = SessionLocal()
    try:
        sync_tasks_from_huggingface(db, limit=settings.huggingface_sync_limit)
    finally:
        db.close()


def start_scheduler() -> None:
    if not settings.scheduler_enabled or not settings.huggingface_dataset_id:
        return

    scheduler.add_job(
        run_huggingface_sync,
        "interval",
        seconds=settings.scheduler_interval_seconds,
        id="huggingface-task-sync",
        replace_existing=True,
    )
    scheduler.start()


def stop_scheduler() -> None:
    if scheduler.running:
        scheduler.shutdown()
