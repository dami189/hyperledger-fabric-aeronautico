#!/bin/bash

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Iniciando Simulador IoT Aeronáutico${NC}"
echo "========================================"

# Check if we're in the right directory
if [ ! -f "iot-simulator.js" ]; then
    echo -e "${RED}❌ Error: Debe ejecutar este script desde el directorio iot-simulator${NC}"
    echo "Ejecute: cd iot-simulator && ./start-simulator.sh"
    exit 1
fi

# Check if backend API is running
echo -n "🔍 Verificando Backend API... "
if curl -s -f http://localhost:8080/health > /dev/null; then
    echo -e "${GREEN}✅ OK${NC}"
else
    echo -e "${RED}❌ No disponible${NC}"
    echo ""
    echo -e "${YELLOW}⚠️ El Backend API no está corriendo en http://localhost:8080${NC}"
    echo "Inicie el backend primero:"
    echo "  cd backend && npm start"
    echo ""
    read -p "¿Continuar de todas formas? (y/N): " continue_anyway
    if [[ ! $continue_anyway =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Check Node.js
echo -n "🔍 Verificando Node.js... "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✅ $NODE_VERSION${NC}"
else
    echo -e "${RED}❌ Node.js no encontrado${NC}"
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Instalando dependencias...${NC}"
    npm install
fi

# Create logs directory if it doesn't exist
mkdir -p logs

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚙️ Creando archivo .env por defecto...${NC}"
    cat > .env << 'EOF'
# IoT Simulator Configuration
NODE_ENV=development
DEBUG=true

# API Configuration
API_BASE=http://localhost:8080/api
API_TIMEOUT=5000

# Simulation Settings
SIMULATION_INTERVAL=5000
AIRCRAFT_COUNT=4
ENABLE_FLIGHT_PHASE_SIMULATION=true

# Logging
LOG_LEVEL=info

# Metrics
METRICS_PORT=9101
METRICS_ENABLED=true
EOF
    echo -e "${GREEN}✅ Archivo .env creado${NC}"
fi

# Choose startup mode
echo ""
echo "🚀 Modos de inicio disponibles:"
echo "1. Desarrollo (con logs detallados)"
echo "2. Producción (logs mínimos)"
echo "3. Solo métricas (servidor de métricas únicamente)"
echo "4. Docker (usando Docker Compose)"
echo ""

read -p "Seleccione modo (1-4): " mode

case $mode in
    1)
        echo -e "${GREEN}🔧 Iniciando en modo desarrollo...${NC}"
        export NODE_ENV=development
        export LOG_LEVEL=debug
        npm run dev
        ;;
    2)
        echo -e "${GREEN}🏭 Iniciando en modo producción...${NC}"
        export NODE_ENV=production
        export LOG_LEVEL=info
        npm start
        ;;
    3)
        echo -e "${GREEN}📊 Iniciando solo servidor de métricas...${NC}"
        npm run metrics
        ;;
    4)
        echo -e "${GREEN}🐳 Iniciando con Docker Compose...${NC}"
        # Check if Docker is running
        if ! docker info > /dev/null 2>&1; then
            echo -e "${RED}❌ Docker no está corriendo${NC}"
            exit 1
        fi
        
        # Check if network exists
        if ! docker network ls | grep -q "fabric_aeronautico"; then
            echo -e "${YELLOW}📡 Creando red Docker...${NC}"
            docker network create fabric_aeronautico
        fi
        
        docker-compose up -d
        echo ""
        echo -e "${GREEN}✅ Simulador iniciado con Docker${NC}"
        echo "📊 Métricas: http://localhost:9101/metrics"
        echo "🏥 Health: http://localhost:9101/health"
        echo "📋 Status: http://localhost:9101/status"
        echo ""
        echo "Para ver logs: docker-compose logs -f"
        echo "Para detener: docker-compose down"
        ;;
    *)
        echo -e "${RED}❌ Opción inválida${NC}"
        exit 1
        ;;
esac

# If not using Docker, show runtime info
if [ "$mode" != "4" ]; then
    echo ""
    echo -e "${GREEN}✅ Simulador IoT iniciado exitosamente${NC}"
    echo ""
    echo "📊 URLs disponibles:"
    echo "- Métricas: http://localhost:9101/metrics"
    echo "- Health: http://localhost:9101/health"
    echo "- Status: http://localhost:9101/status"
    echo ""
    echo "📋 Comandos útiles:"
    echo "- Ver logs: tail -f logs/iot-simulator.log"
    echo "- Detener: Ctrl+C"
    echo ""
    echo "🎯 El simulador está enviando datos cada 5 segundos a:"
    echo "   ${API_BASE:-http://localhost:8080/api}"
fi
