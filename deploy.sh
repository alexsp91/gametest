#!/bin/bash

# Educational Quiz Game Deployment Script
# This script automates the deployment process on a Linux server

set -e  # Exit on any error

echo "🚀 Starting Educational Quiz Game Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}=== $1 ===${NC}"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root for security reasons"
   exit 1
fi

print_header "System Requirements Check"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    echo "Run: curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    echo "Run: sudo curl -L \"https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-\$(uname -s)-\$(uname -m)\" -o /usr/local/bin/docker-compose && sudo chmod +x /usr/local/bin/docker-compose"
    exit 1
fi

print_status "Docker and Docker Compose are installed ✓"

# Check if user is in docker group
if ! groups $USER | grep -q '\bdocker\b'; then
    print_warning "User is not in docker group. You may need to run with sudo."
    echo "To add user to docker group: sudo usermod -aG docker $USER"
    echo "Then log out and log back in."
fi

print_header "Environment Setup"

# Create .env file if it doesn't exist
if [ ! -f backend/.env ]; then
    print_status "Creating environment configuration..."
    cp backend/env.example backend/.env
    
    # Generate random JWT secret
    JWT_SECRET=$(openssl rand -base64 32)
    sed -i "s/your_jwt_secret_key_here/$JWT_SECRET/" backend/.env
    
    print_status "Environment file created with secure JWT secret"
    print_warning "Please review backend/.env and update database credentials if needed"
else
    print_status "Environment file already exists"
fi

print_header "Docker Build and Deployment"

# Stop existing containers
print_status "Stopping existing containers..."
docker-compose down 2>/dev/null || true

# Build and start services
print_status "Building and starting services..."
docker-compose up -d --build

# Wait for services to be ready
print_status "Waiting for services to start..."
sleep 30

# Check service health
print_header "Health Checks"

# Check PostgreSQL
if docker-compose exec -T postgres pg_isready -U quiz_user -d quiz_game > /dev/null 2>&1; then
    print_status "PostgreSQL is ready ✓"
else
    print_error "PostgreSQL is not ready"
    docker-compose logs postgres
    exit 1
fi

# Check Backend API
if curl -f http://localhost:5000/health > /dev/null 2>&1; then
    print_status "Backend API is ready ✓"
else
    print_error "Backend API is not ready"
    docker-compose logs backend
    exit 1
fi

# Check Frontend
if curl -f http://localhost > /dev/null 2>&1; then
    print_status "Frontend is ready ✓"
else
    print_error "Frontend is not ready"
    docker-compose logs frontend
    exit 1
fi

print_header "Deployment Complete! 🎉"

echo ""
echo -e "${GREEN}✅ Educational Quiz Game is now running!${NC}"
echo ""
echo "🌐 Access URLs:"
echo "   Frontend: http://localhost"
echo "   Backend API: http://localhost:5000"
echo "   Database: localhost:5432"
echo ""
echo "📊 Service Status:"
docker-compose ps
echo ""
echo "📝 Useful Commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart services: docker-compose restart"
echo "   Update services: docker-compose up -d --build"
echo ""
echo "🔧 Configuration:"
echo "   Environment file: backend/.env"
echo "   Database data: ./postgres_data (Docker volume)"
echo ""
print_status "Deployment completed successfully!"
echo ""
echo "🎯 Next Steps:"
echo "1. Open http://localhost in your browser"
echo "2. Register a new account"
echo "3. Start taking quizzes!"
echo ""
echo "For production deployment:"
echo "- Update environment variables in backend/.env"
echo "- Configure reverse proxy (Nginx) for SSL"
echo "- Set up database backups"
echo "- Configure monitoring and logging"





