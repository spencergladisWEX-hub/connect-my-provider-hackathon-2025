import { UserSession } from '@/types'
import { createClient } from 'redis'

export class SessionManager {
  private redis: any

  constructor() {
    this.redis = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379'
    })
    this.redis.connect()
  }

  async createSession(sessionId: string, session: UserSession): Promise<void> {
    const key = this.getSessionKey(sessionId)
    const sessionData = {
      ...session,
      createdAt: session.createdAt.toISOString(),
      lastAccessedAt: session.lastAccessedAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
      tokens: {
        ...session.tokens,
        expiresAt: session.tokens.expiresAt.toISOString()
      }
    }
    
    const ttl = Math.floor((session.expiresAt.getTime() - Date.now()) / 1000)
    await this.redis.setEx(key, ttl, JSON.stringify(sessionData))
  }

  async getSession(sessionId: string): Promise<UserSession | null> {
    const key = this.getSessionKey(sessionId)
    const sessionData = await this.redis.get(key)
    
    if (!sessionData) {
      return null
    }

    const parsed = JSON.parse(sessionData)
    return {
      ...parsed,
      createdAt: new Date(parsed.createdAt),
      lastAccessedAt: new Date(parsed.lastAccessedAt),
      expiresAt: new Date(parsed.expiresAt),
      tokens: {
        ...parsed.tokens,
        expiresAt: new Date(parsed.tokens.expiresAt)
      }
    }
  }

  async updateSession(sessionId: string, session: UserSession): Promise<void> {
    await this.createSession(sessionId, session)
  }

  async destroySession(sessionId: string): Promise<void> {
    const key = this.getSessionKey(sessionId)
    await this.redis.del(key)
  }

  async isSessionValid(sessionId: string): Promise<boolean> {
    const session = await this.getSession(sessionId)
    if (!session) {
      return false
    }

    return session.expiresAt > new Date()
  }

  private getSessionKey(sessionId: string): string {
    return `oauth:session:${sessionId}`
  }
}
