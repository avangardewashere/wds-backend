// Authentication form data interfaces
export interface LoginFormData {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterFormData {
  fullName: string
  email: string
  phone: string
  address: string
  password: string
  confirmPassword: string
  agreeToTerms: boolean
  subscribeToMarketing?: boolean
}

export interface AdminLoginFormData {
  email: string
  password: string
  rememberMe?: boolean
}

// Form validation interfaces
export interface FormErrors {
  [key: string]: string
}

export interface ValidationResult {
  isValid: boolean
  errors: FormErrors
}

// Authentication state interfaces
export interface User {
  id: string
  email: string
  fullName?: string
  phone?: string
  address?: string
  role: 'admin' | 'customer'
  createdAt: string
  updatedAt: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

// API response interfaces
export interface AuthResponse {
  success: boolean
  message: string
  data?: {
    user: User
    token?: string
  }
  error?: string
}

export interface ApiError {
  message: string
  code?: string
  details?: any
}

// Form component props interfaces
export interface AuthFormProps {
  onSubmit: (data: LoginFormData | RegisterFormData) => Promise<void>
  loading?: boolean
  error?: string
  className?: string
}

export interface SocialLoginProps {
  provider: 'google' | 'facebook' | 'apple'
  onLogin: (provider: string) => Promise<void>
  loading?: boolean
  disabled?: boolean
}

// Password strength interface
export interface PasswordStrength {
  score: number // 0-4
  feedback: {
    warning: string
    suggestions: string[]
  }
  crackTimeDisplay: string
}