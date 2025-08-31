#!/bin/bash
# scripts/install-fabric-binaries.sh

set -e

echo "📥 Descargando binarios de Hyperledger Fabric..."

# Versiones específicas
FABRIC_VERSION="2.4.7"
CA_VERSION="1.5.5"

# Crear directorio para binarios
mkdir -p bin config

# Descargar usando script oficial
curl -sSL https://bit.ly/2ysbOFE | bash -s -- $FABRIC_VERSION $CA_VERSION

# Mover binarios al directorio correcto
if [ -d "fabric-samples/bin" ]; then
    cp fabric-samples/bin/* bin/
    cp fabric-samples/config/* config/
    rm -rf fabric-samples
fi

# Hacer ejecutables
chmod +x bin/*

# Agregar al PATH temporalmente
export PATH=$PWD/bin:$PATH

# Verificar instalación
echo "🔍 Verificando binarios instalados:"
peer version
orderer version
configtxgen --version
cryptogen version
configtxlator version
discover version

echo "✅ Binarios de Hyperledger Fabric instalados exitosamente"

