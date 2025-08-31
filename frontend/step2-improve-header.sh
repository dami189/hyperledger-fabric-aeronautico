#!/bin/bash

# 🎨 PASO 2: Mejorar Header y Títulos - Dashboard v2.1

echo "🎨 PASO 2: Mejorando Header y Títulos del Dashboard"
echo "=================================================="

# Verificar que existe el archivo
if [ ! -f "frontend/emergency-dashboard.html" ]; then
    echo "❌ Error: frontend/emergency-dashboard.html no encontrado"
    exit 1
fi

# Crear backup
echo "📋 Creando backup del Paso 1..."
cp frontend/emergency-dashboard.html frontend/emergency-dashboard-step1-backup.html

echo "🎨 Aplicando mejoras..."

# 1. Mejorar gradiente del header
echo "1️⃣ Mejorando gradiente del header..."
sed -i.bak 's/background: rgba(255,255,255,0.1);/background: linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.05) 100%);/' frontend/emergency-dashboard.html

# 2. Mejorar título principal
echo "2️⃣ Refinando tipografía del título..."
sed -i.bak2 's/font-size: 2.5rem;/font-size: 2.8rem; font-weight: 700; letter-spacing: -0.02em;/' frontend/emergency-dashboard.html

# 3. Mejorar sombra del título
echo "3️⃣ Mejorando sombras..."
sed -i.bak3 's/margin-bottom: 10px;/margin-bottom: 10px; text-shadow: 0 4px 8px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2);/' frontend/emergency-dashboard.html

# 4. Mejorar padding del header
echo "4️⃣ Optimizando espaciado..."
sed -i.bak4 's/padding: 20px;/padding: 25px 20px 30px 20px;/' frontend/emergency-dashboard.html

# 5. Mejorar títulos de gráficos
echo "5️⃣ Refinando títulos de gráficos..."
sed -i.bak5 's/font-size: 1.3rem; font-weight: 600;/font-size: 1.4rem; font-weight: 700; letter-spacing: -0.005em;/' frontend/emergency-dashboard.html

# Limpiar archivos temporales
rm -f frontend/emergency-dashboard.html.bak*

echo ""
echo "✅ PASO 2 COMPLETADO"
echo ""
echo "📋 Mejoras aplicadas:"
echo "   🎨 Gradiente sofisticado en header"
echo "   📝 Tipografía mejorada"
echo "   🌟 Sombras más elegantes"
echo "   📐 Espaciado optimizado"
echo ""
echo "🔍 Verificar: open frontend/emergency-dashboard.html"
