#!/bin/bash
# ===============================================================
# SCRIPT DE VERIFICACIÓN - SISTEMA AERONÁUTICO
# ===============================================================
# Este script verifica que toda la configuración esté correcta
# antes de proceder con el despliegue de la red

set -e

# ===============================================================
# COLORES Y MENSAJES
# ===============================================================
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

print_header() {
    echo -e "${BLUE}"
    echo "==============================================================="
    echo "$1"
    echo "==============================================================="
    echo -e "${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${CYAN}ℹ️  $1${NC}"
}

print_check() {
    echo -e "${PURPLE}🔍 $1${NC}"
}

# ===============================================================
# VARIABLES GLOBALES
# ===============================================================
ERRORS=0
WARNINGS=0
CHECKS=0

increment_error() {
    ((ERRORS++))
}

increment_warning() {
    ((WARNINGS++))
}

increment_check() {
    ((CHECKS++))
}

# ===============================================================
# FUNCIÓN: VERIFICAR SISTEMA OPERATIVO Y RECURSOS
# ===============================================================
check_system_resources() {
    print_header "VERIFICANDO RECURSOS DEL SISTEMA"
    
    # Verificar OS
    print_check "Verificando sistema operativo..."
    OS=$(uname -s)
    print_info "Sistema operativo detectado: $OS"
    increment_check
    
    # Verificar memoria RAM
    print_check "Verificando memoria RAM disponible..."
    if command -v free &> /dev/null; then
        RAM_GB=$(free -g | awk '/^Mem:/{print $2}')
        if [ "$RAM_GB" -lt 4 ]; then
            print_warning "RAM insuficiente: ${RAM_GB}GB (recomendado: 8GB+)"
            increment_warning
        else
            print_success "RAM disponible: ${RAM_GB}GB"
        fi
    elif command -v vm_stat &> /dev/null; then
        # macOS
        RAM_BYTES=$(sysctl -n hw.memsize)
        RAM_GB=$((RAM_BYTES / 1024 / 1024 / 1024))
        if [ "$RAM_GB" -lt 4 ]; then
            print_warning "RAM insuficiente: ${RAM_GB}GB (recomendado: 8GB+)"
            increment_warning
        else
            print_success "RAM disponible: ${RAM_GB}GB"
        fi
    else
        print_warning "No se pudo verificar la memoria RAM"
        increment_warning
    fi
    increment_check
    
    # Verificar espacio en disco
    print_check "Verificando espacio en disco..."
    DISK_AVAIL=$(df -h . | awk 'NR==2{print $4}')
    print_info "Espacio disponible: $DISK_AVAIL"
    increment_check
    
    # Verificar CPU cores
    print_check "Verificando cores de CPU..."
    if command -v nproc &> /dev/null; then
        CPU_CORES=$(nproc)
    elif command -v sysctl &> /dev/null; then
        CPU_CORES=$(sysctl -n hw.ncpu)
    else
        CPU_CORES="desconocido"
    fi
    
    if [ "$CPU_CORES" != "desconocido" ] && [ "$CPU_CORES" -lt 2 ]; then
        print_warning "CPU cores insuficientes: $CPU_CORES (recomendado: 4+)"
        increment_warning
    else
        print_success "CPU cores disponibles: $CPU_CORES"
    fi
    increment_check
}

# ===============================================================
# FUNCIÓN: VERIFICAR PREREQUISITOS DE SOFTWARE
# ===============================================================
check_software_prerequisites() {
    print_header "VERIFICANDO PREREQUISITOS DE SOFTWARE"
    
    # Verificar Docker
    print_check "Verificando Docker..."
    if command -v docker &> /dev/null; then
        DOCKER_VERSION=$(docker --version | cut -d' ' -f3 | cut -d',' -f1)
        print_success "Docker instalado: v$DOCKER_VERSION"
        
        # Verificar que Docker esté ejecutándose
        if docker info &> /dev/null; then
            print_success "Docker daemon está ejecutándose"
        else
            print_error "Docker daemon no está ejecutándose"
            increment_error
        fi
    else
        print_error "Docker no está instalado"
        increment_error
    fi
    increment_check
    
    # Verificar Docker Compose
    print_check "Verificando Docker Compose..."
    if command -v docker-compose &> /dev/null; then
        COMPOSE_VERSION=$(docker-compose --version | cut -d' ' -f3 | cut -d',' -f1)
        print_success "Docker Compose instalado: v$COMPOSE_VERSION"
    else
        print_error "Docker Compose no está instalado"
        increment_error
    fi
    increment_check
    
    # Verificar Node.js
    print_check "Verificando Node.js..."
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        print_success "Node.js instalado: $NODE_VERSION"
        
        # Verificar versión mínima
        NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
        if [ "$NODE_MAJOR" -lt 16 ]; then
            print_warning "Node.js versión antigua: $NODE_VERSION (recomendado: v16+)"
            increment_warning
        fi
    else
        print_warning "Node.js no está instalado (necesario para backend)"
        increment_warning
    fi
    increment_check
    
    # Verificar NPM
    print_check "Verificando NPM..."
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        print_success "NPM instalado: v$NPM_VERSION"
    else
        print_warning "NPM no está instalado"
        increment_warning
    fi
    increment_check
    
    # Verificar binarios de Hyperledger Fabric
    print_check "Verificando binarios de Hyperledger Fabric..."
    
    if command -v configtxgen &> /dev/null; then
        print_success "configtxgen encontrado"
    else
        print_error "configtxgen no encontrado"
        print_info "Instalar con: curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.4.7 1.5.5"
        increment_error
    fi
    
    if command -v cryptogen &> /dev/null; then
        print_success "cryptogen encontrado"
    else
        print_error "cryptogen no encontrado"
        increment_error
    fi
    
    if command -v peer &> /dev/null; then
        print_success "peer CLI encontrado"
    else
        print_error "peer CLI no encontrado"
        increment_error
    fi
    increment_check
}

# ===============================================================
# FUNCIÓN: VERIFICAR ARCHIVOS DE CONFIGURACIÓN
# ===============================================================
check_configuration_files() {
    print_header "VERIFICANDO ARCHIVOS DE CONFIGURACIÓN"
    
    # Verificar crypto-config.yaml
    print_check "Verificando crypto-config.yaml..."
    if [ -f "crypto-config.yaml" ]; then
        print_success "crypto-config.yaml encontrado"
        
        # Verificar contenido básico
        if grep -q "OrdererOrgs" crypto-config.yaml && grep -q "PeerOrgs" crypto-config.yaml; then
            print_success "crypto-config.yaml tiene estructura válida"
        else
            print_error "crypto-config.yaml estructura inválida"
            increment_error
        fi
    else
        print_error "crypto-config.yaml no encontrado"
        increment_error
    fi
    increment_check
    
    # Verificar configtx.yaml
    print_check "Verificando config/configtx.yaml..."
    if [ -f "config/configtx.yaml" ]; then
        print_success "config/configtx.yaml encontrado"
        
        # Verificar contenido básico
        if grep -q "Organizations" config/configtx.yaml && grep -q "Profiles" config/configtx.yaml; then
            print_success "config/configtx.yaml tiene estructura válida"
        else
            print_error "config/configtx.yaml estructura inválida"
            increment_error
        fi
    else
        print_error "config/configtx.yaml no encontrado"
        increment_error
    fi
    increment_check
    
    # Verificar docker-compose-network.yaml
    print_check "Verificando docker-compose-network.yaml..."
    if [ -f "docker-compose-network.yaml" ]; then
        print_success "docker-compose-network.yaml encontrado"
        
        # Verificar contenido básico
        if grep -q "version:" docker-compose-network.yaml && grep -q "services:" docker-compose-network.yaml; then
            print_success "docker-compose-network.yaml tiene estructura válida"
            
            # Contar servicios esperados
            SERVICE_COUNT=$(grep -c "container_name:" docker-compose-network.yaml)
            if [ "$SERVICE_COUNT" -eq 15 ]; then
                print_success "Todos los 15 contenedores están definidos"
            else
                print_warning "Servicios encontrados: $SERVICE_COUNT (esperados: 15)"
                increment_warning
            fi
        else
            print_error "docker-compose-network.yaml estructura inválida"
            increment_error
        fi
    else
        print_error "docker-compose-network.yaml no encontrado"
        increment_error
    fi
    increment_check
    
    # Verificar scripts
    print_check "Verificando scripts..."
    if [ -f "scripts/setup-network.sh" ]; then
        if [ -x "scripts/setup-network.sh" ]; then
            print_success "scripts/setup-network.sh encontrado y ejecutable"
        else
            print_warning "scripts/setup-network.sh encontrado pero no ejecutable"
            print_info "Ejecutar: chmod +x scripts/setup-network.sh"
            increment_warning
        fi
    else
        print_error "scripts/setup-network.sh no encontrado"
        increment_error
    fi
    increment_check
}

# ===============================================================
# FUNCIÓN: VERIFICAR MATERIAL CRIPTOGRÁFICO
# ===============================================================
check_crypto_material() {
    print_header "VERIFICANDO MATERIAL CRIPTOGRÁFICO"
    
    if [ ! -d "crypto-config" ]; then
        print_warning "Directorio crypto-config no existe (se generará con setup-network.sh)"
        increment_warning
        return
    fi
    
    print_check "Verificando estructura de crypto-config..."
    
    # Verificar orderer organizations
    if [ -d "crypto-config/ordererOrganizations" ]; then
        print_success "Directorio ordererOrganizations encontrado"
        
        # Verificar orderers específicos
        orderers=("orderer.aeronautico.com" "orderer2.aeronautico.com" "orderer3.aeronautico.com")
        for orderer in "${orderers[@]}"; do
            if [ -d "crypto-config/ordererOrganizations/aeronautico.com/orderers/$orderer" ]; then
                print_success "Material criptográfico para $orderer encontrado"
            else
                print_error "Material criptográfico para $orderer faltante"
                increment_error
            fi
        done
    else
        print_error "Directorio ordererOrganizations faltante"
        increment_error
    fi
    
    # Verificar peer organizations
    if [ -d "crypto-config/peerOrganizations" ]; then
        print_success "Directorio peerOrganizations encontrado"
        
        # Verificar organizaciones específicas
        orgs=("airline.com" "maintenance.com" "regulator.gov")
        for org in "${orgs[@]}"; do
            if [ -d "crypto-config/peerOrganizations/$org" ]; then
                print_success "Material criptográfico para $org encontrado"
                
                # Verificar peers
                peers=("peer0.$org" "peer1.$org")
                for peer in "${peers[@]}"; do
                    if [ -d "crypto-config/peerOrganizations/$org/peers/$peer" ]; then
                        print_success "Material criptográfico para $peer encontrado"
                    else
                        print_warning "Material criptográfico para $peer faltante"
                        increment_warning
                    fi
                done
            else
                print_error "Material criptográfico para $org faltante"
                increment_error
            fi
        done
    else
        print_error "Directorio peerOrganizations faltante"
        increment_error
    fi
    increment_check
}

# ===============================================================
# FUNCIÓN: VERIFICAR ARTEFACTOS DE CANAL
# ===============================================================
check_channel_artifacts() {
    print_header "VERIFICANDO ARTEFACTOS DE CANAL"
    
    if [ ! -d "channel-artifacts" ]; then
        print_warning "Directorio channel-artifacts no existe (se generará con setup-network.sh)"
        increment_warning
        return
    fi
    
    print_check "Verificando artefactos de canal..."
    
    # Artefactos esperados
    artifacts=(
        "genesis.block"
        "aeronaves-channel.tx"
        "maintenance-channel.tx"
        "flights-channel.tx"
        "compliance-channel.tx"
        "economic-channel.tx"
        "certification-channel.tx"
    )
    
    for artifact in "${artifacts[@]}"; do
        if [ -f "channel-artifacts/$artifact" ]; then
            file_size=$(stat -f%z "channel-artifacts/$artifact" 2>/dev/null || stat -c%s "channel-artifacts/$artifact" 2>/dev/null)
            if [ "$file_size" -gt 0 ]; then
                print_success "$artifact encontrado (${file_size} bytes)"
            else
                print_error "$artifact está vacío"
                increment_error
            fi
        else
            print_warning "$artifact no encontrado (se generará con setup-network.sh)"
            increment_warning
        fi
    done
    increment_check
}

# ===============================================================
# FUNCIÓN: VERIFICAR PUERTOS DISPONIBLES
# ===============================================================
check_ports() {
    print_header "VERIFICANDO PUERTOS DISPONIBLES"
    
    print_check "Verificando puertos requeridos..."
    
    # Puertos utilizados por el sistema
    ports=(
        "7050:orderer.aeronautico.com"
        "8050:orderer2.aeronautico.com"
        "9050:orderer3.aeronautico.com"
        "7051:peer0.airline.com"
        "8051:peer1.airline.com"
        "11051:peer0.maintenance.com"
        "12051:peer1.maintenance.com"
        "13051:peer0.regulator.gov"
        "14051:peer1.regulator.gov"
        "5984:couchdb0"
        "6984:couchdb1"
        "7984:couchdb2"
        "8984:couchdb3"
        "9984:couchdb4"
        "10984:couchdb5"
    )
    
    occupied_ports=()
    
    for port_service in "${ports[@]}"; do
        port=$(echo $port_service | cut -d':' -f1)
        service=$(echo $port_service | cut -d':' -f2)
        
        if command -v netstat &> /dev/null; then
            if netstat -tuln | grep -q ":$port "; then
                print_warning "Puerto $port ocupado (requerido para $service)"
                occupied_ports+=("$port")
                increment_warning
            else
                print_success "Puerto $port disponible ($service)"
            fi
        elif command -v lsof &> /dev/null; then
            if lsof -i :$port &> /dev/null; then
                print_warning "Puerto $port ocupado (requerido para $service)"
                occupied_ports+=("$port")
                increment_warning
            else
                print_success "Puerto $port disponible ($service)"
            fi
        else
            print_info "No se pudo verificar puerto $port (falta netstat/lsof)"
        fi
    done
    
    if [ ${#occupied_ports[@]} -gt 0 ]; then
        print_warning "Puertos ocupados encontrados. Detener servicios o usar: docker-compose down"
    fi
    increment_check
}

# ===============================================================
# FUNCIÓN: VERIFICAR CONECTIVIDAD DE RED
# ===============================================================
check_network_connectivity() {
    print_header "VERIFICANDO CONECTIVIDAD DE RED"
    
    print_check "Verificando conectividad a Internet..."
    if ping -c 1 8.8.8.8 &> /dev/null; then
        print_success "Conectividad a Internet disponible"
    else
        print_warning "Sin conectividad a Internet (puede afectar descarga de imágenes Docker)"
        increment_warning
    fi
    increment_check
    
    print_check "Verificando red Docker..."
    if docker network ls | grep -q aeronautico; then
        print_info "Red Docker 'aeronautico' ya existe"
    else
        print_info "Red Docker 'aeronautico' se creará automáticamente"
    fi
    increment_check
}

# ===============================================================
# FUNCIÓN: VERIFICAR VARIABLES DE ENTORNO
# ===============================================================
check_environment_variables() {
    print_header "VERIFICANDO VARIABLES DE ENTORNO"
    
    print_check "Verificando PATH para binarios de Fabric..."
    if echo $PATH | grep -q "bin"; then
        print_success "PATH configurado correctamente"
    else
        print_warning "PATH podría no incluir binarios de Fabric"
        print_info "Agregar al PATH: export PATH=\$PWD/bin:\$PATH"
        increment_warning
    fi
    increment_check
    
    print_check "Verificando archivo .env..."
    if [ -f ".env" ]; then
        print_success "Archivo .env encontrado"
        
        # Verificar variables críticas
        if grep -q "FABRIC_CFG_PATH" .env && grep -q "COMPOSE_PROJECT_NAME" .env; then
            print_success "Variables críticas encontradas en .env"
        else
            print_warning "Variables críticas faltantes en .env"
            increment_warning
        fi
    else
        print_info "Archivo .env no encontrado (se creará con setup-network.sh)"
    fi
    increment_check
}

# ===============================================================
# FUNCIÓN: GENERAR REPORTE FINAL
# ===============================================================
generate_final_report() {
    print_header "REPORTE FINAL DE VERIFICACIÓN"
    
    echo -e "${CYAN}"
    echo "📊 ESTADÍSTICAS DE VERIFICACIÓN:"
    echo "   • Total de verificaciones: $CHECKS"
    echo "   • Errores críticos: $ERRORS"
    echo "   • Advertencias: $WARNINGS"
    echo -e "${NC}"
    echo ""
    
    if [ $ERRORS -eq 0 ]; then
        if [ $WARNINGS -eq 0 ]; then
            echo -e "${GREEN}"
            echo "🎉 ¡VERIFICACIÓN COMPLETADA EXITOSAMENTE!"
            echo "   Todos los prerequisitos están cumplidos."
            echo "   El sistema está listo para configuración."
            echo ""
            echo "🚀 Próximo paso:"
            echo "   ./scripts/setup-network.sh"
            echo -e "${NC}"
        else
            echo -e "${YELLOW}"
            echo "⚠️  VERIFICACIÓN COMPLETADA CON ADVERTENCIAS"
            echo "   Prerequisitos básicos cumplidos, pero hay advertencias."
            echo "   Se recomienda revisar las advertencias antes de continuar."
            echo ""
            echo "🚀 Puedes continuar con:"
            echo "   ./scripts/setup-network.sh"
            echo -e "${NC}"
        fi
    else
        echo -e "${RED}"
        echo "❌ VERIFICACIÓN FALLÓ"
        echo "   Se encontraron $ERRORS errores críticos que deben ser resueltos."
        echo "   No se puede continuar hasta resolver estos problemas."
        echo ""
        echo "🔧 Acciones requeridas:"
        echo "   1. Resolver todos los errores marcados como ❌"
        echo "   2. Ejecutar nuevamente: ./scripts/verify-config.sh"
        echo "   3. Una vez sin errores: ./scripts/setup-network.sh"
        echo -e "${NC}"
        exit 1
    fi
}

# ===============================================================
# FUNCIÓN PRINCIPAL
# ===============================================================
main() {
    echo -e "${BLUE}"
    echo "🔍 SISTEMA BLOCKCHAIN AERONÁUTICO - VERIFICACIÓN"
    echo "   Verificación de Prerequisitos y Configuración"
    echo "   Versión 2.0.0"
    echo -e "${NC}"
    echo ""
    
    # Ejecutar todas las verificaciones
    check_system_resources
    check_software_prerequisites
    check_configuration_files
    check_crypto_material
    check_channel_artifacts
    check_ports
    check_network_connectivity
    check_environment_variables
    
    # Generar reporte final
    generate_final_report
}

# ===============================================================
# EJECUCIÓN DEL SCRIPT
# ===============================================================
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
