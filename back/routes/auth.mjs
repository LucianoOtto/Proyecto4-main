import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/user.mjs'
import { authenticate } from '../middleware/auth.mjs'
import dotenv from 'dotenv'

dotenv.config()

export const authRoutes = express.Router()

// Registro de nuevo usuario
authRoutes.post('/register', async (req, res) => {
  const { fullName, email, password, confirmPassword } = req.body
  if (!fullName || !email || !password || !confirmPassword) return res.status(400).json({ message: 'Faltan datos' })

  if (password !== confirmPassword) return res.status(400).json({ message: 'Las contraseñas no coinciden' })
  if (String(password).length < 6) return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' })

  try {
    // Verificar si existe un usuario con el mismo correo
    const existingEmail = await User.findOne({ where: { email } })
    if (existingEmail) return res.status(409).json({ message: 'El correo electrónico ya está registrado' })

    // Verificar si existe un usuario con el mismo nombre
    const existingName = await User.findOne({ where: { fullName } })
    if (existingName) return res.status(409).json({ message: 'El nombre ya está en uso' })

    // Encriptar contraseña y crear usuario
    const salt = await bcrypt.genSalt(10)
    const hash = await bcrypt.hash(password, salt)
    const user = await User.create({ fullName, email, hash })
    return res.status(201).json({ message: 'Usuario creado', user: { id: user.id, fullName: user.fullName, email: user.email } })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Error en el servidor' })
  }
})

// Iniciar sesión
authRoutes.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: 'Faltan datos' })

  try {
    // Buscar usuario por correo
    const user = await User.findOne({ where: { email } })
    if (!user) return res.status(401).json({ message: 'Credenciales inválidas' })

    // Comparar contraseña
    const match = await bcrypt.compare(password, user.hash)
    if (!match) return res.status(401).json({ message: 'Credenciales inválidas' })

    // Generar token JWT
    const payload = { id: user.id, email: user.email, fullName: user.fullName }
    const token = jwt.sign(payload, 'changeme', { expiresIn: '8h' })
    return res.json({ token })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Error en el servidor' })
  }
})

// Verificar token (ruta protegida)
authRoutes.get('/verify-token', authenticate, async (req, res) => {
  try {
    return res.json({ user: req.user })
  } catch (err) {
    console.error('Error al verificar token:', err)
    return res.status(500).json({ message: 'Error en el servidor' })
  }
})

// Verificar si hay usuarios registrados en el sistema
authRoutes.get('/has-users', async (req, res) => {
  try {
    const count = await User.count()
    return res.json({ hasUsers: count > 0 })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Error en el servidor' })
  }
})

// Endpoint protegido: listar usuarios registrados (requiere autenticación)
authRoutes.get('/users', authenticate, async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ['id', 'fullName', 'email', 'isActivate', 'createdAt'] })
    return res.json(users)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Error en el servidor' })
  }
})

