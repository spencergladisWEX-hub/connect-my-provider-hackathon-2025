import { beforeAll, afterAll, beforeEach, afterEach } from '@jest/globals'
import { PrismaClient } from '@prisma/client'
import { createServer } from 'http'
import { Server as SocketIOServer } from 'socket.io'
import { app } from '../server'

// Mock environment variables
process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/wex_benefits_test'
process.env.REDIS_URL = 'redis://localhost:6379'
process.env.JWT_SECRET = 'test-jwt-secret'
process.env.JWT_EXPIRES_IN = '1h'
process.env.CORS_ORIGIN = 'http://localhost:3000'
process.env.RATE_LIMIT_WINDOW_MS = '900000'
process.env.RATE_LIMIT_MAX_REQUESTS = '100'
process.env.LOG_LEVEL = 'error'

// Global test setup
let prisma: PrismaClient
let server: any
let io: SocketIOServer

beforeAll(async () => {
  // Initialize Prisma client for testing
  prisma = new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  })

  // Connect to database
  await prisma.$connect()

  // Create test server
  server = createServer(app)
  io = new SocketIOServer(server, {
    cors: {
      origin: process.env.CORS_ORIGIN,
      methods: ['GET', 'POST'],
    },
  })

  // Start server
  await new Promise<void>((resolve) => {
    server.listen(0, () => {
      resolve()
    })
  })
})

afterAll(async () => {
  // Clean up database
  await prisma.$disconnect()

  // Close server
  if (server) {
    await new Promise<void>((resolve) => {
      server.close(() => {
        resolve()
      })
    })
  }
})

beforeEach(async () => {
  // Clean database before each test
  await prisma.user.deleteMany()
  await prisma.provider.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.session.deleteMany()
})

afterEach(async () => {
  // Clean up after each test
  jest.clearAllMocks()
})

// Global test utilities
global.testUtils = {
  prisma,
  server,
  io,
  createTestUser: async (userData = {}) => {
    return await prisma.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashedpassword',
        role: 'user',
        ...userData,
      },
    })
  },
  createTestProvider: async (providerData = {}) => {
    return await prisma.provider.create({
      data: {
        name: 'Test Provider',
        type: 'healthcare',
        status: 'disconnected',
        ...providerData,
      },
    })
  },
  createTestTransaction: async (transactionData = {}) => {
    return await prisma.transaction.create({
      data: {
        providerId: 'test-provider-id',
        providerName: 'Test Provider',
        amount: 100.00,
        description: 'Test transaction',
        status: 'pending',
        category: 'medical',
        ...transactionData,
      },
    })
  },
}

// Mock external services
jest.mock('@/services/fhirService', () => ({
  fetchPatientData: jest.fn(),
  fetchEOBData: jest.fn(),
  validateFHIRResponse: jest.fn(),
}))

jest.mock('@/services/emailService', () => ({
  sendEmail: jest.fn(),
  sendNotification: jest.fn(),
}))

jest.mock('@/services/redisService', () => ({
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  exists: jest.fn(),
}))

// Mock logger to prevent console output during tests
jest.mock('@/config/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}))

export { prisma, server, io }
