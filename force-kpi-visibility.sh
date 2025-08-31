#!/bin/bash

echo "🔧 FORZANDO VISIBILIDAD DE KPIs - Corrección Directa"
echo "=================================================="

# Crear un CSS override específico
echo "💪 Creando override CSS específico..."

cat > frontend/css/kpi-override.css << 'EOF'
/* OVERRIDE FORZADO PARA VISIBILIDAD DE KPIs */
/* ============================================ */

/* Forzar color verde brillante en todos los valores de métricas */
.metric-value,
#total-aircraft,
#operational-aircraft, 
#annual-savings,
#current-roi,
#active-flights,
#blockchain-blocks {
    color: #22c55e !important;
    font-weight: 700 !important;
    font-size: 2.2rem !important;
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
}

/* Asegurar que los títulos también sean visibles */
.metric-title {
    color: #4a5568 !important;
    font-weight: 600 !important;
    visibility: visible !important;
    opacity: 1 !important;
}

/* Forzar visibilidad de todas las tarjetas KPI */
.metric-card {
    background: #ffffff !important;
    color: #1a202c !important;
    visibility: visible !important;
    opacity: 1 !important;
}

/* Asegurar que los headers de métricas sean visibles */
.metric-header {
    visibility: visible !important;
    opacity: 1 !important;
}

/* Forzar color para iconos */
.metric-icon {
    color: #3182ce !important;
    visibility: visible !important;
    opacity: 1 !important;
}

/* Override para asegurar que todos los textos principales sean visibles */
h1, h2, h3, h4, h5, h6 {
    color: #1a202c !important;
    visibility: visible !important;
}

/* Títulos de secciones */
.section-title {
    color: #1a202c !important;
    visibility: visible !important;
}

/* Texto de tabla */
.fleet-table th {
    color: #1a202c !important;
    background-color: #edf2f7 !important;
}

.fleet-table td {
    color: #4a5568 !important;
}

/* Debug: agregar bordes temporales para ver las cajas */
.metric-card {
    border: 2px solid #22c55e !important;
}
EOF

echo "✅ CSS override creado!"

# Agregar la referencia al HTML
echo "🔗 Agregando referencia al HTML..."

# Verificar si ya existe la referencia
if ! grep -q "kpi-override.css" frontend/index.html; then
    # Hacer backup del HTML
    cp frontend/index.html frontend/index-before-override.html
    
    # Agregar la referencia al CSS override justo antes del </head>
    sed -i.bak 's|</head>|    <link rel="stylesheet" href="css/kpi-override.css?v=2024">\n</head>|' frontend/index.html
    
    echo "✅ Referencia CSS agregada al HTML!"
else
    echo "⚠️  Referencia CSS ya existe en el HTML"
fi

echo ""
echo "🎯 VERIFICACIÓN:"
echo "================"
echo "1. CSS override: frontend/css/kpi-override.css"
echo "2. HTML actualizado: frontend/index.html"
echo ""
echo "🔄 Para ver los cambios:"
echo "1. Ve a: http://localhost:3001"
echo "2. Recarga completamente (Ctrl+F5 o Cmd+Shift+R)"
echo ""
echo "🟢 Los KPIs ahora deberían ser CLARAMENTE VISIBLES en verde brillante"
echo "📦 Las tarjetas tendrán bordes verdes temporales para debug"
