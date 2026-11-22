"""
Portfolio Router
User portfolio valuation, holding CRUD operations, P&L calculations, and asset allocation.
"""

from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, date

from backend.app.core.database import get_db
from backend.app.core.security import get_required_user, get_current_user
from backend.app.schemas.schemas import PortfolioResponse, HoldingCreateRequest, HoldingResponse
from backend.app.services.stock_data_service import stock_data_service
from database.models import User, Portfolio, PortfolioHolding, Stock

router = APIRouter(prefix="/api/portfolio", tags=["Portfolio"])


@router.get("", response_model=PortfolioResponse)
def get_portfolio(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Fallback to demo user if not logged in
    user = current_user or db.query(User).filter(User.email == "demo@stocksense.ai").first()
    if not user:
        user = db.query(User).first()

    portfolio = db.query(Portfolio).filter(Portfolio.user_id == user.id).first()
    if not portfolio:
        portfolio = Portfolio(user_id=user.id, name="Primary Portfolio", initial_capital=250000.0)
        db.add(portfolio)
        db.commit()
        db.refresh(portfolio)

    holdings_records = db.query(PortfolioHolding).filter(PortfolioHolding.portfolio_id == portfolio.id).all()

    total_invested = 0.0
    current_value = 0.0
    holdings_list = []
    allocation_map = {}

    for h in holdings_records:
        stock = h.stock
        try:
            quote = stock_data_service.get_stock_quote(stock.symbol)
            cur_price = quote["current_price"]
        except Exception:
            cur_price = h.buy_price

        inv_val = round(h.shares * h.buy_price, 2)
        cur_val = round(h.shares * cur_price, 2)
        pnl = round(cur_val - inv_val, 2)
        pnl_pct = round((pnl / inv_val) * 100, 2) if inv_val > 0 else 0.0

        total_invested += inv_val
        current_value += cur_val

        sector = stock.sector or "Diversified"
        allocation_map[sector] = allocation_map.get(sector, 0.0) + cur_val

        holdings_list.append(HoldingResponse(
            id=h.id,
            symbol=stock.symbol,
            company_name=stock.company_name,
            shares=h.shares,
            buy_price=h.buy_price,
            current_price=cur_price,
            invested_value=inv_val,
            current_value=cur_val,
            pnl=pnl,
            pnl_percent=pnl_pct,
            buy_date=str(h.buy_date),
            notes=h.notes
        ))

    total_pnl = round(current_value - total_invested, 2)
    total_pnl_pct = round((total_pnl / total_invested) * 100, 2) if total_invested > 0 else 0.0

    # Sector allocation pie breakdown
    allocation = []
    for sec, val in allocation_map.items():
        pct = round((val / current_value) * 100, 2) if current_value > 0 else 0.0
        allocation.append({"name": sec, "value": round(val, 2), "percent": pct})

    return {
        "id": portfolio.id,
        "name": portfolio.name,
        "description": portfolio.description,
        "total_invested": round(total_invested, 2),
        "current_value": round(current_value, 2),
        "total_pnl": total_pnl,
        "total_pnl_percent": total_pnl_pct,
        "holdings": holdings_list,
        "allocation": allocation
    }


@router.post("/holdings", response_model=HoldingResponse, status_code=status.HTTP_201_CREATED)
def add_holding(
    req: HoldingCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user = current_user or db.query(User).filter(User.email == "demo@stocksense.ai").first() or db.query(User).first()
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == user.id).first()
    if not portfolio:
        portfolio = Portfolio(user_id=user.id, name="Primary Portfolio")
        db.add(portfolio)
        db.commit()
        db.refresh(portfolio)

    stock = db.query(Stock).filter(Stock.symbol == req.symbol.upper()).first()
    if not stock:
        stock = Stock(symbol=req.symbol.upper(), company_name=req.symbol.upper(), exchange="NSE")
        db.add(stock)
        db.commit()
        db.refresh(stock)

    buy_dt = datetime.strptime(req.buy_date, "%Y-%m-%d").date() if req.buy_date else date.today()

    holding = PortfolioHolding(
        portfolio_id=portfolio.id,
        stock_id=stock.id,
        shares=req.shares,
        buy_price=req.buy_price,
        buy_date=buy_dt,
        notes=req.notes
    )
    db.add(holding)
    db.commit()
    db.refresh(holding)

    try:
        quote = stock_data_service.get_stock_quote(stock.symbol)
        cur_price = quote["current_price"]
    except Exception:
        cur_price = req.buy_price

    inv_val = round(req.shares * req.buy_price, 2)
    cur_val = round(req.shares * cur_price, 2)
    pnl = round(cur_val - inv_val, 2)
    pnl_pct = round((pnl / inv_val) * 100, 2) if inv_val > 0 else 0.0

    return HoldingResponse(
        id=holding.id,
        symbol=stock.symbol,
        company_name=stock.company_name,
        shares=holding.shares,
        buy_price=holding.buy_price,
        current_price=cur_price,
        invested_value=inv_val,
        current_value=cur_val,
        pnl=pnl,
        pnl_percent=pnl_pct,
        buy_date=str(holding.buy_date),
        notes=holding.notes
    )


@router.delete("/holdings/{holding_id}")
def delete_holding(
    holding_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    holding = db.query(PortfolioHolding).filter(PortfolioHolding.id == holding_id).first()
    if not holding:
        raise HTTPException(status_code=404, detail="Holding not found")
    db.delete(holding)
    db.commit()
    return {"message": "Holding deleted successfully"}
