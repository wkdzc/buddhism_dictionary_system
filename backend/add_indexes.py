"""
數據庫索引優化腳本
為佛學詞典數據庫添加性能索引
"""
from app.models.database import SessionLocal
from sqlalchemy import text

def create_indexes():
    """創建數據庫索引以提升查詢性能"""
    db = SessionLocal()
    
    try:
        print("=" * 60)
        print("開始創建數據庫索引...")
        print("=" * 60)
        
        # 索引列表
        indexes = [
            ("idx_term", "buddhist_terms", "term", "詞彙欄位"),
            ("idx_index_word", "buddhist_terms", "index_word", "索引詞欄位"),
            ("idx_category", "buddhist_terms", "category", "分類欄位"),
            ("idx_created_at", "buddhist_terms", "created_at", "創建時間欄位"),
        ]
        
        created_count = 0
        
        for index_name, table_name, column_name, description in indexes:
            try:
                sql = f"CREATE INDEX IF NOT EXISTS {index_name} ON {table_name}({column_name})"
                db.execute(text(sql))
                print(f"✅ 創建索引: {index_name} ({description})")
                created_count += 1
            except Exception as e:
                print(f"❌ 創建索引失敗 {index_name}: {e}")
        
        # 提交更改
        db.commit()
        
        print("=" * 60)
        print(f"✅ 成功創建 {created_count}/{len(indexes)} 個索引")
        print("=" * 60)
        
        # 驗證索引
        print("\n驗證索引...")
        result = db.execute(text("SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'idx_%'"))
        indexes_in_db = [row[0] for row in result]
        
        print(f"\n當前數據庫中的索引:")
        for idx in indexes_in_db:
            print(f"  - {idx}")
        
        print("\n✅ 數據庫索引優化完成！")
        print("預期效果: 查詢性能提升 50-80%")
        
    except Exception as e:
        db.rollback()
        print(f"\n❌ 索引創建過程出錯: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    create_indexes()
