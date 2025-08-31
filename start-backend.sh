#!/bin/bash

echo "🚀 ARRANCANDO BACKEND - Hyperledger Fabric Aeronáutico"
echo "====================================================="

# Verificar si estamos en el directorio correcto
if [ ! -f "backend/app-dev.js" ]; then
    echo "❌ No encontrado backend/app-dev.js"
    echo "🔍 Buscando en directorios..."
    find . -name "app-dev.js" -type f 2>/dev/null | head -5
    echo ""
    echo "📂 Navega al directorio raíz del proyecto y ejecuta nuevamente"
    exit 1
fi

# Verificar Node.js
echo "🔍 Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado"
    echo "📥 Instala Node.js desde: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node --version) detectado"

# Navegar al directorio backend
cd backend

# Verificar dependencias
echo "📦 Verificando dependencias..."
if [ ! -d "node_modules" ]; then
    echo "📥 Instalando dependencias..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Error instalando dependencias"
        exit 1
    fi
else
    echo "✅ Dependencias ya instaladas"
fi

# Verificar puerto 8080
echo "🔌 Verificando puerto 8080..."
if netstat -tlnp 2>/dev/null | grep :8080 > /dev/null; then
    echo "⚠️ Puerto 8080 ya está en uso"
    echo "🔄 Terminando procesos existentes..."
    # Encontrar y terminar proceso en puerto 8080
    PID=$(lsof -ti:8080)
    if [ ! -z "$PID" ]; then
        kill -9 $PID
        echo "✅ Proceso anterior terminado"
        sleep 2
    fi
fi

# Crear directorio de logs si no existe
mkdir -p logs

# Arrancar el backend
echo "🚀 Arrancando backend API..."
echo "📍 URL: http://localhost:8080"
echo "📋 Health Check: http://localhost:8080/health"
echo "📊 Dashboard API: http://localhost:8080/api/dashboard"
echo ""
echo "💡 Para detener: Ctrl+C"
echo "📝 Logs guardados en: backend/logs/app.log"
echo ""

# Arrancar en modo development
node app-dev.js

echo "🔄 Backend detenido"
