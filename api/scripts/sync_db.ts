import { AppDataSource } from '../config/database'

async function syncDatabase() {
  try {
    // Force synchronize to true for this script
    AppDataSource.setOptions({ synchronize: true })
    
    console.log('Initializing database connection with synchronize: true...')
    await AppDataSource.initialize()
    console.log('Database synchronized successfully!')
    
    await AppDataSource.destroy()
    console.log('Connection closed.')
  } catch (error) {
    console.error('Error synchronizing database:', error)
    process.exit(1)
  }
}

syncDatabase()
