import { AppDataSource, initializeDatabase } from '../config/database'
import { BuddhistTerm } from '../entities/BuddhistTerm'
import { Category } from '../entities/Category'
import { User } from '../entities/User'
import * as fs from 'fs'
import * as path from 'path'

interface DictItem {
  id: number
  term: string
  index_word: string
  definition: string
  stroke_count: number
}

async function importData() {
  try {
    console.log('正在初始化數據庫連接...')
    await initializeDatabase()

    const termRepository = AppDataSource.getRepository(BuddhistTerm)
    const categoryRepository = AppDataSource.getRepository(Category)
    const userRepository = AppDataSource.getRepository(User)

    // 1. 獲取預設分類 (術語)
    const category = await categoryRepository.findOne({ where: { name: '術語' } })
    if (!category) {
      throw new Error('找不到預設分類 "術語"，請先運行應用程序以初始化數據庫。')
    }

    // 2. 獲取管理員用戶
    const adminUser = await userRepository.findOne({ where: { username: 'admin' } })
    if (!adminUser) {
      throw new Error('找不到管理員用戶 "admin"，請先運行應用程序以初始化數據庫。')
    }

    // 3. 讀取 JSON 文件
    const jsonPath = path.join(__dirname, '../../data/buddhism_dict.json')
    console.log(`正在讀取數據文件: ${jsonPath}`)
    const rawData = fs.readFileSync(jsonPath, 'utf-8')
    const dictItems: DictItem[] = JSON.parse(rawData)

    console.log(`共讀取到 ${dictItems.length} 筆資料`)
    if (dictItems.length > 0) {
        console.log('第一筆資料預覽 (檢查是否亂碼):', JSON.stringify(dictItems[0], null, 2))
    }

    // 4. 批量導入
    const BATCH_SIZE = 100
    let processedCount = 0
    let successCount = 0
    let errorCount = 0

    for (let i = 0; i < dictItems.length; i += BATCH_SIZE) {
      const batch = dictItems.slice(i, i + BATCH_SIZE)
      const termsToSave: BuddhistTerm[] = []

      for (const item of batch) {
        // 檢查是否已存在 (根據 term) - 這裡選擇跳過已存在的，或者你可以選擇更新
        // 為了效能，這裡先不逐一檢查，假設是空庫導入或允許重複(雖然有Index)
        // 如果有唯一性約束，save會報錯，我們需要處理

        const term = new BuddhistTerm()
        term.term = item.term
        term.chineseMeaning = item.definition
        term.strokeCount = item.stroke_count
        term.category = category
        term.creator = adminUser
        term.updater = adminUser
        term.status = 'active'
        
        // 處理可能的空值
        if (!term.term || !term.chineseMeaning) {
            console.warn(`跳過無效數據: ID ${item.id}`)
            continue
        }

        termsToSave.push(term)
      }

      try {
        await termRepository.save(termsToSave)
        successCount += termsToSave.length
      } catch (error) {
        console.error(`批量保存失敗 (索引 ${i} - ${i + BATCH_SIZE}):`, error)
        errorCount += batch.length
      }

      processedCount += batch.length
      process.stdout.write(`\r進度: ${processedCount}/${dictItems.length} (成功: ${successCount}, 失敗: ${errorCount})`)
    }

    console.log('\n導入完成!')
    console.log(`總計: ${dictItems.length}`)
    console.log(`成功: ${successCount}`)
    console.log(`失敗: ${errorCount}`)

    // 驗證數據庫中的數據
    const savedTerm = await termRepository.findOne({ where: { term: dictItems[0].term } })
    if (savedTerm) {
        console.log('數據庫驗證 (第一筆):')
        console.log('Term:', savedTerm.term)
        console.log('Meaning:', savedTerm.chineseMeaning)
    } else {
        console.warn('無法從數據庫讀取第一筆資料進行驗證')
    }

  } catch (error) {
    console.error('導入過程中發生錯誤:', error)
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy()
    }
  }
}

importData()
