'use client'

import React, { createContext, useContext, useEffect, useReducer, ReactNode } from 'react'
import { useRouter } from 'next/navigation'

// Types
interface User {
  id: string
  email: string
  role: 'admin'
  profile: {
    firstName?: string
    lastName?: string
    fullName?: string
    phone?: string
  }
  lastLogin?: string
  isActive: boolean
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  checkAuth: () => Promise<void>
  clearError: () => void
}

// Action types
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: User }
  | { type: 'AUTH_ERROR'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOADING'; payload: boolean }

// Initial state
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
}

// Reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      }
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      }
    case 'AUTH_ERROR':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      }
    case 'AUTH_LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      }
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      }
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      }
    default:
      return state
  }
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Provider component
interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState)
  const router = useRouter()

  // Check authentication status on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include',
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data.user) {
          dispatch({ type: 'AUTH_SUCCESS', payload: data.data.user })
        } else {
          dispatch({ type: 'AUTH_LOGOUT' })
        }
      } else {
        dispatch({ type: 'AUTH_LOGOUT' })
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      dispatch({ type: 'AUTH_LOGOUT' })
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  const login = async (email: string, password: string) => {
    try {
      dispatch({ type: 'AUTH_START' })

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (data.success && data.data.user) {
        dispatch({ type: 'AUTH_SUCCESS', payload: data.data.user })
        
        // Redirect to admin dashboard
        router.push('/admin/dashboard')
      } else {
        dispatch({ type: 'AUTH_ERROR', payload: data.message || 'Login failed' })
      }
    } catch (error) {
      console.error('Login error:', error)
      dispatch({ 
        type: 'AUTH_ERROR', 
        payload: error instanceof Error ? error.message : 'An unexpected error occurred'
      })
    }
  }


  const logout = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true })

      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })

      if (response.ok) {
        dispatch({ type: 'AUTH_LOGOUT' })
        router.push('/admin/login')
      } else {
        // Even if logout fails, clear local state
        dispatch({ type: 'AUTH_LOGOUT' })
        router.push('/admin/login')
      }
    } catch (error) {
      console.error('Logout error:', error)
      // Always clear local state on logout, even if API fails
      dispatch({ type: 'AUTH_LOGOUT' })
      router.push('/login')
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  const contextValue: AuthContextType = {
    ...state,
    login,
    logout,
    checkAuth,
    clearError,
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Hook for route protection (admin only)
export function useRequireAuth(requiredRole?: 'admin') {
  const auth = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!auth.isLoading) {
      if (!auth.isAuthenticated) {
        router.push('/admin/login')
        return
      }

      if (requiredRole && auth.user?.role !== requiredRole) {
        // Only admins allowed in this system
        router.push('/admin/login')
        return
      }
    }
  }, [auth.isAuthenticated, auth.isLoading, auth.user?.role, requiredRole, router])

  return auth
}

// Hook for guest-only routes (admin login only)
export function useGuestOnly() {
  const auth = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!auth.isLoading && auth.isAuthenticated) {
      // Redirect authenticated admins to dashboard
      router.push('/admin/dashboard')
    }
  }, [auth.isAuthenticated, auth.isLoading, router])

  return auth
}