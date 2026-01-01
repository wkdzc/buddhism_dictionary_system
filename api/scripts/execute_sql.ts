import * as sqlite3 from 'sqlite3'
import * as fs from 'fs'
import * as path from 'path'

const verboseSqlite = sqlite3.verbose()

function executeSql() {
  const dbPath = path.join(process.cwd(), 'data', 'buddhism_dict.db')
  const sqlPath = path.join(process.cwd(), 'data', 'import_buddhism_dict.sql')

  console.log(`Database Path: ${dbPath}`)
  console.log(`SQL File Path: ${sqlPath}`)

  if (!fs.existsSync(sqlPath)) {
    console.error('Error: SQL file not found!')
    process.exit(1)
  }

  const db = new verboseSqlite.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening database:', err.message)
      process.exit(1)
    }
    console.log('Connected to the SQLite database.')
  })

  const sql = fs.readFileSync(sqlPath, 'utf-8')

  console.log('Executing SQL script... This might take a moment.')
  const startTime = Date.now()

  db.exec(sql, (err) => {
    if (err) {
      console.error('Error executing SQL script:', err.message)
    } else {
      const duration = (Date.now() - startTime) / 1000
      console.log(`SQL script executed successfully in ${duration} seconds.`)
    }

    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err.message)
      } else {
        console.log('Database connection closed.')
      }
    })
  })
}

executeSql()
