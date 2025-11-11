import express from "express"
import "dotenv/config"
import cors from "cors"
import { sequelize } from './config/db.mjs'
import { authRoutes } from "./routes/auth.mjs"
import { productRoutes } from "./routes/product.mjs"
import { User } from './models/user.mjs'
import bcrypt from 'bcryptjs'

const PORT = process.env.PORT ?? 3000
const app = express()

// Configuración CORS: permitir el frontend en desarrollo (5173 y 5174)
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174'
]
// Si se define FRONT_URL en .env, añadirla también
if (process.env.FRONT_URL) allowedOrigins.push(process.env.FRONT_URL)

app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}))
app.use(express.json())

// Rutas de autenticación
app.use("/api/auth", authRoutes)

// Rutas de productos
app.use("/api/products", productRoutes)

app.get('/', (req, res) => {
  res.json({ message: 'API backend funcionando. Rutas: /api/auth, /api/products' })
})

// Intentar sincronizar la BD pero no bloquear el servidor
app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`)
  
  // Sincronizar BD de forma asíncrona sin bloquear el servidor
  sequelize.sync()
  .then(() => console.log('Base de datos sincronizada'))
  .catch((err) => console.error('Error sincronizando BD:', err.message))
})
