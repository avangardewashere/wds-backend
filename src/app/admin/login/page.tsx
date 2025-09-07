'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Alert } from '@/components/ui/Alert'
import { AdminLoginFormData, FormErrors } from '@/types/auth'
import { isValidEmail } from '@/lib/utils'
import { useGuestOnly } from '@/contexts/AuthContext'

export default function AdminLogin() {
  const [formData, setFormData] = useState<AdminLoginFormData>({
    email: '',
    password: '',
    rememberMe: false
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const { login, isLoading, error, clearError } = useGuestOnly()

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.email) {
      newErrors.email = 'Email address is required'
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleInputChange = (field: keyof AdminLoginFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear specific field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
    
    // Clear auth error when user starts typing
    if (error) {
      clearError()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    try {
      await login(formData.email, formData.password)
    } catch (err) {
      // Error is handled by the AuthContext
      console.error('Login error:', err)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-ocean-50 via-water-blue-50 to-aqua-50 p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center animate-fade-in">
          <div className="mx-auto h-16 w-16 flex items-center justify-center bg-gradient-to-br from-water-blue-600 to-ocean-700 rounded-2xl shadow-water mb-6 transform hover:scale-105 transition-transform duration-200">
            <svg 
              className="w-8 h-8 text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-ocean-900 mb-2">
            Admin Portal
          </h1>
          <p className="text-ocean-600 font-medium">
            Water Jug Delivery Management
          </p>
          <div className="h-1 w-20 bg-gradient-to-r from-water-blue-500 to-aqua-500 mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Login Form */}
        <div className="card shadow-xl border-0 animate-slide-in">
          <div className="card-body p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="error" className="animate-fade-in">
                  {error}
                </Alert>
              )}

              <div className="space-y-5">
                <Input
                  label="Email Address"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange('email')}
                  error={errors.email}
                  required
                  placeholder="admin@company.com"
                  leftIcon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                    </svg>
                  }
                />

                <Input
                  label="Password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange('password')}
                  error={errors.password}
                  required
                  placeholder="Enter your secure password"
                  leftIcon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  }
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center group cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={handleInputChange('rememberMe')}
                    className="h-4 w-4 text-water-blue-600 focus:ring-water-blue-500 border-ocean-300 rounded transition-colors"
                  />
                  <span className="ml-3 text-sm text-ocean-600 group-hover:text-ocean-800 transition-colors">
                    Keep me signed in
                  </span>
                </label>
                
                <button
                  type="button"
                  className="text-sm text-water-blue-600 hover:text-water-blue-700 font-medium transition-colors focus:outline-none focus:underline"
                  onClick={() => {
                    // TODO: Implement forgot password modal/page
                    alert('Forgot password functionality coming soon!')
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
                loading={isLoading}
                disabled={isLoading}
                size="lg"
              >
                {isLoading ? 'Authenticating...' : 'Sign In to Dashboard'}
              </Button>
            </form>
          </div>
        </div>

        {/* Security Notice */}
        <div className="text-center animate-fade-in">
          <div className="inline-flex items-center px-4 py-2 bg-ocean-100 rounded-lg mb-4">
            <svg className="w-4 h-4 text-ocean-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span className="text-sm text-ocean-700 font-medium">Secure Admin Access</span>
          </div>
          
          <p className="text-sm text-ocean-500">
            Need technical support?{' '}
            <a 
              href="mailto:tech-support@waterdelivery.com" 
              className="text-water-blue-600 hover:text-water-blue-700 font-medium transition-colors"
            >
              Contact IT Department
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}