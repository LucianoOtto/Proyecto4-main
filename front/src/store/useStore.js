import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useStore = create(persist(
  (set) => ({
    user: { // Obtener usuario
      email: null,
      full_name: null,
      token: null
    },
    setUser: (newuser) => set({ user: newuser }) // Establecer o modificar usuario
  }), // <- hay una coma
  { // Configuración de persistencia de datos
    name: "token_login_web"
  }
))