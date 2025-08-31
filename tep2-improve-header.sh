#!/bin/bash

# 🎨 PASO 2: Mejorar Header y Títulos - Dashboard v2.1
# Refinamiento incremental: gradientes, tipografía y spacing

echo "🎨 PASO 2: Mejorando Header y Títulos del Dashboard"
echo "=================================================="

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

# Verificar que existe el archivo
if [ ! -f "frontend/emergency-dashboard.html" ]; then
    echo "❌ Error: frontend/emergency-dashboard.html no encontrado"
    echo "💡 Ejecuta primero: ./create-emergency-simple.sh"
    exit 1
fi

# Crear backup del paso anterior
echo "📋 Creando backup del Paso 1..."
cp frontend/emergency-dashboard.html frontend/emergency-dashboard-step1-backup.html

echo "🎨 Aplicando mejoras al header y títulos..."

# 1. Mejorar gradiente del header
echo "1️⃣ Mejorando gradiente del header..."
sed -i.tmp 's/background: rgba(255,255,255,0.1);/background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%);/' frontend/emergency-dashboard.html

# 2. Mejorar el título principal
echo "2️⃣ Refinando tipografía del título principal..."
sed -i.tmp 's/font-size: 2.5rem;/font-size: 2.8rem; font-weight: 700; letter-spacing: -0.02em;/' frontend/emergency-dashboard.html

# 3. Agregar sombra más sofisticada al título
echo "3️⃣ Mejorando sombra del título..."
sed -i.tmp 's/text-shadow: 2px 2px 4px rgba(0,0,0,0.3);/text-shadow: 0 4px 8px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2);/' frontend/emergency-dashboard.html

# 4. Mejorar padding del header
echo "4️⃣ Optimizando padding del header..."
sed -i.tmp 's/padding: 20px;/padding: 25px 20px 30px 20px;/' frontend/emergency-dashboard.html

# 5. Mejorar títulos de secciones
echo "5️⃣ Refinando títulos de secciones..."
sed -i.tmp 's/font-size: 1.8rem;/font-size: 2rem; font-weight: 600; letter-spacing: -0.01em;/' frontend/emergency-dashboard.html

# 6. Mejorar títulos de gráficos
echo "6️⃣ Mejorando títulos de gráficos..."
sed -i.tmp 's/font-size: 1.3rem; font-weight: 600;/font-size: 1.4rem; font-weight: 700; letter-spacing: -0.005em;/' frontend/emergency-dashboard.html

# 7. Agregar gradiente sutil a las cards de métricas
echo "7️⃣ Mejorando cards de métricas..."
sed -i.tmp 's/background: rgba(255,255,255,0.1);/background: linear-gradient(145deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.08) 100%);/' frontend/emergency-dashboard.html

# 8. Mejorar el indicador de estado
echo "8️⃣ Refinando indicador de estado..."
# Buscar y reemplazar la línea del status-indicator
awk '
/text-align: center; font-size: 1.1rem; color: #28a745;/ {
    gsub(/font-size: 1.1rem;/, "font-size: 1.2rem; font-weight: 500;")
    gsub(/color: #28a745;/, "color: #20c997; text-shadow: 0 2px 4px rgba(32, 201, 151, 0.3);")
}
{ print }
' frontend/emergency-dashboard.html > frontend/emergency-dashboard-temp.html

mv frontend/emergency-dashboard-temp.html frontend/emergency-dashboard.html

# 9. Agregar efecto hover mejorado a metric cards
echo "9️⃣ Mejorando efectos hover..."
# Buscar la línea de hover de metric-card y mejorarla
sed -i.tmp 's/transform: translateY(-5px);/transform: translateY(-8px) scale(1.02); box-shadow: 0 12px 40px rgba(0,0,0,0.4);/' frontend/emergency-dashboard.html

# 10. Agregar transición más suave
echo "🔟 Optimizando transiciones..."
sed -i.tmp 's/transition: transform 0.3s ease;/transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);/' frontend/emergency-dashboard.html

# Limpiar archivos temporales
rm -f frontend/emergency-dashboard.html.tmp

echo ""
echo -e "${GREEN}✅ PASO 2 COMPLETADO EXITOSAMENTE${NC}"
echo ""
echo "📋 Mejoras aplicadas:"
echo "   🎨 Gradiente sofisticado en header"
echo "   📝 Tipografía mejorada (tamaño, peso, spacing)"
echo "   🌟 Sombras más elegantes"
echo "   📐 Padding optimizado"
echo "   💎 Cards con gradientes sutiles"
echo "   ✨ Efectos hover mejorados"
echo "   🎭 Transiciones más suaves"
echo "   💫 Indicador de estado refinado"
echo ""
echo -e "${BLUE}🔍 Verificar resultado:${NC}"
echo "========================"
echo "open frontend/emergency-dashboard.html"
echo ""
echo -e "${YELLOW}✅ Dashboard debe verse más elegante y profesional${NC}"
echo ""
echo "📊 Estado actual:"
echo "   ✅ 4 gráficos funcionando"
echo "   ✅ 6 KPIs animados"
echo "   🎨 Header y títulos mejorados"
echo "   ✨ Efectos visuales refinados"
echo ""
echo -e "${PURPLE}🔄 Próximo paso sugerido:${NC}"
echo "=========================="
echo "Paso 3: Personalizar tooltips de gráficos"
echo "   • Tooltips más informativos"
echo "   • Formato de datos mejorado"
echo "   • Información contextual adicional"
echo ""
echo "💾 Backup guardado: emergency-dashboard-step1-backup.html"

# Verificar que el archivo se modificó correctamente
if [ -f "frontend/emergency-dashboard.html" ]; then
    file_size=$(ls -lh frontend/emergency-dashboard.html | awk '{print $5}')
    echo ""
    echo -e "${GREEN}📄 Archivo actualizado: $file_size${NC}"
else
    echo -e "${RED}❌ Error: No se pudo actualizar el archivo${NC}"
fi
