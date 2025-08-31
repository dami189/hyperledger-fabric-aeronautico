#!/bin/bash
# Script para reinstalar dashboard.js específicamente

echo "🔧 Reinstalando dashboard.js..."

# Ir al directorio frontend
cd frontend 2>/dev/null || {
    echo "❌ Directorio frontend no encontrado"
    exit 1
}

# Backup del archivo actual si existe
if [ -f "js/dashboard.js" ]; then
    cp js/dashboard.js js/dashboard.js.backup
    echo "📋 Backup creado: js/dashboard.js.backup"
fi

# Reinstalar dashboard.js completo
cat > js/dashboard.js << 'DASHBOARDEOF'
/**
 * Dashboard Principal - Sistema Blockchain Aeronáutico
 * Versión integrada que conecta frontend con backend real
 * 
 * @author Blockchain Aeronáutico Team  
 * @version 2.0.0
 * @requires APIClient, ChartsManager, SmartContractsManager
 */

class AeronauticalDashboard {
    constructor() {
        this.apiClient = null;
        this.chartsManager = null;
        this.smartContractsManager = null;
        this.iotWebSocket = null;
        this.realTimeData = new Map();
        this.updateIntervals = new Map();
        this.isInitialized = false;
        
        // Configuration
        this.config = {
            apiBaseUrl: 'http://localhost:8080/api',
            wsUrl: 'ws://localhost:8080/iot/stream',
            updateInterval: 5000, // 5 seconds
            maxDataPoints: 20,
            enableRealTime: true,
            enableWebSocket: true
        };

        console.log('🚀 AeronauticalDashboard constructor ejecutado');
    }

    async initialize() {
        if (this.isInitialized) {
            console.log('⚠️ Dashboard ya inicializado');
            return;
        }

        console.log('🔧 Inicializando Dashboard Aeronáutico...');

        try {
            await this.initializeComponents();
            await this.loadInitialData();
            this.setupRealTimeUpdates();
            this.initializeCharts();
            this.setupEventListeners();
            this.startBackgroundTasks();

            this.isInitialized = true;
            console.log('✅ Dashboard Aeronáutico inicializado completamente');
            
            this.showNotification('Sistema iniciado correctamente', 'success');

        } catch (error) {
            console.error('❌ Error inicializando dashboard:', error);
            this.showNotification('Error inicializando sistema: ' + error.message, 'error');
        }
    }

    async initializeComponents() {
        console.log('📦 Inicializando componentes core...');

        // Initialize API Client
        if (typeof APIClient !== 'undefined') {
            this.apiClient = new APIClient(this.config.apiBaseUrl);
            console.log('✅ APIClient inicializado');
        } else {
            throw new Error('APIClient no disponible. Verificar inclusión del archivo.');
        }

        // Initialize Charts Manager
        if (typeof ChartsManager !== 'undefined') {
            this.chartsManager = new ChartsManager();
            console.log('✅ ChartsManager inicializado');
        } else {
            console.warn('⚠️ ChartsManager no disponible. Gráficos deshabilitados.');
        }

        // Initialize Smart Contracts Manager
        if (typeof SmartContractsManager !== 'undefined') {
            this.smartContractsManager = new SmartContractsManager(this.apiClient);
            await this.smartContractsManager.initialize();
            console.log('✅ SmartContractsManager inicializado');
        } else {
            console.warn('⚠️ SmartContractsManager no disponible. Contratos deshabilitados.');
        }

        await this.verifySystemHealth();
    }

    async verifySystemHealth() {
        console.log('🏥 Verificando salud del sistema...');
        
        try {
            const health = await this.apiClient.getHealthCheck();
            
            if (health.status === 'OK') {
                console.log('✅ Sistema backend operativo:', health);
                this.updateSystemStatus('online');
            } else {
                console.warn('⚠️ Sistema backend con problemas:', health);
                this.updateSystemStatus('warning');
            }
            
        } catch (error) {
            console.error('❌ Sistema backend no disponible:', error.message);
            this.updateSystemStatus('offline');
            
            this.showNotification('Backend no disponible. Usando datos de demostración.', 'warning');
        }
    }

    async loadInitialData() {
        console.log('📊 Cargando datos iniciales...');

        try {
            const dashboardData = await this.loadDashboardData();
            const fleetData = await this.loadFleetData();
            const iotMetrics = await this.loadIoTMetrics();
            
            this.updateDashboardUI(dashboardData);
            this.updateFleetTable(fleetData);
            this.updateIoTMetrics(iotMetrics);

            console.log('✅ Datos iniciales cargados');

        } catch (error) {
            console.error('❌ Error cargando datos iniciales:', error);
            this.loadDemoData();
        }
    }

    async loadDashboardData() {
        try {
            const data = await this.apiClient.getDashboardData();
            console.log('📊 Dashboard data recibido:', data);
            return data;
            
        } catch (error) {
            console.warn('⚠️ Error cargando dashboard data, usando demo:', error.message);
            return this.generateDemoDashboardData();
        }
    }

    async loadFleetData() {
        try {
            const data = await this.apiClient.getAircraftList();
            console.log('✈️ Fleet data recibido:', data);
            return data;
            
        } catch (error) {
            console.warn('⚠️ Error cargando fleet data, usando demo:', error.message);
            return this.generateDemoFleetData();
        }
    }

    async loadIoTMetrics() {
        try {
            const data = await this.apiClient.getIoTMetrics();
            console.log('🔗 IoT metrics recibidos:', data);
            return data;
            
        } catch (error) {
            console.warn('⚠️ Error cargando IoT metrics, usando demo:', error.message);
            return this.generateDemoIoTData();
        }
    }

    updateDashboardUI(data) {
        console.log('🖥️ Actualizando UI del dashboard...');

        try {
            this.updateElement('total-aircraft', data.totalAircraft || 847);
            this.updateElement('operational-aircraft', data.operationalAircraft || 782);
            this.updateElement('annual-savings', this.formatCurrency(data.annualSavings || 2520000));
            this.updateElement('current-roi', (data.currentROI || 315) + '%');
            this.updateElement('active-flights', data.activeFlights || 23);
            this.updateElement('blockchain-blocks', data.blockchainBlocks || 145);

            this.updateStatusIndicator('backend-status', data.backendStatus || 'online');
            this.updateStatusIndicator('blockchain-status', data.blockchainStatus || 'online');
            this.updateStatusIndicator('iot-status', data.iotStatus || 'online');
            this.updateStatusIndicator('realtime-status', 'online');

            this.updateElement('last-update', new Date().toLocaleString());

            console.log('✅ UI del dashboard actualizado');

        } catch (error) {
            console.error('❌ Error actualizando UI:', error);
        }
    }

    updateFleetTable(fleetData) {
        console.log('📋 Actualizando tabla de flota...');

        const tableBody = document.getElementById('fleetTableBody');
        if (!tableBody) {
            console.warn('⚠️ fleetTableBody no encontrado en DOM');
            return;
        }

        try {
            tableBody.innerHTML = '';

            const aircraftArray = fleetData.data || fleetData || [];
            
            if (aircraftArray.length === 0) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="6" style="text-align: center; padding: 20px;">
                            No hay datos de flota disponibles
                        </td>
                    </tr>
                `;
                return;
            }

            aircraftArray.forEach(aircraft => {
                const row = this.createFleetTableRow(aircraft);
                tableBody.appendChild(row);
            });

            console.log(`✅ Tabla de flota actualizada con ${aircraftArray.length} aeronaves`);

        } catch (error) {
            console.error('❌ Error actualizando tabla de flota:', error);
            
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: #ef4444; padding: 20px;">
                        ❌ Error cargando datos de flota: ${error.message}
                    </td>
                </tr>
            `;
        }
    }

    createFleetTableRow(aircraft) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${aircraft.registration || 'N/A'}</td>
            <td>${aircraft.aircraftType || aircraft.type || 'N/A'}</td>
            <td>
                <span class="status-badge status-${(aircraft.status || 'unknown').toLowerCase()}">
                    ${aircraft.status || 'UNKNOWN'}
                </span>
            </td>
            <td>${aircraft.totalFlightHours || '0'} hrs</td>
            <td>${this.formatCurrency(aircraft.savingsYTD || aircraft.savings || 0)}</td>
            <td>${(aircraft.currentROI || aircraft.roi || 0)}%</td>
        `;
        
        row.addEventListener('click', () => {
            this.showAircraftDetails(aircraft.registration || aircraft.id);
        });
        
        row.style.cursor = 'pointer';
        return row;
    }

    updateIoTMetrics(iotData) {
        console.log('🔗 Actualizando métricas IoT...');

        try {
            this.updateElement('engine-temp', (iotData.avgEngineTemp || 847) + '°C');
            this.updateElement('fuel-consumption', (iotData.avgFuelConsumption || 2540) + ' lbs/hr');
            this.updateElement('avg-altitude', (iotData.avgAltitude || 35000) + ' ft');
            this.updateElement('avg-speed', (iotData.avgSpeed || 485) + ' kts');

            this.updateElement('iot-sensors-active', iotData.activeSensors || 843);
            this.updateElement('iot-data-points', iotData.totalDataPoints || '125.4K');
            this.updateElement('iot-alerts', iotData.activeAlerts || 3);

            console.log('✅ Métricas IoT actualizadas');

        } catch (error) {
            console.error('❌ Error actualizando métricas IoT:', error);
        }
    }

    initializeCharts() {
        if (!this.chartsManager) {
            console.warn('⚠️ ChartsManager no disponible, saltando inicialización de gráficos');
            return;
        }

        console.log('📊 Inicializando gráficos...');

        try {
            // ROI Chart
            if (document.getElementById('roi-chart')) {
                const roiData = {
                    periods: ['Año 1', 'Año 2', 'Año 3', 'Año 4', 'Año 5'],
                    roiValues: [45, 125, 200, 275, 315]
                };
                this.chartsManager.createROIChart('roi-chart', roiData);
            }

            // Flight Tracking Chart
            if (document.getElementById('flight-tracking-chart')) {
                const flightData = {
                    activeFlights: 23,
                    preparingFlights: 8,
                    completedToday: 45,
                    cancelledToday: 2
                };
                this.chartsManager.createFlightTrackingChart('flight-tracking-chart', flightData);
            }

            // Maintenance Chart
            if (document.getElementById('maintenance-chart')) {
                const maintenanceData = {
                    categories: ['Preventivo', 'Correctivo', 'Predictivo', 'Overhaul'],
                    traditionalCosts: [450, 890, 320, 1200],
                    blockchainCosts: [315, 534, 224, 840]
                };
                this.chartsManager.createMaintenanceChart('maintenance-chart', maintenanceData);
            }

            // IoT Sensors Chart
            if (document.getElementById('iot-sensors-chart')) {
                const iotSensorData = {
                    timestamps: this.generateTimeLabels(20),
                    engineTemp: this.generateRandomData(20, 800, 900),
                    engineRPM: this.generateRandomData(20, 3000, 3500),
                    fuelLevel: this.generateRandomData(20, 20000, 30000)
                };
                this.chartsManager.createIoTSensorsChart('iot-sensors-chart', iotSensorData);
            }

            // Compliance Chart
            if (document.getElementById('compliance-chart')) {
                const complianceData = {
                    regulations: ['ANAC', 'FAA', 'ICAO', 'EASA', 'Local', 'Safety'],
                    currentCompliance: [98, 95, 97, 89, 100, 92]
                };
                this.chartsManager.createComplianceChart('compliance-chart', complianceData);
            }

            // Economic Chart
            if (document.getElementById('economic-chart')) {
                const economicData = {
                    months: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
                    cumulativeSavings: [85, 172, 268, 365, 478, 592, 715, 843, 976, 1120, 1275, 1445],
                    cumulativeInvestment: [160, 320, 480, 640, 800, 960, 960, 960, 960, 960, 960, 960]
                };
                this.chartsManager.createEconomicOverviewChart('economic-chart', economicData);
            }

            console.log('✅ Gráficos inicializados');

        } catch (error) {
            console.error('❌ Error inicializando gráficos:', error);
        }
    }

    setupRealTimeUpdates() {
        if (!this.config.enableRealTime) {
            console.log('⏸️ Actualizaciones en tiempo real deshabilitadas');
            return;
        }

        console.log('⚡ Configurando actualizaciones en tiempo real...');
        this.setupPollingUpdates();
    }

    setupPollingUpdates() {
        // Dashboard data polling
        this.updateIntervals.set('dashboard', setInterval(async () => {
            try {
                const data = await this.loadDashboardData();
                this.updateDashboardUI(data);
            } catch (error) {
                console.error('❌ Error polling dashboard data:', error);
            }
        }, this.config.updateInterval * 2));

        // Fleet data polling
        this.updateIntervals.set('fleet', setInterval(async () => {
            try {
                const data = await this.loadFleetData();
                this.updateFleetTable(data);
            } catch (error) {
                console.error('❌ Error polling fleet data:', error);
            }
        }, this.config.updateInterval * 6));

        console.log('✅ Polling updates configurados');
    }

    setupEventListeners() {
        console.log('🎧 Configurando event listeners...');

        // Refresh button
        const refreshBtn = document.getElementById('refresh-dashboard');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.refreshDashboard());
        }

        // Settings button
        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.showSettings());
        }

        // Demo button
        const demoBtn = document.getElementById('run-demo');
        if (demoBtn) {
            demoBtn.addEventListener('click', () => this.runDemo());
        }

        console.log('✅ Event listeners configurados');
    }

    startBackgroundTasks() {
        console.log('⏰ Iniciando tareas en segundo plano...');

        // Update current time
        setInterval(() => {
            this.updateElement('current-time', new Date().toLocaleString());
        }, 1000);

        // Health check
        setInterval(async () => {
            try {
                await this.verifySystemHealth();
            } catch (error) {
                console.error('❌ Error en health check:', error);
            }
        }, 60000);

        console.log('✅ Tareas en segundo plano iniciadas');
    }

    async refreshDashboard() {
        console.log('🔄 Refrescando dashboard completo...');
        
        this.showNotification('Actualizando datos...', 'info');

        try {
            await this.loadInitialData();
            this.showNotification('Dashboard actualizado correctamente', 'success');
        } catch (error) {
            console.error('❌ Error refrescando dashboard:', error);
            this.showNotification('Error actualizando: ' + error.message, 'error');
        }
    }

    async showAircraftDetails(registration) {
        console.log(`🔍 Mostrando detalles de aeronave: ${registration}`);

        try {
            const aircraft = await this.apiClient.getAircraftDetails(registration);
            
            this.showModal('Detalles de Aeronave', `
                <div class="aircraft-details">
                    <h3>${aircraft.registration}</h3>
                    <p><strong>Tipo:</strong> ${aircraft.aircraftType}</p>
                    <p><strong>Estado:</strong> ${aircraft.status}</p>
                    <p><strong>Horas de vuelo:</strong> ${aircraft.totalFlightHours} hrs</p>
                    <p><strong>Ahorros YTD:</strong> ${this.formatCurrency(aircraft.savingsYTD)}</p>
                    <p><strong>ROI Actual:</strong> ${aircraft.currentROI}%</p>
                    <p><strong>Cumplimiento:</strong> ${aircraft.compliance}</p>
                    <p><strong>Última actualización:</strong> ${new Date(aircraft.lastUpdate).toLocaleString()}</p>
                </div>
            `);

        } catch (error) {
            console.error('❌ Error cargando detalles de aeronave:', error);
            this.showNotification('Error cargando detalles: ' + error.message, 'error');
        }
    }

    async runDemo() {
        if (!this.smartContractsManager) {
            this.showNotification('Smart Contracts Manager no disponible', 'warning');
            return;
        }

        console.log('🎭 Ejecutando demo completo...');
        this.showNotification('Ejecutando demo de contratos inteligentes...', 'info');

        try {
            await this.smartContractsManager.runComprehensiveDemo();
            this.showNotification('Demo ejecutado correctamente', 'success');
        } catch (error) {
            console.error('❌ Error ejecutando demo:', error);
            this.showNotification('Error en demo: ' + error.message, 'error');
        }
    }

    generateDemoDashboardData() {
        return {
            totalAircraft: 847,
            operationalAircraft: 782,
            annualSavings: 2520000,
            currentROI: 315,
            activeFlights: 23,
            blockchainBlocks: 145,
            backendStatus: 'online',
            blockchainStatus: 'online',
            iotStatus: 'online'
        };
    }

    generateDemoFleetData() {
        return [
            {
                registration: 'LV-ABC',
                aircraftType: 'B777F',
                status: 'OPERATIONAL',
                totalFlightHours: 3847,
                savingsYTD: 605000,
                currentROI: 273.2
            },
            {
                registration: 'LV-XYZ',
                aircraftType: 'A320',
                status: 'MAINTENANCE',
                totalFlightHours: 2156,
                savingsYTD: 342000,
                currentROI: 189.5
            },
            {
                registration: 'LV-DEF',
                aircraftType: 'B737',
                status: 'OPERATIONAL',
                totalFlightHours: 4521,
                savingsYTD: 789000,
                currentROI: 345.8
            }
        ];
    }

    generateDemoIoTData() {
        return {
            avgEngineTemp: 847 + Math.random() * 50 - 25,
            avgFuelConsumption: 2540 + Math.random() * 100 - 50,
            avgAltitude: 35000 + Math.random() * 1000 - 500,
            avgSpeed: 485 + Math.random() * 20 - 10,
            activeSensors: 843,
            totalDataPoints: '125.4K',
            activeAlerts: Math.floor(Math.random() * 5)
        };
    }

    loadDemoData() {
        console.log('🎭 Cargando datos de demostración...');
        
        this.updateDashboardUI(this.generateDemoDashboardData());
        this.updateFleetTable(this.generateDemoFleetData());
        this.updateIoTMetrics(this.generateDemoIoTData());
        
        this.showNotification('Cargando datos de demostración', 'info');
    }

    // =============================================================================
    // UTILITY METHODS
    // =============================================================================

    updateElement(id, content) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = content;
        } else {
            console.warn(`⚠️ Element ${id} no encontrado en DOM`);
        }
    }

    updateStatusIndicator(id, status) {
        const element = document.getElementById(id);
        if (element) {
            element.className = `status-indicator status-${status}`;
            element.textContent = status.toUpperCase();
        }
    }

    updateSystemStatus(status) {
        this.updateElement('system-status', status.toUpperCase());
        
        const statusElement = document.getElementById('system-status');
        if (statusElement) {
            statusElement.className = `system-status status-${status}`;
        }
    }

    formatCurrency(amount) {
        if (typeof amount !== 'number') return '$0';
        
        if (amount >= 1000000) {
            return '$' + (amount / 1000000).toFixed(1) + 'M';
        } else if (amount >= 1000) {
            return '$' + (amount / 1000).toFixed(0) + 'K';
        } else {
            return '$' + amount.toLocaleString();
        }
    }

    generateTimeLabels(count) {
        const labels = [];
        const now = new Date();
        
        for (let i = count - 1; i >= 0; i--) {
            const time = new Date(now.getTime() - (i * 5000));
            labels.push(time.toLocaleTimeString());
        }
        
        return labels;
    }

    generateRandomData(count, min, max) {
        const data = [];
        for (let i = 0; i < count; i++) {
            data.push(Math.floor(Math.random() * (max - min + 1)) + min);
        }
        return data;
    }

    showNotification(message, type = 'info') {
        console.log(`📢 Notification (${type}): ${message}`);
        
        let container = document.getElementById('notifications-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notifications-container';
            container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 400px;
                z-index: 9999;
                max-width: 300px;
            `;
            document.body.appendChild(container);
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            background: ${type === 'error' ? '#fee2e2' : type === 'success' ? '#d1fae5' : type === 'warning' ? '#fef3c7' : '#dbeafe'};
            color: ${type === 'error' ? '#991b1b' : type === 'success' ? '#065f46' : type === 'warning' ? '#92400e' : '#1e40af'};
            padding: 12px 16px;
            margin: 8px 0;
            border-radius: 8px;
            border-left: 4px solid ${type === 'error' ? '#dc2626' : type === 'success' ? '#059669' : type === 'warning' ? '#d97706' : '#2563eb'};
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            animation: slideIn 0.3s ease-out;
        `;
        notification.textContent = message;

        container.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }

    showModal(title, content) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        modal.innerHTML = `
            <div style="
                background: white;
                padding: 24px;
                border-radius: 12px;
                max-width: 500px;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
            ">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <h2 style="margin: 0; color: #1f2937;">${title}</h2>
                    <button onclick="this.closest('[style*=fixed]').remove()" style="
                        background: none;
                        border: none;
                        font-size: 24px;
                        cursor: pointer;
                        color: #6b7280;
                    ">&times;</button>
                </div>
                <div>${content}</div>
            </div>
        `;

        document.body.appendChild(modal);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    showSettings() {
        this.showModal('Configuración del Dashboard', `
            <div class="settings-panel">
                <h4>🔧 Configuraciones</h4>
                <p><strong>URL API:</strong> ${this.config.apiBaseUrl}</p>
                <p><strong>Intervalo de actualización:</strong> ${this.config.updateInterval/1000}s</p>
                <p><strong>Tiempo real habilitado:</strong> ${this.config.enableRealTime ? 'Sí' : 'No'}</p>
                
                <h4>📊 Estadísticas</h4>
                <p><strong>Componentes inicializados:</strong> ${this.isInitialized ? 'Sí' : 'No'}</p>
                <p><strong>API Client:</strong> ${this.apiClient ? '✅' : '❌'}</p>
                <p><strong>Charts Manager:</strong> ${this.chartsManager ? '✅' : '❌'}</p>
                <p><strong>Smart Contracts:</strong> ${this.smartContractsManager ? '✅' : '❌'}</p>
                
                ${this.apiClient ? `<p><strong>API Calls:</strong> ${this.apiClient.getStats().requestCount}</p>` : ''}
                ${this.chartsManager ? `<p><strong>Gráficos activos:</strong> ${this.chartsManager.getStats().totalCharts}</p>` : ''}
            </div>
        `);
    }

    cleanup() {
        console.log('🧹 Limpiando recursos...');

        this.updateIntervals.forEach((interval, key) => {
            clearInterval(interval);
            console.log(`🗑️ Interval ${key} limpio`);
        });
        this.updateIntervals.clear();

        if (this.iotWebSocket) {
            this.iotWebSocket.close();
            this.iotWebSocket = null;
        }

        if (this.chartsManager) {
            this.chartsManager.destroyAllCharts();
        }

        this.realTimeData.clear();
        
        this.isInitialized = false;
        console.log('✅ Recursos limpiados');
    }

    getStats() {
        return {
            isInitialized: this.isInitialized,
            components: {
                apiClient: !!this.apiClient,
                chartsManager: !!this.chartsManager,
                smartContractsManager: !!this.smartContractsManager
            },
            intervals: this.updateIntervals.size,
            realTimeData: this.realTimeData.size,
            apiStats: this.apiClient?.getStats() || null,
            chartsStats: this.chartsManager?.getStats() || null
        };
    }
}

// =============================================================================
// INITIALIZATION
// =============================================================================

let dashboardInstance = null;

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🌟 DOM cargado, inicializando dashboard...');
    
    try {
        if (dashboardInstance) {
            console.warn('⚠️ Dashboard ya inicializado');
            return;
        }

        dashboardInstance = new AeronauticalDashboard();
        await dashboardInstance.initialize();

        if (typeof window !== 'undefined') {
            window.dashboard = dashboardInstance;
            console.log('🔧 Dashboard disponible como window.dashboard para debugging');
        }

    } catch (error) {
        console.error('❌ Error crítico inicializando dashboard:', error);
        
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #fee2e2;
            color: #991b1b;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid #fca5a5;
            z-index: 10000;
            max-width: 500px;
        `;
        errorDiv.innerHTML = `
            <h3>❌ Error Crítico</h3>
            <p>No se pudo inicializar el dashboard:</p>
            <pre>${error.message}</pre>
            <p>Verifique la consola para más detalles.</p>
        `;
        document.body.appendChild(errorDiv);
    }
});

window.addEventListener('beforeunload', () => {
    if (dashboardInstance) {
        dashboardInstance.cleanup();
    }
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AeronauticalDashboard;
} else if (typeof window !== 'undefined') {
    window.AeronauticalDashboard = AeronauticalDashboard;
}

console.log('📦 AeronauticalDashboard module cargado');
DASHBOARDEOF

echo "✅ dashboard.js reinstalado"

# Verificar que el archivo se creó correctamente
if [ -f "js/dashboard.js" ]; then
    size=$(du -h "js/dashboard.js" | cut -f1)
    lines=$(wc -l < js/dashboard.js)
    echo "📊 Archivo: $size, $lines líneas"
    
    # Verificar contenido crítico
    if grep -q "class AeronauticalDashboard" js/dashboard.js; then
        echo "✅ Clase AeronauticalDashboard: OK"
    else
        echo "❌ Clase AeronauticalDashboard: FALTANTE"
    fi
    
    if grep -q "window.AeronauticalDashboard" js/dashboard.js; then
        echo "✅ Export: OK"
    else
        echo "❌ Export: FALTANTE"
    fi
    
    echo ""
    echo "🔄 Refresca la página en tu navegador:"
    echo "   http://localhost:3001"
    echo ""
    echo "✅ Reinstalación completada"
    
else
    echo "❌ Error: No se pudo crear dashboard.js"
    exit 1
fi 
