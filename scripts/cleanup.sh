#!/bin/bash
# scripts/cleanup.sh

echo "🧹 Limpiando red Hyperledger Fabric..."

# Detener y eliminar contenedores
echo "🛑 Deteniendo contenedores..."
docker-compose -f docker-compose-network.yaml down --volumes --remove-orphans

# Eliminar contenedores huérfanos relacionados con Fabric
echo "🗑️ Eliminando contenedores huérfanos..."
docker container prune -f

# Eliminar imágenes no utilizadas relacionadas con chaincodes
echo "🗑️ Limpiando imágenes de chaincodes..."
docker rmi $(docker images | grep "dev-peer" | awk '{print $3}') 2>/dev/null || true

# Eliminar volúmenes de Docker
echo "💾 Eliminando volúmenes..."
docker volume prune -f

# Eliminar directorios generados
echo "📁 Eliminando directorios generados..."
rm -rf crypto-config
rm -rf channel-artifacts
rm -rf organizations
rm -rf system-genesis-block

# Eliminar archivos de log si existen
echo "📋 Limpiando logs..."
rm -rf logs/*.log 2>/dev/null || true

# Eliminar archivos temporales
echo "🗑️ Limpiando archivos temporales..."
rm -rf .fabricca-server
rm -rf wallet
rm -rf *.tar.gz
rm -rf *.block

# Limpiar red Docker si existe
echo "🌐 Limpiando red Docker..."
docker network rm fabric_aeronautico 2>/dev/null || true

# Verificar que todo está limpio
echo "🔍 Verificando limpieza..."
RUNNING_CONTAINERS=$(docker ps -a --filter "name=peer" --filter "name=orderer" --filter "name=couchdb" -q)
if [ ! -z "$RUNNING_CONTAINERS" ]; then
    echo "⚠️ Algunos contenedores aún están presentes. Eliminando..."
    docker rm -f $RUNNING_CONTAINERS
fi

echo "✅ Limpieza completada"
echo ""
echo "💡 El entorno está listo para un nuevo despliegue"
echo "   Ejecuta: ./scripts/deploy-network.sh"
