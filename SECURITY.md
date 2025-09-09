# Security Policy

## Supported Versions

Use this section to tell people about which versions of your project are
currently being supported with security updates.

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a security vulnerability in the WEX Benefits Portal, please follow these steps:

### 1. **DO NOT** create a public GitHub issue

Security vulnerabilities should be reported privately to prevent exploitation.

### 2. Email Security Team

Send an email to: **security@wexinc.com**

Include the following information:
- Description of the vulnerability
- Steps to reproduce the issue
- Potential impact assessment
- Any suggested fixes or mitigations
- Your contact information (optional)

### 3. Response Timeline

- **Initial Response**: Within 24 hours
- **Status Update**: Within 72 hours
- **Resolution**: Within 30 days (depending on severity)

### 4. Vulnerability Disclosure

We follow responsible disclosure practices:
- Vulnerabilities will be disclosed publicly after they have been fixed
- Credit will be given to reporters (unless they prefer to remain anonymous)
- A security advisory will be published with details of the fix

## Security Measures

### Authentication & Authorization
- JWT tokens with secure expiration
- Role-based access control (RBAC)
- Multi-factor authentication support
- Session management with secure cookies

### Data Protection
- Encryption at rest and in transit
- HIPAA-compliant data handling
- PII data minimization
- Secure data disposal

### Network Security
- HTTPS/TLS encryption
- CORS configuration
- Rate limiting
- DDoS protection

### Application Security
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection
- Security headers (HSTS, CSP, etc.)

### Infrastructure Security
- Container security scanning
- Dependency vulnerability scanning
- Regular security updates
- Network segmentation
- Access logging and monitoring

## Security Testing

### Automated Security Scanning
- **Dependency Scanning**: Snyk integration
- **Container Scanning**: Trivy vulnerability scanner
- **Code Analysis**: GitHub CodeQL
- **Web Application Scanning**: OWASP ZAP
- **Secrets Scanning**: TruffleHog

### Manual Security Testing
- Regular penetration testing
- Security code reviews
- Threat modeling
- Security architecture reviews

## Compliance

### HIPAA Compliance
- Administrative safeguards
- Physical safeguards
- Technical safeguards
- Audit controls
- Access controls

### Data Privacy
- GDPR compliance
- CCPA compliance
- Data retention policies
- Right to deletion
- Data portability

## Security Contacts

- **Security Team**: security@wexinc.com
- **Incident Response**: incident@wexinc.com
- **General Security Questions**: security-questions@wexinc.com

## Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [HIPAA Security Rule](https://www.hhs.gov/hipaa/for-professionals/security/index.html)
- [FHIR Security](https://www.hl7.org/fhir/security.html)

## Bug Bounty Program

We do not currently operate a formal bug bounty program, but we appreciate security researchers who responsibly disclose vulnerabilities. We may consider rewards on a case-by-case basis for significant security issues.

## Security Updates

Security updates are released as needed. Please ensure you are running the latest version of the application and keep your dependencies updated.

## Third-Party Security

We use several third-party services and libraries. We regularly review and update these dependencies to ensure they meet our security standards.

### Key Dependencies
- **Frontend**: React, TypeScript, Vite
- **Backend**: Node.js, Express.js, Prisma
- **Database**: PostgreSQL
- **Cache**: Redis
- **Monitoring**: Prometheus, Grafana

## Incident Response

In case of a security incident:

1. **Immediate Response**: Isolate affected systems
2. **Assessment**: Determine scope and impact
3. **Containment**: Prevent further damage
4. **Eradication**: Remove the threat
5. **Recovery**: Restore normal operations
6. **Lessons Learned**: Document and improve

## Security Training

All team members receive regular security training covering:
- Secure coding practices
- Threat awareness
- Incident response procedures
- Compliance requirements

---

**Last Updated**: December 2024
**Next Review**: March 2025
