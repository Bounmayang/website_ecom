// Step 1: Import modules
const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const { readdirSync } = require('fs')

// Step 2: Create Express app
const app = express()

// Step 3: Middleware
app.use(morgan('dev'))
app.use(express.json({ limit: '20mb' }))
app.use(cors())

// Step 4: Auto-load all routes in the "routes" folder
readdirSync('./routes').forEach((file) => {
  const route = require(`./routes/${file}`)
  app.use('/api', route)
})

// Step 5: Start server
const PORT = 5001
app.listen(PORT, () => console.log(`✅ Server is running on port http://localhost:${PORT}`))
