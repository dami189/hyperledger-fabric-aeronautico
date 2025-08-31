#!/bin/bash
# scripts/create-channels.sh

set -e

# Variables globales
# Variables globales
export FABRIC_CFG_PATH=$PWD/config
export PATH=$PWD/bin:$PATH
ORDERER_CA=$PWD/crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer.aeronautico.com/msp/tlscacerts/tlsca.aeronautico.com-cert.pem

echo "📡 Creando y configurando canales..."

# Función para configurar entorno de peer
# Función para configurar entorno de peer
set_globals() {
    local ORG=$1
    local PEER=$2
    
    case $ORG in
        1)
            CORE_PEER_LOCALMSPID="AirlineMSP"
            CORE_PEER_TLS_ROOTCERT_FILE=$PWD/crypto-config/peerOrganizations/airline.com/peers/peer${PEER}.airline.com/tls/ca.crt
            CORE_PEER_MSPCONFIGPATH=$PWD/crypto-config/peerOrganizations/airline.com/users/Admin@airline.com/msp
            if [ $PEER -eq 0 ]; then
                CORE_PEER_ADDRESS=peer0.airline.com:7051
            else
                CORE_PEER_ADDRESS=peer1.airline.com:8051
            fi
            ;;
        2)
            CORE_PEER_LOCALMSPID="MaintenanceMSP"
            CORE_PEER_TLS_ROOTCERT_FILE=$PWD/crypto-config/peerOrganizations/maintenance.com/peers/peer${PEER}.maintenance.com/tls/ca.crt
            CORE_PEER_MSPCONFIGPATH=$PWD/crypto-config/peerOrganizations/maintenance.com/users/Admin@maintenance.com/msp
            if [ $PEER -eq 0 ]; then
                CORE_PEER_ADDRESS=peer0.maintenance.com:11051
            else
                CORE_PEER_ADDRESS=peer1.maintenance.com:12051
            fi
            ;;
        3)
            CORE_PEER_LOCALMSPID="RegulatorMSP"
            CORE_PEER_TLS_ROOTCERT_FILE=$PWD/crypto-config/peerOrganizations/regulator.gov/peers/peer${PEER}.regulator.gov/tls/ca.crt
            CORE_PEER_MSPCONFIGPATH=$PWD/crypto-config/peerOrganizations/regulator.gov/users/Admin@regulator.gov/msp
            if [ $PEER -eq 0 ]; then
                CORE_PEER_ADDRESS=peer0.regulator.gov:13051
            else
                CORE_PEER_ADDRESS=peer1.regulator.gov:14051
            fi
            ;;
    esac
    
    export CORE_PEER_LOCALMSPID
    export CORE_PEER_TLS_ROOTCERT_FILE
    export CORE_PEER_MSPCONFIGPATH
    export CORE_PEER_ADDRESS
    export CORE_PEER_TLS_ENABLED=true
    export FABRIC_CFG_PATH=$PWD/config
}
    

# Función para crear canal
create_channel() {
    local CHANNEL_NAME=$1
    local CHANNEL_TX=$2
    
    echo "📡 Creando canal: $CHANNEL_NAME"
    set_globals 1 0
    peer channel create -o orderer.aeronautico.com:7050 -c $CHANNEL_NAME -f ./channel-artifacts/$CHANNEL_TX --outputBlock ./channel-artifacts/$CHANNEL_NAME.block --tls --cafile $ORDERER_CA
}

# Función para unir peer a canal
join_channel() {
    local ORG=$1
    local PEER=$2
    local CHANNEL_NAME=$3
    
    echo "🔗 Uniendo ${ORG}.${PEER} al canal $CHANNEL_NAME"
    set_globals $ORG $PEER
    peer channel join -b ./channel-artifacts/$CHANNEL_NAME.block
}

# Función para actualizar anchor peers
update_anchor_peers() {
    local ORG=$1
    local CHANNEL_NAME=$2
    local ANCHOR_TX=$3
    
    echo "⚓ Actualizando anchor peers para $ORG en $CHANNEL_NAME"
    set_globals $ORG 0
    peer channel update -o orderer.aeronautico.com:7050 -c $CHANNEL_NAME -f ./channel-artifacts/$ANCHOR_TX --tls --cafile $ORDERER_CA

}

# Crear canal aeronaves
# create_channel "aeronaves-channel" "aeronaves-channel.tx"

# Unir todos los peers al canal aeronaves  
# join_channel 1 0 "aeronaves-channel"
# join_channel 1 1 "aeronaves-channel"
# join_channel 2 0 "aeronaves-channel"
# join_channel 2 1 "aeronaves-channel" 
# join_channel 3 0 "aeronaves-channel"
# join_channel 3 1 "aeronaves-channel"

# Actualizar anchor peers para canal aeronaves
# update_anchor_peers 1 "aeronaves-channel" "AirlineMSPanchors.tx"
# update_anchor_peers 2 "aeronaves-channel" "MaintenanceMSPanchors.tx"
# update_anchor_peers 3 "aeronaves-channel" "RegulatorMSPanchors.tx"

# Crear canal mantenimiento
# create_channel "maintenance-channel" "maintenance-channel.tx"

# Unir peers relevantes al canal mantenimiento
# join_channel 1 0 "maintenance-channel"
# join_channel 1 1 "maintenance-channel"
# join_channel 2 0 "maintenance-channel"
# join_channel 2 1 "maintenance-channel"

# Actualizar anchor peers para canal mantenimiento
# update_anchor_peers 1 "maintenance-channel" "MaintenanceAirlineMSPanchors.tx"
# update_anchor_peers 2 "maintenance-channel" "MaintenanceMaintenanceMSPanchors.tx"

# Crear canal vuelos
# create_channel "flights-channel" "flights-channel.tx"

# Unir peers relevantes al canal vuelos
# join_channel 1 0 "flights-channel"
# join_channel 1 1 "flights-channel"
# join_channel 3 0 "flights-channel"
# join_channel 3 1 "flights-channel"

# Actualizar anchor peers para canal vuelos
# update_anchor_peers 1 "flights-channel" "FlightsAirlineMSPanchors.tx"
# update_anchor_peers 3 "flights-channel" "FlightsRegulatorMSPanchors.tx"

# Crear canal cumplimiento
# create_channel "compliance-channel" "compliance-channel.tx"

# Unir peers relevantes al canal cumplimiento
# join_channel 2 0 "compliance-channel"
# join_channel 2 1 "compliance-channel"
# join_channel 3 0 "compliance-channel"
# join_channel 3 1 "compliance-channel"

# Actualizar anchor peers para canal cumplimiento
# update_anchor_peers 2 "compliance-channel" "ComplianceMaintenanceMSPanchors.tx"
# update_anchor_peers 3 "compliance-channel" "ComplianceRegulatorMSPanchors.tx"

# Crear canal económico
create_channel "economic-channel" "economic-channel.tx"

# Unir peers relevantes al canal económico
join_channel 1 0 "economic-channel"
join_channel 1 1 "economic-channel"

# Actualizar anchor peers para canal económico
update_anchor_peers 1 "economic-channel" "EconomicAirlineMSPanchors.tx"

# Crear canal certificaciones
create_channel "certification-channel" "certification-channel.tx"

# Unir peers relevantes al canal certificaciones
join_channel 2 0 "certification-channel"
join_channel 2 1 "certification-channel"
join_channel 3 0 "certification-channel"
join_channel 3 1 "certification-channel"

# Actualizar anchor peers para canal certificaciones
update_anchor_peers 2 "certification-channel" "CertificationMaintenanceMSPanchors.tx"
update_anchor_peers 3 "certification-channel" "CertificationRegulatorMSPanchors.tx"

echo "✅ Todos los canales creados y configurados exitosamente"

# Listar canales por peer para verificación
echo "📋 Verificando canales creados:"
set_globals 1 0
echo "Airline peer0:"
peer channel list

set_globals 2 0  
echo "Maintenance peer0:"
peer channel list

set_globals 3 0
echo "Regulator peer0:"
peer channel list
