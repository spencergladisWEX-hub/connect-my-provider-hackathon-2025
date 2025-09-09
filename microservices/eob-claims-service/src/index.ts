import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import { EOBClaimsService } from '@/core/EOBClaimsService'
import { MyChartEOBConfig } from '@/types'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 3002

// Initialize EOB Claims service
const eobClaimsService = new EOBClaimsService()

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
    service: 'eob-claims-service',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  })
})

// Provider management endpoints
app.post('/api/providers', async (req, res) => {
  try {
    const providerConfig = req.body
    await eobClaimsService.registerProvider(providerConfig)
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
    const providers = await eobClaimsService.listProviders()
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

// Claims fetching endpoints
app.post('/api/claims/:providerId/fetch', async (req, res) => {
  try {
    const { providerId } = req.params
    const { patientId, token } = req.body
    
    const claims = await eobClaimsService.fetchClaims(providerId, patientId, token)
    res.json({
      success: true,
      data: claims
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'CLAIMS_FETCH_FAILED'
      }
    })
  }
})

app.get('/api/claims/:providerId/:claimId', async (req, res) => {
  try {
    const { providerId, claimId } = req.params
    const { token } = req.body
    
    const claim = await eobClaimsService.fetchClaimById(providerId, claimId, token)
    if (!claim) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Claim not found',
          code: 'CLAIM_NOT_FOUND'
        }
      })
    }
    
    res.json({
      success: true,
      data: claim
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'CLAIM_FETCH_FAILED'
      }
    })
  }
})

app.post('/api/claims/:providerId/search', async (req, res) => {
  try {
    const { providerId } = req.params
    const { filters, token } = req.body
    
    const response = await eobClaimsService.searchClaims(providerId, filters, token)
    res.json({
      success: true,
      data: response
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'CLAIMS_SEARCH_FAILED'
      }
    })
  }
})

// Claims processing endpoints
app.post('/api/claims/normalize', async (req, res) => {
  try {
    const { rawClaims, provider } = req.body
    const normalizedClaims = await eobClaimsService.normalizeClaims(rawClaims, provider)
    res.json({
      success: true,
      data: normalizedClaims
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'CLAIMS_NORMALIZATION_FAILED'
      }
    })
  }
})

app.post('/api/claims/enrich', async (req, res) => {
  try {
    const { claims } = req.body
    const enrichedClaims = await eobClaimsService.enrichClaims(claims)
    res.json({
      success: true,
      data: enrichedClaims
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'CLAIMS_ENRICHMENT_FAILED'
      }
    })
  }
})

app.post('/api/claims/validate', async (req, res) => {
  try {
    const { claims } = req.body
    const validation = await eobClaimsService.validateClaims(claims)
    res.json({
      success: true,
      data: validation
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'CLAIMS_VALIDATION_FAILED'
      }
    })
  }
})

// Claims storage endpoints
app.post('/api/claims/store', async (req, res) => {
  try {
    const { userId, claims } = req.body
    await eobClaimsService.storeClaims(userId, claims)
    res.json({
      success: true,
      message: 'Claims stored successfully'
    })
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'CLAIMS_STORAGE_FAILED'
      }
    })
  }
})

app.get('/api/claims/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { filters } = req.query
    
    const response = await eobClaimsService.retrieveClaims(userId, filters as any)
    res.json({
      success: true,
      data: response
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'CLAIMS_RETRIEVAL_FAILED'
      }
    })
  }
})

// Analytics endpoints
app.get('/api/analytics/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { filters } = req.query
    
    const analytics = await eobClaimsService.getClaimsAnalytics(userId, filters as any)
    res.json({
      success: true,
      data: analytics
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'ANALYTICS_FAILED'
      }
    })
  }
})

app.post('/api/reports/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { reportType, filters } = req.body
    
    const report = await eobClaimsService.generateReport(userId, reportType, filters)
    res.json({
      success: true,
      data: report
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: error instanceof Error ? error.message : 'Unknown error',
        code: 'REPORT_GENERATION_FAILED'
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
  console.log(`🚀 EOB Claims Service running on port ${PORT}`)
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`🔗 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`)
})

export { app, eobClaimsService }
