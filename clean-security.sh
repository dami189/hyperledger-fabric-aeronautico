#!/bin/bash

echo "🚨 INICIANDO LIMPIEZA DE SEGURIDAD CRÍTICA..."
echo "================================================"

echo "📍 Ubicación actual: $(pwd)"
echo ""

# 1. ELIMINAR MATERIAL CRIPTOGRÁFICO CRÍTICO
echo "🔐 Eliminando material criptográfico..."
rm -rf crypto-config/
rm -rf backend/wallet/
rm -rf organizations/
rm -rf channel-artifacts/
find . -name "*.key" -delete
find . -name "*.pem" -delete
find . -name "*.crt" -delete
echo "✅ Material criptográfico eliminado"

# 2. ELIMINAR VARIABLES DE ENTORNO CON SECRETOS
echo "🔑 Eliminando archivos de entorno sensibles..."
rm -f backend/.env
rm -f .env
find . -name ".env" -not -name ".env.example" -delete
echo "✅ Variables de entorno eliminadas"

# 3. ELIMINAR DEPENDENCIAS Y NODE_MODULES
echo "📦 Eliminando node_modules..."
find . -name "node_modules" -type d -exec rm -rf {} + 2>/dev/null
echo "✅ Node_modules eliminados"

# 4. ELIMINAR ARCHIVOS DE BACKUP
echo "🗂️ Eliminando backups..."
rm -rf frontend-backup-*/
rm -rf backup/
rm -rf *backup*/
rm -rf *-backup-*/
find . -name "*backup*" -type d -exec rm -rf {} + 2>/dev/null
find . -name "*.backup" -delete
find . -name "*.bak" -delete
echo "✅ Backups eliminados"

# 5. ELIMINAR FABRIC-SAMPLES
echo "🧹 Eliminando fabric-samples..."
rm -rf fabric-samples/
echo "✅ Fabric-samples eliminado"

# 6. ELIMINAR BINARIOS Y TEMPORALES
echo "🗑️ Eliminando binarios y temporales..."
rm -rf bin/
rm -rf temp/
rm -rf tmp/
find . -name "*.tmp" -delete
find . -name "*.temp" -delete
echo "✅ Archivos temporales eliminados"

# 7. ELIMINAR LOGS
echo "📝 Eliminando logs..."
rm -rf logs/
rm -rf backend/logs/
rm -rf iot-simulator/logs/
find . -name "*.log" -delete
echo "✅ Logs eliminados"

# VERIFICACIÓN FINAL
echo ""
echo "🔍 VERIFICACIÓN FINAL..."
SENSITIVE_FILES=$(find . -name "*.key" -o -name "*.pem" -o -name ".env" | grep -v ".env.example" | wc -l)

if [ $SENSITIVE_FILES -eq 0 ]; then
    echo "✅ PERFECTO! No hay archivos sensibles"
else
    echo "❌ ADVERTENCIA: $SENSITIVE_FILES archivos sensibles restantes"
    find . -name "*.key" -o -name "*.pem" -o -name ".env" | grep -v ".env.example"
fi

echo ""
echo "📊 Tamaño del proyecto: $(du -sh . | cut -f1)"
echo "✅ LIMPIEZA COMPLETADA"
