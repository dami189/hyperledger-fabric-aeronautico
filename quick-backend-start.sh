#!/bin/bash

echo "🚀 ARRANCANDO BACKEND RÁPIDO"
echo "============================"

# Verificar que estamos en el directorio correcto
if [ ! -d "backend" ]; then
    echo "❌ Directorio backend no encontrado"
    echo "📂 Asegúrate de estar en el directorio raíz del proyecto"
    exit 1
fi

# Ir al directorio backend
cd backend

# Verificar que app-dev.js existe
if [ ! -f "app-dev.js" ]; then
    echo "❌ app-dev.js no encontrado en backend/"
    ls -la
    exit 1
fi

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no instalado"
    exit 1
fi

echo "✅ Node.js $(node --version) detectado"

# Instalar dependencias si no existen
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

# Crear directorio de logs
mkdir -p logs

# Verificar puerto 8080
if netstat -tlnp 2>/dev/null | grep :8080 > /dev/null; then
    echo "⚠️ Puerto 8080 en uso, liberando..."
    PID=$(lsof -ti:8080)
    if [ ! -z "$PID" ]; then
        kill -9 $PID
        sleep 2
    fi
fi

echo "🚀 Iniciando backend en puerto 8080..."
echo "📋 Logs: backend/logs/app.log"
echo "🔗 Health check: http://localhost:8080/health"
echo "📊 Dashboard API: http://localhost:8080/api/dashboard"
echo ""
echo "💡 Para detener: Ctrl+C"
echo "🌐 Frontend ya corriendo en: http://localhost:3001"
echo ""

# Arrancar el backend
node app-dev.js
