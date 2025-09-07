import { v2 as cloudinary } from 'cloudinary'

// Configure Cloudinary with your credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'deub3n5mx',
  api_key: process.env.CLOUDINARY_API_KEY || '834721127294216',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'n9dKsN4JIYre3VjxpiU3yDXJxz8',
})

// Type definitions for upload options
interface CloudinaryUploadOptions {
  folder?: string
  public_id?: string
  width?: number
  height?: number
  crop?: string
  quality?: string | number
  format?: string
  transformation?: any[]
}

interface CloudinaryUploadResult {
  public_id: string
  version: number
  signature: string
  width: number
  height: number
  format: string
  resource_type: string
  created_at: string
  tags: string[]
  bytes: number
  type: string
  etag: string
  placeholder: boolean
  url: string
  secure_url: string
  folder: string
  access_mode: string
}

class CloudinaryService {
  /**
   * Upload an image to Cloudinary
   * @param file - File buffer or file path
   * @param options - Upload options
   * @returns Promise with upload result
   */
  static async uploadImage(
    file: string | Buffer,
    options: CloudinaryUploadOptions = {}
  ): Promise<CloudinaryUploadResult> {
    try {
      const defaultOptions = {
        folder: 'water-jug-system',
        quality: 'auto:good',
        format: 'auto',
        ...options,
      }

      const result = await cloudinary.uploader.upload(file as string, defaultOptions)
      return result
    } catch (error) {
      console.error('Cloudinary upload error:', error)
      throw new Error('Failed to upload image to Cloudinary')
    }
  }

  /**
   * Upload multiple images to Cloudinary
   * @param files - Array of file buffers or paths
   * @param options - Upload options
   * @returns Promise with array of upload results
   */
  static async uploadMultipleImages(
    files: (string | Buffer)[],
    options: CloudinaryUploadOptions = {}
  ): Promise<CloudinaryUploadResult[]> {
    try {
      const uploadPromises = files.map(file => this.uploadImage(file, options))
      return await Promise.all(uploadPromises)
    } catch (error) {
      console.error('Cloudinary multiple upload error:', error)
      throw new Error('Failed to upload images to Cloudinary')
    }
  }

  /**
   * Upload product images with specific transformations
   * @param file - Image file
   * @param productId - Product ID for folder organization
   * @returns Upload result with product-specific transformations
   */
  static async uploadProductImage(
    file: string | Buffer,
    productId?: string
  ): Promise<CloudinaryUploadResult> {
    const folder = productId 
      ? `water-jug-system/products/${productId}`
      : 'water-jug-system/products'

    return this.uploadImage(file, {
      folder,
      width: 800,
      height: 800,
      crop: 'fill',
      quality: 'auto:good',
      transformation: [
        { width: 800, height: 800, crop: 'fill', quality: 'auto:good' },
        { overlay: 'water-jug-system:watermark', gravity: 'south_east', opacity: 30 }
      ]
    })
  }

  /**
   * Upload user profile image
   * @param file - Profile image file
   * @param userId - User ID for folder organization
   * @returns Upload result with profile-specific transformations
   */
  static async uploadProfileImage(
    file: string | Buffer,
    userId: string
  ): Promise<CloudinaryUploadResult> {
    return this.uploadImage(file, {
      folder: `water-jug-system/profiles/${userId}`,
      width: 200,
      height: 200,
      crop: 'fill',
      quality: 'auto:good',
      gravity: 'face'
    })
  }

  /**
   * Upload quality report images
   * @param file - Quality report image file
   * @param reportId - Report ID for folder organization
   * @returns Upload result
   */
  static async uploadQualityReportImage(
    file: string | Buffer,
    reportId?: string
  ): Promise<CloudinaryUploadResult> {
    const folder = reportId
      ? `water-jug-system/quality-reports/${reportId}`
      : 'water-jug-system/quality-reports'

    return this.uploadImage(file, {
      folder,
      quality: 'auto:best', // Higher quality for documentation
      format: 'jpg'
    })
  }

  /**
   * Upload feedback/issue images
   * @param file - Feedback image file
   * @param orderId - Order ID for folder organization
   * @returns Upload result
   */
  static async uploadFeedbackImage(
    file: string | Buffer,
    orderId?: string
  ): Promise<CloudinaryUploadResult> {
    const folder = orderId
      ? `water-jug-system/feedback/${orderId}`
      : 'water-jug-system/feedback'

    return this.uploadImage(file, {
      folder,
      quality: 'auto:good'
    })
  }

  /**
   * Delete an image from Cloudinary
   * @param publicId - Public ID of the image to delete
   * @returns Promise with deletion result
   */
  static async deleteImage(publicId: string): Promise<any> {
    try {
      const result = await cloudinary.uploader.destroy(publicId)
      return result
    } catch (error) {
      console.error('Cloudinary delete error:', error)
      throw new Error('Failed to delete image from Cloudinary')
    }
  }

  /**
   * Delete multiple images from Cloudinary
   * @param publicIds - Array of public IDs to delete
   * @returns Promise with deletion results
   */
  static async deleteMultipleImages(publicIds: string[]): Promise<any> {
    try {
      const result = await cloudinary.api.delete_resources(publicIds)
      return result
    } catch (error) {
      console.error('Cloudinary multiple delete error:', error)
      throw new Error('Failed to delete images from Cloudinary')
    }
  }

  /**
   * Get optimized image URL with transformations
   * @param publicId - Public ID of the image
   * @param transformations - Transformation options
   * @returns Optimized image URL
   */
  static getOptimizedUrl(
    publicId: string,
    transformations: any = {}
  ): string {
    return cloudinary.url(publicId, {
      quality: 'auto:good',
      format: 'auto',
      ...transformations
    })
  }

  /**
   * Generate thumbnail URL
   * @param publicId - Public ID of the image
   * @param size - Thumbnail size (default: 150x150)
   * @returns Thumbnail URL
   */
  static getThumbnailUrl(
    publicId: string,
    size: { width: number; height: number } = { width: 150, height: 150 }
  ): string {
    return cloudinary.url(publicId, {
      width: size.width,
      height: size.height,
      crop: 'fill',
      quality: 'auto:good',
      format: 'auto'
    })
  }

  /**
   * Get image details from Cloudinary
   * @param publicId - Public ID of the image
   * @returns Promise with image details
   */
  static async getImageDetails(publicId: string): Promise<any> {
    try {
      const result = await cloudinary.api.resource(publicId)
      return result
    } catch (error) {
      console.error('Cloudinary get details error:', error)
      throw new Error('Failed to get image details from Cloudinary')
    }
  }

  /**
   * Search images by tag or folder
   * @param query - Search query (tag:tagname or folder:foldername)
   * @param options - Search options
   * @returns Promise with search results
   */
  static async searchImages(
    query: string,
    options: { max_results?: number; next_cursor?: string } = {}
  ): Promise<any> {
    try {
      const result = await cloudinary.search
        .expression(query)
        .max_results(options.max_results || 30)
        .execute()
      return result
    } catch (error) {
      console.error('Cloudinary search error:', error)
      throw new Error('Failed to search images in Cloudinary')
    }
  }

  /**
   * Generate signed upload URL for direct client uploads
   * @param folder - Upload folder
   * @param publicId - Optional public ID
   * @returns Signed upload parameters
   */
  static generateSignedUpload(folder: string, publicId?: string) {
    const timestamp = Math.round(new Date().getTime() / 1000)
    const params = {
      timestamp,
      folder,
      ...(publicId && { public_id: publicId }),
    }

    const signature = cloudinary.utils.api_sign_request(
      params,
      process.env.CLOUDINARY_API_SECRET!
    )

    return {
      ...params,
      signature,
      api_key: process.env.CLOUDINARY_API_KEY,
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    }
  }

  /**
   * Validate uploaded file
   * @param file - File to validate
   * @returns Validation result
   */
  static validateImageFile(file: any): { isValid: boolean; error?: string } {
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return { isValid: false, error: 'File size must be less than 10MB' }
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return { isValid: false, error: 'File type must be JPEG, PNG, GIF, or WebP' }
    }

    return { isValid: true }
  }
}

export default CloudinaryService
export { cloudinary }