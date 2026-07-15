from app.database import SessionLocal
from app.services.task_service import sync_tasks_from_huggingface


def main() -> None:
    db = SessionLocal()
    try:
        result = sync_tasks_from_huggingface(db)
        print(result)
    finally:
        db.close()


if __name__ == "__main__":
    main()
