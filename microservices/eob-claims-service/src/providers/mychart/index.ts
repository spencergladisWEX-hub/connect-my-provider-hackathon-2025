import { EOBData, MyChartEOBConfig, ClaimsFilter, ClaimsResponse } from '@/types'
import { EOBClaimsError, ClaimsFetchError } from '@/types'
import axios from 'axios'

export class MyChartEOBProvider {
  private config: MyChartEOBConfig

  constructor(config: MyChartEOBConfig) {
    this.config = config
  }

  /**
   * Fetch EOB claims from MyChart Sandbox
   */
  async fetchClaims(patientId: string, token: string): Promise<EOBData[]> {
    try {
      const baseUrl = this.getBaseUrl()
      const claimsUrl = `${baseUrl}/fhir/ExplanationOfBenefit`
      
      const params = {
        patient: patientId,
        _count: 100,
        _sort: '-date'
      }

      const response = await axios.get(claimsUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/fhir+json',
          'Content-Type': 'application/fhir+json'
        },
        params
      })

      const bundle = response.data
      if (bundle.resourceType !== 'Bundle') {
        throw new ClaimsFetchError('Invalid FHIR bundle response', 'mychart')
      }

      const claims = bundle.entry || []
      return claims.map((entry: any) => this.transformFHIRToEOB(entry.resource, patientId))
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.issue?.[0]?.diagnostics || 
                           error.response?.data?.error || 
                           error.message
        throw new ClaimsFetchError(
          `MyChart claims fetch failed: ${errorMessage}`,
          'mychart'
        )
      }
      throw new ClaimsFetchError(
        `MyChart claims fetch failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mychart'
      )
    }
  }

  /**
   * Fetch specific claim by ID
   */
  async fetchClaimById(claimId: string, token: string): Promise<EOBData | null> {
    try {
      const baseUrl = this.getBaseUrl()
      const claimUrl = `${baseUrl}/fhir/ExplanationOfBenefit/${claimId}`
      
      const response = await axios.get(claimUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/fhir+json',
          'Content-Type': 'application/fhir+json'
        }
      })

      const eob = response.data
      if (eob.resourceType !== 'ExplanationOfBenefit') {
        throw new ClaimsFetchError('Invalid FHIR EOB resource', 'mychart')
      }

      return this.transformFHIRToEOB(eob, eob.patient?.reference?.replace('Patient/', ''))
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null
      }
      
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.issue?.[0]?.diagnostics || 
                           error.response?.data?.error || 
                           error.message
        throw new ClaimsFetchError(
          `MyChart claim fetch failed: ${errorMessage}`,
          'mychart'
        )
      }
      throw new ClaimsFetchError(
        `MyChart claim fetch failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mychart'
      )
    }
  }

  /**
   * Search claims with filters
   */
  async searchClaims(filters: ClaimsFilter, token: string): Promise<ClaimsResponse> {
    try {
      const baseUrl = this.getBaseUrl()
      const claimsUrl = `${baseUrl}/fhir/ExplanationOfBenefit`
      
      const params: any = {
        _count: filters.limit || 100,
        _sort: '-date'
      }

      if (filters.patientId) {
        params.patient = filters.patientId
      }

      if (filters.dateFrom) {
        params.date = `ge${filters.dateFrom.toISOString().split('T')[0]}`
      }

      if (filters.dateTo) {
        params.date = `${params.date || ''},le${filters.dateTo.toISOString().split('T')[0]}`
      }

      if (filters.status) {
        params.status = filters.status
      }

      const response = await axios.get(claimsUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/fhir+json',
          'Content-Type': 'application/fhir+json'
        },
        params
      })

      const bundle = response.data
      if (bundle.resourceType !== 'Bundle') {
        throw new ClaimsFetchError('Invalid FHIR bundle response', 'mychart')
      }

      const claims = bundle.entry || []
      const transformedClaims = claims.map((entry: any) => 
        this.transformFHIRToEOB(entry.resource, filters.patientId || '')
      )

      return {
        claims: transformedClaims,
        total: bundle.total || transformedClaims.length,
        page: Math.floor((filters.offset || 0) / (filters.limit || 100)) + 1,
        limit: filters.limit || 100,
        hasMore: !!bundle.link?.find((link: any) => link.relation === 'next')
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.issue?.[0]?.diagnostics || 
                           error.response?.data?.error || 
                           error.message
        throw new ClaimsFetchError(
          `MyChart claims search failed: ${errorMessage}`,
          'mychart'
        )
      }
      throw new ClaimsFetchError(
        `MyChart claims search failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mychart'
      )
    }
  }

  /**
   * Transform FHIR ExplanationOfBenefit to EOBData
   */
  private transformFHIRToEOB(fhirEOB: any, patientId: string): EOBData {
    const id = fhirEOB.id
    const claimId = fhirEOB.identifier?.[0]?.value || id
    const claimNumber = fhirEOB.claim?.identifier?.value || claimId

    // Extract status
    const status = this.extractStatus(fhirEOB.status)

    // Extract dates
    const serviceDate = this.extractServiceDate(fhirEOB)
    const submittedDate = fhirEOB.created ? new Date(fhirEOB.created) : new Date()
    const processedDate = fhirEOB.processed ? new Date(fhirEOB.processed[0].date) : undefined

    // Extract financial information
    const financials = this.extractFinancials(fhirEOB)

    // Extract codes
    const diagnosisCodes = this.extractDiagnosisCodes(fhirEOB)
    const procedureCodes = this.extractProcedureCodes(fhirEOB)

    // Extract provider and patient info
    const providerInfo = this.extractProviderInfo(fhirEOB)
    const patientInfo = this.extractPatientInfo(fhirEOB, patientId)

    return {
      id,
      patientId,
      provider: 'mychart',
      claimId,
      claimNumber,
      status,
      serviceDate,
      submittedDate,
      processedDate,
      totalCharges: financials.totalCharges,
      patientResponsibility: financials.patientResponsibility,
      insurancePayment: financials.insurancePayment,
      providerPayment: financials.providerPayment,
      deductible: financials.deductible,
      copay: financials.copay,
      coinsurance: financials.coinsurance,
      diagnosisCodes,
      procedureCodes,
      providerInfo,
      patientInfo,
      rawData: fhirEOB,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  }

  private extractStatus(status: string): any {
    const statusMap: Record<string, any> = {
      'active': { code: 'active', description: 'Active', category: 'processed' },
      'cancelled': { code: 'cancelled', description: 'Cancelled', category: 'denied' },
      'draft': { code: 'draft', description: 'Draft', category: 'pending' },
      'entered-in-error': { code: 'entered-in-error', description: 'Entered in Error', category: 'denied' }
    }
    
    return statusMap[status] || { code: status, description: status, category: 'pending' }
  }

  private extractServiceDate(fhirEOB: any): Date {
    if (fhirEOB.billablePeriod?.start) {
      return new Date(fhirEOB.billablePeriod.start)
    }
    if (fhirEOB.item?.[0]?.servicedDate) {
      return new Date(fhirEOB.item[0].servicedDate)
    }
    return new Date()
  }

  private extractFinancials(fhirEOB: any): any {
    const totalCharges = fhirEOB.total?.find((t: any) => t.category?.coding?.[0]?.code === 'submitted')?.amount?.value || 0
    const patientResponsibility = fhirEOB.total?.find((t: any) => t.category?.coding?.[0]?.code === 'patient')?.amount?.value || 0
    const insurancePayment = fhirEOB.total?.find((t: any) => t.category?.coding?.[0]?.code === 'benefit')?.amount?.value || 0
    const providerPayment = fhirEOB.total?.find((t: any) => t.category?.coding?.[0]?.code === 'copay')?.amount?.value || 0
    const deductible = fhirEOB.total?.find((t: any) => t.category?.coding?.[0]?.code === 'deductible')?.amount?.value || 0
    const copay = fhirEOB.total?.find((t: any) => t.category?.coding?.[0]?.code === 'copay')?.amount?.value || 0
    const coinsurance = fhirEOB.total?.find((t: any) => t.category?.coding?.[0]?.code === 'coinsurance')?.amount?.value || 0

    return {
      totalCharges,
      patientResponsibility,
      insurancePayment,
      providerPayment,
      deductible,
      copay,
      coinsurance
    }
  }

  private extractDiagnosisCodes(fhirEOB: any): string[] {
    return fhirEOB.diagnosis?.map((d: any) => d.diagnosisCodeableConcept?.coding?.[0]?.code).filter(Boolean) || []
  }

  private extractProcedureCodes(fhirEOB: any): string[] {
    return fhirEOB.item?.map((item: any) => item.productOrService?.coding?.[0]?.code).filter(Boolean) || []
  }

  private extractProviderInfo(fhirEOB: any): any {
    const provider = fhirEOB.provider?.[0]
    if (!provider) {
      return {
        id: 'unknown',
        name: 'Unknown Provider',
        npi: 'unknown',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: 'US'
        }
      }
    }

    return {
      id: provider.identifier?.value || 'unknown',
      name: provider.display || 'Unknown Provider',
      npi: provider.identifier?.value || 'unknown',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'US'
      }
    }
  }

  private extractPatientInfo(fhirEOB: any, patientId: string): any {
    return {
      id: patientId,
      firstName: 'Unknown',
      lastName: 'Patient',
      dateOfBirth: new Date(),
      gender: 'unknown' as const,
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'US'
      },
      memberId: patientId,
      groupNumber: undefined
    }
  }

  private getBaseUrl(): string {
    return this.config.environment === 'production' 
      ? this.config.baseUrl 
      : this.config.baseUrl // MyChart sandbox URL
  }
}
