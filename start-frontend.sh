<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hyperledger Fabric Aeronáutico - Dashboard</title>
    <!-- CORREGIDO: Apuntar al archivo CSS correcto -->
    <link rel="stylesheet" href="css/styles.css">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/3.9.1/chart.min.js"></script>
</head>
<body>
    <!-- Header Principal -->
    <header class="main-header">
        <div class="header-container">
            <div class="logo-section">
                <i class="fas fa-plane"></i>
                <h1>Hyperledger Fabric Aeronáutico</h1>
            </div>
            <div class="status-section">
                <div class="connection-status" id="connectionStatus">
                    <i class="fas fa-circle"></i>
                    <span>Conectando...</span>
                </div>
            </div>
        </div>
    </header>

    <!-- Contenido Principal -->
    <main class="main-content">
        <!-- Panel de Alertas (Oculto por defecto) -->
        <section class="alerts-panel" id="alertsPanel" style="display: none;">
            <h2><i class="fas fa-exclamation-triangle"></i> Alertas del Sistema</h2>
            <div id="alertsContainer">
                <!-- Las alertas se insertan dinámicamente -->
            </div>
        </section>

        <!-- KPIs Principales -->
        <section class="kpis-section">
            <h2><i class="fas fa-tachometer-alt"></i> Métricas Principales</h2>
            <div class="kpis-grid">
                <div class="kpi-card">
                    <div class="kpi-icon">
                        <i class="fas fa-plane"></i>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-value" id="totalAircraft">847</div>
                        <div class="kpi-label">Aeronaves Totales</div>
                        <div class="kpi-change positive">
                            <i class="fas fa-arrow-up"></i>
                            <span>+2.1%</span>
                        </div>
                    </div>
                </div>

                <div class="kpi-card">
                    <div class="kpi-icon">
                        <i class="fas fa-dollar-sign"></i>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-value" id="totalSavings">$2.52M</div>
                        <div class="kpi-label">Ahorros Anuales</div>
                        <div class="kpi-change positive">
                            <i class="fas fa-arrow-up"></i>
                            <span>+15.3%</span>
                        </div>
                    </div>
                </div>

                <div class="kpi-card">
                    <div class="kpi-icon">
                        <i class="fas fa-chart-line"></i>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-value" id="currentROI">315%</div>
                        <div class="kpi-label">ROI Actual</div>
                        <div class="kpi-change positive">
                            <i class="fas fa-arrow-up"></i>
                            <span>+8.7%</span>
                        </div>
                    </div>
                </div>

                <div class="kpi-card">
                    <div class="kpi-icon">
                        <i class="fas fa-route"></i>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-value" id="activeFlights">23</div>
                        <div class="kpi-label">Vuelos Activos</div>
                        <div class="kpi-change">
                            <i class="fas fa-circle status-active"></i>
                            <span>En tiempo real</span>
                        </div>
                    </div>
                </div>

                <div class="kpi-card">
                    <div class="kpi-icon">
                        <i class="fas fa-network-wired"></i>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-value" id="blockchainBlocks">145</div>
                        <div class="kpi-label">Bloques Blockchain</div>
                        <div class="kpi-change">
                            <i class="fas fa-cube"></i>
                            <span id="transactionCount">1,250 tx</span>
                        </div>
                    </div>
                </div>

                <div class="kpi-card">
                    <div class="kpi-icon">
                        <i class="fas fa-wifi"></i>
                    </div>
                    <div class="kpi-content">
                        <div class="kpi-value" id="iotSensors">127</div>
                        <div class="kpi-label">Sensores IoT</div>
                        <div class="kpi-change positive">
                            <i class="fas fa-signal"></i>
                            <span id="iotDataRate">847/min</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Dashboard Principal -->
        <section class="dashboard-section">
            <h2><i class="fas fa-chart-area"></i> Dashboard en Tiempo Real</h2>
            <div class="dashboard-grid">
                <!-- Gráfico de Red Blockchain -->
                <div class="chart-card">
                    <div class="chart-header">
                        <h3><i class="fas fa-network-wired"></i> Red Blockchain</h3>
                        <button class="refresh-btn" onclick="refreshBlockchainData()">
                            <i class="fas fa-sync-alt"></i>
                        </button>
                    </div>
                    <div class="chart-container">
                        <canvas id="blockchainChart"></canvas>
                    </div>
                    <div class="chart-stats">
                        <div class="stat-item">
                            <span class="stat-label">TPS:</span>
                            <span class="stat-value" id="tpsValue">12.3</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Latencia:</span>
                            <span class="stat-value" id="latencyValue">1.2s</span>
                        </div>
                    </div>
                </div>

                <!-- Gráfico IoT -->
                <div class="chart-card">
                    <div class="chart-header">
                        <h3><i class="fas fa-wifi"></i> Métricas IoT</h3>
                        <div class="status-indicator">
                            <i class="fas fa-circle status-active"></i>
                            <span>Tiempo Real</span>
                        </div>
                    </div>
                    <div class="chart-container">
                        <canvas id="iotChart"></canvas>
                    </div>
                    <div class="chart-stats">
                        <div class="stat-item">
                            <span class="stat-label">Temp. Motores:</span>
                            <span class="stat-value" id="engineTemp">847°C</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Combustible:</span>
                            <span class="stat-value" id="fuelConsumption">2,540 lbs/hr</span>
                        </div>
                    </div>
                </div>

                <!-- Estado de Flota -->
                <div class="chart-card fleet-card">
                    <div class="chart-header">
                        <h3><i class="fas fa-plane-departure"></i> Estado de Flota</h3>
                        <select id="fleetFilter" class="filter-select">
                            <option value="all">Todas</option>
                            <option value="operational">Operativas</option>
                            <option value="maintenance">Mantenimiento</option>
                            <option value="grounded">En Tierra</option>
                        </select>
                    </div>
                    <div class="fleet-container" id="fleetContainer">
                        <!-- Se llena dinámicamente -->
                    </div>
                </div>

                <!-- Métricas Económicas -->
                <div class="chart-card">
                    <div class="chart-header">
                        <h3><i class="fas fa-chart-line"></i> Métricas Económicas</h3>
                        <button class="refresh-btn" onclick="refreshEconomicData()">
                            <i class="fas fa-sync-alt"></i>
                        </button>
                    </div>
                    <div class="chart-container">
                        <canvas id="economicChart"></canvas>
                    </div>
                    <div class="chart-stats">
                        <div class="stat-item">
                            <span class="stat-label">Payback:</span>
                            <span class="stat-value">15.2 meses</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">Ahorro/Aeronave:</span>
                            <span class="stat-value">$830K/año</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Panel de Control -->
        <section class="control-section">
            <h2><i class="fas fa-cogs"></i> Panel de Control</h2>
            <div class="control-grid">
                <button class="control-btn" onclick="registerNewAircraft()">
                    <i class="fas fa-plus"></i>
                    <span>Registrar Aeronave</span>
                </button>
                <button class="control-btn" onclick="scheduleMaintenance()">
                    <i class="fas fa-wrench"></i>
                    <span>Programar Mantenimiento</span>
                </button>
                <button class="control-btn" onclick="generateReport()">
                    <i class="fas fa-file-alt"></i>
                    <span>Generar Reporte</span>
                </button>
                <button class="control-btn" onclick="exportData()">
                    <i class="fas fa-download"></i>
                    <span>Exportar Datos</span>
                </button>
            </div>
        </section>
    </main>

    <!-- Footer -->
    <footer class="main-footer">
        <div class="footer-content">
            <div class="footer-section">
                <p>&copy; 2025 Hyperledger Fabric Aeronáutico. Sistema Blockchain para la Industria Aeronáutica.</p>
            </div>
            <div class="footer-section">
                <div class="system-info">
                    <span>Versión: 2.0.0</span>
                    <span>Última actualización: <span id="lastUpdate">--</span></span>
                </div>
            </div>
        </div>
    </footer>

    <!-- Scripts -->
    <script src="js/utils.js"></script>
    <script src="js/api.js"></script>
    <script src="js/charts.js"></script>
    <script src="js/components.js"></script>
    <!-- CORREGIDO: Cargar dashboard.js al final -->
    <script src="js/dashboard.js"></script>

    <script>
        // Inicialización cuando el DOM esté listo
        document.addEventListener('DOMContentLoaded', function() {
            console.log('🚀 Hyperledger Fabric Aeronáutico - Dashboard Iniciado');
            
            // Inicializar dashboard si la función existe
            if (typeof initializeDashboard === 'function') {
                initializeDashboard();
            } else {
                console.warn('⚠️ Función initializeDashboard no encontrada');
                // Fallback: cargar datos básicos
                loadBasicData();
            }
            
            // Actualizar timestamp
            updateLastUpdate();
        });

        // Función fallback para cargar datos básicos
        function loadBasicData() {
            console.log('📊 Cargando datos básicos...');
            
            // Verificar conectividad con backend
            checkBackendConnection();
            
            // Cargar datos simulados si no hay conexión
            setTimeout(() => {
                if (!document.getElementById('connectionStatus').classList.contains('connected')) {
                    loadMockData();
                }
            }, 3000);
        }

        // Verificar conexión con backend
        async function checkBackendConnection() {
            try {
                const response = await fetch('http://localhost:8080/health');
                if (response.ok) {
                    updateConnectionStatus(true, 'Backend Conectado');
                    // Cargar datos reales
                    loadRealData();
                } else {
                    throw new Error('Backend no responde');
                }
            } catch (error) {
                console.warn('⚠️ Backend no disponible:', error.message);
                updateConnectionStatus(false, 'Backend Desconectado');
                loadMockData();
            }
        }

        // Actualizar estado de conexión
        function updateConnectionStatus(isConnected, message) {
            const statusElement = document.getElementById('connectionStatus');
            const icon = statusElement.querySelector('i');
            const text = statusElement.querySelector('span');
            
            if (isConnected) {
                statusElement.className = 'connection-status connected';
                text.textContent = message;
            } else {
                statusElement.className = 'connection-status disconnected';
                text.textContent = message;
            }
        }

        // Cargar datos reales del backend
        async function loadRealData() {
            try {
                console.log('📊 Cargando datos reales del backend...');
                
                // Cargar datos del dashboard
                const dashboardResponse = await fetch('http://localhost:8080/api/dashboard');
                if (dashboardResponse.ok) {
                    const dashboardData = await dashboardResponse.json();
                    updateDashboardWithRealData(dashboardData);
                }
                
                // Cargar datos IoT
                const iotResponse = await fetch('http://localhost:8080/api/iot/metrics');
                if (iotResponse.ok) {
                    const iotData = await iotResponse.json();
                    updateIoTWithRealData(iotData);
                }
                
            } catch (error) {
                console.error('❌ Error cargando datos reales:', error);
                loadMockData();
            }
        }

        // Cargar datos simulados
        function loadMockData() {
            console.log('🎭 Cargando datos simulados...');
            
            // Simular datos para demostración
            const mockFleetData = [
                { id: 'LV-ABC', status: 'OPERATIONAL', type: 'B777F', route: 'EZE-MIA' },
                { id: 'LV-XYZ', status: 'MAINTENANCE', type: 'B767F', route: 'N/A' },
                { id: 'LV-DEF', status: 'OPERATIONAL', type: 'A330F', route: 'EZE-MAD' },
                { id: 'LV-GHI', status: 'INFLIGHT', type: 'B777F', route: 'EZE-LAX' },
                { id: 'LV-JKL', status: 'OPERATIONAL', type: 'B767F', route: 'EZE-SCL' }
            ];
            
            updateFleetDisplay(mockFleetData);
        }

        // Actualizar dashboard con datos reales
        function updateDashboardWithRealData(data) {
            if (data.totalAircraft) {
                document.getElementById('totalAircraft').textContent = data.totalAircraft;
            }
            if (data.totalSavings) {
                document.getElementById('totalSavings').textContent = `$${(data.totalSavings / 1000000).toFixed(2)}M`;
            }
            if (data.currentROI) {
                document.getElementById('currentROI').textContent = `${data.currentROI}%`;
            }
            if (data.activeFlights) {
                document.getElementById('activeFlights').textContent = data.activeFlights;
            }
        }

        // Actualizar IoT con datos reales
        function updateIoTWithRealData(data) {
            if (data.activeSensors) {
                document.getElementById('iotSensors').textContent = data.activeSensors;
            }
            if (data.dataPointsPerMinute) {
                document.getElementById('iotDataRate').textContent = `${data.dataPointsPerMinute}/min`;
            }
            if (data.engineTemperature) {
                document.getElementById('engineTemp').textContent = `${data.engineTemperature}°C`;
            }
        }

        // Actualizar display de flota
        function updateFleetDisplay(fleetData) {
            const container = document.getElementById('fleetContainer');
            if (!container) return;
            
            container.innerHTML = '';
            
            fleetData.forEach(aircraft => {
                const statusClass = `status-${aircraft.status.toLowerCase()}`;
                const aircraftElement = document.createElement('div');
                aircraftElement.className = 'aircraft-item';
                aircraftElement.innerHTML = `
                    <div class="aircraft-header">
                        <span class="aircraft-id">${aircraft.id}</span>
                        <span class="aircraft-status ${statusClass}">${aircraft.status}</span>
                    </div>
                    <div class="aircraft-details">
                        <span class="aircraft-type">${aircraft.type}</span>
                        <span class="aircraft-route">${aircraft.route}</span>
                    </div>
                `;
                container.appendChild(aircraftElement);
            });
        }

        // Actualizar timestamp
        function updateLastUpdate() {
            const now = new Date();
            const timeString = now.toLocaleTimeString('es-AR');
            const lastUpdateElement = document.getElementById('lastUpdate');
            if (lastUpdateElement) {
                lastUpdateElement.textContent = timeString;
            }
        }

        // Funciones de control (placeholder)
        function registerNewAircraft() {
            alert('🛩️ Función: Registrar Nueva Aeronave\n(En desarrollo)');
        }

        function scheduleMaintenance() {
            alert('🔧 Función: Programar Mantenimiento\n(En desarrollo)');
        }

        function generateReport() {
            alert('📊 Función: Generar Reporte\n(En desarrollo)');
        }

        function exportData() {
            alert('💾 Función: Exportar Datos\n(En desarrollo)');
        }

        function refreshBlockchainData() {
            console.log('🔄 Actualizando datos de blockchain...');
            // Implementar lógica de actualización
        }

        function refreshEconomicData() {
            console.log('🔄 Actualizando datos económicos...');
            // Implementar lógica de actualización
        }

        // Auto-refresh cada 30 segundos
        setInterval(() => {
            updateLastUpdate();
            checkBackendConnection();
        }, 30000);
    </script>
</body>
</html>
