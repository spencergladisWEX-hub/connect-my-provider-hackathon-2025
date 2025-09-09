import { Request, Response, NextFunction } from 'express'
import { logger } from '@/config/logger'

export interface AppError extends Error {
  statusCode?: number
  isOperational?: boolean
  code?: string
}

export class CustomError extends Error implements AppError {
  public statusCode: number
  public isOperational: boolean
  public code?: string

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true, code?: string) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational
    this.code = code

    Error.captureStackTrace(this, this.constructor)
  }
}

// Error handling middleware
export const errorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let { statusCode = 500, message, code } = error

  // Log error
  logger.error('Error occurred', {
    error: {
      message: error.message,
      stack: error.stack,
      statusCode,
      code,
    },
    request: {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: (req as any).user?.id,
    },
  })

  // Don't leak error details in production
  if (process.env.NODE_ENV === 'production' && !error.isOperational) {
    message = 'Internal Server Error'
    code = 'INTERNAL_ERROR'
  }

  // Handle specific error types
  if (error.name === 'ValidationError') {
    statusCode = 400
    message = 'Validation Error'
    code = 'VALIDATION_ERROR'
  }

  if (error.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID format'
    code = 'INVALID_ID'
  }

  if (error.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
    code = 'INVALID_TOKEN'
  }

  if (error.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired'
    code = 'TOKEN_EXPIRED'
  }

  if (error.name === 'MulterError') {
    statusCode = 400
    message = 'File upload error'
    code = 'UPLOAD_ERROR'
  }

  // Prisma errors
  if (error.code === 'P2002') {
    statusCode = 409
    message = 'Duplicate entry'
    code = 'DUPLICATE_ENTRY'
  }

  if (error.code === 'P2025') {
    statusCode = 404
    message = 'Record not found'
    code = 'NOT_FOUND'
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      message,
      code,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
    },
    timestamp: new Date().toISOString(),
    path: req.url,
    method: req.method,
  })
}

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}

// 404 handler
export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  const error = new CustomError(`Route ${req.originalUrl} not found`, 404)
  next(error)
}

// Validation error handler
export const validationErrorHandler = (errors: any[]) => {
  const message = errors.map(error => error.msg).join(', ')
  return new CustomError(message, 400, true, 'VALIDATION_ERROR')
}

// Database error handler
export const databaseErrorHandler = (error: any) => {
  logger.error('Database error', { error })
  
  if (error.code === 'P2002') {
    return new CustomError('Duplicate entry found', 409, true, 'DUPLICATE_ENTRY')
  }
  
  if (error.code === 'P2025') {
    return new CustomError('Record not found', 404, true, 'NOT_FOUND')
  }
  
  if (error.code === 'P2003') {
    return new CustomError('Foreign key constraint failed', 400, true, 'FOREIGN_KEY_ERROR')
  }
  
  return new CustomError('Database operation failed', 500, false, 'DATABASE_ERROR')
}

// FHIR API error handler
export const fhirErrorHandler = (error: any) => {
  logger.error('FHIR API error', { error })
  
  if (error.response?.status === 401) {
    return new CustomError('FHIR authentication failed', 401, true, 'FHIR_AUTH_ERROR')
  }
  
  if (error.response?.status === 403) {
    return new CustomError('FHIR access forbidden', 403, true, 'FHIR_FORBIDDEN')
  }
  
  if (error.response?.status === 404) {
    return new CustomError('FHIR resource not found', 404, true, 'FHIR_NOT_FOUND')
  }
  
  if (error.response?.status >= 500) {
    return new CustomError('FHIR server error', 502, true, 'FHIR_SERVER_ERROR')
  }
  
  return new CustomError('FHIR API request failed', 500, false, 'FHIR_ERROR')
}

// Rate limit error handler
export const rateLimitErrorHandler = (req: Request, res: Response) => {
  logger.warn('Rate limit exceeded', {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    path: req.path,
    method: req.method,
  })
  
  res.status(429).json({
    success: false,
    error: {
      message: 'Too many requests',
      code: 'RATE_LIMIT_EXCEEDED',
    },
    timestamp: new Date().toISOString(),
    retryAfter: 900, // 15 minutes
  })
}

// Unhandled promise rejection handler
export const unhandledRejectionHandler = (reason: any, promise: Promise<any>) => {
  logger.error('Unhandled Promise Rejection', {
    reason: reason?.message || reason,
    stack: reason?.stack,
    promise: promise.toString(),
  })
  
  // Exit process in production
  if (process.env.NODE_ENV === 'production') {
    process.exit(1)
  }
}

// Uncaught exception handler
export const uncaughtExceptionHandler = (error: Error) => {
  logger.error('Uncaught Exception', {
    message: error.message,
    stack: error.stack,
  })
  
  // Exit process
  process.exit(1)
}
