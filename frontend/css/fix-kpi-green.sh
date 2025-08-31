#!/bin/bash

echo "💚 CAMBIANDO KPIs A COLOR VERDE"
echo "==============================="

# Backup del CSS actual
echo "📋 Haciendo backup..."
cp frontend/css/styles.css frontend/css/styles-before-green.css

# Aplicar cambios para KPIs verdes
echo "🎨 Aplicando color verde a KPIs..."

# Usar sed para cambiar el color de los valores de métricas
sed -i.bak 's/color: var(--text-primary); \/\* CORREGIDO: texto principal oscuro \*\//color: #22c55e; \/\* KPI VERDE \*\//' frontend/css/styles.css

# También cambiar cualquier otro .metric-value que pueda existir
sed -i.bak2 's/--text-primary/--success-color/g' frontend/css/styles.css

# Crear una versión específica para KPIs verdes
cat >> frontend/css/styles.css << 'EOF'

/* OVERRIDE ESPECÍFICO PARA KPIs VERDES */
.metric-value {
    font-size: 2.2rem;
    font-weight: 700;
    color: #22c55e !important; /* VERDE BRILLANTE PARA KPIs */
    margin-bottom: 0.5rem;
    line-height: 1.2;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* Variante alternativa más oscura para mejor contraste */
.metric-value.dark-green {
    color: #16a34a !important; /* VERDE MÁS OSCURO */
}

/* Efecto de brillo sutil para los KPIs */
.metric-card:hover .metric-value {
    color: #15ef3b !important; /* VERDE MÁS BRILLANTE AL HOVER */
    transition: color 0.3s ease;
}

EOF

echo "✅ KPIs cambiados a color verde!"
echo ""
echo "🎨 Colores aplicados:"
echo "   - Color principal: #22c55e (verde brillante)"
echo "   - Color hover: #15ef3b (verde más brillante)"
echo "   - Color alternativo: #16a34a (verde oscuro)"
echo ""
echo "🔄 Para ver los cambios:"
echo "1. Actualiza tu navegador (Ctrl+F5 o Cmd+Shift+R)"
echo "2. Ve a: http://localhost:3001"
echo ""
echo "¡Los KPIs ahora deberían verse en verde brillante!"
