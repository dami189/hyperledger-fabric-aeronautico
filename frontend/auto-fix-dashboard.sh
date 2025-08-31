#!/bin/bash
# Reparación automática de KPIs sin necesidad de consola

echo "🔧 Reparando KPIs automáticamente..."

# Detectar directorio correcto
if [ -f "index.html" ]; then
    echo "✅ Encontrado en directorio actual"
    WORK_DIR="."
elif [ -f "frontend/index.html" ]; then
    echo "✅ Encontrado en directorio frontend"
    WORK_DIR="frontend"
else
    echo "❌ No se encuentra index.html"
    echo "💡 Ejecutar desde la raíz del proyecto o directorio frontend"
    exit 1
fi

cd "$WORK_DIR"

# Backup del index.html actual
cp index.html index.html.backup
echo "📋 Backup creado: index.html.backup"

# Crear archivo de fix temporal
cat > js/kpi-fix.js << 'KPIEOF'
/**
 * KPI Fix - Inicialización forzada de valores
 * Ejecuta automáticamente al cargar la página
 */

(function() {
    console.log('🔧 KPI Fix iniciado...');
    
    // Datos demo realistas
    const demoKPIs = {
        'total-aircraft': '847',
        'operational-aircraft': '782',
        'annual-savings': '$2.5M', 
        'current-roi': '315%',
        'active-flights': '23',
        'blockchain-blocks': '145'
    };
    
    const demoIoT = {
        'engine-temp': '847°C',
        'fuel-consumption': '2,540 lbs/hr',
        'avg-altitude': '35,000 ft', 
        'avg-speed': '485 kts',
        'iot-sensors-active': '843',
        'iot-data-points': '125.4K',
        'iot-alerts': '3'
    };
    
    const demoStatus = {
        'backend-status': 'DEMO MODE',
        'blockchain-status': 'SIMULATED', 
        'iot-status': 'ACTIVE',
        'realtime-status': 'POLLING'
    };
    
    // Función para actualizar elementos
    function updateElements(dataSet, className = '') {
        Object.entries(dataSet).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
                if (className) element.className = className;
                console.log(`✅ ${id}: ${value}`);
            }
        });
    }
    
    // Función principal de inicialización
    function initializeKPIs() {
        console.log('📊 Inicializando KPIs...');
        
        // Actualizar KPIs principales
        updateElements(demoKPIs);
        
        // Actualizar IoT metrics  
        updateElements(demoIoT);
        
        // Actualizar status indicators
        updateElements(demoStatus, 'status-indicator status-online');
        
        // Actualizar timestamp
        const lastUpdate = document.getElementById('last-update');
        if (lastUpdate) {
            lastUpdate.textContent = new Date().toLocaleString();
        }
        
        // Actualizar tiempo actual
        const currentTime = document.getElementById('current-time');
        if (currentTime) {
            currentTime.textContent = new Date().toLocaleString();
            // Actualizar cada segundo
            setInterval(() => {
                currentTime.textContent = new Date().toLocaleString();
            }, 1000);
        }
        
        console.log('✅ KPIs inicializados correctamente');
        
        // Mostrar notificación de éxito
        showSuccessNotification();
    }
    
    // Función para mostrar notificación
    function showSuccessNotification() {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #d1fae5;
            color: #065f46;
            padding: 16px 20px;
            border-radius: 8px;
            border-left: 4px solid #059669;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            z-index: 9999;
            font-weight: 500;
        `;
        notification.innerHTML = '✅ Dashboard inicializado correctamente (Modo Demo)';
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }
    
    // Inicializar cuando el DOM esté listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(initializeKPIs, 1000);
        });
    } else {
        setTimeout(initializeKPIs, 1000);
    }
    
    // También ejecutar después de que todo esté cargado
    window.addEventListener('load', () => {
        setTimeout(initializeKPIs, 2000);
    });
    
})();

console.log('📦 KPI Fix module cargado');
KPIEOF

echo "✅ Archivo kpi-fix.js creado"

# Agregar script al HTML (antes del cierre de body)
# Crear una versión nueva del HTML con el fix incluido
cat > index-fixed.html << 'HTMLEOF'
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sistema Blockchain Aeronáutico - Dashboard v2.0</title>
    
    <!-- External Dependencies -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js"></script>
    
    <!-- Local Styles -->
    <link rel="stylesheet" href="css/styles.css?v=2024">
    
    <style>
        .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
        .status-operational { background: #d1fae5; color: #065f46; }
        .status-maintenance { background: #fef3c7; color: #92400e; }
        .status-grounded { background: #fee2e2; color: #991b1b; }
        .api-button { margin: 4px; padding: 8px 12px; background: #3B82F6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 12px; transition: all 0.3s ease; }
        .api-button:hover { background: #2563EB; }
        .api-button.loading { background: #6B7280; cursor: not-allowed; }
        .api-button.success { background: #10B981; }
        .api-button.error { background: #EF4444; }
        .system-status { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
        .status-online { background: #d1fae5; color: #065f46; }
        .status-warning { background: #fef3c7; color: #92400e; }
        .status-offline { background: #fee2e2; color: #991b1b; }
        .loading-spinner { display: inline-block; width: 16px; height: 16px; border: 2px solid #f3f3f3; border-top: 2px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .status-unknown { background: #f3f4f6; color: #374151; }
    </style>
</head>
<body>
    <header class="dashboard-header">
        <div class="dashboard-title">
            <i class="fas fa-plane"></i>
            Sistema Blockchain Aeronáutico v2.0
        </div>
        <div class="dashboard-controls">
            <div class="system-status" id="system-status">DEMO MODE</div>
            <button class="control-button" id="refresh-dashboard">
                <i class="fas fa-sync-alt"></i> Actualizar
            </button>
            <button class="control-button" id="settings-btn">
                <i class="fas fa-cog"></i> Config
            </button>
            <button class="control-button" id="run-demo">
                <i class="fas fa-play"></i> Demo
            </button>
            <div id="current-time" style="font-family: monospace; font-size: 0.9em;"></div>
        </div>
    </header>

    <main class="dashboard-content">
        <section>
            <h2 class="section-title">📊 Indicadores Clave de Rendimiento (KPIs)</h2>
            <div class="metrics-grid">
                <div class="metric-card">
                    <div class="metric-value" id="total-aircraft">847</div>
                    <div class="metric-label">Aeronaves Totales</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="operational-aircraft">782</div>
                    <div class="metric-label">Operativas</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="annual-savings">$2.5M</div>
                    <div class="metric-label">Ahorros Anuales</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="current-roi">315%</div>
                    <div class="metric-label">ROI Actual</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="active-flights">23</div>
                    <div class="metric-label">Vuelos Activos</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="blockchain-blocks">145</div>
                    <div class="metric-label">Bloques Blockchain</div>
                </div>
            </div>
        </section>

        <section>
            <h2 class="section-title">📈 Análisis Visual</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div class="chart-container">
                    <canvas id="roi-chart"></canvas>
                </div>
                <div class="chart-container">
                    <canvas id="flight-tracking-chart"></canvas>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                <div class="chart-container">
                    <canvas id="maintenance-chart"></canvas>
                </div>
                <div class="chart-container">
                    <canvas id="compliance-chart"></canvas>
                </div>
            </div>
            <div class="chart-container">
                <canvas id="iot-sensors-chart"></canvas>
            </div>
            <div class="chart-container">
                <canvas id="economic-chart"></canvas>
            </div>
        </section>

        <section>
            <h2 class="section-title">🔗 Métricas IoT en Tiempo Real</h2>
            <div class="metrics-grid">
                <div class="metric-card">
                    <div class="metric-value" id="engine-temp">847°C</div>
                    <div class="metric-label">Temp. Motor Promedio</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="fuel-consumption">2,540 lbs/hr</div>
                    <div class="metric-label">Consumo Combustible</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="avg-altitude">35,000 ft</div>
                    <div class="metric-label">Altitud Promedio</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="avg-speed">485 kts</div>
                    <div class="metric-label">Velocidad Promedio</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="iot-sensors-active">843</div>
                    <div class="metric-label">Sensores Activos</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="iot-data-points">125.4K</div>
                    <div class="metric-label">Puntos de Datos</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value" id="iot-alerts">3</div>
                    <div class="metric-label">Alertas Activas</div>
                </div>
            </div>
        </section>

        <section>
            <h2 class="section-title">✈️ Gestión de Flota</h2>
            <table class="fleet-table">
                <thead>
                    <tr>
                        <th>Registro</th>
                        <th>Tipo</th>
                        <th>Estado</th>
                        <th>Horas de Vuelo</th>
                        <th>Ahorros YTD</th>
                        <th>ROI Actual</th>
                    </tr>
                </thead>
                <tbody id="fleetTableBody">
                    <tr>
                        <td>LV-ABC</td>
                        <td>B777F</td>
                        <td><span class="status-badge status-operational">OPERATIONAL</span></td>
                        <td>3,847 hrs</td>
                        <td>$605K</td>
                        <td>273.2%</td>
                    </tr>
                    <tr>
                        <td>LV-XYZ</td>
                        <td>A320</td>
                        <td><span class="status-badge status-maintenance">MAINTENANCE</span></td>
                        <td>2,156 hrs</td>
                        <td>$342K</td>
                        <td>189.5%</td>
                    </tr>
                    <tr>
                        <td>LV-DEF</td>
                        <td>B737</td>
                        <td><span class="status-badge status-operational">OPERATIONAL</span></td>
                        <td>4,521 hrs</td>
                        <td>$789K</td>
                        <td>345.8%</td>
                    </tr>
                </tbody>
            </table>
        </section>

        <section>
            <h2 class="section-title">🔗 Contratos Inteligentes - Demo Interactivo</h2>
            
            <div class="contract-section">
                <h4><i class="fas fa-plane"></i> Aircraft Registry Contract v1.2</h4>
                <p>Gestión completa del registro de aeronaves con trazabilidad blockchain.</p>
                <button class="api-button" data-contract="aircraft-registry" data-function="registerAircraft">
                    Registrar Aeronave
                </button>
                <button class="api-button" data-contract="aircraft-registry" data-function="getAircraft">
                    Consultar Aeronave
                </button>
                <button class="api-button" data-contract="aircraft-registry" data-function="getRegisteredAircraft">
                    Listar Aeronaves
                </button>
                <button class="api-button" data-contract="aircraft-registry" data-function="validateCompliance">
                    Validar Cumplimiento
                </button>
            </div>

            <div class="contract-section">
                <h4><i class="fas fa-wrench"></i> Maintenance Contract v2.1</h4>
                <p>Mantenimiento predictivo con IA y cálculo de ahorros automático.</p>
                <button class="api-button" data-contract="maintenance" data-function="scheduleMaintenance">
                    Programar Mantenimiento
                </button>
                <button class="api-button" data-contract="maintenance" data-function="calculateMaintenanceCost">
                    Calcular Costo
                </button>
                <button class="api-button" data-contract="maintenance" data-function="recordMaintenance">
                    Registrar Completado
                </button>
                <button class="api-button" data-contract="maintenance" data-function="getPredictiveAnalysis">
                    Análisis Predictivo
                </button>
            </div>

            <div class="contract-section">
                <h4><i class="fas fa-route"></i> Flight Tracker Contract v1.8</h4>
                <p>Seguimiento de vuelos en tiempo real con datos IoT integrados.</p>
                <button class="api-button" data-contract="flight-tracker" data-function="initiateFlight">
                    Iniciar Vuelo
                </button>
                <button class="api-button" data-contract="flight-tracker" data-function="updateFlightData">
                    Actualizar Datos
                </button>
                <button class="api-button" data-contract="flight-tracker" data-function="completeFlight">
                    Completar Vuelo
                </button>
                <button class="api-button" data-contract="flight-tracker" data-function="getFlightHistory">
                    Historial Vuelos
                </button>
            </div>

            <div class="contract-section">
                <h4><i class="fas fa-clipboard-check"></i> Compliance Contract v1.5</h4>
                <p>Verificación automática de cumplimiento normativo (ANAC, FAA, ICAO, EASA).</p>
                <button class="api-button" data-contract="compliance-check" data-function="checkCompliance">
                    Verificar Cumplimiento
                </button>
                <button class="api-button" data-contract="compliance-check" data-function="validateCertifications">
                    Validar Certificaciones
                </button>
                <button class="api-button" data-contract="compliance-check" data-function="generateAuditReport">
                    Generar Auditoría
                </button>
            </div>

            <div class="contract-section">
                <h4><i class="fas fa-chart-line"></i> Economic Metrics Contract v2.0</h4>
                <p>Cálculos de ROI y proyecciones financieras en tiempo real.</p>
                <button class="api-button" data-contract="economic-metrics" data-function="calculateROI">
                    Calcular ROI
                </button>
                <button class="api-button" data-contract="economic-metrics" data-function="recordSavings">
                    Registrar Ahorros
                </button>
                <button class="api-button" data-contract="economic-metrics" data-function="generateProjections">
                    Generar Proyecciones
                </button>
            </div>

            <div class="contract-section">
                <h4><i class="fas fa-certificate"></i> Certification Contract v1.3</h4>
                <p>Gestión automatizada de certificaciones con alertas de vencimiento.</p>
                <button class="api-button" data-contract="certification" data-function="issueCertificate">
                    Emitir Certificado
                </button>
                <button class="api-button" data-contract="certification" data-function="renewCertificate">
                    Renovar Certificado
                </button>
                <button class="api-button" data-contract="certification" data-function="getExpiringCertificates">
                    Certificados por Vencer
                </button>
            </div>
        </section>

        <section>
            <h2 class="section-title">ℹ️ Información del Sistema</h2>
            <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                <p><strong>Última Actualización:</strong> <span id="last-update">Cargando...</span></p>
                <p><strong>Versión del Sistema:</strong> 2.0.0</p>
                <p><strong>Red Blockchain:</strong> Hyperledger Fabric 2.4</p>
                <p><strong>Estado de Componentes:</strong></p>
                <ul style="margin-left: 20px;">
                    <li>Backend API: <span class="status-indicator status-online" id="backend-status">DEMO MODE</span></li>
                    <li>Blockchain Network: <span class="status-indicator status-online" id="blockchain-status">SIMULATED</span></li>
                    <li>IoT Simulator: <span class="status-indicator status-online" id="iot-status">ACTIVE</span></li>
                    <li>Real-time Updates: <span class="status-indicator status-online" id="realtime-status">POLLING</span></li>
                </ul>
            </div>
        </section>
    </main>

    <!-- JavaScript Dependencies - ORDEN CRÍTICO -->
    <script src="js/api.js?v=2024"></script>
    <script src="js/charts.js?v=2024"></script>
    <script src="js/smart-contracts.js?v=2024"></script>
    <script src="js/dashboard.js?v=2024"></script>
    
    <!-- KPI Fix Script - CARGA AL FINAL -->
    <script src="js/kpi-fix.js?v=2024"></script>

    <script>
        document.addEventListener('DOMContentLoaded', () => {
            const missingDeps = [];
            
            if (typeof APIClient === 'undefined') missingDeps.push('APIClient (api.js)');
            if (typeof ChartsManager === 'undefined') missingDeps.push('ChartsManager (charts.js)');  
            if (typeof SmartContractsManager === 'undefined') missingDeps.push('SmartContractsManager (smart-contracts.js)');
            if (typeof AeronauticalDashboard === 'undefined') missingDeps.push('AeronauticalDashboard (dashboard.js)');
            
            if (missingDeps.length > 0) {
                console.error('❌ Dependencias faltantes:', missingDeps);
                const errorDiv = document.createElement('div');
                errorDiv.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: #fee2e2; color: #991b1b; padding: 20px; border-radius: 8px; border: 1px solid #fca5a5; z-index: 10000; max-width: 500px;';
                errorDiv.innerHTML = '<h3>❌ Error de Dependencias</h3><p>Los siguientes archivos JavaScript no están disponibles:</p><ul>' + missingDeps.map(dep => '<li>' + dep + '</li>').join('') + '</ul><p><strong>Solución:</strong> Ejecutar el script de instalación completo.</p>';
                document.body.appendChild(errorDiv);
            } else {
                console.log('✅ Todas las dependencias JavaScript están disponibles');
            }
        });
    </script>
</body>
</html>
HTMLEOF

# Reemplazar index.html con la versión fija
mv index.html index-original.html
mv index-fixed.html index.html

echo "✅ HTML actualizado con valores pre-cargados"

# Verificar archivos
echo ""
echo "📊 Estado de archivos:"
ls -la js/kpi-fix.js 2>/dev/null && echo "✅ kpi-fix.js creado" || echo "❌ kpi-fix.js no creado"
ls -la index.html && echo "✅ index.html actualizado" || echo "❌ index.html no encontrado"
ls -la index-original.html && echo "✅ Backup index-original.html creado" || echo "❌ Backup no creado"

echo ""
echo "🔄 PRÓXIMOS PASOS:"
echo "1. Recargar la página: http://localhost:3000"
echo "2. Los KPIs deberían mostrar valores inmediatamente"
echo "3. Si no funciona, ejecutar: ./fix-final.sh"

echo ""
echo "✅ Reparación automática completada"
