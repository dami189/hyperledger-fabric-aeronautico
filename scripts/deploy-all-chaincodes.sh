#!/bin/bash
# scripts/deploy-all-chaincodes.sh

set -e

# Configuración
FABRIC_CFG_PATH=$PWD/config
PATH=$PWD/bin:$PATH
ORDERER_CA=$PWD/crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer.aeronautico.com/msp/tlscacerts/tlsca.aeronautico.com-cert.pem

echo "🚀 Desplegando todos los contratos inteligentes..."

# Colors para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Verificar que la red esté corriendo
echo "🔍 Verificando que la red Hyperledger Fabric esté activa..."
if ! docker ps | grep -q "orderer.aeronautico.com"; then
    echo -e "${RED}❌ La red Hyperledger Fabric no está corriendo${NC}"
    echo "Por favor, ejecuta primero: ./scripts/deploy-network.sh"
    exit 1
fi

if ! docker ps | grep -q "peer0.airline.com"; then
    echo -e "${RED}❌ Los peers no están corriendo${NC}"
    echo "Por favor, ejecuta primero: ./scripts/deploy-network.sh"
    exit 1
fi

echo -e "${GREEN}✅ Red Hyperledger Fabric está activa${NC}"

# Configurar entorno para organización Airline
set_globals_airline() {
    export CORE_PEER_LOCALMSPID="AirlineMSP"
    export CORE_PEER_TLS_ROOTCERT_FILE=$PWD/crypto-config/peerOrganizations/airline.com/peers/peer0.airline.com/tls/ca.crt
    export CORE_PEER_MSPCONFIGPATH=$PWD/crypto-config/peerOrganizations/airline.com/users/Admin@airline.com/msp
    export CORE_PEER_ADDRESS=localhost:7051
    export CORE_PEER_TLS_ENABLED=true
}

# Configurar entorno para organización Maintenance
set_globals_maintenance() {
    export CORE_PEER_LOCALMSPID="MaintenanceMSP"
    export CORE_PEER_TLS_ROOTCERT_FILE=$PWD/crypto-config/peerOrganizations/maintenance.com/peers/peer0.maintenance.com/tls/ca.crt
    export CORE_PEER_MSPCONFIGPATH=$PWD/crypto-config/peerOrganizations/maintenance.com/users/Admin@maintenance.com/msp
    export CORE_PEER_ADDRESS=localhost:11051
    export CORE_PEER_TLS_ENABLED=true
}

# Configurar entorno para organización Regulator
set_globals_regulator() {
    export CORE_PEER_LOCALMSPID="RegulatorMSP"
    export CORE_PEER_TLS_ROOTCERT_FILE=$PWD/crypto-config/peerOrganizations/regulator.gov/peers/peer0.regulator.gov/tls/ca.crt
    export CORE_PEER_MSPCONFIGPATH=$PWD/crypto-config/peerOrganizations/regulator.gov/users/Admin@regulator.gov/msp
    export CORE_PEER_ADDRESS=localhost:13051
    export CORE_PEER_TLS_ENABLED=true
}

# Función para instalar y desplegar chaincode
deploy_chaincode() {
    local CHAINCODE_NAME=$1
    local CHAINCODE_PATH=$2
    local CHANNEL_NAME=$3
    local VERSION=$4
    local SEQUENCE=$5
    local POLICY=$6
    
    echo ""
    echo -e "${BLUE}📦 Desplegando chaincode: $CHAINCODE_NAME en canal $CHANNEL_NAME${NC}"
    echo "=================================================="
    
    # Limpiar archivos previos
    rm -f ${CHAINCODE_NAME}.tar.gz
    
    # Empaquetar chaincode
    echo "📦 Empaquetando chaincode..."
    peer lifecycle chaincode package ${CHAINCODE_NAME}.tar.gz --path $CHAINCODE_PATH --lang node --label ${CHAINCODE_NAME}_${VERSION}
    
    if [ ! -f "${CHAINCODE_NAME}.tar.gz" ]; then
        echo -e "${RED}❌ Error empaquetando chaincode $CHAINCODE_NAME${NC}"
        return 1
    fi
    
    echo -e "${GREEN}✅ Chaincode empaquetado: ${CHAINCODE_NAME}.tar.gz${NC}"
    
    # Instalar en peers según el canal
    echo "🔧 Instalando en peers..."
    
    case $CHANNEL_NAME in
        "aeronaves-channel")
            echo "  Instalando en AirlineMSP..."
            set_globals_airline
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            
            echo "  Instalando en MaintenanceMSP..."
            set_globals_maintenance  
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            
            echo "  Instalando en RegulatorMSP..."
            set_globals_regulator
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            ;;
        "maintenance-channel")
            echo "  Instalando en AirlineMSP..."
            set_globals_airline
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            
            echo "  Instalando en MaintenanceMSP..."
            set_globals_maintenance
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            ;;
        "flights-channel")
            echo "  Instalando en AirlineMSP..."
            set_globals_airline
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            
            echo "  Instalando en RegulatorMSP..."
            set_globals_regulator
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            ;;
        "compliance-channel")
            echo "  Instalando en MaintenanceMSP..."
            set_globals_maintenance
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            
            echo "  Instalando en RegulatorMSP..."
            set_globals_regulator
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            ;;
        "economic-channel")
            echo "  Instalando en AirlineMSP..."
            set_globals_airline
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            ;;
        "certification-channel")
            echo "  Instalando en MaintenanceMSP..."
            set_globals_maintenance
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            
            echo "  Instalando en RegulatorMSP..."
            set_globals_regulator
            peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz
            ;;
    esac
    
    # Obtener package ID
    echo "🔍 Obteniendo Package ID..."
    set_globals_airline
    PACKAGE_ID=$(peer lifecycle chaincode queryinstalled --output json | jq -r ".installed_chaincodes[] | select(.label==\"${CHAINCODE_NAME}_${VERSION}\") | .package_id" 2>/dev/null || echo "")
    
    if [ -z "$PACKAGE_ID" ]; then
        echo -e "${RED}❌ No se pudo obtener package ID para $CHAINCODE_NAME${NC}"
        return 1
    fi
    
    echo -e "${GREEN}📋 Package ID obtenido: $PACKAGE_ID${NC}"
    
    # Aprobar para cada organización relevante
    echo "✅ Aprobando chaincode para organizaciones..."
    
    case $CHANNEL_NAME in
        "aeronaves-channel")
            echo "  Aprobando para AirlineMSP..."
            set_globals_airline
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            
            echo "  Aprobando para MaintenanceMSP..."
            set_globals_maintenance
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            
            echo "  Aprobando para RegulatorMSP..."
            set_globals_regulator
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            ;;
        "maintenance-channel")
            echo "  Aprobando para AirlineMSP..."
            set_globals_airline
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            
            echo "  Aprobando para MaintenanceMSP..."
            set_globals_maintenance
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            ;;
        "flights-channel")
            echo "  Aprobando para AirlineMSP..."
            set_globals_airline
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            
            echo "  Aprobando para RegulatorMSP..."
            set_globals_regulator
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            ;;
        "compliance-channel")
            echo "  Aprobando para MaintenanceMSP..."
            set_globals_maintenance
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            
            echo "  Aprobando para RegulatorMSP..."
            set_globals_regulator
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            ;;
        "economic-channel")
            echo "  Aprobando para AirlineMSP..."
            set_globals_airline
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            ;;
        "certification-channel")
            echo "  Aprobando para MaintenanceMSP..."
            set_globals_maintenance
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            
            echo "  Aprobando para RegulatorMSP..."
            set_globals_regulator
            peer lifecycle chaincode approveformyorg -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --package-id $PACKAGE_ID --sequence $SEQUENCE --signature-policy "$POLICY"
            ;;
    esac
    
    # Verificar readiness
    echo "🔍 Verificando readiness para commit..."
    set_globals_airline
    peer lifecycle chaincode checkcommitreadiness --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --sequence $SEQUENCE --signature-policy "$POLICY" --output json
    
    # Commit chaincode
    echo "✅ Haciendo commit del chaincode..."
    
    case $CHANNEL_NAME in
        "aeronaves-channel")
            peer lifecycle chaincode commit -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --sequence $SEQUENCE --signature-policy "$POLICY" --peerAddresses localhost:7051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/airline.com/peers/peer0.airline.com/tls/ca.crt --peerAddresses localhost:11051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/maintenance.com/peers/peer0.maintenance.com/tls/ca.crt --peerAddresses localhost:13051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/regulator.gov/peers/peer0.regulator.gov/tls/ca.crt
            ;;
        "maintenance-channel")
            peer lifecycle chaincode commit -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --sequence $SEQUENCE --signature-policy "$POLICY" --peerAddresses localhost:7051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/airline.com/peers/peer0.airline.com/tls/ca.crt --peerAddresses localhost:11051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/maintenance.com/peers/peer0.maintenance.com/tls/ca.crt
            ;;
        "flights-channel")
            peer lifecycle chaincode commit -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --sequence $SEQUENCE --signature-policy "$POLICY" --peerAddresses localhost:7051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/airline.com/peers/peer0.airline.com/tls/ca.crt --peerAddresses localhost:13051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/regulator.gov/peers/peer0.regulator.gov/tls/ca.crt
            ;;
        "compliance-channel")
            peer lifecycle chaincode commit -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --sequence $SEQUENCE --signature-policy "$POLICY" --peerAddresses localhost:11051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/maintenance.com/peers/peer0.maintenance.com/tls/ca.crt --peerAddresses localhost:13051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/regulator.gov/peers/peer0.regulator.gov/tls/ca.crt
            ;;
        "economic-channel")
            peer lifecycle chaincode commit -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --sequence $SEQUENCE --signature-policy "$POLICY" --peerAddresses localhost:7051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/airline.com/peers/peer0.airline.com/tls/ca.crt
            ;;
        "certification-channel")
            peer lifecycle chaincode commit -o localhost:7050 --ordererTLSHostnameOverride orderer.aeronautico.com --tls --cafile $ORDERER_CA --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version $VERSION --sequence $SEQUENCE --signature-policy "$POLICY" --peerAddresses localhost:11051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/maintenance.com/peers/peer0.maintenance.com/tls/ca.crt --peerAddresses localhost:13051 --tlsRootCertFiles $PWD/crypto-config/peerOrganizations/regulator.gov/peers/peer0.regulator.gov/tls/ca.crt
            ;;
    esac
    
    # Verificar commit
    echo "🔍 Verificando commit del chaincode..."
    peer lifecycle chaincode querycommitted --channelID $CHANNEL_NAME --name $CHAINCODE_NAME
    
    echo -e "${GREEN}✅ Chaincode $CHAINCODE_NAME desplegado exitosamente en $CHANNEL_NAME${NC}"
}

# Aquí continuará la lista de despliegues...
echo ""
echo "🎯 Comenzando despliegue de todos los contratos inteligentes..."

# NOTA: Primero necesitamos crear los contratos reales antes de desplegarlos
echo -e "${YELLOW}📝 NOTA: Asegúrate de que todos los contratos estén implementados antes de ejecutar este script${NC}"
echo -e "${YELLOW}Los archivos index.js de cada contrato deben existir en sus respectivos directorios${NC}"

echo ""
echo -e "${GREEN}✅ Script de despliegue configurado${NC}"
echo "Para desplegar los contratos, ejecuta este script después de implementar todos los contratos individuales"
