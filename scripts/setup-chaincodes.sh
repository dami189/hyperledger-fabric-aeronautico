#!/bin/bash
# scripts/setup-chaincodes.sh

set -e

echo "🔗 Configurando estructura de contratos inteligentes..."

# Crear estructura de chaincodes
echo "📁 Creando directorios de chaincodes..."
mkdir -p chaincodes/{aircraft-registry,maintenance,flight-tracker,compliance-check,economic-metrics,certification}

echo "📦 Configurando Aircraft Registry Chaincode..."
# Aircraft Registry Chaincode
cat > chaincodes/aircraft-registry/package.json << 'EOF'
{
    "name": "aircraft-registry",
    "version": "1.2.0",
    "description": "Aircraft Registry Chaincode for Hyperledger Fabric",
    "main": "index.js",
    "engines": {
        "node": ">=16.0.0"
    },
    "scripts": {
        "start": "fabric-chaincode-node start"
    },
    "dependencies": {
        "fabric-contract-api": "^2.4.1",
        "fabric-shim": "^2.4.1"
    }
}
EOF

echo "🔧 Configurando Maintenance Contract Chaincode..."
# Maintenance Contract Chaincode  
cat > chaincodes/maintenance/package.json << 'EOF'
{
    "name": "maintenance-contract",
    "version": "2.1.0", 
    "description": "Maintenance Contract with Predictive Analytics",
    "main": "index.js",
    "engines": {
        "node": ">=16.0.0"
    },
    "scripts": {
        "start": "fabric-chaincode-node start"
    },
    "dependencies": {
        "fabric-contract-api": "^2.4.1",
        "fabric-shim": "^2.4.1"
    }
}
EOF

echo "✈️ Configurando Flight Tracker Chaincode..."
# Flight Tracker Chaincode
cat > chaincodes/flight-tracker/package.json << 'EOF'
{
    "name": "flight-tracker",
    "version": "1.8.0",
    "description": "Flight Tracking and Management Chaincode",
    "main": "index.js", 
    "engines": {
        "node": ">=16.0.0"
    },
    "scripts": {
        "start": "fabric-chaincode-node start"
    },
    "dependencies": {
        "fabric-contract-api": "^2.4.1",
        "fabric-shim": "^2.4.1"
    }
}
EOF

echo "📋 Configurando Compliance Check Chaincode..."
# Compliance Check Chaincode
cat > chaincodes/compliance-check/package.json << 'EOF'
{
    "name": "compliance-check",
    "version": "1.5.0",
    "description": "Regulatory Compliance Automation Chaincode",
    "main": "index.js",
    "engines": {
        "node": ">=16.0.0"
    },
    "scripts": {
        "start": "fabric-chaincode-node start"
    },
    "dependencies": {
        "fabric-contract-api": "^2.4.1",
        "fabric-shim": "^2.4.1"
    }
}
EOF

echo "💰 Configurando Economic Metrics Chaincode..."
# Economic Metrics Chaincode
cat > chaincodes/economic-metrics/package.json << 'EOF'
{
    "name": "economic-metrics",
    "version": "2.0.0",
    "description": "Economic Metrics and ROI Calculation Chaincode",
    "main": "index.js",
    "engines": {
        "node": ">=16.0.0"
    },
    "scripts": {
        "start": "fabric-chaincode-node start"
    },
    "dependencies": {
        "fabric-contract-api": "^2.4.1",
        "fabric-shim": "^2.4.1"
    }
}
EOF

echo "📜 Configurando Certification Chaincode..."
# Certification Chaincode
cat > chaincodes/certification/package.json << 'EOF'
{
    "name": "certification",
    "version": "1.3.0",
    "description": "Aircraft Certification Management Chaincode",
    "main": "index.js",
    "engines": {
        "node": ">=16.0.0"
    },
    "scripts": {
        "start": "fabric-chaincode-node start"
    },
    "dependencies": {
        "fabric-contract-api": "^2.4.1",
        "fabric-shim": "^2.4.1"
    }
}
EOF

echo "✅ Estructura de chaincodes creada exitosamente"
echo ""
echo "📊 Resumen de contratos configurados:"
echo "- ✈️ AircraftRegistry v1.2.0"
echo "- 🔧 MaintenanceContract v2.1.0"
echo "- 🛫 FlightTracker v1.8.0"
echo "- 📋 ComplianceCheck v1.5.0"
echo "- 💰 EconomicMetrics v2.0.0"
echo "- 📜 Certification v1.3.0"
