#!/bin/bash

echo "🎨 CORRIGIENDO COLORES CSS - Dashboard v2.0"
echo "==========================================="

# Backup del CSS actual
echo "📋 Haciendo backup del CSS actual..."
cp frontend/css/styles.css frontend/css/styles-backup-$(date +%Y%m%d-%H%M%S).css

# Aplicar las correcciones de colores más críticas
echo "🎨 Aplicando correcciones de contraste..."

cat > frontend/css/styles.css << 'EOF'
/* DASHBOARD BLOCKCHAIN AERONÁUTICO v2.0 - CSS CORREGIDO */
/* ================================================================ */

:root {
    /* Colores principales - con contraste mejorado */
    --primary-color: #1a365d;
    --secondary-color: #2d3748;
    --accent-color: #3182ce;
    --success-color: #38a169;
    --warning-color: #ed8936;
    --danger-color: #e53e3e;
    
    /* Colores de fondo */
    --bg-primary: #f7fafc;
    --bg-secondary: #edf2f7;
    --bg-card: #ffffff;
    --bg-dark: #1a202c;
    
    /* Colores de texto - CORREGIDOS para contraste */
    --text-primary: #1a202c;        /* Texto principal oscuro */
    --text-secondary: #4a5568;      /* Texto secundario */
    --text-light: #718096;          /* Texto claro */
    --text-white: #ffffff;          /* Texto blanco */
    --text-muted: #a0aec0;          /* Texto menos prominente */
    
    /* Bordes y sombras */
    --border-color: #e2e8f0;
    --shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    
    /* Gradientes */
    --gradient-primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    --gradient-secondary: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    --gradient-success: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

/* Reset y base */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: var(--bg-primary);
    color: var(--text-primary); /* CORREGIDO: texto oscuro sobre fondo claro */
    line-height: 1.6;
    min-height: 100vh;
}

/* Header del dashboard */
.dashboard-header {
    background: var(--gradient-primary);
    color: var(--text-white);
    padding: 2rem 0;
    text-align: center;
    margin-bottom: 2rem;
    box-shadow: var(--shadow-md);
}

.dashboard-header h1 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    color: var(--text-white); /* CORREGIDO: texto blanco en header oscuro */
}

.dashboard-header p {
    font-size: 1.1rem;
    opacity: 0.9;
    color: var(--text-white); /* CORREGIDO */
}

/* Container principal */
.container {
    max-width: 1400px;
    margin: 0 auto;
    padding: 0 1rem;
}

/* Grid de métricas */
.metrics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 3rem;
}

/* Tarjetas KPI */
.metric-card {
    background: var(--bg-card);
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: var(--shadow-md);
    border: 1px solid var(--border-color);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
}

.metric-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg);
}

.metric-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: var(--gradient-primary);
}

.metric-header {
    display: flex;
    align-items: center;
    margin-bottom: 1rem;
}

.metric-icon {
    font-size: 1.5rem;
    color: var(--accent-color);
    margin-right: 0.5rem;
}

.metric-title {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-secondary); /* CORREGIDO: texto visible */
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.metric-value {
    font-size: 2.2rem;
    font-weight: 700;
    color: var(--text-primary); /* CORREGIDO: texto principal oscuro */
    margin-bottom: 0.5rem;
    line-height: 1.2;
}

.metric-change {
    font-size: 0.85rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.25rem;
}

.metric-change.positive {
    color: var(--success-color);
}

.metric-change.negative {
    color: var(--danger-color);
}

.metric-change.neutral {
    color: var(--text-light);
}

/* Secciones principales */
.main-section {
    background: var(--bg-card);
    border-radius: 12px;
    padding: 2rem;
    margin-bottom: 2rem;
    box-shadow: var(--shadow-md);
    border: 1px solid var(--border-color);
}

.section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid var(--border-color);
}

.section-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--text-primary); /* CORREGIDO */
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.section-subtitle {
    font-size: 0.9rem;
    color: var(--text-secondary); /* CORREGIDO */
    margin-top: 0.25rem;
}

/* Grid de gráficos */
.charts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
    gap: 2rem;
    margin-bottom: 2rem;
}

.chart-container {
    background: var(--bg-card);
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: var(--shadow-md);
    border: 1px solid var(--border-color);
    position: relative;
    min-height: 400px;
}

.chart-header {
    text-align: center;
    margin-bottom: 1rem;
}

.chart-title {
    font-size: 1.2rem;
    font-weight: 600;
    color: var(--text-primary); /* CORREGIDO */
    margin-bottom: 0.5rem;
}

.chart-description {
    font-size: 0.9rem;
    color: var(--text-secondary); /* CORREGIDO */
}

/* Tabla de flota */
.fleet-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
}

.fleet-table th,
.fleet-table td {
    padding: 1rem;
    text-align: left;
    border-bottom: 1px solid var(--border-color);
}

.fleet-table th {
    background-color: var(--bg-secondary);
    font-weight: 600;
    color: var(--text-primary); /* CORREGIDO */
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.fleet-table td {
    color: var(--text-secondary); /* CORREGIDO */
}

.fleet-table tbody tr:hover {
    background-color: var(--bg-secondary);
}

/* Status badges */
.status-badge {
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.status-operational {
    background-color: rgba(56, 161, 105, 0.1);
    color: var(--success-color);
    border: 1px solid var(--success-color);
}

.status-maintenance {
    background-color: rgba(237, 137, 54, 0.1);
    color: var(--warning-color);
    border: 1px solid var(--warning-color);
}

.status-inactive {
    background-color: rgba(229, 62, 62, 0.1);
    color: var(--danger-color);
    border: 1px solid var(--danger-color);
}

/* Contratos inteligentes */
.contracts-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1.5rem;
    margin-top: 1rem;
}

.contract-card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    padding: 1.5rem;
    transition: all 0.3s ease;
}

.contract-card:hover {
    box-shadow: var(--shadow-md);
    border-color: var(--accent-color);
}

.contract-header {
    margin-bottom: 1rem;
}

.contract-name {
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--text-primary); /* CORREGIDO */
    margin-bottom: 0.25rem;
}

.contract-version {
    font-size: 0.8rem;
    color: var(--text-light); /* CORREGIDO */
    background: var(--bg-secondary);
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
    display: inline-block;
}

.contract-functions {
    margin-top: 1rem;
}

.function-button {
    display: block;
    width: 100%;
    margin-bottom: 0.5rem;
    padding: 0.5rem 1rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: 6px;
    color: var(--text-primary); /* CORREGIDO */
    text-align: left;
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 0.9rem;
}

.function-button:hover {
    background: var(--accent-color);
    color: var(--text-white);
    border-color: var(--accent-color);
}

/* Botones API */
.api-button {
    background: var(--accent-color);
    color: var(--text-white);
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
}

.api-button:hover {
    background: #2c5aa0;
    transform: translateY(-1px);
}

.api-button:disabled {
    background: var(--text-muted);
    cursor: not-allowed;
    transform: none;
}

.api-button.loading {
    background: var(--warning-color);
}

.api-button.success {
    background: var(--success-color);
}

.api-button.error {
    background: var(--danger-color);
}

/* IoT Metrics */
.iot-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    margin-top: 1rem;
}

.iot-metric {
    background: var(--bg-secondary);
    padding: 1rem;
    border-radius: 8px;
    text-align: center;
    border: 1px solid var(--border-color);
}

.iot-metric-label {
    font-size: 0.8rem;
    color: var(--text-secondary); /* CORREGIDO */
    margin-bottom: 0.5rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.iot-metric-value {
    font-size: 1.4rem;
    font-weight: 700;
    color: var(--text-primary); /* CORREGIDO */
}

.iot-metric-unit {
    font-size: 0.8rem;
    color: var(--text-light);
    margin-left: 0.25rem;
}

/* Información del sistema */
.system-info {
    background: var(--bg-secondary);
    padding: 1rem;
    border-radius: 8px;
    border-left: 4px solid var(--accent-color);
    margin-top: 2rem;
}

.system-info h3 {
    color: var(--text-primary); /* CORREGIDO */
    margin-bottom: 0.5rem;
}

.system-info p {
    color: var(--text-secondary); /* CORREGIDO */
    font-size: 0.9rem;
    margin-bottom: 0.25rem;
}

/* Notificaciones */
.notification {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    background: var(--success-color);
    color: var(--text-white);
    border-radius: 6px;
    box-shadow: var(--shadow-lg);
    z-index: 1000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
}

.notification.show {
    transform: translateX(0);
}

.notification.error {
    background: var(--danger-color);
}

.notification.warning {
    background: var(--warning-color);
}

/* Timestamp */
.timestamp {
    font-size: 0.8rem;
    color: var(--text-light); /* CORREGIDO */
    text-align: center;
    margin: 1rem 0;
    padding: 0.5rem;
    background: var(--bg-secondary);
    border-radius: 4px;
}

/* Responsive design */
@media (max-width: 768px) {
    .dashboard-header h1 {
        font-size: 2rem;
    }
    
    .metrics-grid {
        grid-template-columns: 1fr;
    }
    
    .charts-grid {
        grid-template-columns: 1fr;
    }
    
    .contracts-grid {
        grid-template-columns: 1fr;
    }
    
    .container {
        padding: 0 0.5rem;
    }
    
    .main-section {
        padding: 1rem;
    }
}

@media (max-width: 480px) {
    .metric-value {
        font-size: 1.8rem;
    }
    
    .fleet-table {
        font-size: 0.8rem;
    }
    
    .fleet-table th,
    .fleet-table td {
        padding: 0.5rem;
    }
}
EOF

echo "✅ CSS corregido aplicado!"
echo ""
echo "🔄 Para ver los cambios:"
echo "1. Actualiza tu navegador (Ctrl+F5 o Cmd+Shift+R)"
echo "2. Ve a: http://localhost:3001"
echo ""
echo "Los KPIs y textos ahora deberían ser visibles con buen contraste!"
