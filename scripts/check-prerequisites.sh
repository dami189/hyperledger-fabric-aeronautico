#!/bin/bash
# scripts/check-prerequisites.sh

set -e

echo "🔍 Verificando prerequisitos del sistema para Hyperledger Fabric Aeronáutico..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Función para mostrar resultados
check_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
        exit 1
    fi
}

# Verificar sistema operativo
echo "📟 Sistema Operativo:"
OS=$(uname -s)
case $OS in
    Linux*) echo -e "${GREEN}✅ Linux detectado${NC}";;
    Darwin*) echo -e "${GREEN}✅ macOS detectado${NC}";;
    CYGWIN*) echo -e "${YELLOW}⚠️ Windows/Cygwin detectado - puede requerir configuración adicional${NC}";;
    *) echo -e "${RED}❌ Sistema operativo no soportado: $OS${NC}"; exit 1;;
esac

# Verificar arquitectura
ARCH=$(uname -m)
case $ARCH in
    x86_64) echo -e "${GREEN}✅ Arquitectura x86_64 soportada${NC}";;
    arm64) echo -e "${GREEN}✅ Arquitectura ARM64 soportada${NC}";;
    *) echo -e "${YELLOW}⚠️ Arquitectura no probada: $ARCH${NC}";;
esac

# Verificar Docker
echo "🐳 Docker:"
if command -v docker &> /dev/null; then
    DOCKER_VERSION=$(docker --version)
    echo -e "${GREEN}✅ $DOCKER_VERSION${NC}"
    
    # Verificar si Docker daemon está corriendo
    if docker info &> /dev/null; then
        echo -e "${GREEN}✅ Docker daemon está corriendo${NC}"
    else
        echo -e "${RED}❌ Docker daemon no está corriendo${NC}"
        echo "💡 Ejecutar: sudo systemctl start docker"
        exit 1
    fi
    
    # Verificar permisos de usuario
    if groups $USER | grep -q '\bdocker\b'; then
        echo -e "${GREEN}✅ Usuario en grupo docker${NC}"
    else
        echo -e "${YELLOW}⚠️ Usuario no está en grupo docker${NC}"
        echo "💡 Ejecutar: sudo usermod -aG docker $USER && newgrp docker"
    fi
else
    echo -e "${RED}❌ Docker no está instalado${NC}"
    echo "💡 Instalar Docker: curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh"
    exit 1
fi

# Verificar Docker Compose
echo "🐙 Docker Compose:"
if command -v docker-compose &> /dev/null; then
    COMPOSE_VERSION=$(docker-compose --version)
    echo -e "${GREEN}✅ $COMPOSE_VERSION${NC}"
else
    echo -e "${RED}❌ Docker Compose no está instalado${NC}"
    echo "💡 Instalar: sudo curl -L \"https://github.com/docker/compose/releases/latest/download/docker-compose-\$(uname -s)-\$(uname -m)\" -o /usr/local/bin/docker-compose && sudo chmod +x /usr/local/bin/docker-compose"
    exit 1
fi

# Verificar Node.js
echo "🟢 Node.js:"
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
    if [ $NODE_MAJOR -ge 16 ]; then
        echo -e "${GREEN}✅ $NODE_VERSION (>= 16.0.0)${NC}"
    else
        echo -e "${RED}❌ $NODE_VERSION (se requiere >= 16.0.0)${NC}"
        exit 1
    fi
else
    echo -e "${RED}❌ Node.js no está instalado${NC}"
    echo "💡 Instalar: curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs"
    exit 1
fi

# Verificar NPM
echo "📦 NPM:"
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✅ NPM $NPM_VERSION${NC}"
else
    echo -e "${RED}❌ NPM no está instalado${NC}"
    exit 1
fi

# Verificar herramientas de Hyperledger Fabric
echo "🔗 Herramientas Hyperledger Fabric:"
if command -v peer &> /dev/null; then
    echo -e "${GREEN}✅ peer binary disponible${NC}"
else
    echo -e "${RED}❌ peer binary no encontrado${NC}"
    echo "💡 Instalar binarios de Fabric"
    exit 1
fi

if command -v orderer &> /dev/null; then
    echo -e "${GREEN}✅ orderer binary disponible${NC}"
else
    echo -e "${RED}❌ orderer binary no encontrado${NC}"
    exit 1
fi

if command -v configtxgen &> /dev/null; then
    echo -e "${GREEN}✅ configtxgen binary disponible${NC}"
else
    echo -e "${RED}❌ configtxgen binary no encontrado${NC}"
    exit 1
fi

if command -v cryptogen &> /dev/null; then
    echo -e "${GREEN}✅ cryptogen binary disponible${NC}"
else
    echo -e "${RED}❌ cryptogen binary no encontrado${NC}"
    exit 1
fi

# Verificar archivos de configuración requeridos
echo "📄 Archivos de configuración:"
if [ -f "crypto-config.yaml" ]; then
    echo -e "${GREEN}✅ crypto-config.yaml presente${NC}"
else
    echo -e "${RED}❌ crypto-config.yaml no encontrado${NC}"
    exit 1
fi

if [ -f "config/configtx.yaml" ]; then
    echo -e "${GREEN}✅ configtx.yaml presente${NC}"
else
    echo -e "${RED}❌ config/configtx.yaml no encontrado${NC}"
    exit 1
fi

if [ -f "docker-compose-network.yaml" ]; then
    echo -e "${GREEN}✅ docker-compose-network.yaml presente${NC}"
else
    echo -e "${RED}❌ docker-compose-network.yaml no encontrado${NC}"
    exit 1
fi

# Verificar recursos del sistema
echo "💾 Recursos del Sistema:"
TOTAL_MEM=$(free -b | awk 'NR==2{print $2}')
TOTAL_MEM_GB=$((TOTAL_MEM / 1024 / 1024 / 1024))
if [ $TOTAL_MEM_GB -ge 8 ]; then
    echo -e "${GREEN}✅ Memoria: ${TOTAL_MEM_GB}GB (>= 8GB)${NC}"
else
    echo -e "${YELLOW}⚠️ Memoria: ${TOTAL_MEM_GB}GB (se recomiendan >= 8GB)${NC}"
fi

# Verificar espacio en disco
DISK_AVAIL=$(df / | awk 'NR==2{print $4}')
DISK_AVAIL_GB=$((DISK_AVAIL / 1024 / 1024))
if [ $DISK_AVAIL_GB -ge 50 ]; then
    echo -e "${GREEN}✅ Disco disponible: ${DISK_AVAIL_GB}GB (>= 50GB)${NC}"
else
    echo -e "${YELLOW}⚠️ Disco disponible: ${DISK_AVAIL_GB}GB (se recomiendan >= 50GB)${NC}"
fi

# Verificar puertos disponibles
echo "🔌 Puertos:"
PORTS=(7050 7051 8080 3000 5984)
for PORT in "${PORTS[@]}"; do
    if ! netstat -tuln | grep -q ":$PORT "; then
        echo -e "${GREEN}✅ Puerto $PORT disponible${NC}"
    else
        echo -e "${YELLOW}⚠️ Puerto $PORT en uso${NC}"
    fi
done

echo ""
echo -e "${GREEN}🎉 Verificación de prerequisitos completada exitosamente!${NC}"
echo "🚀 Sistema listo para desplegar Hyperledger Fabric Aeronáutico"
