#!/bin/bash

echo "🌐 ARRANCANDO FRONTEND - Hyperledger Fabric Aeronáutico"
echo "====================================================="

# Verificar si estamos en el directorio correcto
if [ ! -d "frontend" ]; then
    echo "❌ Directorio frontend no encontrado"
    echo "🔍 Buscando directorio frontend..."
    find . -name "frontend" -type d 2>/dev/null | head -5
    echo ""
    echo "📂 Navega al directorio raíz del proyecto y ejecuta nuevamente"
    exit 1
fi

# Navegar al directorio frontend
cd frontend

# Verificar Python
echo "🔍 Verificando Python..."
if command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
    echo "✅ Python3 $(python3 --version) detectado"
elif command -v python &> /dev/null; then
    PYTHON_CMD="python"
    echo "✅ Python $(python --version) detectado"
else
    echo "❌ Python no está instalado"
    echo "📥 Instala Python desde: https://python.org/"
    exit 1
fi

# Hacer backup del index.html original si existe
if [ -f "index.html" ]; then
    echo "💾 Haciendo backup del index.html original..."
    cp index.html index.html.backup.$(date +%Y%m%d_%H%M%S)
    echo "✅ Backup guardado"
fi

# Verificar puerto 3001
echo "🔌 Verificando puerto 3001..."
if netstat -tlnp 2>/dev/null | grep :3001 > /dev/null; then
    echo "⚠️ Puerto 3001 ya está en uso"
    echo "🔄 Terminando procesos existentes..."
    # Encontrar y terminar proceso en puerto 3001
    PID=$(lsof -ti:3001)
    if [ ! -z "$PID" ]; then
        kill -9 $PID
        echo "✅ Proceso anterior terminado"
        sleep 2
    fi
fi

# Verificar conexión con backend
echo "🔗 Verificando conexión con backend..."
if curl -s --connect-timeout 5 http://localhost:8080/health > /dev/null; then
    echo "✅ Backend responde correctamente"
    BACKEND_STATUS="✅ Conectado"
else
    echo "⚠️ Backend no responde - funcionará en modo offline"
    BACKEND_STATUS="⚠️ Desconectado"
fi

# Verificar archivos críticos
echo "📁 Verificando archivos críticos..."

FILES_TO_CHECK=("css/styles.css" "js/dashboard.js" "js/api.js")
MISSING_FILES=()

for file in "${FILES_TO_CHECK[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file - OK"
    else
        echo "❌ $file - FALTANTE"
        MISSING_FILES+=("$file")
    fi
done

if [ ${#MISSING_FILES[@]} -gt 0 ]; then
    echo ""
    echo "⚠️ ARCHIVOS FALTANTES DETECTADOS:"
    for file in "${MISSING_FILES[@]}"; do
        echo "   - $file"
    done
    echo ""
    echo "💡 El frontend funcionará con funcionalidad limitada"
    echo "🔧 Para funcionalidad completa, restaura estos archivos"
fi

# Mostrar información del servidor
echo ""
echo "🚀 Arrancando servidor HTTP Python..."
echo "📍 URL Principal: http://localhost:3001"
echo "📍 Dashboard: http://localhost:3001/index.html"
echo "📍 Backend Status: $BACKEND_STATUS"
echo ""
echo "💡 Para acceder:"
echo "   1. Abre tu navegador"
echo "   2. Ve a: http://localhost:3001"
echo "   3. Si hay problemas, presiona F12 para ver errores"
echo ""
echo "🛑 Para detener: Ctrl+C"
echo ""

# Arrancar servidor HTTP
echo "🌐 Servidor iniciado en puerto 3001..."
$PYTHON_CMD -m http.server 3001

echo ""
echo "🔄 Servidor frontend detenido"
