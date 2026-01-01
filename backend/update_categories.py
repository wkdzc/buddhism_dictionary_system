#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
佛學詞彙智能分類更新腳本
將buddhism_terms表中的category字段根據詞彙內容智能分類
"""

import sqlite3

def update_categories():
    """執行分類更新操作"""
    conn = sqlite3.connect('data/buddhism_dictionary.db')
    cursor = conn.cursor()
    
    # 先將所有記錄更新為默認分類
    cursor.execute("""
        UPDATE buddhist_terms 
        SET category = '佛學常用詞彙'
        WHERE category IS NULL OR category = ''
    """)
    print(f"默認分類更新完成，影響行數: {cursor.rowcount}")
    
    # 1. 核心概念：包含基本佛學理論、教義、概念類詞彙
    cursor.execute("""
        UPDATE buddhist_terms 
        SET category = '核心概念'
        WHERE (
            term LIKE '%法%' OR term LIKE '%空%' OR term LIKE '%性%' OR term LIKE '%相%' OR
            term LIKE '%識%' OR term LIKE '%心%' OR term LIKE '%性%' OR term LIKE '%理%' OR
            term LIKE '%道%' OR term LIKE '%真理%' OR term LIKE '%實相%' OR term LIKE '%如來%' OR
            term LIKE '%法界%' OR term LIKE '%因緣%' OR term LIKE '%因果%' OR term LIKE '%業%' OR
            term LIKE '%無為%' OR term LIKE '%有為%' OR term LIKE '%色%' OR term LIKE '%受%' OR
            term LIKE '%想%' OR term LIKE '%行%' OR term LIKE '%蘊%' OR term LIKE '%蘊界%' OR
            explanation LIKE '%基本概念%' OR explanation LIKE '%核心教義%' OR 
            explanation LIKE '%根本原理%' OR explanation LIKE '%基礎理論%'
        ) AND category = '佛學常用詞彙'
    """)
    print(f"核心概念分類完成，影響行數: {cursor.rowcount}")
    
    # 2. 修行法門：包含各種修行方法、法門、禪修等
    cursor.execute("""
        UPDATE buddhist_terms 
        SET category = '修行法門'
        WHERE (
            term LIKE '%禪%' OR term LIKE '%修%' OR term LIKE '%行%' OR term LIKE '%法門%' OR
            term LIKE '%觀%' OR term LIKE '%定%' OR term LIKE '%慧%' OR term LIKE '%止觀%' OR
            term LIKE '%念佛%' OR term LIKE '%持咒%' OR term LIKE '%坐禪%' OR term LIKE '%冥想%' OR
            term LIKE '%三昧%' OR term LIKE '%三摩地%' OR term LIKE '%奢摩他%' OR term LIKE '%毗婆舍那%' OR
            term LIKE '%修行%' OR term LIKE '%實修%' OR term LIKE '%功夫%' OR term LIKE '%用功%' OR
            term LIKE '%方法%' OR term LIKE '%技巧%' OR term LIKE '%練習%' OR term LIKE '%訓練%' OR
            explanation LIKE '%修行方法%' OR explanation LIKE '%實踐法門%' OR 
            explanation LIKE '%禪修技巧%' OR explanation LIKE '%修持要領%'
        ) AND category = '佛學常用詞彙'
    """)
    print(f"修行法門分類完成，影響行數: {cursor.rowcount}")
    
    # 3. 經典與人物：包含佛經、論典、佛菩薩、祖師大德等
    cursor.execute("""
        UPDATE buddhist_terms 
        SET category = '經典與人物'
        WHERE (
            term LIKE '%經%' OR term LIKE '%論%' OR term LIKE '%律%' OR term LIKE '%藏%' OR
            term LIKE '%佛%' OR term LIKE '%菩薩%' OR term LIKE '%羅漢%' OR term LIKE '%祖師%' OR
            term LIKE '%大師%' OR term LIKE '%法師%' OR term LIKE '%智者%' OR term LIKE '%聖者%' OR
            term LIKE '%釋迦%' OR term LIKE '%阿彌陀%' OR term LIKE '%藥師%' OR term LIKE '%觀音%' OR
            term LIKE '%地藏%' OR term LIKE '%文殊%' OR term LIKE '%普賢%' OR term LIKE '%勢至%' OR
            term LIKE '%維摩%' OR term LIKE '%龍樹%' OR term LIKE '%世親%' OR term LIKE '%馬鳴%' OR
            term LIKE '%達摩%' OR term LIKE '%慧能%' OR term LIKE '%玄奘%' OR term LIKE '%義淨%' OR
            explanation LIKE '%佛經%' OR explanation LIKE '%論典%' OR 
            explanation LIKE '%人物%' OR explanation LIKE '%聖者%'
        ) AND category = '佛學常用詞彙'
    """)
    print(f"經典與人物分類完成，影響行數: {cursor.rowcount}")
    
    # 4. 修行境界與行為：包含各種果位、境界、行為等
    cursor.execute("""
        UPDATE buddhist_terms 
        SET category = '修行境界與行為'
        WHERE (
            term LIKE '%果%' OR term LIKE '%位%' OR term LIKE '%境%' OR term LIKE '%界%' OR
            term LIKE '%地%' OR term LIKE '%天%' OR term LIKE '%向%' OR term LIKE '%果位%' OR
            term LIKE '%階位%' OR term LIKE '%品位%' OR term LIKE '%等級%' OR term LIKE '%層次%' OR
            term LIKE '%須陀洹%' OR term LIKE '%斯陀含%' OR term LIKE '%阿那含%' OR term LIKE '%阿羅漢%' OR
            term LIKE '%菩薩%' OR term LIKE '%佛%' OR term LIKE '%十地%' OR term LIKE '%五十二位%' OR
            term LIKE '%戒%' OR term LIKE '%定%' OR term LIKE '%慧%' OR term LIKE '%解脫%' OR
            term LIKE '%涅槃%' OR term LIKE '%菩提%' OR term LIKE '%悟%' OR term LIKE '%證%' OR
            term LIKE '%行為%' OR term LIKE '%德行%' OR term LIKE '%功德%' OR term LIKE '%善行%' OR
            term LIKE '%業行%' OR term LIKE '%修行行為%' OR term LIKE '%實踐%'
        ) AND category = '佛學常用詞彙'
    """)
    print(f"修行境界與行為分類完成，影響行數: {cursor.rowcount}")
    
    # 5. 儀式與用具：包含法器、儀軌、儀式等
    cursor.execute("""
        UPDATE buddhist_terms 
        SET category = '儀式與用具'
        WHERE (
            term LIKE '%器%' OR term LIKE '%具%' OR term LIKE '%儀%' OR term LIKE '%式%' OR
            term LIKE '%法器%' OR term LIKE '%供具%' OR term LIKE '%佛具%' OR term LIKE '%用具%' OR
            term LIKE '%木魚%' OR term LIKE '%磬%' OR term LIKE '%鐘%' OR term LIKE '%鼓%' OR
            term LIKE '%鈴%' OR term LIKE '%杵%' OR term LIKE '%法輪%' OR term LIKE '%念珠%' OR
            term LIKE '%缽%' OR term LIKE '%袈裟%' OR term LIKE '%海青%' OR term LIKE '%具%' OR
            term LIKE '%壇城%' OR term LIKE '%曼陀羅%' OR term LIKE '%佛塔%' OR term LIKE '%寺廟%' OR
            term LIKE '%寺院%' OR term LIKE '%道場%' OR term LIKE '%精舍%' OR term LIKE '%蘭若%' OR
            term LIKE '%儀式%' OR term LIKE '%法會%' OR term LIKE '%佛事%' OR term LIKE '%共修%' OR
            term LIKE '%課誦%' OR term LIKE '%拜懺%' OR term LIKE '%放生%' OR term LIKE '%供養%' OR
            explanation LIKE '%儀式%' OR explanation LIKE '%法器%' OR 
            explanation LIKE '%用具%' OR explanation LIKE '%佛事活動%'
        ) AND category = '佛學常用詞彙'
    """)
    print(f"儀式與用具分類完成，影響行數: {cursor.rowcount}")
    
    # 6. 眾生與因緣：包含眾生分類、因緣業力等
    cursor.execute("""
        UPDATE buddhist_terms 
        SET category = '眾生與因緣'
        WHERE (
            term LIKE '%眾生%' OR term LIKE '%有情%' OR term LIKE '%生命%' OR term LIKE '%生靈%' OR
            term LIKE '%天人%' OR term LIKE '%阿修羅%' OR term LIKE '%人%' OR term LIKE '%畜生%' OR
            term LIKE '%餓鬼%' OR term LIKE '%地獄%' OR term LIKE '%六道%' OR term LIKE '%三界%' OR
            term LIKE '%因緣%' OR term LIKE '%業力%' OR term LIKE '%果報%' OR term LIKE '%輪迴%' OR
            term LIKE '%流轉%' OR term LIKE '%生死%' OR term LIKE '%苦%' OR term LIKE '%集%' OR
            term LIKE '%滅%' OR term LIKE '%道%' OR term LIKE '%十二因緣%' OR term LIKE '%緣起%' OR
            term LIKE '%無明%' OR term LIKE '%行%' OR term LIKE '%識%' OR term LIKE '%名色%' OR
            term LIKE '%六入%' OR term LIKE '%觸%' OR term LIKE '%受%' OR term LIKE '%愛%' OR
            term LIKE '%取%' OR term LIKE '%有%' OR term LIKE '%生%' OR term LIKE '%老死%' OR
            explanation LIKE '%眾生%' OR explanation LIKE '%因緣%' OR 
            explanation LIKE '%業力%' OR explanation LIKE '%輪迴%'
        ) AND category = '佛學常用詞彙'
    """)
    print(f"眾生與因緣分類完成，影響行數: {cursor.rowcount}")
    
    # 7. 其他：無法明確歸入以上類別的詞彙
    cursor.execute("""
        UPDATE buddhist_terms 
        SET category = '其他'
        WHERE (
            category = '佛學常用詞彙' AND (
                term LIKE '%時間%' OR term LIKE '%空間%' OR term LIKE '%數量%' OR term LIKE '%顏色%' OR
                term LIKE '%方位%' OR term LIKE '%度量%' OR term LIKE '%符號%' OR term LIKE '%名詞%' OR
                term LIKE '%術語%' OR term LIKE '%詞彙%' OR term LIKE '%用語%' OR term LIKE '%稱謂%' OR
                term LIKE '%號%' OR term LIKE '%名%' OR term LIKE '%字%' OR term LIKE '%別稱%' OR
                explanation LIKE '%術語%' OR explanation LIKE '%稱謂%' OR 
                explanation LIKE '%用詞%' OR explanation LIKE '%表達%'
            )
        )
    """)
    print(f"其他分類完成，影響行數: {cursor.rowcount}")
    
    conn.commit()
    
    # 查看分類結果統計
    cursor.execute("""
        SELECT 
            category as '分類類別',
            COUNT(*) as '詞彙數量',
            ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM buddhist_terms), 2) as '百分比(%)'
        FROM buddhist_terms 
        GROUP BY category 
        ORDER BY COUNT(*) DESC
    """)
    
    print("\n=== 分類結果統計 ===")
    for row in cursor.fetchall():
        print(f"{row[0]}: {row[1]}條 ({row[2]}%)")
    
    # 顯示每個分類的前5個示例詞彙
    cursor.execute("""
        WITH ranked_terms AS (
            SELECT 
                category,
                term,
                explanation,
                ROW_NUMBER() OVER (PARTITION BY category ORDER BY id) as rn
            FROM buddhist_terms
        )
        SELECT 
            category as '分類',
            term as '詞彙',
            SUBSTR(explanation, 1, 50) || '...' as '解釋'
        FROM ranked_terms 
        WHERE rn <= 5 
        ORDER BY category, rn
    """)
    
    print("\n=== 各分類示例詞彙 ===")
    current_category = ""
    for row in cursor.fetchall():
        if row[0] != current_category:
            current_category = row[0]
            print(f"\n【{current_category}】")
        print(f"  • {row[1]}: {row[2]}")
    
    conn.close()
    print("\n分類更新完成！")

if __name__ == "__main__":
    update_categories()