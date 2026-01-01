"""
簡單的 CSV 資料導入腳本
"""

import csv

from app.models.database import SessionLocal

# 建立資料庫連接
from app.models.models import BuddhistTerm


def simple_import():
    """簡單導入一些測試資料"""
    session = SessionLocal()

    try:
        # 添加一些測試資料
        test_data = [
            {
                "term": "一地",
                "index_word": "一",
                "explanation": "（喻）佛性好像一塊土地。土地能使一切草木的種子生根發芽，而佛性也能使一切眾生的善根功德增長壯大。",
                "category": "佛性",
                "source": "佛學詞彙",
            },
            {
                "term": "一明",
                "index_word": "一",
                "explanation": "一個咒語。明就是咒陀尼的別名。",
                "category": "密教",
                "source": "佛學詞彙",
            },
            {
                "term": "一持",
                "index_word": "一",
                "explanation": "專門受持一佛名號或是一部經典。",
                "category": "修行",
                "source": "佛學詞彙",
            },
            {
                "term": "一食",
                "index_word": "一",
                "explanation": "又名一坐食，即一日只在午前食一餐。",
                "category": "戒律",
                "source": "佛學詞彙",
            },
            {
                "term": "一滅",
                "index_word": "一",
                "explanation": "一個趣向於寂滅的道理，也就是四諦中的滅諦。",
                "category": "教義",
                "source": "佛學詞彙",
            },
        ]

        print("🚀 開始導入測試資料...")

        for data in test_data:
            # 檢查是否已存在
            existing = (
                session.query(BuddhistTerm)
                .filter_by(term=data["term"], index_word=data["index_word"])
                .first()
            )

            if existing:
                print(f"⏭️  詞彙已存在，跳過: {data['term']}")
                continue

            # 建立新記錄
            new_term = BuddhistTerm(**data)
            session.add(new_term)
            print(f"✅ 導入: {data['term']}")

        # 提交所有變更
        session.commit()
        print(f"🎉 測試資料導入完成！")

        # 統計總數
        total = session.query(BuddhistTerm).count()
        print(f"📊 資料庫中共有 {total} 筆詞彙")

    except Exception as e:
        session.rollback()
        print(f"❌ 導入過程中發生錯誤: {str(e)}")

    finally:
        session.close()


if __name__ == "__main__":
    simple_import()
