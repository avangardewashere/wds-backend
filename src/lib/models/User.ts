import mongoose, { Document, Model, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'

// Interface for User Address
interface IAddress {
  type: 'home' | 'office' | 'other'
  street: string
  city: string
  state: string
  zipCode: string
  coordinates: {
    lat: number
    lng: number
  }
  isDefault: boolean
}

// Interface for User Profile
interface IProfile {
  firstName: string
  lastName: string
  phone: string
  avatar?: string
  dateOfBirth?: Date
  gender?: 'male' | 'female' | 'other'
}

// Interface for User Preferences
interface IPreferences {
  deliveryTimeSlot?: string
  notifications: {
    email: boolean
    sms: boolean
    push: boolean
  }
  subscriptionFrequency?: 'weekly' | 'bi-weekly' | 'monthly'
}

// Interface for User Document
export interface IUser extends Document {
  email: string
  password: string
  role: 'customer' | 'admin' | 'rider' | 'station'
  profile: IProfile
  addresses: IAddress[]
  preferences: IPreferences
  commissionRate?: number
  isActive: boolean
  emailVerified: boolean
  phoneVerified: boolean
  lastLogin?: Date
  comparePassword(candidatePassword: string): Promise<boolean>
  getFullName(): string
  getDefaultAddress(): IAddress | null
}

// User Schema
const AddressSchema = new Schema<IAddress>({
  type: {
    type: String,
    enum: ['home', 'office', 'other'],
    required: true,
  },
  street: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  zipCode: {
    type: String,
    required: true,
  },
  coordinates: {
    lat: {
      type: Number,
      required: true,
    },
    lng: {
      type: Number,
      required: true,
    },
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
})

const ProfileSchema = new Schema<IProfile>({
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    unique: true,
  },
  avatar: {
    type: String, // Cloudinary URL
  },
  dateOfBirth: Date,
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
  },
})

const PreferencesSchema = new Schema<IPreferences>({
  deliveryTimeSlot: {
    type: String,
    enum: ['9AM-12PM', '12PM-3PM', '3PM-6PM', '6PM-9PM'],
  },
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
  },
  subscriptionFrequency: {
    type: String,
    enum: ['weekly', 'bi-weekly', 'monthly'],
    default: 'weekly',
  },
})

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
    },
    role: {
      type: String,
      enum: ['customer', 'admin', 'rider', 'station'],
      default: 'customer',
    },
    profile: {
      type: ProfileSchema,
      required: true,
    },
    addresses: [AddressSchema],
    preferences: {
      type: PreferencesSchema,
      default: () => ({
        notifications: { email: true, sms: true, push: true },
      }),
    },
    commissionRate: {
      type: Number,
      min: 0,
      max: 100,
      // Only applies to riders and stations
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    phoneVerified: {
      type: Boolean,
      default: false,
    },
    lastLogin: Date,
  },
  {
    timestamps: true, // adds createdAt and updatedAt
    toJSON: {
      transform(doc, ret) {
        delete ret.password
        return ret
      },
    },
  }
)

// Index for better performance
UserSchema.index({ email: 1 })
UserSchema.index({ role: 1 })
UserSchema.index({ 'profile.phone': 1 })
UserSchema.index({ createdAt: -1 })

// Pre-save middleware to hash password
UserSchema.pre<IUser>('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next()

  try {
    // Hash password with cost of 12
    const hashedPassword = await bcrypt.hash(this.password, 12)
    this.password = hashedPassword
    next()
  } catch (error) {
    next(error as Error)
  }
})

// Instance method to compare password
UserSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password)
}

// Instance method to get full name
UserSchema.methods.getFullName = function (): string {
  return `${this.profile.firstName} ${this.profile.lastName}`
}

// Instance method to get default address
UserSchema.methods.getDefaultAddress = function (): IAddress | null {
  return this.addresses.find((address: IAddress) => address.isDefault) || null
}

// Static method to find by email
UserSchema.statics.findByEmail = function (email: string) {
  return this.findOne({ email: email.toLowerCase() })
}

// Static method to find by role
UserSchema.statics.findByRole = function (role: string) {
  return this.find({ role, isActive: true })
}

// Create and export the model
const User: Model<IUser> = mongoose.models?.User || mongoose.model<IUser>('User', UserSchema)

export default User