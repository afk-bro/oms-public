#!/bin/bash

# Outdoor Management System (OMS) - Development Environment Setup
# This script initializes and runs the development environment

set -e

echo "==========================================="
echo "  Outdoor Management System (OMS)"
echo "  Development Environment Setup"
echo "==========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check for required tools
check_requirements() {
    echo -e "${BLUE}Checking requirements...${NC}"

    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}Error: Node.js is not installed. Please install Node.js 20+ LTS${NC}"
        exit 1
    fi

    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 20 ]; then
        echo -e "${YELLOW}Warning: Node.js version 20+ is recommended. Found: $(node -v)${NC}"
    else
        echo -e "${GREEN}✓ Node.js $(node -v)${NC}"
    fi

    # Check pnpm
    if ! command -v pnpm &> /dev/null; then
        echo -e "${YELLOW}pnpm not found. Installing...${NC}"
        npm install -g pnpm
    fi
    echo -e "${GREEN}✓ pnpm $(pnpm -v)${NC}"

    echo ""
}

# Setup environment variables
setup_env() {
    echo -e "${BLUE}Setting up environment variables...${NC}"

    if [ ! -f .env.local ]; then
        echo -e "${YELLOW}Creating .env.local from template...${NC}"
        cat > .env.local << 'EOF'
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe Configuration
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=

# Email Configuration
RESEND_API_KEY=

# Rate Limiting
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Development
NODE_ENV=development
EOF
        echo -e "${YELLOW}Please edit .env.local with your API keys${NC}"
    else
        echo -e "${GREEN}✓ .env.local already exists${NC}"
    fi

    # Check for API key file
    if [ -f /tmp/api-key ]; then
        echo -e "${GREEN}✓ API key file found at /tmp/api-key${NC}"
    else
        echo -e "${YELLOW}Note: API key file not found at /tmp/api-key${NC}"
    fi

    echo ""
}

# Install dependencies
install_deps() {
    echo -e "${BLUE}Installing dependencies...${NC}"

    if [ ! -d "node_modules" ]; then
        pnpm install
        echo -e "${GREEN}✓ Dependencies installed${NC}"
    else
        echo -e "${GREEN}✓ Dependencies already installed${NC}"
        echo -e "${YELLOW}Run 'pnpm install' to update if needed${NC}"
    fi

    echo ""
}

# Generate Supabase types (if Supabase is configured)
generate_types() {
    if [ -n "$NEXT_PUBLIC_SUPABASE_URL" ] && [ -n "$SUPABASE_SERVICE_ROLE_KEY" ]; then
        echo -e "${BLUE}Generating Supabase types...${NC}"
        pnpm dlx supabase gen types typescript --project-id "$SUPABASE_PROJECT_ID" > src/lib/database.types.ts 2>/dev/null || true
        echo -e "${GREEN}✓ Types generated${NC}"
    else
        echo -e "${YELLOW}Skipping type generation (Supabase not configured)${NC}"
    fi
    echo ""
}

# Check if server is already running on a port
is_port_in_use() {
    local port=$1
    # Try ss first (most reliable on Linux/WSL)
    if command -v ss &> /dev/null; then
        if ss -tuln 2>/dev/null | grep -qE ":${port}[[:space:]]"; then
            return 0
        fi
    fi
    # Try lsof as fallback
    if command -v lsof &> /dev/null; then
        if lsof -i :"$port" &> /dev/null; then
            return 0
        fi
    fi
    # Try netstat as last resort
    if command -v netstat &> /dev/null; then
        if netstat -tuln 2>/dev/null | grep -qE ":${port}[[:space:]]"; then
            return 0
        fi
    fi
    return 1
}

# Start development server
start_dev() {
    # Check if server is already running on port 3000
    if is_port_in_use 3000; then
        echo -e "${GREEN}✓ Development server already running on port 3000${NC}"
        echo ""
        echo "==========================================="
        echo -e "  ${BLUE}Application:${NC}  http://localhost:3000"
        echo -e "  ${BLUE}Admin:${NC}        http://localhost:3000/admin"
        echo -e "  ${BLUE}Public:${NC}       http://localhost:3000/org/{slug}/book"
        echo "==========================================="
        echo ""
        echo -e "${YELLOW}Server is already running. Skipping startup.${NC}"
        return 0
    fi

    echo -e "${BLUE}Starting development server...${NC}"
    echo ""
    echo "==========================================="
    echo -e "${GREEN}  Development server starting...${NC}"
    echo ""
    echo -e "  ${BLUE}Application:${NC}  http://localhost:3000"
    echo -e "  ${BLUE}Admin:${NC}        http://localhost:3000/admin"
    echo -e "  ${BLUE}Public:${NC}       http://localhost:3000/org/{slug}/book"
    echo ""
    echo -e "${YELLOW}  Press Ctrl+C to stop the server${NC}"
    echo "==========================================="
    echo ""

    pnpm dev
}

# Main execution
main() {
    # Change to script directory
    cd "$(dirname "$0")"

    check_requirements
    setup_env
    install_deps

    # Only start dev if package.json exists
    if [ -f "package.json" ]; then
        start_dev
    else
        echo -e "${YELLOW}No package.json found. Run project initialization first.${NC}"
        echo -e "${BLUE}To initialize a new Next.js project:${NC}"
        echo "  pnpm create next-app@latest . --typescript --tailwind --app --src-dir --import-alias '@/*'"
        echo ""
    fi
}

# Handle script arguments
case "${1:-}" in
    --install-only)
        cd "$(dirname "$0")"
        check_requirements
        setup_env
        install_deps
        echo -e "${GREEN}Installation complete. Run './init.sh' to start the dev server.${NC}"
        ;;
    --help)
        echo "Usage: ./init.sh [options]"
        echo ""
        echo "Options:"
        echo "  --install-only    Only install dependencies, don't start server"
        echo "  --help            Show this help message"
        echo ""
        ;;
    *)
        main
        ;;
esac
