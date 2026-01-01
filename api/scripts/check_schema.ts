import * as sqlite3 from 'sqlite3'
import * as path from 'path'

const verboseSqlite = sqlite3.verbose()

function checkSchema() {
  const dbPath = path.join(process.cwd(), 'data', 'buddhism_dict.db')
  console.log(`Database Path: ${dbPath}`)

  const db = new verboseSqlite.Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening database:', err.message)
      process.exit(1)
    }
  })

  db.serialize(() => {
    console.log('--- Users Table Schema ---')
    db.all('PRAGMA table_info(users)', (err, rows) => {
      if (err) console.error(err)
      else console.table(rows)
    })

    console.log('--- Categories Table Schema ---')
    db.all('PRAGMA table_info(categories)', (err, rows) => {
      if (err) console.error(err)
      else console.table(rows)
    })
    
    console.log('--- Buddhist Terms Table Schema ---')
    db.all('PRAGMA table_info(buddhist_terms)', (err, rows) => {
        if (err) console.error(err)
        else console.table(rows)
    })
  })

  db.close()
}

checkSchema()
