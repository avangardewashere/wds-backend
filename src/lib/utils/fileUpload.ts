import { NextRequest } from 'next/server'
import CloudinaryService from './cloudinary'

// Type definitions
interface FileUploadResult {
  success: boolean
  data?: {
    url: string
    publicId: string
    width?: number
    height?: number
    format?: string
    bytes?: number
  }
  error?: string
}

interface MultipleFileUploadResult {
  success: boolean
  data?: Array<{
    url: string
    publicId: string
    width?: number
    height?: number
    format?: string
    bytes?: number
  }>
  error?: string
  successCount?: number
  failureCount?: number
}

class FileUploadService {
  /**
   * Handle file upload from Next.js API route
   * @param request - Next.js request object
   * @param folder - Cloudinary folder
   * @param maxSize - Maximum file size in bytes (default: 10MB)
   * @returns Upload result
   */
  static async handleSingleUpload(
    request: NextRequest,
    folder: string = 'water-jug-system/general',
    maxSize: number = 10 * 1024 * 1024
  ): Promise<FileUploadResult> {
    try {
      const formData = await request.formData()
      const file = formData.get('file') as File

      if (!file) {
        return {
          success: false,
          error: 'No file provided'
        }
      }

      // Validate file
      const validation = CloudinaryService.validateImageFile(file)
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.error
        }
      }

      // Check file size
      if (file.size > maxSize) {
        return {
          success: false,
          error: `File size must be less than ${maxSize / (1024 * 1024)}MB`
        }
      }

      // Convert file to buffer
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Upload to Cloudinary
      const result = await CloudinaryService.uploadImage(buffer, { folder })

      return {
        success: true,
        data: {
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes
        }
      }
    } catch (error) {
      console.error('File upload error:', error)
      return {
        success: false,
        error: 'Failed to upload file'
      }
    }
  }

  /**
   * Handle multiple file uploads from Next.js API route
   * @param request - Next.js request object
   * @param folder - Cloudinary folder
   * @param maxSize - Maximum file size per file in bytes
   * @param maxFiles - Maximum number of files allowed
   * @returns Upload result
   */
  static async handleMultipleUpload(
    request: NextRequest,
    folder: string = 'water-jug-system/general',
    maxSize: number = 10 * 1024 * 1024,
    maxFiles: number = 5
  ): Promise<MultipleFileUploadResult> {
    try {
      const formData = await request.formData()
      const files = formData.getAll('files') as File[]

      if (!files || files.length === 0) {
        return {
          success: false,
          error: 'No files provided'
        }
      }

      if (files.length > maxFiles) {
        return {
          success: false,
          error: `Maximum ${maxFiles} files allowed`
        }
      }

      const uploadResults = []
      let successCount = 0
      let failureCount = 0

      for (const file of files) {
        try {
          // Validate file
          const validation = CloudinaryService.validateImageFile(file)
          if (!validation.isValid) {
            failureCount++
            continue
          }

          // Check file size
          if (file.size > maxSize) {
            failureCount++
            continue
          }

          // Convert file to buffer
          const bytes = await file.arrayBuffer()
          const buffer = Buffer.from(bytes)

          // Upload to Cloudinary
          const result = await CloudinaryService.uploadImage(buffer, { folder })

          uploadResults.push({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
            format: result.format,
            bytes: result.bytes
          })

          successCount++
        } catch (error) {
          console.error('Individual file upload error:', error)
          failureCount++
        }
      }

      return {
        success: successCount > 0,
        data: uploadResults,
        successCount,
        failureCount,
        ...(failureCount > 0 && { 
          error: `${failureCount} file(s) failed to upload` 
        })
      }
    } catch (error) {
      console.error('Multiple file upload error:', error)
      return {
        success: false,
        error: 'Failed to process file uploads'
      }
    }
  }

  /**
   * Handle product image upload with specific transformations
   * @param request - Next.js request object
   * @param productId - Product ID for folder organization
   * @returns Upload result
   */
  static async handleProductImageUpload(
    request: NextRequest,
    productId?: string
  ): Promise<FileUploadResult> {
    try {
      const formData = await request.formData()
      const file = formData.get('file') as File

      if (!file) {
        return {
          success: false,
          error: 'No file provided'
        }
      }

      // Validate file
      const validation = CloudinaryService.validateImageFile(file)
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.error
        }
      }

      // Convert file to buffer
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Upload to Cloudinary with product-specific settings
      const result = await CloudinaryService.uploadProductImage(buffer, productId)

      return {
        success: true,
        data: {
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes
        }
      }
    } catch (error) {
      console.error('Product image upload error:', error)
      return {
        success: false,
        error: 'Failed to upload product image'
      }
    }
  }

  /**
   * Handle profile image upload
   * @param request - Next.js request object
   * @param userId - User ID for folder organization
   * @returns Upload result
   */
  static async handleProfileImageUpload(
    request: NextRequest,
    userId: string
  ): Promise<FileUploadResult> {
    try {
      const formData = await request.formData()
      const file = formData.get('file') as File

      if (!file) {
        return {
          success: false,
          error: 'No file provided'
        }
      }

      // Validate file
      const validation = CloudinaryService.validateImageFile(file)
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.error
        }
      }

      // Convert file to buffer
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      // Upload to Cloudinary with profile-specific settings
      const result = await CloudinaryService.uploadProfileImage(buffer, userId)

      return {
        success: true,
        data: {
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes
        }
      }
    } catch (error) {
      console.error('Profile image upload error:', error)
      return {
        success: false,
        error: 'Failed to upload profile image'
      }
    }
  }

  /**
   * Delete uploaded file
   * @param publicId - Cloudinary public ID
   * @returns Deletion result
   */
  static async deleteFile(publicId: string): Promise<{ success: boolean; error?: string }> {
    try {
      await CloudinaryService.deleteImage(publicId)
      return { success: true }
    } catch (error) {
      console.error('File deletion error:', error)
      return { 
        success: false, 
        error: 'Failed to delete file' 
      }
    }
  }

  /**
   * Delete multiple uploaded files
   * @param publicIds - Array of Cloudinary public IDs
   * @returns Deletion result
   */
  static async deleteMultipleFiles(
    publicIds: string[]
  ): Promise<{ success: boolean; error?: string; deletedCount?: number }> {
    try {
      const result = await CloudinaryService.deleteMultipleImages(publicIds)
      return { 
        success: true,
        deletedCount: Object.keys(result.deleted || {}).length
      }
    } catch (error) {
      console.error('Multiple file deletion error:', error)
      return { 
        success: false, 
        error: 'Failed to delete files' 
      }
    }
  }

  /**
   * Get file info from Cloudinary
   * @param publicId - Cloudinary public ID
   * @returns File information
   */
  static async getFileInfo(publicId: string) {
    try {
      const result = await CloudinaryService.getImageDetails(publicId)
      return {
        success: true,
        data: {
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
          createdAt: result.created_at,
          folder: result.folder
        }
      }
    } catch (error) {
      console.error('Get file info error:', error)
      return {
        success: false,
        error: 'Failed to get file information'
      }
    }
  }

  /**
   * Generate optimized URL for existing image
   * @param publicId - Cloudinary public ID
   * @param transformations - Optional transformations
   * @returns Optimized URL
   */
  static getOptimizedUrl(
    publicId: string,
    transformations?: any
  ): string {
    return CloudinaryService.getOptimizedUrl(publicId, transformations)
  }

  /**
   * Generate thumbnail URL for existing image
   * @param publicId - Cloudinary public ID
   * @param size - Thumbnail size
   * @returns Thumbnail URL
   */
  static getThumbnailUrl(
    publicId: string,
    size?: { width: number; height: number }
  ): string {
    return CloudinaryService.getThumbnailUrl(publicId, size)
  }
}

export default FileUploadService
export type { FileUploadResult, MultipleFileUploadResult }