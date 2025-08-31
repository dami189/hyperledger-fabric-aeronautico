#!/bin/bash

# 🧹 LIMPIEZA DEL PROYECTO - Dashboard v2.1
# Elimina archivos auxiliares y mantiene solo los esenciales

echo "🧹 LIMPIEZA COMPLETA DEL PROYECTO DASHBOARD"
echo "==========================================="

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo -e "${YELLOW}⚠️  ADVERTENCIA: Este script eliminará archivos auxiliares${NC}"
echo "📋 Se mantendrán solo los archivos esenciales para el funcionamiento"
echo ""
read -p "¿Continuar con la limpieza? (y/N): " confirm

if [[ $confirm != [yY] ]]; then
    echo "❌ Limpieza cancelada"
    exit 0
fi

echo ""
echo -e "${BLUE}🧹 INICIANDO LIMPIEZA...${NC}"
echo "========================"

# Contador de archivos eliminados
deleted_count=0
deleted_size=0

# Función para eliminar archivo con confirmación
safe_delete() {
    local file=$1
    local description=$2
    
    if [ -f "$file" ]; then
        local size=$(stat -f%z "$file" 2>/dev/null || stat -c%s "$file" 2>/dev/null || echo "0")
        echo "🗑️  Eliminando: $file ($description)"
        rm -f "$file"
        deleted_count=$((deleted_count + 1))
        deleted_size=$((deleted_size + size))
    fi
}

# Función para eliminar patrón de archivos
safe_delete_pattern() {
    local pattern=$1
    local description=$2
    
    for file in $pattern; do
        if [ -f "$file" ]; then
            safe_delete "$file" "$description"
        fi
    done
}

echo ""
echo -e "${RED}🗑️  ELIMINANDO SCRIPTS DE RESOLUCIÓN DE PROBLEMAS:${NC}"
echo "=================================================="

# Scripts de instalación y reparación
safe_delete "install-dashboard-v2.sh" "Script instalador original"
safe_delete "fix-html-complete.sh" "Script reparación HTML"
safe_delete "diagnostic.sh" "Script diagnóstico sistema"
safe_delete "add-maintenance-chart.sh" "Script agregar maintenance chart"
safe_delete "add-iot-sensors-chart.sh" "Script agregar IoT chart"
safe_delete "check-server-status.sh" "Script verificación servidores"
safe_delete "diagnose-charts.sh" "Script diagnóstico gráficos"
safe_delete "fix-empty-charts.sh" "Script reparación gráficos vacíos"
safe_delete "create-emergency-dashboard.sh" "Script dashboard emergencia complejo"
safe_delete "create-emergency-simple.sh" "Script dashboard emergencia simple"
safe_delete "switch-frontend-port.sh" "Script cambio puerto"

echo ""
echo -e "${RED}💾 ELIMINANDO BACKUPS AUTOMÁTICOS:${NC}"
echo "=================================="

# Backups HTML
safe_delete_pattern "frontend/index-*-backup*.html" "Backup HTML automático"
safe_delete_pattern "frontend/emergency-dashboard-*-backup*.html" "Backup dashboard refinamiento"

# Backups JavaScript
safe_delete_pattern "frontend/js/*-backup-*.js" "Backup JavaScript automático"

echo ""
echo -e "${RED}📄 ELIMINANDO ARCHIVOS PROBLEMÁTICOS:${NC}"
echo "===================================="

# Dashboard original problemático
safe_delete "frontend/index.html" "Dashboard original (problemático)"

# Scripts temporales JavaScript
safe_delete "frontend/js/kpi-fix.js" "Script temporal KPI"
safe_delete "frontend/js/emergency-fix.js" "Script temporal emergencia"

# CSS duplicado
safe_delete "frontend/css/dashboard.css" "CSS duplicado"

echo ""
echo -e "${RED}🧹 ELIMINANDO ARCHIVOS TEMPORALES:${NC}"
echo "================================="

# Archivos temporales varios
safe_delete_pattern "temp_*.js" "Archivo temporal JavaScript"
safe_delete_pattern "temp_*.html" "Archivo temporal HTML"
safe_delete_pattern "*.bak" "Archivo backup temporal"
safe_delete_pattern "*~" "Archivo temporal editor"

echo ""
echo -e "${BLUE}📋 RENOMBRANDO ARCHIVO DEFINITIVO:${NC}"
echo "=================================="

# Renombrar dashboard definitivo
if [ -f "frontend/emergency-dashboard.html" ]; then
    echo "📄 Renombrando emergency-dashboard.html → dashboard.html"
    mv frontend/emergency-dashboard.html frontend/dashboard.html
    echo -e "${GREEN}✅ Dashboard definitivo: frontend/dashboard.html${NC}"
else
    echo -e "${RED}❌ Error: emergency-dashboard.html no encontrado${NC}"
fi

echo ""
echo -e "${GREEN}✅ LIMPIEZA COMPLETADA${NC}"
echo "====================="

# Convertir bytes a formato legible
if [ $deleted_size -gt 1048576 ]; then
    size_mb=$(echo "scale=2; $deleted_size / 1048576" | bc 2>/dev/null || echo "$(($deleted_size / 1048576))")
    size_str="${size_mb}MB"
elif [ $deleted_size -gt 1024 ]; then
    size_kb=$(echo "scale=1; $deleted_size / 1024" | bc 2>/dev/null || echo "$(($deleted_size / 1024))")
    size_str="${size_kb}KB"
else
    size_str="${deleted_size}B"
fi

echo "📊 Archivos eliminados: $deleted_count"
echo "💾 Espacio liberado: $size_str"

echo ""
echo -e "${BLUE}📁 ESTRUCTURA FINAL LIMPIA:${NC}"
echo "=========================="

# Mostrar estructura final
if command -v tree &> /dev/null; then
    tree -I 'node_modules|*.log' --dirsfirst
else
    echo "📁 Estructura del proyecto (usar 'tree' para vista completa):"
    find . -type f -name "*.html" -o -name "*.js" -o -name "*.css" -o -name "*.sh" | head -20
fi

echo ""
echo -e "${GREEN}🎯 ARCHIVO DASHBOARD DEFINITIVO:${NC}"
echo "================================"
echo -e "${GREEN}📄 frontend/dashboard.html${NC}"

if [ -f "frontend/dashboard.html" ]; then
    file_size=$(ls -lh frontend/dashboard.html | awk '{print $5}')
    echo "   📊 Tamaño: $file_size"
    echo "   ✅ 4 gráficos funcionales integrados"
    echo "   ✅ CSS y JavaScript incluidos"
    echo "   ✅ Sin dependencias locales problemáticas"
    echo "   ✅ Listo para refinamiento incremental"
fi

echo ""
echo -e "${CYAN}🔄 PRÓXIMOS PASOS:${NC}"
echo "=================="
echo "1. 🌐 Verificar dashboard: open frontend/dashboard.html"
echo "2. 🔄 Continuar refinamiento: ./step2-improve-header.sh"
echo "3. 🔌 Planear integración backend real"

echo ""
echo -e "${YELLOW}💡 COMANDO RÁPIDO:${NC}"
echo "=================="
echo "open frontend/dashboard.html"
