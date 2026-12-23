import { create } from 'zustand'
import api from '../api/client'

export type Role = 'manager' | 'client' | 'admin'

interface User {
  id: number
  email: string
  role: Role
}

interface AuthState {
  user: User | null
  loading: boolean
  fetchMe: () => Promise<void>
  setUser: (u: User) => void
  logout: () => Promise<void>
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  loading: true,

  fetchMe: async () => {
    set({ loading: true })
    try {
      const { data } = await api.get('/auth/me/')
      set({ user: data, loading: false })
    } catch {
      set({ user: null, loading: false })
    }
  },

  setUser: (u) => set({ user: u }),

  logout: async () => {
    try {
      await api.post('/auth/logout/')
    } catch {
      /* ignore */
    }
    set({ user: null })
  },
}))