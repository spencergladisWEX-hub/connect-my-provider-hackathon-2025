# 🏥 WEX Connect My Provider - Microservices Architecture

## 🎯 **Project Vision**
Transform the WEX Benefits Portal into a **microservices architecture** that demonstrates how to build reusable, business-focused microservices within a larger application. The focus is on creating two core microservices that can be applied across WEX's business:

1. **OAuth2.0 Authentication Service** - MyChart Sandbox integration
2. **EOB Claims API Service** - Consumer claims fetching from authorized providers

---

## 🏗️ **Architecture Overview**

### **Core Microservices**
- **`@wex/oauth2-service`** - Reusable OAuth2.0 authentication across WEX business units
- **`@wex/eob-claims-service`** - Reusable EOB claims processing across WEX business units
- **`@wex/service-orchestrator`** - API gateway and service coordination

### **Applications**
- **`wex-benefits-portal`** - Main application (illustration of microservices usage)
- **`admin-dashboard`** - Admin interface for service management

---

## 🚀 **Quick Start**

### **Prerequisites**
- Node.js 18+
- npm 9+
- Redis (for token/session storage)
- Docker & Docker Compose (optional)

### **Development Setup**

1. **Clone and setup**
```bash
git clone <repository-url>
cd connect-my-provider-hackathon-2025
```

2. **Install dependencies**
```bash
# Install OAuth2.0 Service
cd microservices/oauth2-service
npm install

# Install EOB Claims Service
cd ../eob-claims-service
npm install

# Install Service Orchestrator
cd ../service-orchestrator
npm install
```

3. **Environment Configuration**
```bash
# Copy environment files
cp env.example .env

# Configure your environment variables
# - OAuth2.0 provider credentials
# - EOB API endpoints
# - Redis connection
# - Database connections
```

4. **Start services**
```bash
# Start OAuth2.0 Service
cd microservices/oauth2-service
npm run dev

# Start EOB Claims Service (new terminal)
cd microservices/eob-claims-service
npm run dev

# Start Service Orchestrator (new terminal)
cd microservices/service-orchestrator
npm run dev
```

---

## 📋 **Microservices Details**

### **OAuth2.0 Authentication Service** (`@wex/oauth2-service`)
**Port:** 3001  
**Purpose:** Reusable OAuth2.0 authentication across WEX business units

**Features:**
- MyChart Sandbox integration
- Epic FHIR integration
- Generic OAuth2.0 provider support
- Token management and validation
- Session management
- Provider-agnostic interface

**API Endpoints:**
- `POST /api/providers` - Register OAuth2.0 provider
- `GET /api/providers` - List providers
- `POST /api/auth/:providerId/initiate` - Start OAuth flow
- `POST /api/auth/:providerId/callback` - Handle OAuth callback
- `POST /api/auth/:providerId/refresh` - Refresh tokens
- `POST /api/tokens/validate` - Validate tokens

### **EOB Claims API Service** (`@wex/eob-claims-service`)
**Port:** 3002  
**Purpose:** Reusable EOB claims processing across WEX business units

**Features:**
- MyChart EOB integration
- Epic FHIR EOB integration
- Generic EOB provider support
- Claims normalization and enrichment
- Claims validation and storage
- Analytics and reporting

**API Endpoints:**
- `POST /api/providers` - Register EOB provider
- `POST /api/claims/:providerId/fetch` - Fetch claims
- `GET /api/claims/:providerId/:claimId` - Get specific claim
- `POST /api/claims/:providerId/search` - Search claims
- `POST /api/claims/normalize` - Normalize claims
- `POST /api/claims/enrich` - Enrich claims
- `GET /api/analytics/:userId` - Get claims analytics

### **Service Orchestrator** (`@wex/service-orchestrator`)
**Port:** 3000  
**Purpose:** API gateway and service coordination

**Features:**
- Service discovery and routing
- Request/response orchestration
- Event-driven communication
- Business logic coordination
- API gateway functionality

---

## 🔧 **Development Commands**

### **OAuth2.0 Service**
```bash
cd microservices/oauth2-service
npm run dev          # Start development server
npm run build        # Build for production
npm run test         # Run tests
npm run lint         # Run linter
npm run type-check   # TypeScript type checking
```

### **EOB Claims Service**
```bash
cd microservices/eob-claims-service
npm run dev          # Start development server
npm run build        # Build for production
npm run test         # Run tests
npm run lint         # Run linter
npm run type-check   # TypeScript type checking
```

### **Service Orchestrator**
```bash
cd microservices/service-orchestrator
npm run dev          # Start development server
npm run build        # Build for production
npm run test         # Run tests
npm run lint         # Run linter
npm run type-check   # TypeScript type checking
```

---

## 🎯 **Business Value**

### **For WEX Business Units**
1. **Reusable OAuth2.0 Service** - Standardized authentication across all WEX applications
2. **Reusable EOB Claims Service** - Standardized claims processing across all WEX applications
3. **Reduced Development Time** - Plug-and-play microservices
4. **Consistent Integration** - Standardized APIs and interfaces

### **For Development Teams**
1. **Clean Architecture** - No legacy code, only modern infrastructure
2. **Microservices Benefits** - Independent development and deployment
3. **Clear Separation** - Well-defined responsibilities
4. **Easy Maintenance** - Modular, testable components

---

## 📊 **Project Structure**

```
connect-my-provider-hackathon-2025/
├── microservices/
│   ├── oauth2-service/              # OAuth2.0 Authentication Microservice
│   │   ├── src/
│   │   │   ├── providers/           # Provider-specific implementations
│   │   │   │   ├── mychart/         # MyChart Sandbox integration
│   │   │   │   ├── epic/            # Epic integration
│   │   │   │   └── generic/         # Generic OAuth2.0 provider
│   │   │   ├── core/                # Core OAuth2.0 logic
│   │   │   ├── token-manager/       # Token storage & management
│   │   │   ├── validation/          # Token validation
│   │   │   └── types/               # TypeScript definitions
│   │   ├── tests/
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── README.md
│   │
│   ├── eob-claims-service/          # EOB Claims API Microservice
│   │   ├── src/
│   │   │   ├── providers/           # Provider-specific EOB fetching
│   │   │   │   ├── mychart/         # MyChart EOB integration
│   │   │   │   ├── epic/            # Epic EOB integration
│   │   │   │   └── generic/         # Generic EOB provider
│   │   │   ├── processors/          # Claims processing & normalization
│   │   │   ├── storage/             # Claims storage & retrieval
│   │   │   ├── validation/          # Claims validation
│   │   │   └── types/               # TypeScript definitions
│   │   ├── tests/
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── README.md
│   │
│   └── service-orchestrator/        # Service orchestration layer
│       ├── src/
│       │   ├── orchestrators/       # Business logic orchestration
│       │   ├── event-handlers/      # Event-driven communication
│       │   ├── api-gateway/         # Service discovery & routing
│       │   └── types/
│       ├── tests/
│       ├── package.json
│       ├── Dockerfile
│       └── README.md
│
├── applications/
│   ├── wex-benefits-portal/         # Main application (illustration)
│   └── admin-dashboard/             # Admin interface
│
├── shared/
│   ├── types/                       # Shared TypeScript types
│   ├── utils/                       # Shared utilities
│   ├── constants/                   # Shared constants
│   └── schemas/                     # Shared validation schemas
│
├── infrastructure/
│   ├── docker-compose.yml           # Local development
│   ├── kubernetes/                  # Production deployment
│   ├── terraform/                   # Infrastructure as Code
│   └── monitoring/                  # Observability setup
│
└── docs/
    ├── microservices/               # Microservices documentation
    ├── integration/                 # Integration guides
    ├── deployment/                  # Deployment guides
    └── business/                    # Business use cases
```

---

## 🚀 **Next Steps**

### **Phase 1: Foundation** ✅
- [x] Clean up legacy code
- [x] Create microservices structure
- [x] Implement OAuth2.0 service core
- [x] Implement EOB Claims service core

### **Phase 2: OAuth2.0 Service** 🔄
- [ ] Complete OAuth2.0 service implementation
- [ ] Add MyChart Sandbox integration
- [ ] Create comprehensive tests
- [ ] Add Epic FHIR integration

### **Phase 3: EOB Claims Service** 🔄
- [ ] Complete EOB claims service implementation
- [ ] Add MyChart EOB integration
- [ ] Create claims processing logic
- [ ] Add Epic EOB integration

### **Phase 4: Integration** 📋
- [ ] Create service orchestration layer
- [ ] Integrate with main application
- [ ] Add monitoring and observability
- [ ] Implement end-to-end testing

---

## 📝 **License**

MIT License - see LICENSE file for details

---

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

---

**Built with ❤️ by the WEX Development Team**
