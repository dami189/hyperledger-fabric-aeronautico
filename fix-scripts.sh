#!/bin/bash
# Script para corregir la ubicación de los scripts auxiliares

echo "🔧 Corrigiendo ubicación de scripts auxiliares..."

# Crear start.sh en la raíz del proyecto
cat > start.sh << 'STARTEOF'
#!/bin/bash
# Script de inicio rápido para Dashboard v2.0

echo "🚀 Iniciando Dashboard Aeronáutico v2.0..."

# Cambiar al directorio frontend
cd frontend 2>/dev/null || {
    echo "❌ Directorio frontend no encontrado"
    exit 1
}

# Verificar archivos necesarios
missing_files=()
for file in index.html js/api.js js/charts.js js/smart-contracts.js js/dashboard.js css/styles.css; do
    if [[ ! -f "$file" ]]; then
        missing_files+=("$file")
    fi
done

if [[ ${#missing_files[@]} -gt 0 ]]; then
    echo "❌ Archivos faltantes: ${missing_files[*]}"
    echo "💡 Ejecutar: ./install-dashboard-v2.sh"
    exit 1
fi

# Verificar si el servidor ya está ejecutándose
if curl -s http://localhost:3001 > /dev/null 2>&1; then
    echo "✅ Servidor ya ejecutándose en http://localhost:3001"
else
    # Iniciar servidor si no está ejecutándose
    if command -v python3 > /dev/null 2>&1; then
        echo "🌐 Iniciando servidor en puerto 3001..."
        nohup python3 -m http.server 3001 > logs/frontend.log 2>&1 &
        echo $! > logs/frontend.pid
        sleep 2
    else
        echo "❌ Python3 no disponible"
        exit 1
    fi
fi

# Verificar estado final
if curl -s http://localhost:3001 > /dev/null 2>&1; then
    echo "✅ Dashboard disponible en: http://localhost:3001"
    echo "📊 Panel de control: http://localhost:3001"
    echo "🔧 Backend API: http://localhost:8080"
    
    # Abrir navegador si está disponible
    if command -v open > /dev/null 2>&1; then
        echo "🌐 Abriendo navegador..."
        open http://localhost:3001
    elif command -v xdg-open > /dev/null 2>&1; then
        echo "🌐 Abriendo navegador..."
        xdg-open http://localhost:3001
    else
        echo "💡 Abrir manualmente: http://localhost:3001"
    fi
else
    echo "❌ Error iniciando servidor"
    exit 1
fi
STARTEOF

# Crear diagnostic.sh en la raíz del proyecto  
cat > diagnostic.sh << 'DIAGEOF'
#!/bin/bash
echo "🔍 Diagnóstico del Sistema Dashboard v2.0"
echo "======================================="

echo "1. Verificando Backend..."
if curl -s http://localhost:8080/health > /dev/null 2>&1; then
    echo "✅ Backend OK"
else
    echo "❌ Backend no disponible (funcionará con datos demo)"
fi

echo "2. Verificando Frontend..."
if curl -s http://localhost:3001 > /dev/null 2>&1; then
    echo "✅ Frontend OK"  
else
    echo "❌ Frontend no disponible"
fi

echo "3. Verificando archivos JS..."
cd frontend 2>/dev/null || { echo "❌ Directorio frontend no encontrado"; exit 1; }
for file in api.js charts.js smart-contracts.js dashboard.js; do
    if [ -f "js/$file" ]; then
        size=$(du -h "js/$file" 2>/dev/null | cut -f1)
        echo "✅ js/$file ($size)"
    else
        echo "❌ js/$file faltante"
    fi
done

echo "4. Verificando archivos CSS..."
if [ -f "css/styles.css" ]; then
    size=$(du -h "css/styles.css" 2>/dev/null | cut -f1)
    echo "✅ css/styles.css ($size)"
else
    echo "❌ css/styles.css faltante"
fi

echo "5. Verificando HTML..."
if [ -f "index.html" ]; then
    size=$(du -h "index.html" 2>/dev/null | cut -f1)
    echo "✅ index.html ($size)"
else
    echo "❌ index.html faltante"
fi

cd ..

echo "6. Verificando puertos..."
if command -v lsof > /dev/null 2>&1; then
    port_3001=$(lsof -ti:3001 2>/dev/null | wc -l)
    port_8080=$(lsof -ti:8080 2>/dev/null | wc -l)
    echo "Puerto 3001: $port_3001 proceso(s)"
    echo "Puerto 8080: $port_8080 proceso(s)"
elif command -v netstat > /dev/null 2>&1; then
    ports=$(netstat -tlnp 2>/dev/null | grep -E ":8080|:3001" | wc -l)
    echo "Puertos abiertos (8080,3001): $ports"
else
    echo "Herramientas de red no disponibles"
fi

echo "7. Verificando logs..."
if [ -f "frontend/logs/frontend.log" ]; then
    log_size=$(du -h "frontend/logs/frontend.log" 2>/dev/null | cut -f1)
    echo "✅ frontend.log ($log_size)"
    echo "📄 Últimas 3 líneas del log:"
    tail -3 "frontend/logs/frontend.log" 2>/dev/null || echo "   Log vacío"
else
    echo "❌ frontend.log no encontrado"
fi

echo ""
echo "✅ Diagnóstico completado."
echo "💡 Para ver el dashboard: http://localhost:3001"
DIAGEOF

# Crear script de parada
cat > stop.sh << 'STOPEOF'
#!/bin/bash
echo "🛑 Deteniendo Dashboard Aeronáutico..."

# Buscar y terminar proceso del servidor frontend
if [ -f "frontend/logs/frontend.pid" ]; then
    pid=$(cat frontend/logs/frontend.pid)
    if kill -0 "$pid" 2>/dev/null; then
        kill "$pid"
        echo "✅ Servidor frontend detenido (PID: $pid)"
        rm -f frontend/logs/frontend.pid
    else
        echo "⚠️ Proceso PID $pid ya no existe"
        rm -f frontend/logs/frontend.pid
    fi
else
    # Buscar proceso por puerto
    if command -v lsof > /dev/null 2>&1; then
        pid=$(lsof -ti:3001 2>/dev/null)
        if [ -n "$pid" ]; then
            kill "$pid"
            echo "✅ Servidor frontend detenido (PID: $pid)"
        else
            echo "ℹ️ No hay servidor ejecutándose en puerto 3001"
        fi
    else
        echo "⚠️ No se puede verificar procesos automáticamente"
    fi
fi

echo "✅ Sistema detenido"
STOPEOF

# Hacer ejecutables
chmod +x start.sh diagnostic.sh stop.sh

echo "✅ Scripts corregidos y creados en la raíz:"
echo "   ./start.sh      - Iniciar dashboard"
echo "   ./diagnostic.sh - Diagnóstico completo"  
echo "   ./stop.sh       - Detener servidor"

# Limpiar scripts duplicados si existen en frontend/
if [ -f "frontend/start.sh" ]; then
    rm frontend/start.sh
    echo "🗑️ Eliminado frontend/start.sh duplicado"
fi

if [ -f "frontend/diagnostic.sh" ]; then
    rm frontend/diagnostic.sh  
    echo "🗑️ Eliminado frontend/diagnostic.sh duplicado"
fi

echo ""
echo "🚀 ¡Ahora puedes usar:"
echo "   ./start.sh"
