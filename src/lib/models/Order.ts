import mongoose, { Document, Model, Schema } from 'mongoose'

// Interface for Order Items
interface IOrderItem {
  productId: mongoose.Types.ObjectId
  quantity: number
  unitPrice: number
  totalPrice: number
  qrCodes: string[] // Generated QR codes for tracking
}

// Interface for Delivery Time Slot
interface IDeliveryTimeSlot {
  date: Date
  timeRange: '9AM-12PM' | '12PM-3PM' | '3PM-6PM' | '6PM-9PM'
}

// Interface for Payment Information
interface IPayment {
  method: 'cash' | 'card' | 'digital'
  status: 'pending' | 'completed' | 'failed'
  amount: number
  transactionId?: string
}

// Interface for Commission Information
interface ICommission {
  riderAmount: number
  stationAmount: number
  platformFee: number
}

// Interface for Timeline Entry
interface ITimelineEntry {
  status: string
  timestamp: Date
  updatedBy: mongoose.Types.ObjectId
  notes?: string
  location?: {
    lat: number
    lng: number
  }
}

// Interface for Rating
interface IRating {
  overall: number
  delivery: number
  product: number
  feedback?: string
  createdAt: Date
}

// Interface for Order Document
export interface IOrder extends Document {
  orderNumber: string
  customerId: mongoose.Types.ObjectId
  items: IOrderItem[]
  deliveryAddress: any // From user's addresses
  deliveryTimeSlot: IDeliveryTimeSlot
  status: 'pending' | 'confirmed' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled'
  payment: IPayment
  riderId?: mongoose.Types.ObjectId
  stationId?: mongoose.Types.ObjectId
  commission: ICommission
  timeline: ITimelineEntry[]
  notes?: string
  rating?: IRating
  deliveredAt?: Date
  isSubscriptionOrder: boolean
  subscriptionId?: mongoose.Types.ObjectId
  getTotalAmount(): number
  addTimelineEntry(status: string, updatedBy: mongoose.Types.ObjectId, notes?: string, location?: any): void
  canBeCancelled(): boolean
  isDelivered(): boolean
}

// Order Schema
const OrderItemSchema = new Schema<IOrderItem>({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
  },
  unitPrice: {
    type: Number,
    required: true,
    min: [0, 'Unit price cannot be negative'],
  },
  totalPrice: {
    type: Number,
    required: true,
    min: [0, 'Total price cannot be negative'],
  },
  qrCodes: [{
    type: String,
  }],
})

const DeliveryTimeSlotSchema = new Schema<IDeliveryTimeSlot>({
  date: {
    type: Date,
    required: true,
    validate: {
      validator: function(value: Date) {
        return value >= new Date()
      },
      message: 'Delivery date cannot be in the past'
    }
  },
  timeRange: {
    type: String,
    enum: ['9AM-12PM', '12PM-3PM', '3PM-6PM', '6PM-9PM'],
    required: true,
  },
})

const PaymentSchema = new Schema<IPayment>({
  method: {
    type: String,
    enum: ['cash', 'card', 'digital'],
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending',
  },
  amount: {
    type: Number,
    required: true,
    min: [0, 'Payment amount cannot be negative'],
  },
  transactionId: String,
})

const CommissionSchema = new Schema<ICommission>({
  riderAmount: {
    type: Number,
    default: 0,
    min: 0,
  },
  stationAmount: {
    type: Number,
    default: 0,
    min: 0,
  },
  platformFee: {
    type: Number,
    default: 0,
    min: 0,
  },
})

const TimelineEntrySchema = new Schema<ITimelineEntry>({
  status: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  notes: String,
  location: {
    lat: Number,
    lng: Number,
  },
})

const RatingSchema = new Schema<IRating>({
  overall: {
    type: Number,
    min: 1,
    max: 5,
    required: true,
  },
  delivery: {
    type: Number,
    min: 1,
    max: 5,
    required: true,
  },
  product: {
    type: Number,
    min: 1,
    max: 5,
    required: true,
  },
  feedback: {
    type: String,
    maxlength: [500, 'Feedback cannot exceed 500 characters'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: function(items: IOrderItem[]) {
          return items.length > 0
        },
        message: 'Order must have at least one item'
      }
    },
    deliveryAddress: {
      type: Schema.Types.Mixed,
      required: true,
    },
    deliveryTimeSlot: {
      type: DeliveryTimeSlotSchema,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'pending',
    },
    payment: {
      type: PaymentSchema,
      required: true,
    },
    riderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    stationId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    commission: {
      type: CommissionSchema,
      default: () => ({ riderAmount: 0, stationAmount: 0, platformFee: 0 }),
    },
    timeline: {
      type: [TimelineEntrySchema],
      default: [],
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    rating: RatingSchema,
    deliveredAt: Date,
    isSubscriptionOrder: {
      type: Boolean,
      default: false,
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: 'Subscription',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

// Index for better performance
OrderSchema.index({ orderNumber: 1 }, { unique: true })
OrderSchema.index({ customerId: 1, createdAt: -1 })
OrderSchema.index({ status: 1 })
OrderSchema.index({ riderId: 1 })
OrderSchema.index({ stationId: 1 })
OrderSchema.index({ 'deliveryTimeSlot.date': 1 })
OrderSchema.index({ createdAt: -1 })
OrderSchema.index({ isSubscriptionOrder: 1 })

// Pre-save middleware to generate order number
OrderSchema.pre<IOrder>('save', function (next) {
  if (this.isNew && !this.orderNumber) {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    this.orderNumber = `WJ-${timestamp}-${random}`
  }
  next()
})

// Pre-save middleware to add initial timeline entry
OrderSchema.pre<IOrder>('save', function (next) {
  if (this.isNew) {
    this.timeline.push({
      status: 'pending',
      timestamp: new Date(),
      updatedBy: this.customerId,
      notes: 'Order created',
    })
  }
  next()
})

// Instance method to calculate total amount
OrderSchema.methods.getTotalAmount = function(): number {
  return this.items.reduce((total: number, item: IOrderItem) => total + item.totalPrice, 0)
}

// Instance method to add timeline entry
OrderSchema.methods.addTimelineEntry = function(
  status: string,
  updatedBy: mongoose.Types.ObjectId,
  notes?: string,
  location?: any
): void {
  this.timeline.push({
    status,
    timestamp: new Date(),
    updatedBy,
    notes,
    location,
  })
  
  // Update order status
  this.status = status as any
  
  // Set delivered date if status is delivered
  if (status === 'delivered') {
    this.deliveredAt = new Date()
  }
}

// Instance method to check if order can be cancelled
OrderSchema.methods.canBeCancelled = function(): boolean {
  return ['pending', 'confirmed'].includes(this.status)
}

// Instance method to check if order is delivered
OrderSchema.methods.isDelivered = function(): boolean {
  return this.status === 'delivered'
}

// Static method to find orders by status
OrderSchema.statics.findByStatus = function(status: string) {
  return this.find({ status })
}

// Static method to find orders by customer
OrderSchema.statics.findByCustomer = function(customerId: mongoose.Types.ObjectId) {
  return this.find({ customerId }).sort({ createdAt: -1 })
}

// Static method to find orders by rider
OrderSchema.statics.findByRider = function(riderId: mongoose.Types.ObjectId) {
  return this.find({ riderId }).sort({ createdAt: -1 })
}

// Static method to find orders by date range
OrderSchema.statics.findByDateRange = function(startDate: Date, endDate: Date) {
  return this.find({
    createdAt: {
      $gte: startDate,
      $lte: endDate,
    }
  })
}

// Static method to find pending deliveries for today
OrderSchema.statics.findTodayDeliveries = function() {
  const today = new Date()
  const startOfDay = new Date(today.setHours(0, 0, 0, 0))
  const endOfDay = new Date(today.setHours(23, 59, 59, 999))
  
  return this.find({
    'deliveryTimeSlot.date': {
      $gte: startOfDay,
      $lte: endOfDay,
    },
    status: { $in: ['confirmed', 'preparing', 'out-for-delivery'] }
  })
}

// Virtual for formatted order number
OrderSchema.virtual('shortOrderNumber').get(function() {
  return this.orderNumber.split('-').pop()
})

// Virtual for delivery status color
OrderSchema.virtual('statusColor').get(function() {
  const colorMap = {
    pending: 'warning',
    confirmed: 'info',
    preparing: 'info',
    'out-for-delivery': 'info',
    delivered: 'success',
    cancelled: 'error',
  }
  return colorMap[this.status] || 'info'
})

// Virtual for estimated delivery time
OrderSchema.virtual('estimatedDelivery').get(function() {
  const timeRanges = {
    '9AM-12PM': { start: 9, end: 12 },
    '12PM-3PM': { start: 12, end: 15 },
    '3PM-6PM': { start: 15, end: 18 },
    '6PM-9PM': { start: 18, end: 21 },
  }
  
  const range = timeRanges[this.deliveryTimeSlot.timeRange]
  const deliveryDate = new Date(this.deliveryTimeSlot.date)
  deliveryDate.setHours(range.start, 0, 0, 0)
  
  return deliveryDate
})

// Create and export the model
const Order: Model<IOrder> = mongoose.models?.Order || mongoose.model<IOrder>('Order', OrderSchema)

export default Order