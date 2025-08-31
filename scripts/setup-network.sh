#!/bin/bash
# ===============================================================
# SCRIPT DE CONFIGURACIÓN AUTOMÁTICA - SISTEMA AERONÁUTICO
# ===============================================================
# Este script configura automáticamente la red Hyperledger Fabric
# Genera material criptográfico y artefactos de canal

set -e

# ===============================================================
# COLORES Y MENSAJES
# ===============================================================
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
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
    echo -e "${PURPLE}ℹ️  $1${NC}"
}

# ===============================================================
# VARIABLES GLOBALES
# ===============================================================
FABRIC_CFG_PATH=$PWD/config
CHANNEL_ARTIFACTS_DIR=$PWD/channel-artifacts
CRYPTO_CONFIG_DIR=$PWD/crypto-config

# ===============================================================
# FUNCIÓN: VERIFICAR PREREQUISITOS
# ===============================================================
check_prerequisites() {
    print_header "VERIFICANDO PREREQUISITOS"
    
    # Verificar Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker no está instalado"
        exit 1
    fi
    print_success "Docker está instalado: $(docker --version)"
    
    # Verificar Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose no está instalado"
        exit 1
    fi
    print_success "Docker Compose está instalado: $(docker-compose --version)"
    
    # Verificar binarios de Fabric
    if ! command -v configtxgen &> /dev/null; then
        print_error "configtxgen no encontrado. Instalar binarios de Hyperledger Fabric"
        print_info "Ejecutar: curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.4.7 1.5.5"
        exit 1
    fi
    print_success "configtxgen encontrado: $(configtxgen --version)"
    
    if ! command -v cryptogen &> /dev/null; then
        print_error "cryptogen no encontrado. Instalar binarios de Hyperledger Fabric"
        exit 1
    fi
    print_success "cryptogen encontrado: $(cryptogen version)"
    
    # Verificar archivos de configuración
    if [ ! -f "crypto-config.yaml" ]; then
        print_error "crypto-config.yaml no encontrado"
        exit 1
    fi
    print_success "crypto-config.yaml encontrado"
    
    if [ ! -f "config/configtx.yaml" ]; then
        print_error "config/configtx.yaml no encontrado"
        exit 1
    fi
    print_success "config/configtx.yaml encontrado"
    
    if [ ! -f "docker-compose-network.yaml" ]; then
        print_error "docker-compose-network.yaml no encontrado"
        exit 1
    fi
    print_success "docker-compose-network.yaml encontrado"
}

# ===============================================================
# FUNCIÓN: LIMPIAR CONFIGURACIÓN ANTERIOR
# ===============================================================
clean_previous_setup() {
    print_header "LIMPIANDO CONFIGURACIÓN ANTERIOR"
    
    # Detener contenedores Docker si existen
    if [ "$(docker ps -q)" ]; then
        print_info "Deteniendo contenedores Docker existentes..."
        docker-compose -f docker-compose-network.yaml down --volumes --remove-orphans 2>/dev/null || true
        print_success "Contenedores detenidos"
    fi
    
    # Eliminar material criptográfico anterior
    if [ -d "$CRYPTO_CONFIG_DIR" ]; then
        print_info "Eliminando material criptográfico anterior..."
        rm -rf "$CRYPTO_CONFIG_DIR"
        print_success "Material criptográfico eliminado"
    fi
    
    # Limpiar artefactos de canal
    if [ -d "$CHANNEL_ARTIFACTS_DIR" ]; then
        print_info "Limpiando artefactos de canal anteriores..."
        rm -rf "$CHANNEL_ARTIFACTS_DIR"
    fi
    mkdir -p "$CHANNEL_ARTIFACTS_DIR"
    print_success "Directorio de artefactos preparado"
}

# ===============================================================
# FUNCIÓN: GENERAR MATERIAL CRIPTOGRÁFICO
# ===============================================================
generate_crypto_material() {
    print_header "GENERANDO MATERIAL CRIPTOGRÁFICO"
    
    print_info "Generando certificados y llaves para todas las organizaciones..."
    
    # Generar material criptográfico
    cryptogen generate --config=./crypto-config.yaml --output="$CRYPTO_CONFIG_DIR"
    
    if [ $? -eq 0 ]; then
        print_success "Material criptográfico generado exitosamente"
    else
        print_error "Error al generar material criptográfico"
        exit 1
    fi
    
    # Verificar estructura generada
    print_info "Verificando estructura de directorios..."
    if [ -d "$CRYPTO_CONFIG_DIR/ordererOrganizations" ] && [ -d "$CRYPTO_CONFIG_DIR/peerOrganizations" ]; then
        print_success "Estructura de directorios verificada"
        
        # Mostrar estadísticas
        orderer_count=$(find "$CRYPTO_CONFIG_DIR/ordererOrganizations" -name "*.pem" | wc -l)
        peer_count=$(find "$CRYPTO_CONFIG_DIR/peerOrganizations" -name "*.pem" | wc -l)
        print_info "Certificados generados - Orderers: $orderer_count, Peers: $peer_count"
    else
        print_error "Estructura de directorios incorrecta"
        exit 1
    fi
}

# ===============================================================
# FUNCIÓN: GENERAR ARTEFACTOS DE CANAL
# ===============================================================
generate_channel_artifacts() {
    print_header "GENERANDO ARTEFACTOS DE CANAL"
    
    export FABRIC_CFG_PATH=$PWD/config
    
    print_info "Generando bloque génesis..."
    
    # Generar bloque génesis para el orderer
    configtxgen -profile AeronauticoOrdererGenesis -channelID system-channel -outputBlock "$CHANNEL_ARTIFACTS_DIR/genesis.block"
    
    if [ $? -eq 0 ]; then
        print_success "Bloque génesis generado: genesis.block"
    else
        print_error "Error al generar bloque génesis"
        exit 1
    fi
    
    # =============================================
    # CANAL: AERONAVES
    # =============================================
    print_info "Generando transacción de canal: aeronaves-channel..."
    configtxgen -profile AeronavesChannel -outputCreateChannelTx "$CHANNEL_ARTIFACTS_DIR/aeronaves-channel.tx" -channelID aeronaves-channel
    
    if [ $? -eq 0 ]; then
        print_success "Canal aeronaves-channel creado"
    else
        print_error "Error al crear canal aeronaves-channel"
        exit 1
    fi
    
    # =============================================
    # CANAL: MANTENIMIENTO
    # =============================================
    print_info "Generando transacción de canal: maintenance-channel..."
    configtxgen -profile MaintenanceChannel -outputCreateChannelTx "$CHANNEL_ARTIFACTS_DIR/maintenance-channel.tx" -channelID maintenance-channel
    
    if [ $? -eq 0 ]; then
        print_success "Canal maintenance-channel creado"
    else
        print_error "Error al crear canal maintenance-channel"
        exit 1
    fi
    
    # =============================================
    # CANAL: VUELOS
    # =============================================
    print_info "Generando transacción de canal: flights-channel..."
    configtxgen -profile FlightsChannel -outputCreateChannelTx "$CHANNEL_ARTIFACTS_DIR/flights-channel.tx" -channelID flights-channel
    
    if [ $? -eq 0 ]; then
        print_success "Canal flights-channel creado"
    else
        print_error "Error al crear canal flights-channel"
        exit 1
    fi
    
    # =============================================
    # CANAL: CUMPLIMIENTO
    # =============================================
    print_info "Generando transacción de canal: compliance-channel..."
    configtxgen -profile ComplianceChannel -outputCreateChannelTx "$CHANNEL_ARTIFACTS_DIR/compliance-channel.tx" -channelID compliance-channel
    
    if [ $? -eq 0 ]; then
        print_success "Canal compliance-channel creado"
    else
        print_error "Error al crear canal compliance-channel"
        exit 1
    fi
    
    # =============================================
    # CANAL: ECONÓMICO
    # =============================================
    print_info "Generando transacción de canal: economic-channel..."
    configtxgen -profile EconomicChannel -outputCreateChannelTx "$CHANNEL_ARTIFACTS_DIR/economic-channel.tx" -channelID economic-channel
    
    if [ $? -eq 0 ]; then
        print_success "Canal economic-channel creado"
    else
        print_error "Error al crear canal economic-channel"
        exit 1
    fi
    
    # =============================================
    # CANAL: CERTIFICACIONES
    # =============================================
    print_info "Generando transacción de canal: certification-channel..."
    configtxgen -profile CertificationChannel -outputCreateChannelTx "$CHANNEL_ARTIFACTS_DIR/certification-channel.tx" -channelID certification-channel
    
    if [ $? -eq 0 ]; then
        print_success "Canal certification-channel creado"
    else
        print_error "Error al crear canal certification-channel"
        exit 1
    fi
}

# ===============================================================
# FUNCIÓN: GENERAR CONFIGURACIONES DE ANCHOR PEERS
# ===============================================================
generate_anchor_peers() {
    print_header "GENERANDO CONFIGURACIONES DE ANCHOR PEERS"
    
    export FABRIC_CFG_PATH=$PWD/config
    
    # Anchor Peers para diferentes canales
    channels=("aeronaves-channel" "maintenance-channel" "flights-channel" "compliance-channel" "economic-channel" "certification-channel")
    
    for channel in "${channels[@]}"; do
        print_info "Configurando anchor peers para $channel..."
        
        # AirlineMSP Anchor Peer
        if [[ "$channel" == "aeronaves-channel" || "$channel" == "maintenance-channel" || "$channel" == "flights-channel" || "$channel" == "compliance-channel" || "$channel" == "economic-channel" || "$channel" == "certification-channel" ]]; then
            configtxgen -profile AeronavesChannel -outputAnchorPeersUpdate "$CHANNEL_ARTIFACTS_DIR/${channel}AirlineMSPAnchors.tx" -channelID "$channel" -asOrg AirlineMSP
            print_success "Anchor peer AirlineMSP configurado para $channel"
        fi
        
        # MaintenanceMSP Anchor Peer
        if [[ "$channel" == "aeronaves-channel" || "$channel" == "maintenance-channel" || "$channel" == "compliance-channel" || "$channel" == "economic-channel" || "$channel" == "certification-channel" ]]; then
            configtxgen -profile MaintenanceChannel -outputAnchorPeersUpdate "$CHANNEL_ARTIFACTS_DIR/${channel}MaintenanceMSPAnchors.tx" -channelID "$channel" -asOrg MaintenanceMSP
            print_success "Anchor peer MaintenanceMSP configurado para $channel"
        fi
        
        # RegulatorMSP Anchor Peer
        if [[ "$channel" == "aeronaves-channel" || "$channel" == "maintenance-channel" || "$channel" == "flights-channel" || "$channel" == "compliance-channel" || "$channel" == "certification-channel" ]]; then
            configtxgen -profile ComplianceChannel -outputAnchorPeersUpdate "$CHANNEL_ARTIFACTS_DIR/${channel}RegulatorMSPAnchors.tx" -channelID "$channel" -asOrg RegulatorMSP
            print_success "Anchor peer RegulatorMSP configurado para $channel"
        fi
    done
}

# ===============================================================
# FUNCIÓN: CREAR ARCHIVO .ENV
# ===============================================================
create_env_file() {
    print_header "CREANDO ARCHIVO DE CONFIGURACIÓN (.env)"
    
    cat << EOF > .env
# ===============================================================
# CONFIGURACIÓN AMBIENTE - SISTEMA AERONÁUTICO BLOCKCHAIN
# ===============================================================

# Red Hyperledger Fabric
FABRIC_CFG_PATH=./config
COMPOSE_PROJECT_NAME=aeronautico
CORE_PEER_TLS_ENABLED=true
CORE_PEER_LOCALMSPID=AirlineMSP
CORE_PEER_TLS_ROOTCERT_FILE=crypto-config/peerOrganizations/airline.com/peers/peer0.airline.com/tls/ca.crt
CORE_PEER_MSPCONFIGPATH=crypto-config/peerOrganizations/airline.com/users/Admin@airline.com/msp
CORE_PEER_ADDRESS=peer0.airline.com:7051

# Base de Datos
COUCHDB_USER=admin
COUCHDB_PASSWORD=adminpw

# Configuración de Red
ORDERER_ENDPOINT=orderer.aeronautico.com:7050
ORDERER_TLS_ROOTCERT=crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer.aeronautico.com/msp/tlscacerts/tlsca.aeronautico.com-cert.pem

# Canales
AERONAVES_CHANNEL=aeronaves-channel
MAINTENANCE_CHANNEL=maintenance-channel
FLIGHTS_CHANNEL=flights-channel
COMPLIANCE_CHANNEL=compliance-channel
ECONOMIC_CHANNEL=economic-channel
CERTIFICATION_CHANNEL=certification-channel

# Logging
LOG_LEVEL=INFO
FABRIC_LOGGING_SPEC=INFO

# Fecha de configuración
SETUP_DATE=$(date '+%Y-%m-%d %H:%M:%S')
SETUP_VERSION=2.0.0
EOF

    print_success "Archivo .env creado exitosamente"
}

# ===============================================================
# FUNCIÓN: VALIDAR CONFIGURACIÓN
# ===============================================================
validate_configuration() {
    print_header "VALIDANDO CONFIGURACIÓN"
    
    # Verificar artefactos generados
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
        if [ -f "$CHANNEL_ARTIFACTS_DIR/$artifact" ]; then
            size=$(stat -f%z "$CHANNEL_ARTIFACTS_DIR/$artifact" 2>/dev/null || stat -c%s "$CHANNEL_ARTIFACTS_DIR/$artifact" 2>/dev/null)
            print_success "$artifact generado (${size} bytes)"
        else
            print_error "$artifact no encontrado"
            exit 1
        fi
    done
    
    # Verificar estructura de crypto-config
    if [ -d "$CRYPTO_CONFIG_DIR/ordererOrganizations/aeronautico.com" ]; then
        print_success "Material criptográfico de orderers verificado"
    else
        print_error "Material criptográfico de orderers faltante"
        exit 1
    fi
    
    organizations=("airline.com" "maintenance.com" "regulator.gov")
    for org in "${organizations[@]}"; do
        if [ -d "$CRYPTO_CONFIG_DIR/peerOrganizations/$org" ]; then
            print_success "Material criptográfico de $org verificado"
        else
            print_error "Material criptográfico de $org faltante"
            exit 1
        fi
    done
    
    # Verificar archivo .env
    if [ -f ".env" ]; then
        print_success "Archivo .env creado y verificado"
    else
        print_error "Archivo .env faltante"
        exit 1
    fi
}

# ===============================================================
# FUNCIÓN: MOSTRAR RESUMEN
# ===============================================================
show_summary() {
    print_header "RESUMEN DE CONFIGURACIÓN COMPLETADA"
    
    echo -e "${GREEN}"
    echo "🎉 CONFIGURACIÓN COMPLETADA EXITOSAMENTE!"
    echo ""
    echo "📊 Componentes configurados:"
    echo "   • 3 Orderers (consenso Raft)"
    echo "   • 6 Peers (2 por organización)"
    echo "   • 6 Canales especializados"
    echo "   • 6 Bases de datos CouchDB"
    echo "   • Material criptográfico completo"
    echo ""
    echo "📁 Estructura de archivos:"
    echo "   • crypto-config/         - Certificados y llaves"
    echo "   • channel-artifacts/     - Artefactos de canal"
    echo "   • config/configtx.yaml   - Configuración de red"
    echo "   • .env                   - Variables de entorno"
    echo ""
    echo "🚀 Próximos pasos:"
    echo "   1. Ejecutar: ./scripts/deploy-network.sh"
    echo "   2. Instalar contratos: ./scripts/deploy-chaincodes.sh"
    echo "   3. Iniciar backend: cd backend && npm start"
    echo "   4. Abrir dashboard: http://localhost:3000"
    echo -e "${NC}"
}

# ===============================================================
# FUNCIÓN PRINCIPAL
# ===============================================================
main() {
    echo -e "${BLUE}"
    echo "🛩️  SISTEMA BLOCKCHAIN AERONÁUTICO - HYPERLEDGER FABRIC"
    echo "   Configuración Automática de Red"
    echo "   Versión 2.0.0"
    echo -e "${NC}"
    echo ""
    
    # Ejecutar todas las funciones
    check_prerequisites
    clean_previous_setup
    generate_crypto_material
    generate_channel_artifacts
    generate_anchor_peers
    create_env_file
    validate_configuration
    show_summary
    
    print_success "¡Configuración completada! La red está lista para ser desplegada."
    echo ""
}

# ===============================================================
# EJECUCIÓN DEL SCRIPT
# ===============================================================
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
