import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import connectDB from '@/lib/db/connection'
import User from '@/lib/models/User'
import { env } from '@/lib/config/env'

export async function GET(request: NextRequest) {
  try {
    const authToken = request.cookies.get('auth-token')?.value

    if (!authToken) {
      return NextResponse.json(
        {
          success: false,
          message: 'No authentication token found'
        },
        { status: 401 }
      )
    }

    // Verify the token
    let decoded: any
    try {
      decoded = jwt.verify(authToken, env.JWT_ACCESS_SECRET)
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid authentication token'
        },
        { status: 401 }
      )
    }

    // Connect to database
    await connectDB()

    // Find user by ID
    const user = await User.findById(decoded.userId).select('-password')

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'User not found'
        },
        { status: 404 }
      )
    }

    // Check if user is active
    if (!user.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: 'Account is deactivated'
        },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          profile: user.profile,
          isActive: user.isActive,
          lastLogin: user.lastLogin
        }
      }
    })

  } catch (error) {
    console.error('Auth verification error:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error'
      },
      { status: 500 }
    )
  }
}