/**
 * Environment Configuration and Validation
 * This file centralizes all environment variables and provides type safety
 */

// Type definitions for environment variables
interface EnvironmentConfig {
  // Node Environment
  NODE_ENV: 'development' | 'production' | 'test'
  
  // Database
  MONGODB_URI: string
  
  // JWT Configuration
  JWT_ACCESS_SECRET: string
  JWT_REFRESH_SECRET: string
  JWT_ACCESS_EXPIRES_IN: string
  JWT_REFRESH_EXPIRES_IN: string
  
  // Cloudinary
  CLOUDINARY_CLOUD_NAME: string
  CLOUDINARY_API_KEY: string
  CLOUDINARY_API_SECRET: string
  CLOUDINARY_URL: string
  
  // Next.js URLs
  NEXT_PUBLIC_APP_URL: string
  NEXT_PUBLIC_API_URL: string
  
  // Email Configuration
  SMTP_HOST?: string
  SMTP_PORT?: string
  SMTP_SECURE?: string
  SMTP_USER?: string
  SMTP_PASSWORD?: string
  SENDGRID_API_KEY?: string
  SENDGRID_FROM_EMAIL?: string
  
  // SMS Configuration
  TWILIO_ACCOUNT_SID?: string
  TWILIO_AUTH_TOKEN?: string
  TWILIO_PHONE_NUMBER?: string
  
  // Google Services
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?: string
  
  // Payment Gateways
  STRIPE_SECRET_KEY?: string
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?: string
  STRIPE_WEBHOOK_SECRET?: string
  PAYPAL_CLIENT_ID?: string
  PAYPAL_CLIENT_SECRET?: string
  PAYPAL_ENVIRONMENT?: string
  
  // Redis
  REDIS_URL?: string
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS?: string
  RATE_LIMIT_MAX_REQUESTS?: string
  
  // File Upload
  MAX_FILE_SIZE?: string
  MAX_FILES_PER_UPLOAD?: string
  
  // Business Configuration
  PLATFORM_FEE_PERCENTAGE?: string
  DEFAULT_RIDER_COMMISSION_RATE?: string
  DEFAULT_STATION_COMMISSION_RATE?: string
  
  // Notifications
  PUSH_NOTIFICATION_ENABLED?: string
  EMAIL_NOTIFICATION_ENABLED?: string
  SMS_NOTIFICATION_ENABLED?: string
  
  // Security
  BCRYPT_ROUNDS?: string
  SESSION_SECRET?: string
  CORS_ORIGINS?: string
  
  // External APIs
  WEATHER_API_KEY?: string
  GEOCODING_API_KEY?: string
  
  // Development
  DEBUG_MODE?: string
  LOG_LEVEL?: string
  
  // WebSocket
  SOCKET_PORT?: string
  SOCKET_CORS_ORIGINS?: string
  
  // Cron Jobs
  ENABLE_SUBSCRIPTION_CRON?: string
  ENABLE_INVENTORY_ALERTS?: string
  ENABLE_CLEANUP_JOBS?: string
}

// Validation functions
function validateRequired(value: string | undefined, name: string): string {
  if (!value || value.trim() === '') {
    throw new Error(`Environment variable ${name} is required but not set`)
  }
  return value.trim()
}

function validateOptional(value: string | undefined, defaultValue?: string): string | undefined {
  return value?.trim() || defaultValue
}

function validateBoolean(value: string | undefined, defaultValue: boolean = false): boolean {
  if (!value) return defaultValue
  return value.toLowerCase() === 'true'
}

function validateNumber(value: string | undefined, defaultValue: number): number {
  if (!value) return defaultValue
  const parsed = parseInt(value, 10)
  if (isNaN(parsed)) return defaultValue
  return parsed
}

function validateFloat(value: string | undefined, defaultValue: number): number {
  if (!value) return defaultValue
  const parsed = parseFloat(value)
  if (isNaN(parsed)) return defaultValue
  return parsed
}

// Load and validate environment configuration
function loadEnvironmentConfig(): EnvironmentConfig {
  // Required environment variables
  const config: EnvironmentConfig = {
    NODE_ENV: validateRequired(process.env.NODE_ENV, 'NODE_ENV') as 'development' | 'production' | 'test',
    MONGODB_URI: validateRequired(process.env.MONGODB_URI, 'MONGODB_URI'),
    JWT_ACCESS_SECRET: validateRequired(process.env.JWT_ACCESS_SECRET, 'JWT_ACCESS_SECRET'),
    JWT_REFRESH_SECRET: validateRequired(process.env.JWT_REFRESH_SECRET, 'JWT_REFRESH_SECRET'),
    JWT_ACCESS_EXPIRES_IN: validateOptional(process.env.JWT_ACCESS_EXPIRES_IN, '15m')!,
    JWT_REFRESH_EXPIRES_IN: validateOptional(process.env.JWT_REFRESH_EXPIRES_IN, '7d')!,
    CLOUDINARY_CLOUD_NAME: validateRequired(process.env.CLOUDINARY_CLOUD_NAME, 'CLOUDINARY_CLOUD_NAME'),
    CLOUDINARY_API_KEY: validateRequired(process.env.CLOUDINARY_API_KEY, 'CLOUDINARY_API_KEY'),
    CLOUDINARY_API_SECRET: validateRequired(process.env.CLOUDINARY_API_SECRET, 'CLOUDINARY_API_SECRET'),
    CLOUDINARY_URL: validateRequired(process.env.CLOUDINARY_URL, 'CLOUDINARY_URL'),
    NEXT_PUBLIC_APP_URL: validateOptional(process.env.NEXT_PUBLIC_APP_URL, 'http://localhost:3000')!,
    NEXT_PUBLIC_API_URL: validateOptional(process.env.NEXT_PUBLIC_API_URL, 'http://localhost:3000/api')!,
  }

  // Optional environment variables
  if (process.env.SMTP_HOST) config.SMTP_HOST = process.env.SMTP_HOST
  if (process.env.SMTP_PORT) config.SMTP_PORT = process.env.SMTP_PORT
  if (process.env.SMTP_SECURE) config.SMTP_SECURE = process.env.SMTP_SECURE
  if (process.env.SMTP_USER) config.SMTP_USER = process.env.SMTP_USER
  if (process.env.SMTP_PASSWORD) config.SMTP_PASSWORD = process.env.SMTP_PASSWORD
  if (process.env.SENDGRID_API_KEY) config.SENDGRID_API_KEY = process.env.SENDGRID_API_KEY
  if (process.env.SENDGRID_FROM_EMAIL) config.SENDGRID_FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL

  if (process.env.TWILIO_ACCOUNT_SID) config.TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID
  if (process.env.TWILIO_AUTH_TOKEN) config.TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN
  if (process.env.TWILIO_PHONE_NUMBER) config.TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER

  if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) config.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (process.env.STRIPE_SECRET_KEY) config.STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY
  if (process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) config.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  if (process.env.STRIPE_WEBHOOK_SECRET) config.STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET
  if (process.env.PAYPAL_CLIENT_ID) config.PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID
  if (process.env.PAYPAL_CLIENT_SECRET) config.PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET
  if (process.env.PAYPAL_ENVIRONMENT) config.PAYPAL_ENVIRONMENT = process.env.PAYPAL_ENVIRONMENT

  if (process.env.REDIS_URL) config.REDIS_URL = process.env.REDIS_URL

  config.RATE_LIMIT_WINDOW_MS = validateOptional(process.env.RATE_LIMIT_WINDOW_MS, '900000')
  config.RATE_LIMIT_MAX_REQUESTS = validateOptional(process.env.RATE_LIMIT_MAX_REQUESTS, '100')

  config.MAX_FILE_SIZE = validateOptional(process.env.MAX_FILE_SIZE, '10485760')
  config.MAX_FILES_PER_UPLOAD = validateOptional(process.env.MAX_FILES_PER_UPLOAD, '5')

  config.PLATFORM_FEE_PERCENTAGE = validateOptional(process.env.PLATFORM_FEE_PERCENTAGE, '15')
  config.DEFAULT_RIDER_COMMISSION_RATE = validateOptional(process.env.DEFAULT_RIDER_COMMISSION_RATE, '8')
  config.DEFAULT_STATION_COMMISSION_RATE = validateOptional(process.env.DEFAULT_STATION_COMMISSION_RATE, '10')

  config.PUSH_NOTIFICATION_ENABLED = validateOptional(process.env.PUSH_NOTIFICATION_ENABLED, 'true')
  config.EMAIL_NOTIFICATION_ENABLED = validateOptional(process.env.EMAIL_NOTIFICATION_ENABLED, 'true')
  config.SMS_NOTIFICATION_ENABLED = validateOptional(process.env.SMS_NOTIFICATION_ENABLED, 'true')

  config.BCRYPT_ROUNDS = validateOptional(process.env.BCRYPT_ROUNDS, '12')
  config.SESSION_SECRET = validateOptional(process.env.SESSION_SECRET, 'default-session-secret')
  config.CORS_ORIGINS = validateOptional(process.env.CORS_ORIGINS, 'http://localhost:3000')

  if (process.env.WEATHER_API_KEY) config.WEATHER_API_KEY = process.env.WEATHER_API_KEY
  if (process.env.GEOCODING_API_KEY) config.GEOCODING_API_KEY = process.env.GEOCODING_API_KEY

  config.DEBUG_MODE = validateOptional(process.env.DEBUG_MODE, 'false')
  config.LOG_LEVEL = validateOptional(process.env.LOG_LEVEL, 'info')

  config.SOCKET_PORT = validateOptional(process.env.SOCKET_PORT, '3001')
  config.SOCKET_CORS_ORIGINS = validateOptional(process.env.SOCKET_CORS_ORIGINS, 'http://localhost:3000')

  config.ENABLE_SUBSCRIPTION_CRON = validateOptional(process.env.ENABLE_SUBSCRIPTION_CRON, 'true')
  config.ENABLE_INVENTORY_ALERTS = validateOptional(process.env.ENABLE_INVENTORY_ALERTS, 'true')
  config.ENABLE_CLEANUP_JOBS = validateOptional(process.env.ENABLE_CLEANUP_JOBS, 'true')

  return config
}

// Parsed configuration object
export const env = loadEnvironmentConfig()

// Utility functions to get typed values
export const getEnv = {
  // Boolean values
  isProduction: () => env.NODE_ENV === 'production',
  isDevelopment: () => env.NODE_ENV === 'development',
  isTest: () => env.NODE_ENV === 'test',
  
  // Notification settings
  isPushNotificationEnabled: () => validateBoolean(env.PUSH_NOTIFICATION_ENABLED, true),
  isEmailNotificationEnabled: () => validateBoolean(env.EMAIL_NOTIFICATION_ENABLED, true),
  isSMSNotificationEnabled: () => validateBoolean(env.SMS_NOTIFICATION_ENABLED, true),
  
  // Debug mode
  isDebugMode: () => validateBoolean(env.DEBUG_MODE, false),
  
  // Cron jobs
  isSubscriptionCronEnabled: () => validateBoolean(env.ENABLE_SUBSCRIPTION_CRON, true),
  isInventoryAlertsEnabled: () => validateBoolean(env.ENABLE_INVENTORY_ALERTS, true),
  isCleanupJobsEnabled: () => validateBoolean(env.ENABLE_CLEANUP_JOBS, true),
  
  // Numeric values
  bcryptRounds: () => validateNumber(env.BCRYPT_ROUNDS, 12),
  rateLimitWindow: () => validateNumber(env.RATE_LIMIT_WINDOW_MS, 900000),
  rateLimitMaxRequests: () => validateNumber(env.RATE_LIMIT_MAX_REQUESTS, 100),
  maxFileSize: () => validateNumber(env.MAX_FILE_SIZE, 10485760), // 10MB
  maxFilesPerUpload: () => validateNumber(env.MAX_FILES_PER_UPLOAD, 5),
  socketPort: () => validateNumber(env.SOCKET_PORT, 3001),
  
  // Float values
  platformFeePercentage: () => validateFloat(env.PLATFORM_FEE_PERCENTAGE, 15),
  defaultRiderCommissionRate: () => validateFloat(env.DEFAULT_RIDER_COMMISSION_RATE, 8),
  defaultStationCommissionRate: () => validateFloat(env.DEFAULT_STATION_COMMISSION_RATE, 10),
  
  // Array values
  corsOrigins: () => (env.CORS_ORIGINS || '').split(',').map(origin => origin.trim()),
  socketCorsOrigins: () => (env.SOCKET_CORS_ORIGINS || '').split(',').map(origin => origin.trim()),
  
  // Service availability checks
  hasEmailConfig: () => !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD) || !!env.SENDGRID_API_KEY,
  hasSMSConfig: () => !!(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN),
  hasStripeConfig: () => !!(env.STRIPE_SECRET_KEY && env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY),
  hasPayPalConfig: () => !!(env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET),
  hasRedisConfig: () => !!env.REDIS_URL,
  hasGoogleMapsConfig: () => !!env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
}

// Validation function to check required environment variables
export function validateEnvironment(): void {
  try {
    loadEnvironmentConfig()
    console.log('✅ Environment configuration validated successfully')
  } catch (error) {
    console.error('❌ Environment validation failed:', error)
    if (env.NODE_ENV === 'production') {
      process.exit(1) // Exit in production if validation fails
    }
  }
}

// Export the configuration object
export default env