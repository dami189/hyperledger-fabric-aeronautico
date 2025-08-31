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
