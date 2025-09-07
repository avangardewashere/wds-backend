import mongoose, { Document, Model, Schema } from 'mongoose'

// Interface for Product Specifications
interface ISpecifications {
  capacity: number // in liters
  material: string
  brand: string
  purificationMethod: string
  mineralContent?: Record<string, any>
}

// Interface for Bulk Discount Tiers
interface IBulkDiscountTier {
  quantity: number
  discountPercentage: number
}

// Interface for Product Pricing
interface IPricing {
  basePrice: number
  subscriptionDiscount: number // percentage
  bulkDiscountTiers: IBulkDiscountTier[]
}

// Interface for Product Inventory
interface IInventory {
  stockLevel: number
  reorderLevel: number
  maxStock: number
}

// Interface for Product Document
export interface IProduct extends Document {
  name: string
  description: string
  category: 'water-jugs' | 'accessories'
  specifications: ISpecifications
  pricing: IPricing
  images: string[] // Cloudinary URLs
  qrCodeTemplate: string
  inventory: IInventory
  isActive: boolean
  slug: string
  tags: string[]
  averageRating?: number
  totalReviews?: number
  getDiscountedPrice(quantity?: number, isSubscription?: boolean): number
  isLowStock(): boolean
  isOutOfStock(): boolean
}

// Product Schema
const SpecificationsSchema = new Schema<ISpecifications>({
  capacity: {
    type: Number,
    required: true,
    min: [1, 'Capacity must be at least 1 liter'],
  },
  material: {
    type: String,
    required: true,
    trim: true,
  },
  brand: {
    type: String,
    required: true,
    trim: true,
  },
  purificationMethod: {
    type: String,
    required: true,
    trim: true,
  },
  mineralContent: {
    type: Schema.Types.Mixed,
  },
})

const BulkDiscountTierSchema = new Schema<IBulkDiscountTier>({
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  discountPercentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
})

const PricingSchema = new Schema<IPricing>({
  basePrice: {
    type: Number,
    required: true,
    min: [0, 'Base price cannot be negative'],
  },
  subscriptionDiscount: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  bulkDiscountTiers: [BulkDiscountTierSchema],
})

const InventorySchema = new Schema<IInventory>({
  stockLevel: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  reorderLevel: {
    type: Number,
    required: true,
    min: 0,
    default: 10,
  },
  maxStock: {
    type: Number,
    required: true,
    min: 1,
    default: 1000,
  },
})

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      enum: ['water-jugs', 'accessories'],
      required: true,
    },
    specifications: {
      type: SpecificationsSchema,
      required: true,
    },
    pricing: {
      type: PricingSchema,
      required: true,
    },
    images: [{
      type: String,
      validate: {
        validator: function(v: string) {
          // Basic URL validation for Cloudinary URLs
          return /^https:\/\/res\.cloudinary\.com/.test(v)
        },
        message: 'Invalid image URL format'
      }
    }],
    qrCodeTemplate: {
      type: String,
      default: function() {
        return `WJ-${this.specifications.capacity}L-${Date.now()}`
      }
    },
    inventory: {
      type: InventorySchema,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true,
    }],
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalReviews: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

// Index for better performance
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' })
ProductSchema.index({ category: 1, isActive: 1 })
ProductSchema.index({ 'pricing.basePrice': 1 })
ProductSchema.index({ 'specifications.capacity': 1 })
ProductSchema.index({ slug: 1 }, { unique: true })
ProductSchema.index({ createdAt: -1 })
ProductSchema.index({ averageRating: -1 })

// Pre-save middleware to generate slug
ProductSchema.pre<IProduct>('save', function (next) {
  if (this.isModified('name') || this.isNew) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .trim()
    
    // Add capacity to slug for uniqueness
    this.slug += `-${this.specifications.capacity}l`
  }
  next()
})

// Instance method to calculate discounted price
ProductSchema.methods.getDiscountedPrice = function(
  quantity: number = 1, 
  isSubscription: boolean = false
): number {
  let price = this.pricing.basePrice * quantity
  
  // Apply subscription discount
  if (isSubscription && this.pricing.subscriptionDiscount > 0) {
    price *= (100 - this.pricing.subscriptionDiscount) / 100
  }
  
  // Apply bulk discount
  if (this.pricing.bulkDiscountTiers.length > 0) {
    const applicableTier = this.pricing.bulkDiscountTiers
      .filter(tier => quantity >= tier.quantity)
      .sort((a, b) => b.quantity - a.quantity)[0] // Get the highest applicable tier
    
    if (applicableTier) {
      price *= (100 - applicableTier.discountPercentage) / 100
    }
  }
  
  return Math.round(price * 100) / 100 // Round to 2 decimal places
}

// Instance method to check if product is low on stock
ProductSchema.methods.isLowStock = function(): boolean {
  return this.inventory.stockLevel <= this.inventory.reorderLevel
}

// Instance method to check if product is out of stock
ProductSchema.methods.isOutOfStock = function(): boolean {
  return this.inventory.stockLevel <= 0
}

// Static method to find products by category
ProductSchema.statics.findByCategory = function(category: string) {
  return this.find({ category, isActive: true })
}

// Static method to find products within price range
ProductSchema.statics.findByPriceRange = function(minPrice: number, maxPrice: number) {
  return this.find({
    'pricing.basePrice': { $gte: minPrice, $lte: maxPrice },
    isActive: true
  })
}

// Static method to find low stock products
ProductSchema.statics.findLowStock = function() {
  return this.find({
    $expr: { $lte: ['$inventory.stockLevel', '$inventory.reorderLevel'] },
    isActive: true
  })
}

// Virtual for formatted price
ProductSchema.virtual('formattedPrice').get(function() {
  return `$${this.pricing.basePrice.toFixed(2)}`
})

// Virtual for stock status
ProductSchema.virtual('stockStatus').get(function() {
  if (this.inventory.stockLevel <= 0) return 'out-of-stock'
  if (this.inventory.stockLevel <= this.inventory.reorderLevel) return 'low-stock'
  return 'in-stock'
})

// Create and export the model
const Product: Model<IProduct> = mongoose.models?.Product || mongoose.model<IProduct>('Product', ProductSchema)

export default Product