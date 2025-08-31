#!/bin/bash

# 💬 PASO 3: Personalizar Tooltips de Gráficos - Dashboard v2.1
# Refinamiento incremental: tooltips informativos, formato mejorado, contexto adicional

echo "💬 PASO 3: Personalizando Tooltips de Gráficos del Dashboard"
echo "=========================================================="

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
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
echo "📋 Creando backup del Paso 2..."
cp frontend/dashboard.html frontend/dashboard-step2-backup.html

echo ""
echo "💬 Aplicando mejoras a tooltips de gráficos..."

# 1. Mejorar tooltips del ROI Chart
echo "1️⃣ Mejorando tooltips del ROI Chart..."

# Buscar la sección del ROI Chart y reemplazar las opciones de tooltip
awk '
BEGIN { in_roi_chart = 0; in_options = 0; bracket_count = 0 }

# Detectar inicio del ROI Chart
/new Chart\(document\.getElementById\("roi-chart"\)/ {
    in_roi_chart = 1
    print
    next
}

# Si estamos en ROI Chart, buscar options
in_roi_chart && /options: \{/ {
    in_options = 1
    bracket_count = 1
    print "                options: {"
    print "                    responsive: true, maintainAspectRatio: false,"
    print "                    plugins: {"
    print "                        legend: { labels: { color: \"white\" } },"
    print "                        tooltip: {"
    print "                            backgroundColor: \"rgba(0, 0, 0, 0.9)\","
    print "                            titleColor: \"#4ecdc4\","
    print "                            bodyColor: \"white\","
    print "                            borderColor: \"#4ecdc4\","
    print "                            borderWidth: 2,"
    print "                            cornerRadius: 10,"
    print "                            displayColors: true,"
    print "                            callbacks: {"
    print "                                title: function(context) {"
    print "                                    return \"📈 Proyección ROI - Año \" + context[0].label;"
    print "                                },"
    print "                                label: function(context) {"
    print "                                    const value = context.parsed.y;"
    print "                                    const prevValue = context.dataIndex > 0 ? context.dataset.data[context.dataIndex - 1] : 0;"
    print "                                    const growth = prevValue > 0 ? ((value - prevValue) / prevValue * 100).toFixed(1) : 0;"
    print "                                    let trend = \"\";"
    print "                                    if (growth > 20) trend = \"🚀 Crecimiento Excelente\";"
    print "                                    else if (growth > 10) trend = \"📈 Crecimiento Sólido\";"
    print "                                    else if (growth > 0) trend = \"✅ Crecimiento Moderado\";"
    print "                                    "
    print "                                    return ["
    print "                                        \"💰 ROI: \" + value + \"%\","
    print "                                        growth > 0 ? \"📊 Crecimiento: +\" + growth + \"%\" : \"\","
    print "                                        trend,"
    print "                                        \"🎯 Meta 2027: 300%+\""
    print "                                    ].filter(Boolean);"
    print "                                }"
    print "                            }"
    print "                        }"
    print "                    },"
    next
}

# Contar brackets para saber cuándo termina options
in_options {
    for (i = 1; i <= length($0); i++) {
        char = substr($0, i, 1)
        if (char == "{") bracket_count++
        if (char == "}") bracket_count--
    }
    
    if (bracket_count <= 0) {
        in_options = 0
        in_roi_chart = 0
    }
    
    if (!in_options) print
    next
}

# Imprimir líneas normales
!in_roi_chart { print }
in_roi_chart && !in_options { print }

' frontend/dashboard.html > frontend/dashboard-temp1.html

mv frontend/dashboard-temp1.html frontend/dashboard.html

# 2. Mejorar tooltips del Flight Chart
echo "2️⃣ Mejorando tooltips del Flight Status Chart..."

awk '
BEGIN { in_flight_chart = 0; in_options = 0; bracket_count = 0 }

# Detectar inicio del Flight Chart
/new Chart\(document\.getElementById\("flight-chart"\)/ {
    in_flight_chart = 1
    print
    next
}

# Si estamos en Flight Chart, buscar options
in_flight_chart && /options: \{/ {
    in_options = 1
    bracket_count = 1
    print "                options: {"
    print "                    responsive: true, maintainAspectRatio: false, cutout: \"65%\","
    print "                    plugins: {"
    print "                        legend: {"
    print "                            position: \"bottom\", labels: { color: \"white\" }"
    print "                        },"
    print "                        tooltip: {"
    print "                            backgroundColor: \"rgba(0, 0, 0, 0.9)\","
    print "                            titleColor: \"#4ecdc4\","
    print "                            bodyColor: \"white\","
    print "                            borderColor: \"#4ecdc4\","
    print "                            borderWidth: 2,"
    print "                            cornerRadius: 10,"
    print "                            callbacks: {"
    print "                                title: function(context) {"
    print "                                    return \"✈️ Estado de Vuelos - \" + context[0].label;"
    print "                                },"
    print "                                label: function(context) {"
    print "                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);"
    print "                                    const percentage = ((context.parsed / total) * 100).toFixed(1);"
    print "                                    const value = context.parsed;"
    print "                                    "
    print "                                    let icon = \"\";"
    print "                                    let status = \"\";"
    print "                                    switch(context.label) {"
    print "                                        case \"Activos\": icon = \"🟢\"; status = \"En vuelo ahora\"; break;"
    print "                                        case \"Preparación\": icon = \"🟡\"; status = \"Listos para despegue\"; break;"
    print "                                        case \"Completados\": icon = \"🔵\"; status = \"Aterrizados hoy\"; break;"
    print "                                        case \"Cancelados\": icon = \"🔴\"; status = \"Suspendidos\"; break;"
    print "                                    }"
    print "                                    "
    print "                                    return ["
    print "                                        icon + \" \" + value + \" vuelos (\" + percentage + \"%)\","
    print "                                        \"📊 \" + status,"
    print "                                        \"🌍 Total flota: \" + total + \" vuelos\""
    print "                                    ];"
    print "                                }"
    print "                            }"
    print "                        }"
    print "                    }"
    next
}

# Contar brackets
in_options {
    for (i = 1; i <= length($0); i++) {
        char = substr($0, i, 1)
        if (char == "{") bracket_count++
        if (char == "}") bracket_count--
    }
    
    if (bracket_count <= 0) {
        in_options = 0
        in_flight_chart = 0
    }
    
    if (!in_options) print
    next
}

!in_flight_chart { print }
in_flight_chart && !in_options { print }

' frontend/dashboard.html > frontend/dashboard-temp2.html

mv frontend/dashboard-temp2.html frontend/dashboard.html

# 3. Mejorar tooltips del Maintenance Chart
echo "3️⃣ Mejorando tooltips del Maintenance Chart..."

awk '
BEGIN { in_maintenance_chart = 0; in_options = 0; bracket_count = 0 }

/new Chart\(document\.getElementById\("maintenance-chart"\)/ {
    in_maintenance_chart = 1
    print
    next
}

in_maintenance_chart && /options: \{/ {
    in_options = 1
    bracket_count = 1
    print "                options: {"
    print "                    responsive: true, maintainAspectRatio: false,"
    print "                    plugins: {"
    print "                        legend: { labels: { color: \"white\" } },"
    print "                        tooltip: {"
    print "                            backgroundColor: \"rgba(0, 0, 0, 0.9)\","
    print "                            titleColor: \"#4ecdc4\","
    print "                            bodyColor: \"white\","
    print "                            borderColor: \"#4ecdc4\","
    print "                            borderWidth: 2,"
    print "                            cornerRadius: 10,"
    print "                            callbacks: {"
    print "                                title: function(context) {"
    print "                                    return \"🔧 Mantenimiento - \" + context[0].label;"
    print "                                },"
    print "                                label: function(context) {"
    print "                                    const value = context.parsed.y;"
    print "                                    const isBlockchain = context.dataset.label.includes(\"Blockchain\");"
    print "                                    const traditionVal = isBlockchain ? null : value;"
    print "                                    const blockchainVal = isBlockchain ? value : null;"
    print "                                    "
    print "                                    let saving = \"\";"
    print "                                    if (context.datasetIndex === 1) {"
    print "                                        const tradData = context.chart.data.datasets[0].data[context.dataIndex];"
    print "                                        const savings = tradData - value;"
    print "                                        const savingPct = ((savings / tradData) * 100).toFixed(1);"
    print "                                        saving = \"💰 Ahorro: $\" + savings + \"K (\" + savingPct + \"%)\";"
    print "                                    }"
    print "                                    "
    print "                                    return ["
    print "                                        \"💵 Costo: $\" + value + \"K\","
    print "                                        isBlockchain ? \"⛓️ Con tecnología blockchain\" : \"🏭 Método tradicional\","
    print "                                        saving"
    print "                                    ].filter(Boolean);"
    print "                                }"
    print "                            }"
    print "                        }"
    print "                    },"
    next
}

in_options {
    for (i = 1; i <= length($0); i++) {
        char = substr($0, i, 1)
        if (char == "{") bracket_count++
        if (char == "}") bracket_count--
    }
    
    if (bracket_count <= 0) {
        in_options = 0
        in_maintenance_chart = 0
    }
    
    if (!in_options) print
    next
}

!in_maintenance_chart { print }
in_maintenance_chart && !in_options { print }

' frontend/dashboard.html > frontend/dashboard-temp3.html

mv frontend/dashboard-temp3.html frontend/dashboard.html

# 4. Mejorar tooltips del IoT Chart
echo "4️⃣ Mejorando tooltips del IoT Sensors Chart..."

awk '
BEGIN { in_iot_chart = 0; in_options = 0; bracket_count = 0 }

/new Chart\(document\.getElementById\("iot-chart"\)/ {
    in_iot_chart = 1
    print
    next
}

in_iot_chart && /options: \{/ {
    in_options = 1
    bracket_count = 1
    print "                options: {"
    print "                    responsive: true, maintainAspectRatio: false,"
    print "                    plugins: {"
    print "                        legend: { labels: { color: \"white\" } },"
    print "                        tooltip: {"
    print "                            backgroundColor: \"rgba(0, 0, 0, 0.9)\","
    print "                            titleColor: \"#4ecdc4\","
    print "                            bodyColor: \"white\","
    print "                            borderColor: \"#4ecdc4\","
    print "                            borderWidth: 2,"
    print "                            cornerRadius: 10,"
    print "                            callbacks: {"
    print "                                title: function(context) {"
    print "                                    return \"📡 Sensores IoT - \" + context[0].label;"
    print "                                },"
    print "                                label: function(context) {"
    print "                                    const value = context.parsed.y;"
    print "                                    const label = context.dataset.label;"
    print "                                    "
    print "                                    let unit = \"\";"
    print "                                    let status = \"\";"
    print "                                    let icon = \"\";"
    print "                                    "
    print "                                    if (label.includes(\"Temperatura\")) {"
    print "                                        unit = \"°C\";"
    print "                                        icon = \"🌡️\";"
    print "                                        if (value > 870) status = \"⚠️ ALTA - Revisar refrigeración\";"
    print "                                        else if (value > 860) status = \"🟡 Elevada - Monitorear\";"
    print "                                        else status = \"✅ Normal - Operando bien\";"
    print "                                    } else if (label.includes(\"RPM\")) {"
    print "                                        unit = \" RPM\";"
    print "                                        icon = \"⚙️\";"
    print "                                        if (value > 2400) status = \"⚡ Alto rendimiento\";"
    print "                                        else if (value < 2300) status = \"🔻 Rendimiento bajo\";"
    print "                                        else status = \"✅ Rendimiento óptimo\";"
    print "                                    } else if (label.includes(\"Combustible\")) {"
    print "                                        unit = \"%\";"
    print "                                        icon = \"⛽\";"
    print "                                        if (value < 20) status = \"🚨 CRÍTICO - Reabastecer\";"
    print "                                        else if (value < 40) status = \"⚠️ Bajo - Planificar recarga\";"
    print "                                        else status = \"✅ Suficiente combustible\";"
    print "                                    }"
    print "                                    "
    print "                                    return ["
    print "                                        icon + \" \" + value + unit,"
    print "                                        \"📊 \" + status,"
    print "                                        \"🕐 Tiempo real - Actualizado ahora\""
    print "                                    ];"
    print "                                }"
    print "                            }"
    print "                        }"
    print "                    },"
    next
}

in_options {
    for (i = 1; i <= length($0); i++) {
        char = substr($0, i, 1)
        if (char == "{") bracket_count++
        if (char == "}") bracket_count--
    }
    
    if (bracket_count <= 0) {
        in_options = 0
        in_iot_chart = 0
    }
    
    if (!in_options) print
    next
}

!in_iot_chart { print }
in_iot_chart && !in_options { print }

' frontend/dashboard.html > frontend/dashboard-temp4.html

mv frontend/dashboard-temp4.html frontend/dashboard.html

echo ""
echo -e "${GREEN}✅ PASO 3 COMPLETADO EXITOSAMENTE${NC}"
echo ""
echo "📋 Mejoras aplicadas a tooltips:"
echo "   💬 Tooltips con fondo oscuro y bordes elegantes"
echo "   🎨 Colores personalizados (título cyan, contenido blanco)"
echo "   📊 Información contextual rica (tendencias, porcentajes, estados)"
echo "   🔢 Formato mejorado de datos (unidades, símbolos, iconos)"
echo "   ⚠️  Alertas inteligentes (temperaturas altas, combustible bajo)"
echo "   📈 Cálculos automáticos (crecimiento ROI, ahorros mantenimiento)"
echo "   🌐 Información adicional (totales, metas, tiempo real)"
echo "   ✨ Bordes redondeados y efectos visuales"
echo ""
echo -e "${BLUE}🔍 Verificar resultado:${NC}"
echo "========================"
echo "open frontend/dashboard.html"
echo ""
echo -e "${YELLOW}✅ Pasa el mouse sobre los gráficos para ver tooltips mejorados${NC}"
echo ""
echo "💾 Backup guardado: frontend/dashboard-step2-backup.html"

# Verificar que el archivo se modificó correctamente
if [ -f "frontend/dashboard.html" ]; then
    new_size=$(ls -lh frontend/dashboard.html | awk '{print $5}')
    echo ""
    echo -e "${GREEN}📄 Archivo actualizado exitosamente: $new_size${NC}"
    
    # Verificar que se aplicaron algunos cambios clave
    if grep -q "titleColor.*4ecdc4" frontend/dashboard.html; then
        echo -e "${GREEN}✅ Tooltips personalizados aplicados${NC}"
    fi
    
    if grep -q "cornerRadius.*10" frontend/dashboard.html; then
        echo -e "${GREEN}✅ Bordes redondeados configurados${NC}"
    fi
    
    if grep -q "Crecimiento" frontend/dashboard.html; then
        echo -e "${GREEN}✅ Información contextual agregada${NC}"
    fi
else
    echo -e "${RED}❌ Error: No se pudo actualizar el archivo${NC}"
fi
