"""
批量更新所有詞彙的資料來源
"""
import sys
from pathlib import Path

# 添加專案根目錄到 Python 路徑
BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from app.models.database import SessionLocal
from app.models.models import BuddhistTerm

def update_all_sources():
    """更新所有詞彙的資料來源"""
    db = SessionLocal()
    
    try:
        # 新的資料來源
        new_source = "佛學常見詞彙(竺摩法師鑑定 陳義孝居士編)，見福智官網"
        
        # 查詢所有詞彙
        terms = db.query(BuddhistTerm).all()
        total = len(terms)
        
        print(f"找到 {total} 個詞彙")
        print(f"開始更新資料來源為: {new_source}")
        print("-" * 80)
        
        updated_count = 0
        
        # 批量更新
        for i, term in enumerate(terms, 1):
            old_source = term.source
            term.source = new_source
            updated_count += 1
            
            if i % 100 == 0:
                print(f"進度: {i}/{total} ({i*100//total}%)")
        
        # 提交更改
        db.commit()
        
        print("-" * 80)
        print(f"✅ 成功更新 {updated_count} 個詞彙的資料來源")
        print(f"新的資料來源: {new_source}")
        
    except Exception as e:
        db.rollback()
        print(f"❌ 更新失敗: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    print("=" * 80)
    print("批量更新詞彙資料來源")
    print("=" * 80)
    
    # 確認操作
    confirm = input("\n確定要更新所有詞彙的資料來源嗎？(yes/no): ")
    
    if confirm.lower() in ['yes', 'y']:
        update_all_sources()
    else:
        print("操作已取消")
