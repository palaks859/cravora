from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.agent.loop import execute_tool, is_explicit_approval
from app.db.models import Dish, Profile, Restaurant, User
from app.db.session import Base


def _setup_db():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    db = TestingSessionLocal()
    user = User(id=1, email="test@safecart.local", password_hash="hashed")
    db.add(user)
    db.add(Profile(user_id=1, diet="veg", allergens=["peanuts"], budget=500, address="12 MG Road", city="Bengaluru"))
    db.add(Restaurant(id=1, name="Spice Hub", city="Bengaluru", is_open=True))
    db.add(Dish(id=10, restaurant_id=1, name="Chole Masala", price=220, veg=True, jain=False, allergens=[]))
    db.commit()
    return db


def test_is_explicit_approval():
    assert is_explicit_approval("Yes, place the order") is True
    assert is_explicit_approval("confirm") is True
    assert is_explicit_approval("go ahead and order now") is True
    assert is_explicit_approval("order paneer tikka") is False
    assert is_explicit_approval("show me the menu") is False
    assert is_explicit_approval("no, don't place it") is False


def test_approval_gate_blocks_unapproved_place_order():
    db = _setup_db()
    try:
        execute_tool(db, 1, "add_to_cart", {"dish_id": 10, "quantity": 1})
        preview = execute_tool(db, 1, "preview_order", {})
        conf_id = preview["confirmation_id"]

        # Without explicit user approval, place_order MUST be blocked in code
        blocked = execute_tool(db, 1, "place_order", {"confirmation_id": conf_id}, user_approved=False)
        assert blocked["error"] is True
        assert blocked["blocked"] is True
        assert blocked["requires_approval"] is True

        # With explicit user approval, place_order succeeds
        ok = execute_tool(db, 1, "place_order", {"confirmation_id": conf_id}, user_approved=True)
        assert ok["status"] == "PLACED"
        assert ok["total"] == 220.0
    finally:
        db.close()


def test_profile_modification_tools_are_blocked():
    db = _setup_db()
    try:
        res1 = execute_tool(db, 1, "update_profile", {"allergens": []})
        res2 = execute_tool(db, 1, "remove_allergen", {"allergen": "peanuts"})
        assert res1["blocked"] is True
        assert res2["blocked"] is True
    finally:
        db.close()