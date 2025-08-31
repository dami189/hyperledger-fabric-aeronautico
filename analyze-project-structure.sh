#!/bin/bash

# 📁 ANÁLISIS DE ESTRUCTURA DE ARCHIVOS - Dashboard v2.1
# Identifica archivos necesarios vs auxiliares

echo "📁 ANÁLISIS COMPLETO DE ESTRUCTURA DE ARCHIVOS"
echo "=============================================="

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

echo ""
echo -e "${BLUE}🔍 ESTRUCTURA ACTUAL DEL PROYECTO:${NC}"
echo "=================================="

# Función para mostrar tamaño de archivo
show_file_info() {
    local file=$1
    local status=$2
    local description=$3
    
    if [ -f "$file" ]; then
        local size=$(ls -lh "$file" | awk '{print $5}')
        local date=$(ls -l "$file" | awk '{print $6, $7, $8}')
        echo -e "${status} ${file} - ${size} (${date}) - ${description}"
    fi
}

echo ""
echo -e "${PURPLE}📋 DIRECTORIO RAÍZ:${NC}"
echo "==================="

# Scripts de instalación/reparación creados durante el proceso
echo -e "${YELLOW}🔧 Scripts de Resolución de Problemas:${NC}"
show_file_info "install-dashboard-v2.sh" "${RED}🗑️ " "Script instalador original"
show_file_info "fix-html-complete.sh" "${RED}🗑️ " "Script reparación HTML"
show_file_info "diagnostic.sh" "${RED}🗑️ " "Script diagnóstico sistema"
show_file_info "add-maintenance-chart.sh" "${RED}🗑️ " "Script agregar gráfico maintenance"
show_file_info "add-iot-sensors-chart.sh" "${RED}🗑️ " "Script agregar gráfico IoT"
show_file_info "check-server-status.sh" "${RED}🗑️ " "Script verificación servidores"
show_file_info "diagnose-charts.sh" "${RED}🗑️ " "Script diagnóstico gráficos"
show_file_info "fix-empty-charts.sh" "${RED}🗑️ " "Script reparación gráficos vacíos"
show_file_info "create-emergency-dashboard.sh" "${RED}🗑️ " "Script dashboard emergencia (complejo)"
show_file_info "create-emergency-simple.sh" "${RED}🗑️ " "Script dashboard emergencia (simple)"
show_file_info "switch-frontend-port.sh" "${RED}🗑️ " "Script cambio puerto frontend"
show_file_info "step1-remove-notification.sh" "${GREEN}📋" "Script refinamiento paso 1"

echo ""
echo -e "${PURPLE}📁 DIRECTORIO FRONTEND:${NC}"
echo "======================="

# Archivos HTML principales
echo -e "${YELLOW}📄 Archivos HTML Principales:${NC}"
show_file_info "frontend/index.html" "${RED}⚠️ " "Dashboard original (problemático)"
show_file_info "frontend/emergency-dashboard.html" "${GREEN}✅" "Dashboard definitivo FUNCIONAL"

# Backups y versiones antiguas
echo ""
echo -e "${YELLOW}💾 Backups y Versiones Anteriores:${NC}"
for file in frontend/index-*.html; do
    if [ -f "$file" ]; then
        show_file_info "$file" "${RED}🗑️ " "Backup automático"
    fi
done

for file in frontend/emergency-dashboard-*.html; do
    if [ -f "$file" ]; then
        show_file_info "$file" "${RED}🗑️ " "Backup de refinamiento"
    fi
done

# Archivos JavaScript
echo ""
echo -e "${YELLOW}📜 Archivos JavaScript:${NC}"
show_file_info "frontend/js/dashboard.js" "${YELLOW}📋" "Dashboard original (sin usar actualmente)"
show_file_info "frontend/js/charts.js" "${YELLOW}📋" "Charts manager original (sin usar actualmente)"
show_file_info "frontend/js/api.js" "${YELLOW}📋" "API client (sin usar actualmente)"
show_file_info "frontend/js/smart-contracts.js" "${YELLOW}📋" "Smart contracts manager (sin usar actualmente)"
show_file_info "frontend/js/kpi-fix.js" "${RED}🗑️ " "Script reparación KPIs"
show_file_info "frontend/js/emergency-fix.js" "${RED}🗑️ " "Script emergencia JavaScript"

# Backups de JavaScript
for file in frontend/js/*-backup-*.js; do
    if [ -f "$file" ]; then
        show_file_info "$file" "${RED}🗑️ " "Backup JavaScript automático"
    fi
done

# Archivos CSS
echo ""
echo -e "${YELLOW}🎨 Archivos CSS:${NC}"
show_file_info "frontend/css/styles.css" "${YELLOW}📋" "CSS original (sin usar actualmente)"
show_file_info "frontend/css/dashboard.css" "${RED}🗑️ " "CSS copia (duplicado)"

# Scripts de servidor
echo ""
echo -e "${YELLOW}🖥️  Scripts de Servidor:${NC}"
show_file_info "frontend/start-server.sh" "${GREEN}📋" "Script inicio servidor frontend"

# Logs
echo ""
echo -e "${YELLOW}📊 Logs y Temporales:${NC}"
show_file_info "frontend/logs/frontend.log" "${YELLOW}📋" "Log servidor frontend"
show_file_info "frontend/logs/frontend.pid" "${YELLOW}📋" "PID servidor frontend"

# Otros directorios importantes
echo ""
echo -e "${PURPLE}📁 OTROS DIRECTORIOS IMPORTANTES:${NC}"
echo "================================="
show_file_info "backend/app.js" "${GREEN}✅" "Servidor backend principal"
show_file_info "docker-compose.yml" "${GREEN}✅" "Configuración Docker"
show_file_info "README.md" "${GREEN}✅" "Documentación principal"

echo ""
echo ""
echo -e "${CYAN}📊 ANÁLISIS Y RECOMENDACIONES:${NC}"
echo "=============================="

echo ""
echo -e "${GREEN}✅ ARCHIVOS DEFINITIVOS (MANTENER):${NC}"
echo "===================================="
echo "📄 frontend/emergency-dashboard.html - DASHBOARD PRINCIPAL FUNCIONAL"
echo "🖥️  frontend/start-server.sh - Script servidor frontend"
echo "📊 frontend/logs/ - Logs operativos"
echo "🔧 backend/ - Todo el directorio backend"
echo "🐳 docker-compose.yml - Configuración infraestructura"
echo "📚 README.md - Documentación"

echo ""
echo -e "${YELLOW}📋 ARCHIVOS PARA PRESERVAR (FUTURO):${NC}"
echo "===================================="
echo "📜 frontend/js/dashboard.js - Para integración futura con backend real"
echo "📊 frontend/js/charts.js - Charts manager para desarrollo futuro" 
echo "🔌 frontend/js/api.js - API client para conexión backend"
echo "🎨 frontend/css/styles.css - CSS modular para desarrollo"

echo ""
echo -e "${RED}🗑️  ARCHIVOS PARA ELIMINAR (AUXILIARES):${NC}"
echo "========================================"
echo "🔧 Scripts de resolución de problemas (install-dashboard-v2.sh, fix-*.sh, etc.)"
echo "💾 Todos los backups automáticos (*-backup-*.html, *-backup-*.js)"
echo "📄 frontend/index.html - Dashboard original problemático"
echo "🗑️  frontend/js/kpi-fix.js - Script temporal"
echo "🗑️  frontend/js/emergency-fix.js - Script temporal"
echo "📋 frontend/css/dashboard.css - Duplicado"

echo ""
echo -e "${BLUE}📁 ESTRUCTURA DEFINITIVA RECOMENDADA:${NC}"
echo "====================================="
cat << 'EOF'
hyperledger-fabric-aeronautico/
├── README.md                                    ✅ MANTENER
├── docker-compose.yml                          ✅ MANTENER
├── step1-remove-notification.sh                📋 ULTIMO SCRIPT (mantener)
│
├── frontend/                                    
│   ├── emergency-dashboard.html                ✅ DASHBOARD PRINCIPAL
│   ├── start-server.sh                        ✅ SERVIDOR
│   ├── logs/                                   ✅ LOGS OPERATIVOS
│   ├── js/                                     📋 PARA DESARROLLO FUTURO
│   │   ├── dashboard.js                       (integración backend)
│   │   ├── charts.js                          (charts modulares)
│   │   └── api.js                             (conexión APIs)
│   └── css/                                    📋 PARA DESARROLLO FUTURO  
│       └── styles.css                         (estilos modulares)
│
├── backend/                                    ✅ MANTENER TODO
├── network/                                    ✅ MANTENER TODO
├── chaincodes/                                 ✅ MANTENER TODO
└── iot-simulator/                              ✅ MANTENER TODO
EOF

echo ""
echo -e "${PURPLE}🎯 DASHBOARD DEFINITIVO:${NC}"
echo "========================"
echo -e "${GREEN}📄 frontend/emergency-dashboard.html${NC}"
echo ""
echo "✅ Características:"
echo "   • 4 gráficos completamente funcionales"
echo "   • 6 KPIs animados"
echo "   • CSS y JavaScript integrados (25KB total)"
echo "   • Sin dependencias locales problemáticas"
echo "   • Funciona offline con datos demo"
echo "   • Compatible con todos los navegadores"
echo "   • Interfaz profesional y responsive"
echo ""
echo "🔄 Refinamiento:"
echo "   • Base para mejoras incrementales"
echo "   • Preparado para integración con backend real"
echo "   • Estructura escalable"

echo ""
echo -e "${CYAN}📋 PRÓXIMOS PASOS RECOMENDADOS:${NC}"
echo "============================="
echo "1. 🧹 Ejecutar script de limpieza (eliminar auxiliares)"
echo "2. 📁 Renombrar emergency-dashboard.html → index.html (opcional)"
echo "3. 🔄 Continuar refinamiento incremental"
echo "4. 🔌 Planear integración con backend real"
