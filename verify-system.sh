#!/bin/bash

echo "🔍 VERIFICACIÓN DEL SISTEMA COMPLETO"
echo "===================================="
echo ""

# Función para verificar URL
check_url() {
    local url=$1
    local service=$2
    
    if curl -s --connect-timeout 5 "$url" > /dev/null; then
        echo "✅ $service - OK"
        return 0
    else
        echo "❌ $service - FALLO"
        return 1
    fi
}

# Verificar backend
echo "🔧 VERIFICANDO BACKEND..."
echo "-------------------------"

check_url "http://localhost:8080/health" "Health Check"
check_url "http://localhost:8080/api/dashboard" "Dashboard API"
check_url "http://localhost:8080/api/aircraft" "Aircraft API"
check_url "http://localhost:8080/api/iot/metrics" "IoT Metrics API"

echo ""

# Verificar frontend
echo "🌐 VERIFICANDO FRONTEND..."
echo "--------------------------"

check_url "http://localhost:3001" "Frontend HTTP Server"
check_url "http://localhost:3001/index.html" "Dashboard HTML"

echo ""

# Verificar procesos
echo "⚙️ VERIFICANDO PROCESOS..."
echo "---------------------------"

# Verificar proceso backend
if pgrep -f "node.*app-dev.js" > /dev/null; then
    BACKEND_PID=$(pgrep -f "node.*app-dev.js")
    echo "✅ Backend corriendo (PID: $BACKEND_PID)"
else
    echo "❌ Backend NO está corriendo"
fi

# Verificar proceso frontend
if pgrep -f "python.*http.server.*3001" > /dev/null; then
    FRONTEND_PID=$(pgrep -f "python.*http.server.*3001")
    echo "✅ Frontend corriendo (PID: $FRONTEND_PID)"
else
    echo "❌ Frontend NO está corriendo"
fi

echo ""

# Verificar puertos
echo "🔌 VERIFICANDO PUERTOS..."
echo "-------------------------"

if netstat -tlnp 2>/dev/null | grep :8080 > /dev/null; then
    echo "✅ Puerto 8080 (Backend) - EN USO"
else
    echo "❌ Puerto 8080 (Backend) - LIBRE"
fi

if netstat -tlnp 2>/dev/null | grep :3001 > /dev/null; then
    echo "✅ Puerto 3001 (Frontend) - EN USO"
else
    echo "❌ Puerto 3001 (Frontend) - LIBRE"
fi

echo ""

# Test de integración completa
echo "🔗 TEST DE INTEGRACIÓN..."
echo "-------------------------"

echo "📡 Probando conectividad frontend -> backend..."

# Simular lo que hace el frontend
HEALTH_RESPONSE=$(curl -s http://localhost:8080/health)
if [ $? -eq 0 ] && [[ $HEALTH_RESPONSE == *"OK"* ]]; then
    echo "✅ Integración Frontend-Backend - OK"
    echo "📊 Respuesta del backend:"
    echo "$HEALTH_RESPONSE" | head -3
else
    echo "❌ Integración Frontend-Backend - FALLO"
fi

echo ""

# Resumen final
echo "📋 RESUMEN FINAL"
echo "================"

ALL_OK=true

# Contar servicios activos
SERVICES_OK=0
SERVICES_TOTAL=6

for url in "http://localhost:8080/health" "http://localhost:8080/api/dashboard" "http://localhost:8080/api/aircraft" "http://localhost:8080/api/iot/metrics" "http://localhost:3001" "http://localhost:3001/index.html"; do
    if curl -s --connect-timeout 3 "$url" > /dev/null; then
        ((SERVICES_OK++))
    fi
done

echo "🌟 Servicios funcionando: $SERVICES_OK/$SERVICES_TOTAL"

if [ $SERVICES_OK -eq $SERVICES_TOTAL ]; then
    echo ""
    echo "🎉 ¡SISTEMA COMPLETAMENTE FUNCIONAL!"
    echo "===================================="
    echo ""
    echo "🌐 Dashboard: http://localhost:3001"
    echo "🔧 Backend API: http://localhost:8080"
    echo "📊 Health Check: http://localhost:8080/health"
    echo ""
    echo "✨ PRÓXIMOS PASOS:"
    echo "1. 🌐 Abre http://localhost:3001 en tu navegador"
    echo "2. 🔍 Verifica que muestre 'Backend Conectado'"
    echo "3. 📊 Explora las métricas del dashboard"
    echo "4. 🚀 ¡Listo para integración blockchain real!"
    
else
    echo ""
    echo "⚠️ SISTEMA PARCIALMENTE FUNCIONAL"
    echo "=================================="
    echo ""
    echo "❌ Algunos servicios no responden"
    echo "🔧 Verifica que ambos servicios estén corriendo:"
    echo "   - Backend: node backend/app-dev.js"
    echo "   - Frontend: python3 -m http.server 3001 (en directorio frontend)"
fi

echo ""
echo "📝 Para obtener ayuda detallada, revisa los logs:"
echo "   - Backend: backend/logs/app.log"
echo "   - Frontend: terminal donde se ejecuta"
