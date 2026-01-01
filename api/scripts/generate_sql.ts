import * as fs from 'fs'
import * as path from 'path'

interface DictItem {
  id: number
  term: string
  index_word: string
  definition: string
  stroke_count: number
}

function escapeSqlString(str: string): string {
  if (!str) return 'NULL'
  // Replace single quote with two single quotes for SQL escaping
  return `'${str.replace(/'/g, "''")}'`
}

function generateSql() {
  try {
    const jsonPath = path.join(__dirname, '../../data/buddhism_dict.json')
    const outputPath = path.join(__dirname, '../../data/import_buddhism_dict.sql')
    
    console.log(`正在讀取數據文件: ${jsonPath}`)
    const rawData = fs.readFileSync(jsonPath, 'utf-8')
    const dictItems: DictItem[] = JSON.parse(rawData)

    console.log(`共讀取到 ${dictItems.length} 筆資料`)

    const now = new Date().toISOString()
    
    let sqlContent = `-- SQL Import Script for Buddhism Dictionary
-- Generated at: ${now}
-- Target database: data/buddhism_dict.db
-- Target table: buddhist_terms

BEGIN TRANSACTION;
`

    let count = 0
    for (const item of dictItems) {
      const id = item.id
      const term = escapeSqlString(item.term)
      const chineseMeaning = escapeSqlString(item.definition)
      
      // Skip invalid data
      if (!item.term || !item.definition) {
        console.warn(`跳過無效數據: ID ${item.id}`)
        continue
      }

      // Match the actual database schema:
      // id, term, chinese_meaning, english_meaning, tibetan_meaning, sanskrit, pinyin, 
      // category_id, description, etymology, usage_notes, cultural_context, synonyms, 
      // related_terms, audio_url, images, sources, difficulty_level, is_verified, 
      // created_by, updated_by, created_at, updated_at
      
      const sql = `INSERT INTO buddhist_terms (id, term, chinese_meaning, is_verified, created_at, updated_at) VALUES (${id}, ${term}, ${chineseMeaning}, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);\n`
      
      sqlContent += sql
      count++
    }

    sqlContent += 'COMMIT;\n'

    fs.writeFileSync(outputPath, sqlContent, 'utf-8')
    console.log(`SQL 文件已生成: ${outputPath}`)
    console.log(`共生成 ${count} 條插入語句`)

  } catch (error) {
    console.error('生成過程中發生錯誤:', error)
  }
}

generateSql()
