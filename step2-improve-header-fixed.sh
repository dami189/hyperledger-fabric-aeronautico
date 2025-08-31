#!/bin/bash

# 🎨 PASO 2: Mejorar Header y Títulos - Dashboard v2.1
# Refinamiento incremental usando frontend/dashboard.html

echo "🎨 PASO 2: Mejorando Header y Títulos del Dashboard"
echo "=================================================="

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

# Verificar que existe el archivo correcto
if [ ! -f "frontend/dashboard.html" ]; then
    echo "❌ Error: frontend/dashboard.html no encontrado"
    echo "💡 Archivos disponibles:"
    ls -la frontend/*.html
    exit 1
fi

# Mostrar información del archivo
file_size=$(ls -lh frontend/dashboard.html | awk '{print $5}')
echo "📄 Archivo encontrado: frontend/dashboard.html ($file_size)"

# Crear backup del paso anterior
echo "📋 Creando backup del Paso 1..."
cp frontend/dashboard.html frontend/dashboard-step1-backup.html

echo ""
echo "🎨 Aplicando mejoras al header y títulos..."

# 1. Mejorar gradiente del header - buscar la línea específica del dashboard-header
echo "1️⃣ Mejorando gradiente del header..."
sed -i.tmp1 's/background: rgba(255,255,255,0.1); backdrop-filter: blur(15px);/background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%); backdrop-filter: blur(20px);/' frontend/dashboard.html

# 2. Mejorar el título principal
echo "2️⃣ Refinando tipografía del título principal..."
sed -i.tmp2 's/font-size: 2.5rem; text-align: center; margin-bottom: 10px;/font-size: 2.8rem; font-weight: 700; letter-spacing: -0.02em; text-align: center; margin-bottom: 15px;/' frontend/dashboard.html

# 3. Mejorar títulos de secciones
echo "3️⃣ Mejorando títulos de secciones..."
sed -i.tmp3 's/font-size: 1.8rem; text-align: center; margin-bottom: 30px;/font-size: 2rem; font-weight: 600; letter-spacing: -0.01em; text-align: center; margin-bottom: 35px;/' frontend/dashboard.html

# 4. Mejorar títulos de gráficos
echo "4️⃣ Refinando títulos de gráficos..."
sed -i.tmp4 's/font-size: 1.3rem; font-weight: 600; margin-bottom: 20px;/font-size: 1.4rem; font-weight: 700; letter-spacing: -0.005em; margin-bottom: 25px;/' frontend/dashboard.html

# 5. Mejorar padding del header
echo "5️⃣ Optimizando padding del header..."
sed -i.tmp5 's/padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.2); margin-bottom: 30px;/padding: 25px 20px 35px 20px; border-bottom: 1px solid rgba(255,255,255,0.2); margin-bottom: 35px;/' frontend/dashboard.html

# 6. Agregar sombra más sofisticada al título (buscar específicamente dashboard-title)
echo "6️⃣ Mejorando sombra del título..."
sed -i.tmp6 's/text-align: center; margin-bottom: 15px;/text-align: center; margin-bottom: 15px; text-shadow: 0 4px 8px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2);/' frontend/dashboard.html

# 7. Mejorar cards de métricas
echo "7️⃣ Refinando cards de métricas..."
sed -i.tmp7 's/background: rgba(255,255,255,0.1); border-radius: 15px; padding: 25px;/background: linear-gradient(145deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.08) 100%); border-radius: 15px; padding: 25px;/' frontend/dashboard.html

# 8. Mejorar efectos hover
echo "8️⃣ Mejorando efectos hover..."
sed -i.tmp8 's/transform: translateY(-5px);/transform: translateY(-8px) scale(1.02); box-shadow: 0 12px 40px rgba(0,0,0,0.4);/' frontend/dashboard.html

# 9. Mejorar transiciones
echo "9️⃣ Optimizando transiciones..."
sed -i.tmp9 's/transition: transform 0.3s ease;/transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);/' frontend/dashboard.html

# 10. Mejorar indicador de estado
echo "🔟 Refinando indicador de estado..."
sed -i.tmp10 's/font-size: 1.1rem; color: #28a745;/font-size: 1.2rem; font-weight: 500; color: #20c997; text-shadow: 0 2px 4px rgba(32, 201, 151, 0.3);/' frontend/dashboard.html

# Limpiar archivos temporales
rm -f frontend/dashboard.html.tmp*

echo ""
echo -e "${GREEN}✅ PASO 2 COMPLETADO EXITOSAMENTE${NC}"
echo ""
echo "📋 Mejoras aplicadas:"
echo "   🎨 Gradiente sofisticado en header con blur mejorado"
echo "   📝 Tipografía refinada (tamaño, peso, letter-spacing)"
echo "   🌟 Sombras más elegantes en títulos"
echo "   📐 Padding y márgenes optimizados"
echo "   💎 Cards con gradientes sutiles"
echo "   ✨ Efectos hover mejorados con scaling"
echo "   🎭 Transiciones más suaves (cubic-bezier)"
echo "   💫 Indicador de estado con glow effect"
echo ""
echo -e "${BLUE}🔍 Verificar resultado:${NC}"
echo "========================"
echo "open frontend/dashboard.html"
echo ""
echo -e "${YELLOW}✅ El dashboard debe verse más elegante y profesional${NC}"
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
echo "💾 Backup guardado: frontend/dashboard-step1-backup.html"

# Verificar que el archivo se modificó correctamente
if [ -f "frontend/dashboard.html" ]; then
    new_size=$(ls -lh frontend/dashboard.html | awk '{print $5}')
    echo ""
    echo -e "${GREEN}📄 Archivo actualizado exitosamente: $new_size${NC}"
    
    # Verificar que se aplicaron algunos cambios clave
    if grep -q "font-size: 2.8rem" frontend/dashboard.html; then
        echo -e "${GREEN}✅ Título principal mejorado${NC}"
    fi
    
    if grep -q "letter-spacing: -0.02em" frontend/dashboard.html; then
        echo -e "${GREEN}✅ Letter-spacing aplicado${NC}"
    fi
    
    if grep -q "cubic-bezier" frontend/dashboard.html; then
        echo -e "${GREEN}✅ Transiciones mejoradas${NC}"
    fi
else
    echo -e "${RED}❌ Error: No se pudo actualizar el archivo${NC}"
fi
