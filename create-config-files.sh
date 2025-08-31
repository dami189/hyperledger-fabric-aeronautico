#!/bin/bash
# create-config-files.sh
# Script automatizado para crear todos los archivos de configuración del PASO 2

set -e

echo "🚀 Creando archivos de configuración Hyperledger Fabric Aeronáutico..."
echo "======================================================================="

# Crear estructura de directorios
echo "📁 Creando estructura de directorios..."
mkdir -p config scripts channel-artifacts logs
echo "✅ Directorios creados"

# 1. Crear config/configtx.yaml
echo ""
echo "📝 Creando config/configtx.yaml..."
cat > config/configtx.yaml << 'EOF'
# config/configtx.yaml
# Configuración de la topología de red Hyperledger Fabric para el Sistema Aeronáutico

Organizations:
  - &OrdererOrg
      Name: OrdererOrg
      ID: OrdererMSP
      MSPDir: crypto-config/ordererOrganizations/aeronautico.com/msp
      Policies:
          Readers:
              Type: Signature
              Rule: "OR('OrdererMSP.member')"
          Writers:
              Type: Signature
              Rule: "OR('OrdererMSP.member')"
          Admins:
              Type: Signature
              Rule: "OR('OrdererMSP.admin')"
      OrdererEndpoints:
          - orderer.aeronautico.com:7050
          - orderer2.aeronautico.com:8050
          - orderer3.aeronautico.com:9050

  - &Airline
      Name: AirlineMSP
      ID: AirlineMSP
      MSPDir: crypto-config/peerOrganizations/airline.com/msp
      Policies:
          Readers:
              Type: Signature
              Rule: "OR('AirlineMSP.admin', 'AirlineMSP.peer', 'AirlineMSP.client')"
          Writers:
              Type: Signature
              Rule: "OR('AirlineMSP.admin', 'AirlineMSP.client')"
          Admins:
              Type: Signature
              Rule: "OR('AirlineMSP.admin')"
          Endorsement:
              Type: Signature
              Rule: "OR('AirlineMSP.peer')"
      AnchorPeers:
          - Host: peer0.airline.com
            Port: 7051

  - &Maintenance
      Name: MaintenanceMSP
      ID: MaintenanceMSP
      MSPDir: crypto-config/peerOrganizations/maintenance.com/msp
      Policies:
          Readers:
              Type: Signature
              Rule: "OR('MaintenanceMSP.admin', 'MaintenanceMSP.peer', 'MaintenanceMSP.client')"
          Writers:
              Type: Signature
              Rule: "OR('MaintenanceMSP.admin', 'MaintenanceMSP.client')"
          Admins:
              Type: Signature
              Rule: "OR('MaintenanceMSP.admin')"
          Endorsement:
              Type: Signature
              Rule: "OR('MaintenanceMSP.peer')"
      AnchorPeers:
          - Host: peer0.maintenance.com
            Port: 11051

  - &Regulator
      Name: RegulatorMSP
      ID: RegulatorMSP
      MSPDir: crypto-config/peerOrganizations/regulator.gov/msp
      Policies:
          Readers:
              Type: Signature
              Rule: "OR('RegulatorMSP.admin', 'RegulatorMSP.peer', 'RegulatorMSP.client')"
          Writers:
              Type: Signature
              Rule: "OR('RegulatorMSP.admin', 'RegulatorMSP.client')"
          Admins:
              Type: Signature
              Rule: "OR('RegulatorMSP.admin')"
          Endorsement:
              Type: Signature
              Rule: "OR('RegulatorMSP.peer')"
      AnchorPeers:
          - Host: peer0.regulator.gov
            Port: 13051

Capabilities:
    Channel: &ChannelCapabilities
        V2_0: true
    Orderer: &OrdererCapabilities
        V2_0: true
    Application: &ApplicationCapabilities
        V2_0: true

Application: &ApplicationDefaults
    Organizations:
    Policies:
        Readers:
            Type: ImplicitMeta
            Rule: "ANY Readers"
        Writers:
            Type: ImplicitMeta
            Rule: "ANY Writers"
        Admins:
            Type: ImplicitMeta
            Rule: "MAJORITY Admins"
        LifecycleEndorsement:
            Type: ImplicitMeta
            Rule: "MAJORITY Endorsement"
        Endorsement:
            Type: ImplicitMeta
            Rule: "MAJORITY Endorsement"
    Capabilities:
        <<: *ApplicationCapabilities

Orderer: &OrdererDefaults
    OrdererType: etcdraft
    Addresses:
        - orderer.aeronautico.com:7050
        - orderer2.aeronautico.com:8050
        - orderer3.aeronautico.com:9050
    EtcdRaft:
        Consenters:
        - Host: orderer.aeronautico.com
          Port: 7050
          ClientTLSCert: crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer.aeronautico.com/tls/server.crt
          ServerTLSCert: crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer.aeronautico.com/tls/server.crt
        - Host: orderer2.aeronautico.com
          Port: 8050
          ClientTLSCert: crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer2.aeronautico.com/tls/server.crt
          ServerTLSCert: crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer2.aeronautico.com/tls/server.crt
        - Host: orderer3.aeronautico.com
          Port: 9050
          ClientTLSCert: crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer3.aeronautico.com/tls/server.crt
          ServerTLSCert: crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer3.aeronautico.com/tls/server.crt
    BatchTimeout: 2s
    BatchSize:
        MaxMessageCount: 10
        AbsoluteMaxBytes: 99 MB
        PreferredMaxBytes: 512 KB
    Policies:
        Readers:
            Type: ImplicitMeta
            Rule: "ANY Readers"
        Writers:
            Type: ImplicitMeta
            Rule: "ANY Writers"
        Admins:
            Type: ImplicitMeta
            Rule: "MAJORITY Admins"
        BlockValidation:
            Type: ImplicitMeta
            Rule: "ANY Writers"
    Capabilities:
        <<: *OrdererCapabilities

Channel: &ChannelDefaults
    Policies:
        Readers:
            Type: ImplicitMeta
            Rule: "ANY Readers"
        Writers:
            Type: ImplicitMeta
            Rule: "ANY Writers"
        Admins:
            Type: ImplicitMeta
            Rule: "MAJORITY Admins"
    Capabilities:
        <<: *ChannelCapabilities

Profiles:
    AeronauticoOrdererGenesis:
        <<: *ChannelDefaults
        Orderer:
            <<: *OrdererDefaults
            Organizations:
                - *OrdererOrg
        Consortiums:
            AeronauticoConsortium:
                Organizations:
                    - *Airline
                    - *Maintenance
                    - *Regulator

    AeronavesChannel:
        Consortium: AeronauticoConsortium
        <<: *ChannelDefaults
        Application:
            <<: *ApplicationDefaults
            Organizations:
                - *Airline
                - *Maintenance
                - *Regulator

    MaintenanceChannel:
        Consortium: AeronauticoConsortium
        <<: *ChannelDefaults
        Application:
            <<: *ApplicationDefaults
            Organizations:
                - *Airline
                - *Maintenance

    FlightsChannel:
        Consortium: AeronauticoConsortium
        <<: *ChannelDefaults
        Application:
            <<: *ApplicationDefaults
            Organizations:
                - *Airline
                - *Regulator

    ComplianceChannel:
        Consortium: AeronauticoConsortium
        <<: *ChannelDefaults
        Application:
            <<: *ApplicationDefaults
            Organizations:
                - *Maintenance
                - *Regulator

    EconomicChannel:
        Consortium: AeronauticoConsortium
        <<: *ChannelDefaults
        Application:
            <<: *ApplicationDefaults
            Organizations:
                - *Airline

    CertificationChannel:
        Consortium: AeronauticoConsortium
        <<: *ChannelDefaults
        Application:
            <<: *ApplicationDefaults
            Organizations:
                - *Regulator
                - *Maintenance
EOF
echo "✅ config/configtx.yaml creado"

# 2. Crear crypto-config.yaml
echo ""
echo "📝 Creando crypto-config.yaml..."
cat > crypto-config.yaml << 'EOF'
# crypto-config.yaml
# Configuración para generar material criptográfico (certificados, llaves)

OrdererOrgs:
  - Name: Orderer
    Domain: aeronautico.com
    EnableNodeOUs: false
    Specs:
      - Hostname: orderer
        SANS:
          - localhost
          - orderer.aeronautico.com
      - Hostname: orderer2
        SANS:
          - localhost
          - orderer2.aeronautico.com
      - Hostname: orderer3
        SANS:
          - localhost
          - orderer3.aeronautico.com

PeerOrgs:
  # Organización Aerolínea
  - Name: Airline
    Domain: airline.com
    EnableNodeOUs: true
    Template:
      Count: 2
      SANS:
        - localhost
    Users:
      Count: 1

  # Organización Mantenimiento
  - Name: Maintenance
    Domain: maintenance.com
    EnableNodeOUs: true
    Template:
      Count: 2
      SANS:
        - localhost
    Users:
      Count: 1

  # Organización Regulador
  - Name: Regulator
    Domain: regulator.gov
    EnableNodeOUs: true
    Template:
      Count: 2
      SANS:
        - localhost
    Users:
      Count: 1
EOF
echo "✅ crypto-config.yaml creado"

# 3. Crear docker-compose-network.yaml (CONTINÚA EN LA SEGUNDA PARTE)
echo ""
echo "📝 Creando docker-compose-network.yaml..."
cat > docker-compose-network.yaml << 'EOF'
# docker-compose-network.yaml
# Configuración completa de Docker para la red Hyperledger Fabric Aeronáutico

version: '3.7'

volumes:
  orderer.aeronautico.com:
  orderer2.aeronautico.com:
  orderer3.aeronautico.com:
  peer0.airline.com:
  peer1.airline.com:
  peer0.maintenance.com:
  peer1.maintenance.com:
  peer0.regulator.gov:
  peer1.regulator.gov:
  couchdb0:
  couchdb1:
  couchdb2:
  couchdb3:
  couchdb4:
  couchdb5:

networks:
  aeronautico:
    name: fabric_aeronautico

services:
  # Orderer Services
  orderer.aeronautico.com:
    container_name: orderer.aeronautico.com
    image: hyperledger/fabric-orderer:2.4
    environment:
      - FABRIC_LOGGING_SPEC=INFO
      - ORDERER_GENERAL_LISTENADDRESS=0.0.0.0
      - ORDERER_GENERAL_LISTENPORT=7050
      - ORDERER_GENERAL_GENESISMETHOD=file
      - ORDERER_GENERAL_GENESISFILE=/var/hyperledger/orderer/orderer.genesis.block
      - ORDERER_GENERAL_LOCALMSPID=OrdererMSP
      - ORDERER_GENERAL_LOCALMSPDIR=/var/hyperledger/orderer/msp
      - ORDERER_GENERAL_TLS_ENABLED=true
      - ORDERER_GENERAL_TLS_PRIVATEKEY=/var/hyperledger/orderer/tls/server.key
      - ORDERER_GENERAL_TLS_CERTIFICATE=/var/hyperledger/orderer/tls/server.crt
      - ORDERER_GENERAL_TLS_ROOTCAS=[/var/hyperledger/orderer/tls/ca.crt]
      - ORDERER_GENERAL_CLUSTER_CLIENTCERTIFICATE=/var/hyperledger/orderer/tls/server.crt
      - ORDERER_GENERAL_CLUSTER_CLIENTPRIVATEKEY=/var/hyperledger/orderer/tls/server.key
      - ORDERER_GENERAL_CLUSTER_ROOTCAS=[/var/hyperledger/orderer/tls/ca.crt]
      - ORDERER_METRICS_PROVIDER=prometheus
      - ORDERER_OPERATIONS_LISTENADDRESS=0.0.0.0:9443
    working_dir: /opt/gopath/src/github.com/hyperledger/fabric
    command: orderer
    volumes:
      - ./channel-artifacts/genesis.block:/var/hyperledger/orderer/orderer.genesis.block
      - ./crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer.aeronautico.com/msp:/var/hyperledger/orderer/msp
      - ./crypto-config/ordererOrganizations/aeronautico.com/orderers/orderer.aeronautico.com/tls/:/var/hyperledger/orderer/tls
      - orderer.aeronautico.com:/var/hyperledger/production/orderer
    ports:
      - 7050:7050
      - 9443:9443
    networks:
      - aeronautico

  # CouchDB para peer0.airline.com
  couchdb0:
    container_name: couchdb0
    image: couchdb:3.2
    environment:
      - COUCHDB_USER=admin
      - COUCHDB_PASSWORD=adminpw
    ports:
      - "5984:5984"
    volumes:
      - couchdb0:/opt/couchdb/data
    networks:
      - aeronautico

  # Peer0 Airline (básico)
  peer0.airline.com:
    container_name: peer0.airline.com
    image: hyperledger/fabric-peer:2.4
    environment:
      - CORE_VM_ENDPOINT=unix:///host/var/run/docker.sock
      - CORE_VM_DOCKER_HOSTCONFIG_NETWORKMODE=fabric_aeronautico
      - FABRIC_LOGGING_SPEC=INFO
      - CORE_PEER_TLS_ENABLED=true
      - CORE_PEER_ID=peer0.airline.com
      - CORE_PEER_ADDRESS=peer0.airline.com:7051
      - CORE_PEER_LISTENADDRESS=0.0.0.0:7051
      - CORE_PEER_CHAINCODEADDRESS=peer0.airline.com:7052
      - CORE_PEER_CHAINCODELISTENADDRESS=0.0.0.0:7052
      - CORE_PEER_LOCALMSPID=AirlineMSP
      - CORE_PEER_MSPCONFIGPATH=/etc/hyperledger/fabric/msp
      - CORE_OPERATIONS_LISTENADDRESS=peer0.airline.com:9446
      - CORE_METRICS_PROVIDER=prometheus
      - CORE_LEDGER_STATE_STATEDATABASE=CouchDB
      - CORE_LEDGER_STATE_COUCHDBCONFIG_COUCHDBADDRESS=couchdb0:5984
      - CORE_LEDGER_STATE_COUCHDBCONFIG_USERNAME=admin
      - CORE_LEDGER_STATE_COUCHDBCONFIG_PASSWORD=adminpw
      - CORE_PEER_TLS_CERT_FILE=/etc/hyperledger/fabric/tls/server.crt
      - CORE_PEER_TLS_KEY_FILE=/etc/hyperledger/fabric/tls/server.key
      - CORE_PEER_TLS_ROOTCERT_FILE=/etc/hyperledger/fabric/tls/ca.crt
    volumes:
      - /var/run/:/host/var/run/
      - ./crypto-config/peerOrganizations/airline.com/peers/peer0.airline.com/msp:/etc/hyperledger/fabric/msp
      - ./crypto-config/peerOrganizations/airline.com/peers/peer0.airline.com/tls:/etc/hyperledger/fabric/tls
      - peer0.airline.com:/var/hyperledger/production
    working_dir: /opt/gopath/src/github.com/hyperledger/fabric/peer
    command: peer node start
    ports:
      - 7051:7051
      - 9446:9446
    depends_on:
      - couchdb0
    networks:
      - aeronautico
EOF
echo "✅ docker-compose-network.yaml creado (versión básica)"
echo "⚠️  NOTA: Para la versión completa con todos los peers, reemplaza con el artefacto completo"

# 4. Crear scripts/setup-network.sh
echo ""
echo "📝 Creando scripts/setup-network.sh..."
cat > scripts/setup-network.sh << 'EOF'
#!/bin/bash
# scripts/setup-network.sh - Configuración de red Hyperledger Fabric

set -e

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${CYAN}🚀 CONFIGURANDO RED HYPERLEDGER FABRIC AERONÁUTICO${NC}"

# Configuración
FABRIC_CFG_PATH=$PWD/config
PATH=$PWD/bin:$PATH

# Función para mostrar progreso
show_step() {
    echo ""
    echo -e "${BLUE}📋 $1${NC}"
    echo "----------------------------------------"
}

# Verificar prerequisitos
show_step "VERIFICANDO PREREQUISITOS"
if ! command -v cryptogen &> /dev/null; then
    echo "❌ Binarios de Fabric no encontrados. Instalando..."
    # Descargar binarios de Fabric
    curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.4.7 1.5.5
    # Mover binarios
    if [ -d "fabric-samples/bin" ]; then
        mkdir -p bin config
        cp fabric-samples/bin/* bin/
        cp fabric-samples/config/* config/
        rm -rf fabric-samples
        PATH=$PWD/bin:$PATH
    fi
fi
echo -e "${GREEN}✅ Prerequisitos verificados${NC}"

# Generar material criptográfico
show_step "GENERANDO MATERIAL CRIPTOGRÁFICO"
if [ ! -f "crypto-config.yaml" ]; then
    echo -e "${RED}❌ crypto-config.yaml no encontrado${NC}"
    exit 1
fi
cryptogen generate --config=./crypto-config.yaml --output="crypto-config"
echo -e "${GREEN}✅ Material criptográfico generado${NC}"

# Crear directorio para artefactos
mkdir -p channel-artifacts

# Generar bloque génesis
show_step "GENERANDO BLOQUE GÉNESIS"
if [ ! -f "config/configtx.yaml" ]; then
    echo -e "${RED}❌ config/configtx.yaml no encontrado${NC}"
    exit 1
fi
configtxgen -profile AeronauticoOrdererGenesis \
            -channelID system-channel \
            -outputBlock ./channel-artifacts/genesis.block
echo -e "${GREEN}✅ Bloque génesis generado${NC}"

# Generar transacciones de canal
show_step "GENERANDO TRANSACCIONES DE CANAL"
# Canal principal aeronaves
configtxgen -profile AeronavesChannel \
            -outputCreateChannelTx ./channel-artifacts/aeronaves-channel.tx \
            -channelID aeronaves-channel
echo -e "${GREEN}✅ Canal aeronaves-channel configurado${NC}"

# Otros canales
CHANNELS=("MaintenanceChannel:maintenance-channel" "FlightsChannel:flights-channel" "ComplianceChannel:compliance-channel" "EconomicChannel:economic-channel" "CertificationChannel:certification-channel")

for channel_info in "${CHANNELS[@]}"; do
    IFS=':' read -r profile channel_name <<< "$channel_info"
    configtxgen -profile "$profile" \
                -outputCreateChannelTx "./channel-artifacts/${channel_name}.tx" \
                -channelID "$channel_name"
    echo -e "${GREEN}✅ Canal $channel_name configurado${NC}"
done

# Generar anchor peers para canal principal
configtxgen -profile AeronavesChannel \
            -outputAnchorPeersUpdate ./channel-artifacts/AirlineMSPanchors.tx \
            -channelID aeronaves-channel \
            -asOrg AirlineMSP

configtxgen -profile AeronavesChannel \
            -outputAnchorPeersUpdate ./channel-artifacts/MaintenanceMSPanchors.tx \
            -channelID aeronaves-channel \
            -asOrg MaintenanceMSP

configtxgen -profile AeronavesChannel \
            -outputAnchorPeersUpdate ./channel-artifacts/RegulatorMSPanchors.tx \
            -channelID aeronaves-channel \
            -asOrg RegulatorMSP

echo -e "${GREEN}✅ Anchor peers configurados${NC}"

echo ""
echo -e "${GREEN}🎉 CONFIGURACIÓN COMPLETADA!${NC}"
echo "Archivos generados:"
echo "  ✅ crypto-config/ (material criptográfico)"
echo "  ✅ channel-artifacts/genesis.block"
echo "  ✅ channel-artifacts/*.tx (transacciones de canal)"
echo ""
echo "Siguiente paso: ./scripts/deploy-network.sh"
EOF

chmod +x scripts/setup-network.sh
echo "✅ scripts/setup-network.sh creado y ejecutable"

# 5. Crear scripts/verify-config.sh
echo ""
echo "📝 Creando scripts/verify-config.sh..."
cat > scripts/verify-config.sh << 'EOF'
#!/bin/bash
# scripts/verify-config.sh - Verificación de configuración

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${CYAN}🔍 VERIFICANDO CONFIGURACIÓN${NC}"

PASSED=0
FAILED=0

check_file() {
    local file="$1"
    echo -n "Verificando $file... "
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ OK${NC}"
        ((PASSED++))
    else
        echo -e "${RED}❌ MISSING${NC}"
        ((FAILED++))
    fi
}

# Verificar archivos de configuración
check_file "config/configtx.yaml"
check_file "crypto-config.yaml"
check_file "docker-compose-network.yaml"
check_file "scripts/setup-network.sh"

# Verificar material criptográfico
echo -n "Verificando crypto-config... "
if [ -d "crypto-config" ]; then
    echo -e "${GREEN}✅ Existe${NC}"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠️ No generado (ejecutar setup-network.sh)${NC}"
fi

# Verificar artefactos de canal
echo -n "Verificando channel-artifacts... "
if [ -d "channel-artifacts" ] && [ -f "channel-artifacts/genesis.block" ]; then
    echo -e "${GREEN}✅ Existe${NC}"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠️ No generado (ejecutar setup-network.sh)${NC}"
fi

# Verificar Docker
echo -n "Verificando Docker... "
if docker info &>/dev/null; then
    echo -e "${GREEN}✅ Funcionando${NC}"
    ((PASSED++))
else
    echo -e "${RED}❌ No funciona${NC}"
    ((FAILED++))
fi

echo ""
echo "==============================="
echo "Verificaciones pasadas: ${GREEN}$PASSED${NC}"
echo "Verificaciones fallidas: ${RED}$FAILED${NC}"

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 CONFIGURACIÓN VÁLIDA!${NC}"
    echo ""
    echo "🚀 Próximos pasos:"
    echo "  1. ./scripts/setup-network.sh (si no ejecutado)"
    echo "  2. ./scripts/deploy-network.sh"
    exit 0
else
    echo -e "${RED}❌ Configuración incompleta${NC}"
    echo "Ejecuta: ./scripts/setup-network.sh"
    exit 1
fi
EOF

chmod +x scripts/verify-config.sh
echo "✅ scripts/verify-config.sh creado y ejecutable"

# Resumen final
echo ""
echo "======================================================================="
echo -e "${CYAN}🎉 TODOS LOS ARCHIVOS CREADOS EXITOSAMENTE!${NC}"
echo "======================================================================="
echo ""
echo "📋 Archivos creados:"
echo "  ✅ config/configtx.yaml"
echo "  ✅ crypto-config.yaml" 
echo "  ✅ docker-compose-network.yaml (versión básica)"
echo "  ✅ scripts/setup-network.sh"
echo "  ✅ scripts/verify-config.sh"
echo ""
echo "🚀 Próximos pasos:"
echo "  1. ./scripts/verify-config.sh"
echo "  2. ./scripts/setup-network.sh"
echo "  3. Continuar con Paso 3"
echo ""
echo "⚠️  IMPORTANTE: Para docker-compose-network.yaml completo con todos los peers,"
echo "   reemplaza con el artefacto 'docker-compose-network.yaml' mostrado arriba."
echo ""
echo "💡 Estructura del proyecto:"
echo "proyecto/"
echo "├── config/"
echo "│   └── configtx.yaml"
echo "├── scripts/"
echo "│   ├── setup-network.sh"
echo "│   └── verify-config.sh"
echo "├── crypto-config.yaml"
echo "└── docker-compose-network.yaml"

