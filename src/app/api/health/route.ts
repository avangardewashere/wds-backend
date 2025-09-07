import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db/connection'
import { env } from '@/lib/config/env'

export async function GET(request: NextRequest) {
  try {
    // Test database connection
    await connectDB()
    
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: env.NODE_ENV,
      services: {
        database: 'connected',
        cloudinary: env.CLOUDINARY_CLOUD_NAME ? 'configured' : 'not configured',
        email: env.SMTP_HOST || env.SENDGRID_API_KEY ? 'configured' : 'not configured',
        sms: env.TWILIO_ACCOUNT_SID ? 'configured' : 'not configured',
      },
      version: '1.0.0',
    }

    return NextResponse.json({
      success: true,
      data: healthStatus,
    })
  } catch (error) {
    console.error('Health check failed:', error)
    
    return NextResponse.json(
      {
        success: false,
        message: 'Health check failed',
        error: env.NODE_ENV === 'development' ? (error as Error).message : 'Internal server error',
      },
      { status: 500 }
    )
  }
}