from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.tasks import HuggingFaceSyncRequest, TaskCreate, TaskRead, TaskUpdate
from app.security import get_current_user, require_admin
from app.services.task_service import create_task, delete_task, get_task_or_404, list_tasks, sync_tasks_from_huggingface, update_task
from app.sockets import broadcast


router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[TaskRead])
def index(db: Session = Depends(get_db), _user=Depends(get_current_user)):
    return list_tasks(db)


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
async def create(payload: TaskCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    task = create_task(db, payload, created_by_id=current_user.id)
    await broadcast("task_created", {"task_id": task.id})
    return task


@router.get("/{task_id}", response_model=TaskRead)
def show(task_id: str, db: Session = Depends(get_db), _user=Depends(get_current_user)):
    return get_task_or_404(db, task_id)


@router.patch("/{task_id}", response_model=TaskRead)
async def update(task_id: str, payload: TaskUpdate, db: Session = Depends(get_db), _user=Depends(get_current_user)):
    task = update_task(db, task_id, payload)
    await broadcast("task_updated", {"task_id": task.id})
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def destroy(task_id: str, db: Session = Depends(get_db), _user=Depends(get_current_user)):
    delete_task(db, task_id)
    await broadcast("task_deleted", {"task_id": task_id})


@router.post("/sync/huggingface")
async def sync_huggingface(
    payload: HuggingFaceSyncRequest,
    db: Session = Depends(get_db),
    _admin=Depends(require_admin),
):
    result = sync_tasks_from_huggingface(db, limit=payload.limit)
    await broadcast("tasks_synced", result)
    return result
