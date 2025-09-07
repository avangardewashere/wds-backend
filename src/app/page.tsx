'use client'

import { Button } from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth()
  return (
    <div className="min-h-screen bg-water-pattern">
      {/* Navigation */}
      <nav className="bg-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <span className="text-2xl">💧</span>
              <h1 className="ml-2 text-xl font-bold text-ocean-900">AquaFresh Delivery</h1>
            </div>
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <span className="text-ocean-600">Welcome, {user?.profile?.fullName || user?.email}</span>
                  <Link href="/admin/dashboard">
                    <Button size="sm">Dashboard</Button>
                  </Link>
                  <Button size="sm" variant="outline" onClick={logout}>
                    Logout
                  </Button>
                </>
              ) : (
                <Link href="/admin/login">
                  <Button size="sm">Admin Login</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-aqua-500 to-water-blue-600 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-6 animate-fade-in">
              💧 Water Jug Delivery Admin System
            </h1>
            <p className="text-xl mb-8 text-aqua-100 max-w-2xl mx-auto">
              Administrative dashboard for managing water delivery operations, orders, customers, 
              and inventory with comprehensive analytics and reporting tools.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              {!isAuthenticated ? (
                <Link href="/admin/login">
                  <Button size="lg" className="bg-white text-aqua-600 hover:bg-aqua-50">
                    Admin Access
                  </Button>
                </Link>
              ) : (
                <Link href="/admin/dashboard">
                  <Button size="lg" className="bg-white text-aqua-600 hover:bg-aqua-50">
                    Go to Dashboard
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-ocean-900">
            System Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card animate-slide-in">
                <div className="card-body text-center">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2 text-ocean-900">
                    {feature.title}
                  </h3>
                  <p className="text-ocean-600">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Technology Stack */}
      <div className="py-20 bg-ocean-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-ocean-900">
            Technology Stack
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {techStack.map((tech, index) => (
              <div key={index} className="text-center">
                <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
                  <div className="text-2xl font-bold text-water-blue-600 mb-2">
                    {tech.name}
                  </div>
                  <p className="text-sm text-ocean-600">
                    {tech.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Status Section */}
      <div className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12 text-ocean-900">
              System Status
            </h2>
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Database</span>
                    <span className="badge-success">Connected</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Cloudinary</span>
                    <span className="badge-success">Configured</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Authentication</span>
                    <span className="badge-success">Ready</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">API Routes</span>
                    <span className="badge-success">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Middleware</span>
                    <span className="badge-success">Ready</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700">Environment</span>
                    <span className="badge-info">Development</span>
                  </div>
                </div>
              </div>
              <div className="mt-8 text-center">
                <Button>
                  <a href="/api/health" target="_blank" rel="noopener noreferrer">
                    Check API Health
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const features = [
  {
    icon: '🚚',
    title: 'Real-time Delivery Tracking',
    description: 'Track your water jug deliveries in real-time with GPS integration and live status updates.'
  },
  {
    icon: '📅',
    title: 'Subscription Management',
    description: 'Automated recurring deliveries with flexible scheduling and easy subscription management.'
  },
  {
    icon: '📦',
    title: 'Inventory Management',
    description: 'QR code-based tracking system with automated stock alerts and quality control.'
  },
  {
    icon: '💳',
    title: 'Payment Integration',
    description: 'Secure payment processing with multiple payment methods and automated billing.'
  },
  {
    icon: '⭐',
    title: 'Rating & Reviews',
    description: 'Customer feedback system with ratings, reviews, and quality assurance tracking.'
  },
  {
    icon: '📊',
    title: 'Analytics Dashboard',
    description: 'Comprehensive analytics with usage insights, consumption patterns, and business intelligence.'
  }
]

const techStack = [
  { name: 'Next.js 14+', description: 'Full-stack framework with App Router' },
  { name: 'TypeScript', description: 'Type-safe development' },
  { name: 'MongoDB', description: 'Database with Mongoose ODM' },
  { name: 'Tailwind CSS', description: 'Utility-first styling' },
  { name: 'Cloudinary', description: 'Image management and CDN' },
  { name: 'JWT', description: 'Secure authentication' },
  { name: 'Socket.io', description: 'Real-time communication' },
  { name: 'Node-cron', description: 'Automated scheduling' }
]
