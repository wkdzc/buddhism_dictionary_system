"""
資料庫連接設定
"""

import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# 開發環境使用 SQLite
SQLALCHEMY_DATABASE_URL = "sqlite:///./data/buddhism_dictionary.db"

# 根據環境變數決定是否顯示 SQL 語句
# 設置環境變數 SQLALCHEMY_ECHO=true 來啟用 SQL 日誌
SQLALCHEMY_ECHO = os.getenv("SQLALCHEMY_ECHO", "false").lower() == "true"

# 建立資料庫引擎
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},  # SQLite 需要的參數
    echo=SQLALCHEMY_ECHO,  # 根據環境變數控制是否顯示 SQL 語句
)

# 建立會話工廠
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 建立基礎模型類別
Base = declarative_base()
