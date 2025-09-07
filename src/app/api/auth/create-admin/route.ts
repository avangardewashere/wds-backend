import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/db/connection'
import User from '@/lib/models/User'

export async function POST(request: NextRequest) {
  try {
    // Connect to database
    await connectDB()

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: 'admin' })
    if (existingAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: 'Admin user already exists'
        },
        { status: 400 }
      )
    }

    // Create admin user
    const adminUser = new User({
      email: 'admin@waterdelivery.com',
      password: 'admin123',
      role: 'admin',
      profile: {
        firstName: 'Super',
        lastName: 'Admin',
        phone: '+1234567890'
      },
      isActive: true,
      emailVerified: true
    })

    await adminUser.save()

    return NextResponse.json({
      success: true,
      message: 'Admin user created successfully',
      data: {
        email: adminUser.email,
        role: adminUser.role
      }
    })

  } catch (error) {
    console.error('Create admin error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error'
      },
      { status: 500 }
    )
  }
}