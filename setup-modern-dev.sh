#!/bin/bash

# ========================================
# WEX Benefits Portal - Modern Development Setup
# ========================================

set -e

echo "🚀 Setting up WEX Benefits Portal - Modern Development Environment"
echo "=================================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_requirements() {
    print_status "Checking system requirements..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current version: $(node -v)"
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_warning "Docker is not installed. Some features may not work."
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_warning "Docker Compose is not installed. Some features may not work."
    fi
    
    print_success "System requirements check completed"
}

# Setup environment files
setup_environment() {
    print_status "Setting up environment files..."
    
    # Copy environment example files
    if [ ! -f .env ]; then
        cp env.example .env
        print_success "Created .env file from template"
    else
        print_warning ".env file already exists, skipping..."
    fi
    
    # Create frontend environment file
    if [ ! -f frontend-modern/.env ]; then
        cat > frontend-modern/.env << EOF
VITE_API_URL=http://localhost:4000
VITE_APP_NAME=WEX Benefits Portal
VITE_APP_VERSION=1.0.0
EOF
        print_success "Created frontend-modern/.env file"
    fi
    
    # Create backend environment file
    if [ ! -f backend-modern/.env ]; then
        cat > backend-modern/.env << EOF
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://wex:wex123@localhost:5432/wex_benefits
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h
FHIR_BASE_URL=https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4
FHIR_CLIENT_ID=your-fhir-client-id
FHIR_CLIENT_SECRET=your-fhir-client-secret
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
LOG_LEVEL=info
EOF
        print_success "Created backend-modern/.env file"
    fi
}

# Install frontend dependencies
setup_frontend() {
    print_status "Setting up frontend dependencies..."
    
    cd frontend-modern
    
    if [ ! -d "node_modules" ]; then
        print_status "Installing frontend dependencies..."
        npm install
        print_success "Frontend dependencies installed"
    else
        print_warning "Frontend dependencies already installed, skipping..."
    fi
    
    cd ..
}

# Install backend dependencies
setup_backend() {
    print_status "Setting up backend dependencies..."
    
    cd backend-modern
    
    if [ ! -d "node_modules" ]; then
        print_status "Installing backend dependencies..."
        npm install
        print_success "Backend dependencies installed"
    else
        print_warning "Backend dependencies already installed, skipping..."
    fi
    
    cd ..
}

# Setup Docker environment
setup_docker() {
    if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
        print_status "Setting up Docker environment..."
        
        # Create Docker network
        docker network create wex-network 2>/dev/null || true
        
        print_success "Docker environment setup completed"
    else
        print_warning "Docker not available, skipping Docker setup..."
    fi
}

# Run initial builds
build_applications() {
    print_status "Building applications..."
    
    # Build frontend
    cd frontend-modern
    print_status "Building frontend..."
    npm run build
    print_success "Frontend build completed"
    cd ..
    
    # Build backend
    cd backend-modern
    print_status "Building backend..."
    npm run build
    print_success "Backend build completed"
    cd ..
}

# Run tests
run_tests() {
    print_status "Running tests..."
    
    # Frontend tests
    cd frontend-modern
    print_status "Running frontend tests..."
    npm run test -- --run
    print_success "Frontend tests completed"
    cd ..
    
    # Backend tests
    cd backend-modern
    print_status "Running backend tests..."
    npm run test
    print_success "Backend tests completed"
    cd ..
}

# Create development scripts
create_scripts() {
    print_status "Creating development scripts..."
    
    # Create start script
    cat > start-dev.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting WEX Benefits Portal - Modern Development Environment"
echo "================================================================"

# Start Docker services
if command -v docker-compose &> /dev/null; then
    echo "🐳 Starting Docker services..."
    docker-compose up -d postgres redis
    sleep 5
fi

# Start backend
echo "🔧 Starting backend server..."
cd backend-modern
npm run dev &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start frontend
echo "🎨 Starting frontend server..."
cd ../frontend-modern
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Development environment started!"
echo ""
echo "📍 Frontend: http://localhost:3000"
echo "📍 Backend: http://localhost:4000"
echo "📍 API Health: http://localhost:4000/health"
echo ""
echo "🛑 To stop all services, press Ctrl+C"

# Wait for user to stop
wait
EOF
    
    chmod +x start-dev.sh
    print_success "Created start-dev.sh script"
    
    # Create stop script
    cat > stop-dev.sh << 'EOF'
#!/bin/bash
echo "🛑 Stopping WEX Benefits Portal - Development Environment"

# Kill Node.js processes
pkill -f "npm run dev" || true
pkill -f "vite" || true
pkill -f "nodemon" || true

# Stop Docker services
if command -v docker-compose &> /dev/null; then
    echo "🐳 Stopping Docker services..."
    docker-compose down
fi

echo "✅ All services stopped"
EOF
    
    chmod +x stop-dev.sh
    print_success "Created stop-dev.sh script"
}

# Main setup function
main() {
    echo ""
    print_status "Starting WEX Benefits Portal - Modern Development Setup"
    echo ""
    
    check_requirements
    setup_environment
    setup_frontend
    setup_backend
    setup_docker
    build_applications
    run_tests
    create_scripts
    
    echo ""
    print_success "🎉 Setup completed successfully!"
    echo ""
    echo "📋 Next steps:"
    echo "   1. Review and update .env files with your configuration"
    echo "   2. Run './start-dev.sh' to start the development environment"
    echo "   3. Open http://localhost:3000 in your browser"
    echo ""
    echo "📚 Documentation:"
    echo "   - README.md - Project overview"
    echo "   - INFRASTRUCTURE_MODERNIZATION_PLAN.md - Modernization details"
    echo "   - docs/ - Complete documentation"
    echo ""
    echo "🛠️ Available commands:"
    echo "   - ./start-dev.sh - Start development environment"
    echo "   - ./stop-dev.sh - Stop development environment"
    echo "   - docker-compose up - Start with Docker"
    echo "   - docker-compose down - Stop Docker services"
    echo ""
}

# Run main function
main "$@"
