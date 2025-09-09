import winston from 'winston'
import DailyRotateFile from 'winston-daily-rotate-file'
import path from 'path'

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
}

// Define colors for each level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
}

// Tell winston that you want to link the colors
winston.addColors(colors)

// Define which level to log based on environment
const level = () => {
  const env = process.env.NODE_ENV || 'development'
  const isDevelopment = env === 'development'
  return isDevelopment ? 'debug' : 'warn'
}

// Define format for console output
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
)

// Define format for file output
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
)

// Define transports
const transports = [
  // Console transport
  new winston.transports.Console({
    format: consoleFormat,
  }),

  // Error log file
  new DailyRotateFile({
    filename: path.join('logs', 'error-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    level: 'error',
    format: fileFormat,
    maxSize: '20m',
    maxFiles: '14d',
  }),

  // Combined log file
  new DailyRotateFile({
    filename: path.join('logs', 'combined-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    format: fileFormat,
    maxSize: '20m',
    maxFiles: '14d',
  }),

  // HTTP requests log file
  new DailyRotateFile({
    filename: path.join('logs', 'http-%DATE%.log'),
    datePattern: 'YYYY-MM-DD',
    level: 'http',
    format: fileFormat,
    maxSize: '20m',
    maxFiles: '7d',
  }),
]

// Create the logger
export const logger = winston.createLogger({
  level: level(),
  levels,
  transports,
  exitOnError: false,
})

// Create a stream object for Morgan HTTP logging
export const morganStream = {
  write: (message: string) => {
    logger.http(message.trim())
  },
}

// Log unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection', {
    reason: reason?.message || reason,
    stack: reason?.stack,
    promise: promise.toString(),
  })
})

// Log uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', {
    message: error.message,
    stack: error.stack,
  })
  process.exit(1)
})

// Performance monitoring
export const performanceLogger = {
  startTimer: (label: string) => {
    const start = Date.now()
    return {
      end: () => {
        const duration = Date.now() - start
        logger.info(`Performance: ${label}`, {
          duration: `${duration}ms`,
          label,
        })
        return duration
      },
    }
  },
}

// Security event logger
export const securityLogger = {
  loginAttempt: (ip: string, email: string, success: boolean, reason?: string) => {
    logger.warn('Login Attempt', {
      ip,
      email,
      success,
      reason,
      timestamp: new Date().toISOString(),
    })
  },

  suspiciousActivity: (ip: string, activity: string, details: any) => {
    logger.error('Suspicious Activity', {
      ip,
      activity,
      details,
      timestamp: new Date().toISOString(),
    })
  },

  dataAccess: (userId: string, resource: string, action: string, ip: string) => {
    logger.info('Data Access', {
      userId,
      resource,
      action,
      ip,
      timestamp: new Date().toISOString(),
    })
  },
}

// Business metrics logger
export const metricsLogger = {
  transactionCreated: (transactionId: string, amount: number, providerId: string) => {
    logger.info('Transaction Created', {
      transactionId,
      amount,
      providerId,
      timestamp: new Date().toISOString(),
    })
  },

  providerConnected: (providerId: string, userId: string) => {
    logger.info('Provider Connected', {
      providerId,
      userId,
      timestamp: new Date().toISOString(),
    })
  },

  fhirApiCall: (endpoint: string, method: string, statusCode: number, duration: number) => {
    logger.info('FHIR API Call', {
      endpoint,
      method,
      statusCode,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString(),
    })
  },
}

export default logger
