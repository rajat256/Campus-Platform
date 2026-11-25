import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: null,
  profile: null,
  loading: Boolean(localStorage.getItem('campusconnect_token')),
  setSession: (user, token, profile = null) => {
    if (token) localStorage.setItem('campusconnect_token', token)
    set({ user, profile, loading: false })
  },
  setProfile: (profile) => set({ profile }),
  setLoading: (loading) => set({ loading }),
  clearSession: () => {
    localStorage.removeItem('campusconnect_token')
    set({ user: null, profile: null, loading: false })
  }
}))

export default useAuthStore
