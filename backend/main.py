"""
佛學詞典 CRUD 系統 - FastAPI 主程式
"""

import os
from pathlib import Path
from typing import List, Optional
from datetime import datetime

from sqlalchemy.orm import Session

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

# 設定專案根目錄
BASE_DIR = Path(__file__).resolve().parent

# 設定資料庫路徑
DATABASE_URL = f"sqlite:///{BASE_DIR}/data/buddhism_dictionary.db"

# 建立資料庫表
from app.models.database import SessionLocal, engine
from app.models.models import Base, BuddhistTerm

# 建立資料表
Base.metadata.create_all(bind=engine)

# FastAPI 應用實例
app = FastAPI(
    title="佛學詞典 CRUD 系統 API",
    description="一個用於管理佛學詞彙的 CRUD 系統 API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS 設定
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # 前端開發伺服器
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 資料庫依賴
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Pydantic 模型
from pydantic import BaseModel


class BuddhistTermBase(BaseModel):
    term: str
    index_word: str
    explanation: Optional[str] = None
    pinyin: Optional[str] = None
    category: Optional[str] = None
    source: Optional[str] = None


class BuddhistTermCreate(BuddhistTermBase):
    pass


class BuddhistTermUpdate(BuddhistTermBase):
    term: Optional[str] = None
    index_word: Optional[str] = None


class BuddhistTermResponse(BuddhistTermBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PaginatedTermsResponse(BaseModel):
    terms: List[BuddhistTermResponse]
    total: int
    skip: int
    limit: int


# API 路由


@app.get("/")
async def root():
    """API 根路徑"""
    return {
        "message": "佛學詞典 CRUD 系統 API",
        "version": "1.0.0",
        "docs": "/api/docs",
    }


@app.get("/api/health")
async def health_check():
    """健康檢查端點"""
    return {"status": "healthy"}


@app.get("/api/terms", response_model=PaginatedTermsResponse)
async def get_terms(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    category: Optional[str] = None,
    index_word: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """取得詞彙列表，支援搜尋和篩選"""
    from sqlalchemy import or_
    
    query = db.query(BuddhistTerm)

    # 搜尋功能：支持多個分詞，用空格分隔，使用 OR 查詢
    if search:
        # 將搜索詞按空格分割成多個關鍵詞
        search_keywords = [keyword.strip() for keyword in search.split() if keyword.strip()]
        if search_keywords:
            # 使用 OR 條件：只要 term 包含任一關鍵詞即可
            search_filters = [BuddhistTerm.term.contains(keyword) for keyword in search_keywords]
            query = query.filter(or_(*search_filters))

    # 分類篩選
    if category:
        query = query.filter(BuddhistTerm.category == category)

    # 索引詞篩選
    if index_word:
        query = query.filter(BuddhistTerm.index_word == index_word)

    # 獲取總數
    total = query.count()
    
    # 獲取分頁數據
    terms = query.offset(skip).limit(limit).all()
    
    return PaginatedTermsResponse(
        terms=terms,
        total=total,
        skip=skip,
        limit=limit
    )


@app.get("/api/terms/{term_id}", response_model=BuddhistTermResponse)
async def get_term(term_id: int, db: Session = Depends(get_db)):
    """根據 ID 取得特定詞彙"""
    term = db.query(BuddhistTerm).filter(BuddhistTerm.id == term_id).first()
    if not term:
        raise HTTPException(status_code=404, detail="詞彙不存在")
    return term


@app.post(
    "/api/terms",
    response_model=BuddhistTermResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_term(term: BuddhistTermCreate, db: Session = Depends(get_db)):
    """建立新詞彙"""
    # 檢查是否已存在
    existing = (
        db.query(BuddhistTerm)
        .filter_by(term=term.term, index_word=term.index_word)
        .first()
    )

    if existing:
        raise HTTPException(status_code=400, detail="相同的詞彙已存在")

    db_term = BuddhistTerm(**term.model_dump())
    db.add(db_term)
    db.commit()
    db.refresh(db_term)
    return db_term


@app.put("/api/terms/{term_id}", response_model=BuddhistTermResponse)
async def update_term(
    term_id: int, term_update: BuddhistTermUpdate, db: Session = Depends(get_db)
):
    """更新詞彙"""
    db_term = db.query(BuddhistTerm).filter(BuddhistTerm.id == term_id).first()
    if not db_term:
        raise HTTPException(status_code=404, detail="詞彙不存在")

    # 更新字段
    update_data = term_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_term, field, value)

    db.commit()
    db.refresh(db_term)
    return db_term


@app.delete("/api/terms/{term_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_term(term_id: int, db: Session = Depends(get_db)):
    """刪除詞彙"""
    db_term = db.query(BuddhistTerm).filter(BuddhistTerm.id == term_id).first()
    if not db_term:
        raise HTTPException(status_code=404, detail="詞彙不存在")

    db.delete(db_term)
    db.commit()
    return


@app.get("/api/categories")
async def get_categories(db: Session = Depends(get_db)):
    """取得所有分類"""
    categories = db.query(BuddhistTerm.category).distinct().all()
    return [cat[0] for cat in categories if cat[0]]


@app.get("/api/index-words")
async def get_index_words(db: Session = Depends(get_db)):
    """取得所有索引詞"""
    index_words = db.query(BuddhistTerm.index_word).distinct().all()
    return [word[0] for word in index_words]


@app.get("/api/statistics")
async def get_statistics(db: Session = Depends(get_db)):
    """取得統計資訊"""
    total_terms = db.query(BuddhistTerm).count()
    unique_index_words = db.query(BuddhistTerm.index_word).distinct().count()

    # 各分類數量
    from sqlalchemy import func
    category_counts = (
        db.query(
            BuddhistTerm.category,
            func.count(BuddhistTerm.id).label('count')
        )
        .filter(BuddhistTerm.category.isnot(None))
        .group_by(BuddhistTerm.category)
        .all()
    )

    return {
        "total_terms": total_terms,
        "unique_index_words": unique_index_words,
        "categories": {cat: count for cat, count in category_counts} if category_counts else {},
    }


@app.get("/api/export/csv")
async def export_terms_csv(
    search: Optional[str] = None,
    category: Optional[str] = None,
    index_word: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """導出詞彙為 CSV 格式"""
    import csv
    from io import StringIO
    
    # 構建查詢
    query = db.query(BuddhistTerm)
    
    # 應用篩選條件
    if search:
        search_terms = search.split()
        for term in search_terms:
            query = query.filter(
                (BuddhistTerm.term.contains(term)) |
                (BuddhistTerm.explanation.contains(term))
            )
    
    if category:
        query = query.filter(BuddhistTerm.category == category)
    
    if index_word:
        query = query.filter(BuddhistTerm.index_word == index_word)
    
    # 獲取所有符合條件的詞彙
    terms = query.all()
    
    # 創建 CSV 內容
    output = StringIO()
    
    # 寫入 UTF-8 BOM，讓 Excel 正確識別編碼
    output.write('\ufeff')
    
    writer = csv.writer(output)
    
    # 寫入標題
    writer.writerow([
        'ID', '詞彙', '索引詞', '拼音', '解釋', '分類', '資料來源', '創建時間', '更新時間'
    ])
    
    # 寫入數據
    for term in terms:
        writer.writerow([
            term.id,
            term.term,
            term.index_word,
            term.pinyin or '',
            term.explanation or '',
            term.category or '',
            term.source or '',
            term.created_at.strftime('%Y-%m-%d %H:%M:%S') if term.created_at else '',
            term.updated_at.strftime('%Y-%m-%d %H:%M:%S') if term.updated_at else ''
        ])
    
    # 準備響應
    output.seek(0)
    csv_content = output.getvalue()
    
    # 生成文件名
    filename = f"buddhism_terms_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    
    return StreamingResponse(
        iter([csv_content.encode('utf-8')]),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename={filename}",
            "Content-Type": "text/csv; charset=utf-8"
        }
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
