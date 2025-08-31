#!/bin/bash

# 🔧 PASO 1: Quitar Notificación de Éxito
# Mejora incremental del dashboard

echo "🔧 PASO 1: Removiendo notificación 'Dashboard funcionando correctamente'"
echo "======================================================================="

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Verificar que existe el archivo
if [ ! -f "frontend/emergency-dashboard.html" ]; then
    echo "❌ Error: frontend/emergency-dashboard.html no encontrado"
    echo "💡 Ejecuta primero: ./create-emergency-simple.sh"
    exit 1
fi

# Crear backup del paso anterior
echo "📋 Creando backup..."
cp frontend/emergency-dashboard.html frontend/emergency-dashboard-step0-backup.html

echo "🗑️  Removiendo notificación de éxito..."

# Remover la notificación de éxito del CSS
sed -i.bak '/\.success-notification {/,/}/d' frontend/emergency-dashboard.html

# Remover el div de notificación del HTML
sed -i '/success-notification/d' frontend/emergency-dashboard.html

# Limpiar archivos temporales
rm -f frontend/emergency-dashboard.html.bak

echo ""
echo -e "${GREEN}✅ PASO 1 COMPLETADO${NC}"
echo ""
echo "📋 Cambios realizados:"
echo "   🗑️  Notificación de éxito removida"
echo "   📄 CSS de notificación eliminado"
echo "   💾 Backup guardado: emergency-dashboard-step0-backup.html"
echo ""
echo -e "${BLUE}🔍 Verificar resultado:${NC}"
echo "========================"
echo "open frontend/emergency-dashboard.html"
echo ""
echo -e "${YELLOW}✅ Dashboard debe verse IGUAL pero SIN la notificación verde${NC}"
echo ""
echo "📊 Estado actual:"
echo "   ✅ 4 gráficos funcionando"
echo "   ✅ 6 KPIs animados"
echo "   ✅ Interfaz profesional"
echo "   🗑️  Notificación removida"
echo ""
echo "🔄 Próximo paso sugerido:"
echo "   • Mejorar colores del header"
echo "   • Ajustar spacing de elementos"
echo "   • Personalizar tooltips de gráficos"
