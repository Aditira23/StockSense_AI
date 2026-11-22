"""
Watchlist Router
User Watchlist tracking, adding, and removing stocks.
"""

from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.core.security import get_current_user
from backend.app.schemas.schemas import WatchlistToggleRequest
from backend.app.services.stock_data_service import stock_data_service
from database.models import User, Watchlist, Stock

router = APIRouter(prefix="/api/watchlist", tags=["Watchlist"])


@router.get("", response_model=List[Dict[str, Any]])
def get_watchlist(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user = current_user or db.query(User).filter(User.email == "demo@stocksense.ai").first() or db.query(User).first()
    if not user:
        return []

    entries = db.query(Watchlist).filter(Watchlist.user_id == user.id).all()
    results = []
    for entry in entries:
        stk = entry.stock
        try:
            q = stock_data_service.get_stock_quote(stk.symbol)
            results.append({
                "id": entry.id,
                "symbol": stk.symbol,
                "company_name": stk.company_name,
                "exchange": stk.exchange,
                "current_price": q["current_price"],
                "day_change": q["day_change"],
                "day_change_percent": q["day_change_percent"],
                "volume": q["volume"]
            })
        except Exception:
            results.append({
                "id": entry.id,
                "symbol": stk.symbol,
                "company_name": stk.company_name,
                "exchange": stk.exchange,
                "current_price": 1000.0,
                "day_change": 0.0,
                "day_change_percent": 0.0,
                "volume": 100000
            })
    return results


@router.post("/toggle")
def toggle_watchlist(
    req: WatchlistToggleRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user = current_user or db.query(User).filter(User.email == "demo@stocksense.ai").first() or db.query(User).first()
    stock = db.query(Stock).filter(Stock.symbol == req.symbol.upper()).first()
    if not stock:
        stock = Stock(symbol=req.symbol.upper(), company_name=req.symbol.upper(), exchange="NSE")
        db.add(stock)
        db.commit()
        db.refresh(stock)

    existing = db.query(Watchlist).filter(
        Watchlist.user_id == user.id,
        Watchlist.stock_id == stock.id
    ).first()

    if existing:
        db.delete(existing)
        db.commit()
        return {"action": "removed", "symbol": stock.symbol, "in_watchlist": False}
    else:
        new_entry = Watchlist(user_id=user.id, stock_id=stock.id)
        db.add(new_entry)
        db.commit()
        return {"action": "added", "symbol": stock.symbol, "in_watchlist": True}
