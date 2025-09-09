import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import { OAuth2Service } from '@/core/OAuth2Service'
import { ProviderConfig, MyChartConfig } from '@/types'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Initialize OAuth2 service
const oauth2Service = new OAuth2Service()

// Security middleware
app.use(helmet())
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
})
app.use(limiter)

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Compression middleware
app.use(compression())

// Logging middleware
app.use(morgan('combined'))

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'oauth2-service',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  })
})

// Provider management endpoints
app.post('/api/providers', async (req, res) => {
  try {
    const providerConfig: ProviderConfig = req.body
    await oauth2Service.registerProvider(providerConfig)
    res.json({
      success: true,
      message: 'Provider registered successfully',
      data: providerConfig
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'PROVIDER_REGISTRATION_FAILED'
      }
    })
  }
})

app.get('/api/providers', async (req, res) => {
  try {
    const providers = await oauth2Service.listProviders()
    res.json({
      success: true,
      data: providers
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'PROVIDER_LIST_FAILED'
      }
    })
  }
})

app.get('/api/providers/:id', async (req, res) => {
  try {
    const provider = await oauth2Service.getProvider(req.params.id)
    res.json({
      success: true,
      data: provider
    })
  } catch (error) {
    res.status(404).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'PROVIDER_NOT_FOUND'
      }
    })
  }
})

// Authentication endpoints
app.post('/api/auth/:providerId/initiate', async (req, res) => {
  try {
    const { providerId } = req.params
    const { userId } = req.body
    
    const authUrl = await oauth2Service.initiateAuth(providerId, userId)
    res.json({
      success: true,
      data: authUrl
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'AUTH_INITIATION_FAILED'
      }
    })
  }
})

app.post('/api/auth/:providerId/callback', async (req, res) => {
  try {
    const { providerId } = req.params
    const { code, state } = req.body
    
    const tokens = await oauth2Service.handleCallback(providerId, code, state)
    res.json({
      success: true,
      data: tokens
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'AUTH_CALLBACK_FAILED'
      }
    })
  }
})

app.post('/api/auth/:providerId/refresh', async (req, res) => {
  try {
    const { providerId } = req.params
    const { refreshToken } = req.body
    
    const tokens = await oauth2Service.refreshToken(providerId, refreshToken)
    res.json({
      success: true,
      data: tokens
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'TOKEN_REFRESH_FAILED'
      }
    })
  }
})

app.post('/api/auth/:providerId/revoke', async (req, res) => {
  try {
    const { providerId } = req.params
    const { token } = req.body
    
    await oauth2Service.revokeToken(providerId, token)
    res.json({
      success: true,
      message: 'Token revoked successfully'
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'TOKEN_REVOCATION_FAILED'
      }
    })
  }
})

// Token management endpoints
app.post('/api/tokens/store', async (req, res) => {
  try {
    const { userId, provider, tokens } = req.body
    await oauth2Service.storeToken(userId, provider, tokens)
    res.json({
      success: true,
      message: 'Token stored successfully'
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'TOKEN_STORAGE_FAILED'
      }
    })
  }
})

app.get('/api/tokens/:userId/:provider', async (req, res) => {
  try {
    const { userId, provider } = req.params
    const tokens = await oauth2Service.retrieveToken(userId, provider)
    
    if (!tokens) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Token not found',
          code: 'TOKEN_NOT_FOUND'
        }
      })
    }
    
    res.json({
      success: true,
      data: tokens
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'TOKEN_RETRIEVAL_FAILED'
      }
    })
  }
})

app.post('/api/tokens/validate', async (req, res) => {
  try {
    const { token, provider } = req.body
    const validation = await oauth2Service.validateToken(token, provider)
    res.json({
      success: true,
      data: validation
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'TOKEN_VALIDATION_FAILED'
      }
    })
  }
})

// Session management endpoints
app.post('/api/sessions', async (req, res) => {
  try {
    const { userId, provider, tokens } = req.body
    const sessionId = await oauth2Service.createSession(userId, provider, tokens)
    res.json({
      success: true,
      data: { sessionId }
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'SESSION_CREATION_FAILED'
      }
    })
  }
})

app.get('/api/sessions/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params
    const session = await oauth2Service.getSession(sessionId)
    
    if (!session) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Session not found',
          code: 'SESSION_NOT_FOUND'
        }
      })
    }
    
    res.json({
      success: true,
      data: session
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'SESSION_RETRIEVAL_FAILED'
      }
    })
  }
})

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack)
  res.status(500).json({
    success: false,
    error: {
      message: 'Internal server error',
      code: 'INTERNAL_ERROR'
    }
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Endpoint not found',
      code: 'NOT_FOUND'
    }
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 OAuth2.0 Service running on port ${PORT}`)
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`🔗 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`)
})

export { app, oauth2Service }
