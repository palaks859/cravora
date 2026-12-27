from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.agent.loop import run_agent_turn
from app.auth.deps import get_current_user
from app.db.models import ChatMessage, User
from app.db.session import get_db

router = APIRouter(prefix="/api/chat", tags=["agent"])


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)


@router.post("")
def chat(
    body: ChatRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return run_agent_turn(db, user.id, body.message)


@router.get("/history")
def history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(ChatMessage)
        .filter(ChatMessage.user_id == user.id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return {
        "messages": [
            {"id": r.id, "role": r.role, "content": r.content, "created_at": r.created_at.isoformat()}
            for r in rows
        ]
    }