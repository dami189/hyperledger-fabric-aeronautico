#!/bin/bash
# scripts/deploy-network.sh

set -e

# Configuración

export FABRIC_CFG_PATH=$PWD/config
export PATH=$PWD/bin:$PATH


echo "🚀 Desplegando Red Hyperledger Fabric Aeronáutico..."

# Limpiar red previa si existe
echo "🧹 Limpiando red previa..."
./scripts/cleanup.sh || true

# Generar material criptográfico
echo "🔐 Generando material criptográfico..."
cryptogen generate --config=./crypto-config.yaml --output="crypto-config"

# Verificar generación
if [ ! -d "crypto-config" ]; then
    echo "❌ Error generando certificados"
    exit 1
fi

# Crear directorio para artefactos de canal
mkdir -p channel-artifacts

# Generar bloque génesis
echo "⛓️ Generando bloque génesis..."
configtxgen -profile AeronauticoOrdererGenesis -channelID system-channel -outputBlock ./channel-artifacts/genesis.block

# Generar transacciones de canal
echo "📡 Generando configuraciones de canales..."

# Canal aeronaves
configtxgen -profile AeronavesChannel -outputCreateChannelTx ./channel-artifacts/aeronaves-channel.tx -channelID aeronaves-channel
configtxgen -profile AeronavesChannel -outputAnchorPeersUpdate ./channel-artifacts/AirlineMSPanchors.tx -channelID aeronaves-channel -asOrg AirlineMSP
configtxgen -profile AeronavesChannel -outputAnchorPeersUpdate ./channel-artifacts/MaintenanceMSPanchors.tx -channelID aeronaves-channel -asOrg MaintenanceMSP
configtxgen -profile AeronavesChannel -outputAnchorPeersUpdate ./channel-artifacts/RegulatorMSPanchors.tx -channelID aeronaves-channel -asOrg RegulatorMSP

# Canal mantenimiento
configtxgen -profile MaintenanceChannel -outputCreateChannelTx ./channel-artifacts/maintenance-channel.tx -channelID maintenance-channel
configtxgen -profile MaintenanceChannel -outputAnchorPeersUpdate ./channel-artifacts/MaintenanceAirlineMSPanchors.tx -channelID maintenance-channel -asOrg AirlineMSP
configtxgen -profile MaintenanceChannel -outputAnchorPeersUpdate ./channel-artifacts/MaintenanceMaintenanceMSPanchors.tx -channelID maintenance-channel -asOrg MaintenanceMSP

# Canal vuelos
configtxgen -profile FlightsChannel -outputCreateChannelTx ./channel-artifacts/flights-channel.tx -channelID flights-channel
configtxgen -profile FlightsChannel -outputAnchorPeersUpdate ./channel-artifacts/FlightsAirlineMSPanchors.tx -channelID flights-channel -asOrg AirlineMSP
configtxgen -profile FlightsChannel -outputAnchorPeersUpdate ./channel-artifacts/FlightsRegulatorMSPanchors.tx -channelID flights-channel -asOrg RegulatorMSP

# Canal cumplimiento
configtxgen -profile ComplianceChannel -outputCreateChannelTx ./channel-artifacts/compliance-channel.tx -channelID compliance-channel
configtxgen -profile ComplianceChannel -outputAnchorPeersUpdate ./channel-artifacts/ComplianceMaintenanceMSPanchors.tx -channelID compliance-channel -asOrg MaintenanceMSP
configtxgen -profile ComplianceChannel -outputAnchorPeersUpdate ./channel-artifacts/ComplianceRegulatorMSPanchors.tx -channelID compliance-channel -asOrg RegulatorMSP

# Canal económico
configtxgen -profile EconomicChannel -outputCreateChannelTx ./channel-artifacts/economic-channel.tx -channelID economic-channel
configtxgen -profile EconomicChannel -outputAnchorPeersUpdate ./channel-artifacts/EconomicAirlineMSPanchors.tx -channelID economic-channel -asOrg AirlineMSP

# Canal certificaciones
configtxgen -profile CertificationChannel -outputCreateChannelTx ./channel-artifacts/certification-channel.tx -channelID certification-channel
configtxgen -profile CertificationChannel -outputAnchorPeersUpdate ./channel-artifacts/CertificationRegulatorMSPanchors.tx -channelID certification-channel -asOrg RegulatorMSP
configtxgen -profile CertificationChannel -outputAnchorPeersUpdate ./channel-artifacts/CertificationMaintenanceMSPanchors.tx -channelID certification-channel -asOrg MaintenanceMSP

# Levantar la red
echo "🐳 Iniciando contenedores Docker..."
docker-compose -f docker-compose-network-arm.yaml up -d

# Esperar que los contenedores estén listos
echo "⏳ Esperando que los contenedores estén listos..."
sleep 60

# Verificar que todos los contenedores están corriendo
echo "🔍 Verificando estado de contenedores..."
if ! docker ps | grep -q "orderer.aeronautico.com"; then
    echo "❌ Orderer no está corriendo"
    exit 1
fi

if ! docker ps | grep -q "peer0.airline.com"; then
    echo "❌ Peer Airline no está corriendo"  
    exit 1
fi

if ! docker ps | grep -q "peer0.maintenance.com"; then
    echo "❌ Peer Maintenance no está corriendo"
    exit 1
fi

if ! docker ps | grep -q "peer0.regulator.gov"; then
    echo "❌ Peer Regulator no está corriendo"
    exit 1
fi

echo "✅ Todos los contenedores están corriendo"

# Crear canales
echo "📡 Creando y configurando canales..."
./scripts/create-channels.sh

echo "✅ Red Hyperledger Fabric desplegada exitosamente"
echo ""
echo "📊 Resumen del despliegue:"
echo "- 🏢 Organizaciones: 3 (Airline, Maintenance, Regulator)"
echo "- 🔗 Orderers: 3 (consenso Raft)"
echo "- 👥 Peers: 6 (2 por organización)"
echo "- 📡 Canales: 6 canales especializados"
echo "- 💾 Base de datos: CouchDB"
