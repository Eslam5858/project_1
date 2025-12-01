import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type UserRole = 'student' | 'professor' | null

interface AuthState {
  user: {
    id: string
    name: string
    email: string
    role: UserRole
  } | null
  isAuthenticated: boolean
  otpVerified: boolean
  login: (email: string, password: string) => Promise<void>
  verifyOTP: (otp: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      otpVerified: false,
      login: async (email: string, password: string) => {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000))
        
        // Determine role based on email (for demo)
        const role: UserRole = email.includes('prof') ? 'professor' : 'student'
        
        set({
          user: {
            id: '1',
            name: role === 'professor' ? 'Professor' : 'Student',
            email,
            role,
          },
          isAuthenticated: true,
        })
      },
      verifyOTP: async (otp: string) => {
        // Simulate OTP verification
        await new Promise((resolve) => setTimeout(resolve, 1000))
        if (otp === '123456') {
          set({ otpVerified: true })
        } else {
          throw new Error('Invalid OTP code')
        }
      },
      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          otpVerified: false,
        })
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)

