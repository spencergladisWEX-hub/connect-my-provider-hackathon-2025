// ========================================
// WEX EOB Claims Service - TypeScript Types
// ========================================

export interface EOBData {
  id: string
  patientId: string
  provider: string
  claimId: string
  claimNumber: string
  status: ClaimStatus
  serviceDate: Date
  submittedDate: Date
  processedDate?: Date
  totalCharges: number
  patientResponsibility: number
  insurancePayment: number
  providerPayment: number
  deductible: number
  copay: number
  coinsurance: number
  diagnosisCodes: string[]
  procedureCodes: string[]
  providerInfo: ProviderInfo
  patientInfo: PatientInfo
  rawData: any
  createdAt: Date
  updatedAt: Date
}

export interface StandardizedEOB extends EOBData {
  normalizedAmounts: {
    totalCharges: number
    patientResponsibility: number
    insurancePayment: number
    providerPayment: number
    deductible: number
    copay: number
    coinsurance: number
  }
  normalizedCodes: {
    diagnosisCodes: string[]
    procedureCodes: string[]
  }
  normalizedDates: {
    serviceDate: Date
    submittedDate: Date
    processedDate?: Date
  }
}

export interface EnrichedEOB extends StandardizedEOB {
  enrichment: {
    providerDetails: ProviderDetails
    patientDetails: PatientDetails
    claimAnalysis: ClaimAnalysis
    riskFactors: RiskFactor[]
  }
}

export interface ClaimStatus {
  code: string
  description: string
  category: 'pending' | 'approved' | 'denied' | 'partial' | 'processed'
}

export interface ProviderInfo {
  id: string
  name: string
  npi: string
  address: Address
  phone?: string
  email?: string
  specialty?: string
}

export interface PatientInfo {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: Date
  gender: 'male' | 'female' | 'other' | 'unknown'
  address: Address
  phone?: string
  email?: string
  memberId: string
  groupNumber?: string
}

export interface Address {
  street: string
  city: string
  state: string
  zipCode: string
  country: string
}

export interface ProviderDetails {
  networkStatus: 'in-network' | 'out-of-network' | 'unknown'
  qualityRating?: number
  specialties: string[]
  certifications: string[]
  affiliations: string[]
}

export interface PatientDetails {
  riskScore: number
  chronicConditions: string[]
  recentClaims: number
  totalSpend: number
  coverageTier: string
}

export interface ClaimAnalysis {
  complexity: 'low' | 'medium' | 'high'
  riskLevel: 'low' | 'medium' | 'high'
  potentialIssues: string[]
  recommendations: string[]
  costAnalysis: {
    expectedCost: number
    actualCost: number
    variance: number
    variancePercentage: number
  }
}

export interface RiskFactor {
  type: 'financial' | 'clinical' | 'administrative'
  severity: 'low' | 'medium' | 'high'
  description: string
  impact: string
  mitigation: string
}

export interface ClaimsFilter {
  patientId?: string
  provider?: string
  status?: string
  dateFrom?: Date
  dateTo?: Date
  minAmount?: number
  maxAmount?: number
  diagnosisCodes?: string[]
  procedureCodes?: string[]
  limit?: number
  offset?: number
}

export interface ClaimsResponse {
  claims: EOBData[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

// Provider-specific types
export interface MyChartEOBConfig {
  baseUrl: string
  environment: 'sandbox' | 'production'
  clientId: string
  clientSecret: string
  scope: string[]
}

export interface EpicEOBConfig {
  fhirBaseUrl: string
  environment: 'sandbox' | 'production'
  clientId: string
  clientSecret: string
  scope: string[]
}

export interface GenericEOBConfig {
  providerName: string
  baseUrl: string
  apiKey?: string
  customHeaders?: Record<string, string>
  customParams?: Record<string, string>
}

// Service interfaces
export interface EOBClaimsService {
  // Provider management
  registerProvider(config: any): Promise<void>
  getProvider(providerId: string): Promise<any>
  listProviders(): Promise<any[]>
  updateProvider(providerId: string, config: any): Promise<void>
  deleteProvider(providerId: string): Promise<void>

  // Claims fetching
  fetchClaims(providerId: string, patientId: string, token: any): Promise<EOBData[]>
  fetchClaimById(providerId: string, claimId: string, token: any): Promise<EOBData | null>
  searchClaims(providerId: string, filters: ClaimsFilter, token: any): Promise<ClaimsResponse>

  // Claims processing
  normalizeClaims(rawClaims: any[], provider: string): Promise<StandardizedEOB[]>
  enrichClaims(claims: StandardizedEOB[]): Promise<EnrichedEOB[]>
  validateClaims(claims: EOBData[]): Promise<ValidationResult>

  // Claims storage
  storeClaims(userId: string, claims: EOBData[]): Promise<void>
  retrieveClaims(userId: string, filters?: ClaimsFilter): Promise<ClaimsResponse>
  updateClaimStatus(claimId: string, status: ClaimStatus): Promise<void>
  deleteClaims(userId: string, claimIds: string[]): Promise<void>

  // Analytics and reporting
  getClaimsAnalytics(userId: string, filters?: ClaimsFilter): Promise<ClaimsAnalytics>
  generateReport(userId: string, reportType: string, filters?: ClaimsFilter): Promise<Report>
}

export interface ClaimsAnalytics {
  totalClaims: number
  totalCharges: number
  totalPatientResponsibility: number
  totalInsurancePayment: number
  averageClaimAmount: number
  claimsByStatus: Record<string, number>
  claimsByProvider: Record<string, number>
  claimsByMonth: Record<string, number>
  topDiagnosisCodes: Array<{ code: string; count: number }>
  topProcedureCodes: Array<{ code: string; count: number }>
  costTrends: Array<{ month: string; amount: number }>
}

export interface Report {
  id: string
  type: string
  title: string
  generatedAt: Date
  data: any
  format: 'json' | 'csv' | 'pdf'
  downloadUrl?: string
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
  warnings: ValidationWarning[]
}

export interface ValidationError {
  field: string
  message: string
  code: string
  severity: 'error' | 'warning'
}

export interface ValidationWarning {
  field: string
  message: string
  code: string
}

// Error types
export class EOBClaimsError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400,
    public provider?: string
  ) {
    super(message)
    this.name = 'EOBClaimsError'
  }
}

export class ProviderNotFoundError extends EOBClaimsError {
  constructor(providerId: string) {
    super(`Provider not found: ${providerId}`, 'PROVIDER_NOT_FOUND', 404)
  }
}

export class ClaimsFetchError extends EOBClaimsError {
  constructor(message: string, provider: string) {
    super(`Claims fetch failed: ${message}`, 'CLAIMS_FETCH_FAILED', 502, provider)
  }
}

export class ClaimsProcessingError extends EOBClaimsError {
  constructor(message: string) {
    super(`Claims processing failed: ${message}`, 'CLAIMS_PROCESSING_FAILED', 500)
  }
}

export class ClaimsStorageError extends EOBClaimsError {
  constructor(message: string) {
    super(`Claims storage failed: ${message}`, 'CLAIMS_STORAGE_FAILED', 500)
  }
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  timestamp: string
}

export interface ClaimsResponse extends ApiResponse<ClaimsResponse> {}
export interface EOBDataResponse extends ApiResponse<EOBData> {}
export interface AnalyticsResponse extends ApiResponse<ClaimsAnalytics> {}
export interface ReportResponse extends ApiResponse<Report> {}
