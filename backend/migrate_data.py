"""
資料遷移腳本：從 data/buddhism_dict.db 遷移到 backend/buddhism_dictionary.db
"""

import sqlite3
from pathlib import Path

# 資料庫路徑
SOURCE_DB = Path("data/buddhism_dict.db")
TARGET_DB = Path("backend/buddhism_dictionary.db")

def migrate_data():
    """遷移資料"""
    
    # 連接源資料庫
    source_conn = sqlite3.connect(SOURCE_DB)
    source_cursor = source_conn.cursor()
    
    # 連接目標資料庫
    target_conn = sqlite3.connect(TARGET_DB)
    target_cursor = target_conn.cursor()
    
    try:
        # 清空目標表
        print("清空目標資料表...")
        target_cursor.execute("DELETE FROM buddhist_terms")
        target_conn.commit()
        
        # 從源資料庫讀取資料
        print("從源資料庫讀取資料...")
        source_cursor.execute("""
            SELECT id, term, chinese_meaning 
            FROM buddhist_terms 
            ORDER BY id
        """)
        
        rows = source_cursor.fetchall()
        print(f"讀取到 {len(rows)} 筆資料")
        
        # 插入到目標資料庫
        print("插入資料到目標資料庫...")
        inserted = 0
        skipped = 0
        
        for row in rows:
            id_val, term, chinese_meaning = row
            
            # 跳過無效資料
            if not term or not chinese_meaning:
                skipped += 1
                continue
            
            # 從 term 提取第一個字作為 index_word
            index_word = term[0] if term else ""
            
            try:
                target_cursor.execute("""
                    INSERT INTO buddhist_terms 
                    (id, term, index_word, explanation, created_at, updated_at)
                    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                """, (id_val, term, index_word, chinese_meaning))
                inserted += 1
                
                if inserted % 1000 == 0:
                    print(f"已插入 {inserted} 筆...")
                    target_conn.commit()
                    
            except sqlite3.IntegrityError as e:
                print(f"跳過重複資料 ID={id_val}: {e}")
                skipped += 1
        
        # 提交最後的變更
        target_conn.commit()
        
        print(f"\n遷移完成！")
        print(f"成功插入: {inserted} 筆")
        print(f"跳過: {skipped} 筆")
        
        # 驗證
        target_cursor.execute("SELECT COUNT(*) FROM buddhist_terms")
        count = target_cursor.fetchone()[0]
        print(f"目標資料庫總筆數: {count}")
        
    except Exception as e:
        print(f"錯誤: {e}")
        target_conn.rollback()
    finally:
        source_conn.close()
        target_conn.close()

if __name__ == "__main__":
    migrate_data()
