import { DataSource } from 'typeorm'
import { BuddhistTerm, Category, User, Suggestion, AuditLog, File } from '../entities'

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: process.env.DATABASE_URL || './data/buddhism_dict.db',
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV === 'development',
  entities: [BuddhistTerm, Category, User, Suggestion, AuditLog, File],
  migrations: ['src/migrations/*.ts'],
  subscribers: ['src/subscribers/*.ts'],
})

export const initializeDatabase = async () => {
  try {
    await AppDataSource.initialize()
    console.log('數據庫連接成功')
    
    // 初始化預設數據
    await initializeDefaultData()
  } catch (error) {
    console.error('數據庫連接失敗:', error)
    throw error
  }
}

const initializeDefaultData = async () => {
  const categoryRepository = AppDataSource.getRepository(Category)
  const userRepository = AppDataSource.getRepository(User)
  
  // 檢查是否已有預設分類
  const categoryCount = await categoryRepository.count()
  if (categoryCount === 0) {
    const defaultCategories = [
      { name: '術語', description: '佛教專業術語', sortOrder: 1 },
      { name: '人名', description: '佛教人物名稱', sortOrder: 2 },
      { name: '經名', description: '佛教經典名稱', sortOrder: 3 },
      { name: '地名', description: '佛教聖地地名', sortOrder: 4 },
      { name: '法器', description: '佛教法器名稱', sortOrder: 5 },
    ]
    
    for (const category of defaultCategories) {
      const newCategory = categoryRepository.create(category)
      await categoryRepository.save(newCategory)
    }
    console.log('預設分類已創建')
  }
  
  // 檢查是否已有管理員用戶
  const userCount = await userRepository.count()
  if (userCount === 0) {
    const bcrypt = require('bcryptjs')
    const hashedPassword = await bcrypt.hash('admin123', 10)
    
    const adminUser = userRepository.create({
      username: 'admin',
      email: 'admin@buddhism-dict.com',
      password: hashedPassword,
      role: 'admin',
      permissions: ['*'],
      isActive: true,
    })
    
    await userRepository.save(adminUser)
    console.log('預設管理員用戶已創建 (admin/admin123)')
  }
}