"""
導入 CSV 資料到資料庫
"""

import csv
import os
from pathlib import Path

# 設定專案根目錄
BASE_DIR = Path(__file__).parent

# 建立資料庫連接
from app.models.database import SessionLocal, engine
from app.models.models import BuddhistTerm


def import_csv_data():
    """導入 CSV 資料"""
    csv_path = BASE_DIR / "data" / "佛學分詞詞庫csv.csv"

    if not csv_path.exists():
        print(f"❌ 找不到 CSV 檔案: {csv_path}")
        return

    session = SessionLocal()

    try:
        print("🚀 開始導入 CSV 資料...")

        with open(csv_path, "r", encoding="utf-8") as file:
            csv_reader = csv.DictReader(file)

            count = 0
            for row_num, row in enumerate(csv_reader, start=2):
                try:
                    # 清理資料
                    term = row.get("分詞", "").strip()
                    index_word = row.get("索引單詞", "").strip()
                    explanation = row.get("解釋", "").strip()

                    if not term or not index_word:
                        continue

                    # 檢查是否已存在
                    existing = (
                        session.query(BuddhistTerm)
                        .filter_by(term=term, index_word=index_word)
                        .first()
                    )

                    if existing:
                        print(f"⏭️  詞彙已存在，跳過: {term}")
                        continue

                    # 自動分類
                    category = "其他"
                    if "佛" in term:
                        category = "佛陀"
                    elif "菩薩" in term:
                        category = "菩薩"
                    elif "羅漢" in term:
                        category = "羅漢"
                    elif "天" in term:
                        category = "天人"
                    elif "地獄" in term:
                        category = "地獄"
                    elif "鬼" in term:
                        category = "鬼神"
                    elif "畜生" in term:
                        category = "畜生"
                    elif "阿修羅" in term:
                        category = "阿修羅"

                    # 建立新記錄
                    new_term = BuddhistTerm(
                        term=term,
                        index_word=index_word,
                        explanation=explanation,
                        category=category,
                        source="佛學分詞詞庫csv.csv",
                    )

                    session.add(new_term)
                    count += 1

                    if count % 100 == 0:
                        print(f"✅ 已導入 {count} 筆資料...")

                except Exception as e:
                    print(f"❌ 導入第 {row_num} 行資料時發生錯誤: {str(e)}")
                    continue

            # 提交所有變更
            session.commit()
            print(f"🎉 資料導入完成！總共導入 {count} 筆資料")

    except Exception as e:
        session.rollback()
        print(f"❌ 導入過程中發生錯誤: {str(e)}")

    finally:
        session.close()


if __name__ == "__main__":
    import_csv_data()
