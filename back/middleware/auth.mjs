import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

export const authenticate = (req, res, next) => {
  // Obtener el encabezado de autorización
  const auth = req.headers.authorization
  
  if (!auth) {
    return res.status(401).json({ message: 'No se proporcionó token de autenticación' })
  }
  
  // Dividir el encabezado "Bearer <token>"
  const parts = auth.split(' ')
  
  if (parts.length !== 2) {
    return res.status(401).json({ message: 'Formato de token incorrecto' })
  }
  
  const [scheme, token] = parts
  
  // Verificar que el esquema sea "Bearer"
  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ message: 'Token malformado' })
  }

  try {
    // Verificar y decodificar el JWT
    const payload = jwt.verify(token, 'changeme')
    req.user = payload
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido o expirado' })
  }
}