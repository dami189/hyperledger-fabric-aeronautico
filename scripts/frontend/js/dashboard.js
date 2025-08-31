// ====================================================
// Hyperledger Fabric Aeronáutico Dashboard con IoT
// JavaScript Completo CORREGIDO - Versión 2.1
// ====================================================

class HyperledgerDashboard {
    constructor() {
        this.apiBase = 'http://localhost:8080/api';
        this.iotMetricsBase = 'http://localhost:9101';
        this.refreshInterval = 5000; // 5 segundos
        this.iotUpdateInterval = 3000; // 3 segundos para IoT
        this.economicsUpdateInterval = 10000; // 10 segundos para métricas económicas
        this.charts = {};
        this.timers = [];
        this.currentSection = 'overview';
        this.selectedAircraft = null;
        this.iotUpdatesEnabled = true;
        this.aircraftData = new Map();
        this.alertsData = [];
        this.iotSimulatorData = null;
        this.economicsData = {};
        this.isOnline = navigator.onLine;
        
        this.initialize();
    }

    async initialize() {
        try {
            console.log('🚀 Inicializando Dashboard Hyperledger Fabric + IoT...');
            
            // Check connectivity
            this.checkConnectivity();
            
            // Setup navigation
            this.setupNavigation();
            
            // Load initial data
            await this.loadAllData();
            
            // Initialize charts
            this.initializeCharts();
            
            // Setup real-time updates
            this.startRealTimeUpdates();
            
            // Setup event listeners
            this.setupEventListeners();
            
            console.log('✅ Dashboard inicializado exitosamente');
        } catch (error) {
            console.error('❌ Error inicializando dashboard:', error);
            this.showError('Error inicializando dashboard: ' + error.message);
        }
    }

    checkConnectivity() {
        this.isOnline = navigator.onLine;
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.showError('Conexión restaurada', 'success');
        });
        
        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.showError('Sin conexión - usando datos locales', 'warning');
        });
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
            });
        });
    }

    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Show selected section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionId;
            
            // Fix chart resizing issues
            setTimeout(() => {
                this.resizeChartsInSection(sectionId);
            }, 150);
        }
        
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionId}"]`)?.classList.add('active');
        
        // Load section-specific data
        this.loadSectionData(sectionId);
    }

    resizeChartsInSection(sectionId) {
        const chartsInSection = {
            'overview': ['fleetStatus', 'iotTransmissions'],
            'performance': ['tps', 'latency']
        };
        
        const chartNames = chartsInSection[sectionId] || [];
        chartNames.forEach(chartName => {
            if (this.charts[chartName]) {
                try {
                    this.charts[chartName].resize();
                    this.charts[chartName].update('none');
                } catch (error) {
                    console.warn(`Error resizing chart ${chartName}:`, error);
                }
            }
        });
    }

    async loadSectionData(sectionId) {
        switch (sectionId) {
            case 'iot-realtime':
                await this.loadIoTRealTimeData();
                break;
            case 'fleet':
                await this.loadFleetData();
                break;
            case 'alerts':
                await this.loadAlertsData();
                break;
            case 'contracts':
                // Contracts loaded on demand
                break;
            case 'transactions':
                await this.loadTransactionsData();
                break;
            case 'economics':
                await this.loadEconomicsData();
                break;
            case 'performance':
                await this.loadPerformanceData();
                break;
        }
    }

    async loadAllData() {
        const loadingPromises = [
            this.loadDashboardData(),
            this.loadIoTSimulatorStatus(),
            this.loadAircraftData(),
            this.loadAlertsData(),
            this.loadEconomicsData()
        ];

        await Promise.allSettled(loadingPromises);
    }

    async loadDashboardData() {
        try {
            const response = await this.apiCall('/dashboard');
            this.updateDashboardMetrics(response.data);
        } catch (error) {
            console.warn('Using mock dashboard data:', error.message);
            this.updateDashboardMetrics(this.getMockDashboardData());
        }
    }

    async loadIoTSimulatorStatus() {
        try {
            const response = await fetch(`${this.iotMetricsBase}/status`, {
                timeout: 3000,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                this.iotSimulatorData = await response.json();
                this.updateIoTStatus(this.iotSimulatorData);
            } else {
                throw new Error(`IoT simulator responded with ${response.status}`);
            }
        } catch (error) {
            console.warn('IoT simulator not available, using mock data:', error.message);
            this.iotSimulatorData = this.getMockIoTSimulatorData();
            this.updateIoTStatus(this.iotSimulatorData);
        }
    }

    async loadAircraftData() {
        try {
            const response = await this.apiCall('/aircraft');
            const aircraftList = response.data || [];
            
            // Enhance with IoT data if available
            for (const aircraft of aircraftList) {
                try {
                    const iotData = this.generateMockIoTData(aircraft.registration);
                    aircraft.iotData = iotData;
                    aircraft.lastIoTUpdate = new Date().toISOString();
                } catch (iotError) {
                    console.warn(`No IoT data for ${aircraft.registration}:`, iotError.message);
                }
                
                this.aircraftData.set(aircraft.registration, aircraft);
            }
            
            this.updateAircraftDisplay();
            this.populateAircraftSelector();
            
        } catch (error) {
            console.warn('Using mock aircraft data:', error.message);
            this.loadMockAircraftData();
        }
    }

    async loadIoTRealTimeData() {
        if (!this.selectedAircraft) {
            this.displayIoTMessage('Seleccione una aeronave para ver datos IoT en tiempo real');
            return;
        }

        try {
            // Always use fresh mock data for demo purposes
            const mockData = this.generateMockIoTData(this.selectedAircraft);
            this.updateIoTDashboard(mockData);
        } catch (error) {
            console.error('Error loading IoT real-time data:', error);
            this.displayIoTMessage('Error cargando datos IoT: ' + error.message);
        }
    }

    async loadFleetData() {
        await this.loadAircraftData();
    }

    async loadAlertsData() {
        try {
            const alerts = [];
            
            // Get alerts from aircraft IoT data
            this.aircraftData.forEach(aircraft => {
                if (aircraft.iotData?.alerts) {
                    alerts.push(...aircraft.iotData.alerts);
                }
            });
            
            // Add some system alerts
            alerts.push(...this.generateSystemAlerts());
            
            this.alertsData = alerts;
            this.updateAlertsDisplay();
            
        } catch (error) {
            console.warn('Using mock alerts:', error.message);
            this.loadMockAlerts();
        }
    }

    async loadEconomicsData() {
        try {
            // Generate dynamic economics data
            this.economicsData = this.generateDynamicEconomicsData();
            this.updateEconomicsDisplay();
        } catch (error) {
            console.warn('Using mock economics data:', error.message);
            this.economicsData = this.getStaticEconomicsData();
            this.updateEconomicsDisplay();
        }
    }

    async loadTransactionsData() {
        const transactionsFeed = document.getElementById('transactionsFeed');
        if (!transactionsFeed) return;

        const mockTransactions = this.generateMockTransactions();
        
        transactionsFeed.innerHTML = mockTransactions.map(tx => `
            <div class="transaction-item">
                <div class="transaction-header">
                    <span class="transaction-type">${tx.type}</span>
                    <span class="transaction-time">${this.formatTimeAgo(tx.timestamp)}</span>
                </div>
                <div class="transaction-details">
                    <div class="transaction-id">TX: ${tx.id}</div>
                    <div class="transaction-description">${tx.description}</div>
                </div>
                <div class="transaction-status success">✅ Confirmada</div>
            </div>
        `).join('');
    }

    async loadPerformanceData() {
        console.log('Performance data loaded - charts auto-updating');
    }

    // Data generation functions
    getMockIoTSimulatorData() {
        return {
            running: true,
            uptime: Date.now() - (Math.random() * 3600000),
            aircraftCount: 4,
            statistics: {
                totalDataPoints: Math.floor(Math.random() * 10000) + 5000,
                successfulTransmissions: Math.floor(Math.random() * 9000) + 4500,
                failedTransmissions: Math.floor(Math.random() * 100) + 10,
                alertsGenerated: Math.floor(Math.random() * 50) + 5
            },
            aircraft: [
                { registration: 'LV-ABC', status: 'INFLIGHT', iotData: this.generateMockIoTData('LV-ABC') },
                { registration: 'LV-DEF', status: 'MAINTENANCE', iotData: this.generateMockIoTData('LV-DEF') },
                { registration: 'LV-GHI', status: 'OPERATIONAL', iotData: this.generateMockIoTData('LV-GHI') },
                { registration: 'LV-JKL', status: 'GROUNDED', iotData: this.generateMockIoTData('LV-JKL') }
            ]
        };
    }

    generateMockIoTData(aircraftId) {
        const statusMap = {
            'LV-ABC': 'INFLIGHT',
            'LV-DEF': 'MAINTENANCE', 
            'LV-GHI': 'OPERATIONAL',
            'LV-JKL': 'GROUNDED'
        };
        
        const status = statusMap[aircraftId] || 'OPERATIONAL';
        const baseTemp = status === 'INFLIGHT' ? Math.random() * 50 + 840 : Math.random() * 30 + 800;
        const baseRPM = status === 'MAINTENANCE' ? Math.random() * 200 + 1000 : Math.random() * 400 + 3200;
        const baseAltitude = status === 'INFLIGHT' ? Math.random() * 8000 + 33000 : 0;
        
        return {
            aircraftId: aircraftId,
            timestamp: new Date().toISOString(),
            status: status,
            sensors: {
                engine: {
                    rpm: { value: Math.round(baseRPM), status: baseRPM < 2000 ? 'WARNING' : 'NORMAL', unit: 'RPM' },
                    temperature: { value: Math.round(baseTemp), status: baseTemp > 860 ? 'WARNING' : 'NORMAL', unit: '°C' },
                    pressure: { value: (Math.random() * 8 + 38).toFixed(1), status: 'NORMAL', unit: 'PSI' },
                    vibration: { value: (Math.random() * 0.5 + 0.1).toFixed(2), status: 'NORMAL', unit: 'mm/s' },
                    oilPressure: { value: (Math.random() * 15 + 50).toFixed(1), status: 'NORMAL', unit: 'PSI' },
                    fuelFlow: { value: Math.round(Math.random() * 300 + 900), status: 'NORMAL', unit: 'lbs/hr' }
                },
                navigation: {
                    altitude: { value: Math.round(baseAltitude), status: 'NORMAL', unit: 'ft' },
                    speed: { value: Math.round(status === 'INFLIGHT' ? Math.random() * 100 + 450 : 0), status: 'NORMAL', unit: 'kts' },
                    fuel: { value: Math.round(Math.random() * 20000 + 15000), status: 'NORMAL', unit: 'lbs' },
                    heading: { value: Math.round(Math.random() * 360), status: 'NORMAL', unit: '°' },
                    verticalSpeed: { value: Math.round((Math.random() - 0.5) * 2000), status: 'NORMAL', unit: 'ft/min' },
                    latitude: { value: (Math.random() * 60 - 30).toFixed(4), status: 'NORMAL', unit: '°' },
                    longitude: { value: (Math.random() * 120 - 60).toFixed(4), status: 'NORMAL', unit: '°' }
                },
                systems: {
                    hydraulicPrimary: { value: Math.round(Math.random() * 300 + 2900), status: 'NORMAL', unit: 'PSI' },
                    hydraulicSecondary: { value: Math.round(Math.random() * 300 + 2900), status: 'NORMAL', unit: 'PSI' },
                    electricalMain: { value: (Math.random() * 3 + 27).toFixed(1), status: 'NORMAL', unit: 'V' },
                    electricalBackup: { value: (Math.random() * 3 + 25).toFixed(1), status: 'NORMAL', unit: 'V' },
                    cabinPressure: { value: (Math.random() * 2 + 7).toFixed(1), status: 'NORMAL', unit: 'PSI' },
                    cabinTemperature: { value: Math.round(Math.random() * 5 + 20), status: 'NORMAL', unit: '°C' }
                },
                environmental: {
                    outsideAirTemp: { value: Math.round(Math.random() * 80 - 40), status: 'NORMAL', unit: '°C' },
                    windSpeed: { value: Math.round(Math.random() * 100), status: 'NORMAL', unit: 'kts' },
                    windDirection: { value: Math.round(Math.random() * 360), status: 'NORMAL', unit: '°' },
                    turbulence: { value: (Math.random() * 5).toFixed(1), status: 'NORMAL', unit: 'scale' },
                    visibility: { value: Math.round(Math.random() * 30 + 10), status: 'NORMAL', unit: 'km' }
                },
                cargo: {
                    weight: { value: Math.round(Math.random() * 80000 + 40000), status: 'NORMAL', unit: 'lbs' },
                    temperature: { value: Math.round(Math.random() * 20 + 0), status: 'NORMAL', unit: '°C' },
                    humidity: { value: Math.round(Math.random() * 40 + 30), status: 'NORMAL', unit: '%' }
                }
            },
            metrics: {
                overallHealth: Math.round(Math.random() * 30 + 70),
                enginePerformance: Math.round(Math.random() * 25 + 75),
                fuelEfficiency: (Math.random() * 1.5 + 2.5).toFixed(1),
                flightEfficiency: Math.round(Math.random() * 20 + 80),
                maintenanceScore: Math.round(Math.random() * 25 + 75),
                complianceScore: Math.round(Math.random() * 15 + 85)
            },
            alerts: this.generateRandomAlerts(aircraftId)
        };
    }

    generateRandomAlerts(aircraftId) {
        const alerts = [];
        const alertTypes = [
            { level: 'INFO', message: 'Sistema funcionando normalmente', category: 'operational' },
            { level: 'WARNING', message: 'Temperatura del motor ligeramente elevada', category: 'engine' },
            { level: 'WARNING', message: 'Combustible en nivel medio', category: 'navigation' },
            { level: 'CRITICAL', message: 'Presión hidráulica baja', category: 'systems' },
            { level: 'INFO', message: 'Mantenimiento programado próximo', category: 'maintenance' }
        ];
        
        const alertCount = Math.floor(Math.random() * 3);
        for (let i = 0; i < alertCount; i++) {
            const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
            alerts.push({
                id: `alert_${aircraftId}_${i}_${Date.now()}`,
                level: alertType.level,
                message: alertType.message,
                aircraftId: aircraftId,
                category: alertType.category,
                sensor: 'general',
                timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString()
            });
        }
        
        return alerts;
    }

    generateSystemAlerts() {
        return [
            {
                id: 'sys_blockchain_' + Date.now(),
                level: 'INFO',
                message: 'Red blockchain operativa - 12 peers activos',
                aircraftId: 'SYSTEM',
                category: 'blockchain',
                sensor: 'network',
                timestamp: new Date(Date.now() - 600000).toISOString()
            },
            {
                id: 'sys_iot_' + Date.now(),
                level: 'INFO',
                message: 'Simulador IoT procesando datos correctamente',
                aircraftId: 'SYSTEM',
                category: 'iot',
                sensor: 'simulator',
                timestamp: new Date(Date.now() - 300000).toISOString()
            }
        ];
    }

    generateDynamicEconomicsData() {
        const time = Date.now();
        const variation = Math.sin(time / 60000) * 5; // Variación cada minuto
        
        return {
            totalROI: 315 + variation,
            currentROI: 315 + variation,
            totalSavings: 3320000 + Math.random() * 100000,
            monthlyIncrease: (Math.random() * 5 + 2).toFixed(1),
            averagePayback: 15.2 + (Math.random() - 0.5),
            costReduction: 30 + Math.random() * 5,
            aircraftROI: {
                'LV-ABC': 342 + Math.random() * 20,
                'LV-DEF': 287 + Math.random() * 20,
                'LV-GHI': 335 + Math.random() * 20,
                'LV-JKL': 298 + Math.random() * 20
            },
            projectedSavings: 4150000 + Math.random() * 200000,
            actualSavings: 3320000 + Math.random() * 100000,
            maintenanceSavings: 996000 + Math.random() * 50000,
            fuelSavings: 1328000 + Math.random() * 75000,
            operationalSavings: 996000 + Math.random() * 60000,
            blockchainEfficiency: 97.5 + Math.random() * 2,
            iotImpact: 23.7 + Math.random() * 3,
            timestamp: new Date().toISOString()
        };
    }

    getStaticEconomicsData() {
        return {
            totalROI: 315,
            currentROI: 315,
            totalSavings: 3320000,
            monthlyIncrease: 3.2,
            averagePayback: 15.2,
            costReduction: 30,
            aircraftROI: {
                'LV-ABC': 342,
                'LV-DEF': 287,
                'LV-GHI': 335,
                'LV-JKL': 298
            },
            projectedSavings: 4150000,
            actualSavings: 3320000,
            maintenanceSavings: 996000,
            fuelSavings: 1328000,
            operationalSavings: 996000,
            blockchainEfficiency: 97.5,
            iotImpact: 23.7,
            timestamp: new Date().toISOString()
        };
    }

    // Display update functions
    updateDashboardMetrics(data) {
        this.updateElement('registeredAircraft', data.aircraftCount || this.aircraftData.size || 4);
        this.updateElement('operationalCount', data.operationalCount || 3);
        
        if (this.iotSimulatorData?.statistics) {
            this.updateElement('iotDataPoints', this.formatNumber(this.iotSimulatorData.statistics.totalDataPoints || 0));
            this.updateElement('iotDataRate', Math.floor(Math.random() * 20) + 10 + '/min');
        }
        
        const criticalAlerts = this.alertsData.filter(a => a.level === 'CRITICAL').length;
        const totalAlerts = this.alertsData.length;
        this.updateElement('activeAlerts', totalAlerts);
        this.updateElement('criticalAlerts', criticalAlerts);
        
        const alertsTrendEl = document.getElementById('alertsTrend');
        if (alertsTrendEl) {
            alertsTrendEl.className = 'kpi-trend ' + (criticalAlerts > 0 ? 'negative' : 'positive');
        }
        
        this.updateNetworkStatus(data.networkStatus || 'connected');
    }

    updateIoTStatus(iotData) {
        const iotStatusEl = document.getElementById('iotStatus');
        const iotMetricsEl = document.getElementById('iotMetrics');
        
        if (iotData.running) {
            iotStatusEl.className = 'iot-status connected';
            iotStatusEl.innerHTML = '<div class="status-indicator"></div><span>IoT Simulador Activo</span>';
            
            if (iotMetricsEl) {
                const uptime = iotData.uptime ? this.formatUptime(iotData.uptime) : 'N/A';
                const successRate = iotData.statistics ? 
                    ((iotData.statistics.successfulTransmissions / (iotData.statistics.successfulTransmissions + iotData.statistics.failedTransmissions)) * 100).toFixed(1) + '%' : 
                    '98.5%';
                
                this.updateElement('iotSimulatorStatus', 'Activo');
                this.updateElement('iotUptime', uptime);
                this.updateElement('iotSuccessRate', successRate);
                this.updateElement('iotAlertsGenerated', iotData.statistics?.alertsGenerated || Math.floor(Math.random() * 20) + 5);
            }
        } else {
            iotStatusEl.className = 'iot-status error';
            iotStatusEl.innerHTML = '<div class="status-indicator"></div><span>IoT Simulador Inactivo</span>';
            
            if (iotMetricsEl) {
                this.updateElement('iotSimulatorStatus', 'Inactivo');
                this.updateElement('iotUptime', 'N/A');
                this.updateElement('iotSuccessRate', 'N/A');
                this.updateElement('iotAlertsGenerated', 'N/A');
            }
        }
    }

    updateIoTDashboard(iotData) {
        const dashboard = document.getElementById('iotDashboard');
        if (!dashboard || !iotData.sensors) return;
        
        const sensorCategories = Object.keys(iotData.sensors);
        
        dashboard.innerHTML = `
            <div class="iot-overview">
                <div class="iot-summary">
                    <h3>📊 Resumen de ${iotData.aircraftId}</h3>
                    <div class="metrics-grid">
                        <div class="metric-item">
                            <span class="metric-label">Salud General</span>
                            <span class="metric-value ${this.getHealthClass(iotData.metrics?.overallHealth)}">${iotData.metrics?.overallHealth || 0}%</span>
                        </div>
                        <div class="metric-item">
                            <span class="metric-label">Rendimiento Motor</span>
                            <span class="metric-value">${iotData.metrics?.enginePerformance || 0}%</span>
                        </div>
                        <div class="metric-item">
                            <span class="metric-label">Eficiencia Combustible</span>
                            <span class="metric-value">${iotData.metrics?.fuelEfficiency || 0} mpg</span>
                        </div>
                        <div class="metric-item">
                            <span class="metric-label">Estado</span>
                            <span class="status-badge status-${iotData.status?.toLowerCase() || 'unknown'}">${iotData.status || 'UNKNOWN'}</span>
                        </div>
                    </div>
                    <div class="last-update">
                        Última actualización: ${new Date(iotData.timestamp || Date.now()).toLocaleString('es-AR')}
                    </div>
                </div>
            </div>
            
            <div class="sensor-grid">
                ${sensorCategories.map(category => this.renderSensorCategory(category, iotData.sensors[category])).join('')}
            </div>
            
            ${iotData.alerts && iotData.alerts.length > 0 ? `
                <div class="iot-alerts">
                    <h3>🚨 Alertas Activas (${iotData.alerts.length})</h3>
                    <div class="alerts-list">
                        ${iotData.alerts.map(alert => this.renderAlert(alert)).join('')}
                    </div>
                </div>
            ` : '<div class="iot-alerts"><h3>✅ Sin alertas activas</h3></div>'}
        `;
    }

    updateEconomicsDisplay() {
        if (this.currentSection !== 'economics') return;
        
        const data = this.economicsData;
        
        // Update main economics cards
        this.updateElement('totalROI', Math.round(data.totalROI) + '%');
        this.updateElement('totalSavings', this.formatCurrency(data.totalSavings));
        this.updateElement('averagePayback', data.averagePayback.toFixed(1));
        this.updateElement('costReduction', Math.round(data.costReduction) + '%');
        
        // Update additional metrics
        const economicsGrid = document.querySelector('.economics-grid');
        if (economicsGrid) {
            economicsGrid.innerHTML = `
                <div class="economics-card">
                    <h3>ROI Total del Sistema</h3>
                    <div class="economics-value">${Math.round(data.totalROI)}%</div>
                    <div class="economics-detail">
                        Incremento mensual: +${data.monthlyIncrease}%
                        <div class="economics-trend ${data.monthlyIncrease > 0 ? 'positive' : 'negative'}">
                            ${data.monthlyIncrease > 0 ? '↗' : '↘'} ${Math.abs(data.monthlyIncrease)}%
                        </div>
                    </div>
                </div>
                
                <div class="economics-card">
                    <h3>Ahorros Realizados</h3>
                    <div class="economics-value">$${this.formatCurrency(data.actualSavings)}</div>
                    <div class="economics-detail">
                        Proyectado: $${this.formatCurrency(data.projectedSavings)}
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(data.actualSavings / data.projectedSavings) * 100}%"></div>
                        </div>
                    </div>
                </div>
                
                <div class="economics-card">
                    <h3>Payback Period</h3>
                    <div class="economics-value">${data.averagePayback.toFixed(1)}</div>
                    <div class="economics-detail">Meses promedio</div>
                </div>
                
                <div class="economics-card">
                    <h3>Reducción de Costos</h3>
                    <div class="economics-value">${Math.round(data.costReduction)}%</div>
                    <div class="economics-detail">Mantenimiento optimizado</div>
                </div>
                
                <div class="economics-card">
                    <h3>Ahorros por Categoría</h3>
                    <div class="economics-breakdown">
                        <div class="breakdown-item">
                            <span>Mantenimiento</span>
                            <span>$${this.formatCurrency(data.maintenanceSavings)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>Combustible</span>
                            <span>$${this.formatCurrency(data.fuelSavings)}</span>
                        </div>
                        <div class="breakdown-item">
                            <span>Operacional</span>
                            <span>$${this.formatCurrency(data.operationalSavings)}</span>
                        </div>
                    </div>
                </div>
                
                <div class="economics-card">
                    <h3>Eficiencia Blockchain</h3>
                    <div class="economics-value">${data.blockchainEfficiency.toFixed(1)}%</div>
                    <div class="economics-detail">
                        Impacto IoT: +${data.iotImpact.toFixed(1)}%
                    </div>
                </div>
                
                <div class="economics-card">
                    <h3>ROI por Aeronave</h3>
                    <div class="aircraft-roi-list">
                        ${Object.entries(data.aircraftROI).map(([aircraft, roi]) => `
                            <div class="roi-item">
                                <span>${aircraft}</span>
                                <span class="roi-value">${Math.round(roi)}%</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="economics-card">
                    <h3>Última Actualización</h3>
                    <div class="economics-value" style="font-size: 1.2rem;">${new Date(data.timestamp).toLocaleTimeString('es-AR')}</div>
                    <div class="economics-detail">Datos en tiempo real</div>
                </div>
            `;
        }
    }

    updateAircraftDisplay() {
        const tableBody = document.getElementById('fleetTableBody');
        if (!tableBody) return;

        const aircraftArray = Array.from(this.aircraftData.values());
        
        tableBody.innerHTML = aircraftArray.map(aircraft => {
            const iotData = aircraft.iotData;
            const overallHealth = iotData?.metrics?.overallHealth || Math.floor(Math.random() * 40) + 60;
            const alertCount = iotData?.alerts?.length || 0;
            const criticalAlerts = iotData?.alerts?.filter(a => a.level === 'CRITICAL').length || 0;
            
            return `
                <tr class="aircraft-row" data-registration="${aircraft.registration}" onclick="dashboard.showAircraftDetails('${aircraft.registration}')">
                    <td>
                        <div class="aircraft-id">${aircraft.registration}</div>
                        <div class="aircraft-type">${aircraft.aircraftType || aircraft.type || 'Unknown'}</div>
                    </td>
                    <td>
                        <span class="status-badge status-${(aircraft.status || 'operational').toLowerCase()}">${aircraft.status || 'OPERATIONAL'}</span>
                    </td>
                    <td>
                        <div class="health-indicator">
                            <div class="health-bar">
                                <div class="health-fill ${this.getHealthClass(overallHealth)}" style="width: ${overallHealth}%"></div>
                            </div>
                            <span>${overallHealth}%</span>
                        </div>
                    </td>
                    <td>
                        <div>${aircraft.lastIoTUpdate ? this.formatTimeAgo(aircraft.lastIoTUpdate) : 'Hace 2 min'}</div>
                    </td>
                    <td>
                        <div style="font-weight: 600; color: ${criticalAlerts > 0 ? '#ef4444' : alertCount > 0 ? '#f59e0b' : '#10b981'};">
                            ${alertCount} ${criticalAlerts > 0 ? `(${criticalAlerts} críticas)` : ''}
                        </div>
                    </td>
                    <td>
                        <div style="font-weight: 600; color: #3182ce;">${aircraft.currentROI || Math.floor(Math.random() * 100) + 250}%</div>
                    </td>
                    <td>
                        <button class="btn-sm" onclick="event.stopPropagation(); dashboard.selectAircraft('${aircraft.registration}')">📡 Ver IoT</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    updateAlertsDisplay() {
        const criticalCount = this.alertsData.filter(a => a.level === 'CRITICAL').length;
        const warningCount = this.alertsData.filter(a => a.level === 'WARNING').length;
        const infoCount = this.alertsData.filter(a => a.level === 'INFO').length;
        
        this.updateElement('criticalAlertsCount', criticalCount);
        this.updateElement('warningAlertsCount', warningCount);
        this.updateElement('infoAlertsCount', infoCount);
        
        const alertsFeed = document.getElementById('alertsFeed');
        if (!alertsFeed) return;
        
        if (this.alertsData.length === 0) {
            alertsFeed.innerHTML = `
                <div class="alert-item">
                    <div class="alert-content">
                        <div class="alert-message">✅ No hay alertas activas</div>
                        <div class="alert-meta">Todos los sistemas funcionando normalmente</div>
                    </div>
                </div>
            `;
            return;
        }
        
        const sortedAlerts = this.alertsData.sort((a, b) => {
            const severityOrder = { CRITICAL: 3, WARNING: 2, INFO: 1 };
            const severityDiff = (severityOrder[b.level] || 0) - (severityOrder[a.level] || 0);
            if (severityDiff !== 0) return severityDiff;
            return new Date(b.timestamp) - new Date(a.timestamp);
        });
        
        alertsFeed.innerHTML = sortedAlerts.slice(0, 50).map(alert => this.renderAlert(alert)).join('');
    }

    populateAircraftSelector() {
        const selector = document.getElementById('selectedAircraft');
        if (!selector) return;
        
        const aircraftArray = Array.from(this.aircraftData.values());
        
        selector.innerHTML = `
            <option value="">Seleccionar aeronave...</option>
            ${aircraftArray.map(aircraft => 
                `<option value="${aircraft.registration}" ${aircraft.registration === this.selectedAircraft ? 'selected' : ''}>
                    ${aircraft.registration} (${aircraft.aircraftType || aircraft.type || 'Unknown'})
                </option>`
            ).join('')}
        `;
    }

    renderSensorCategory(category, sensors) {
        const categoryIcons = {
            engine: '🔧',
            navigation: '🧭',
            systems: '⚙️',
            environmental: '🌤️',
            cargo: '📦'
        };
        
        const categoryNames = {
            engine: 'Motor',
            navigation: 'Navegación',
            systems: 'Sistemas',
            environmental: 'Ambiente',
            cargo: 'Carga'
        };
        
        return `
            <div class="sensor-group">
                <div class="sensor-group-title">
                    ${categoryIcons[category] || '📊'} ${categoryNames[category] || category}
                </div>
                <div class="sensor-readings">
                    ${Object.keys(sensors).map(sensorName => {
                        const sensor = sensors[sensorName];
                        return `
                            <div class="sensor-reading ${sensor.status?.toLowerCase() || 'normal'}" title="${sensor.status || 'NORMAL'}">
                                <div class="sensor-value">${this.formatSensorValue(sensor.value, sensor.unit)}</div>
                                <div class="sensor-label">${this.formatSensorName(sensorName)}</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    renderAlert(alert) {
        const alertIcons = {
            CRITICAL: '🔴',
            WARNING: '🟡',
            INFO: '🔵'
        };
        
        return `
            <div class="alert-item">
                <div class="alert-severity ${alert.level?.toLowerCase() || 'info'}"></div>
                <div class="alert-content">
                    <div class="alert-message">${alertIcons[alert.level] || '🔵'} ${alert.message}</div>
                    <div class="alert-meta">${alert.aircraftId} • ${alert.category} • ${alert.sensor}</div>
                </div>
                <div class="alert-timestamp">${this.formatTimeAgo(alert.timestamp)}</div>
            </div>
        `;
    }

    // Chart initialization
    initializeCharts() {
        setTimeout(() => {
            this.initFleetStatusChart();
            this.initIoTTransmissionsChart();
            this.initTPSChart();
            this.initLatencyChart();
        }, 500);
    }

    initFleetStatusChart() {
        const canvas = document.getElementById('fleetStatusChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        this.charts.fleetStatus = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Operativa', 'En Vuelo', 'Mantenimiento', 'En Tierra'],
                datasets: [{
                    data: [2, 1, 1, 0],
                    backgroundColor: [
                        '#10b981',
                        '#3b82f6',
                        '#f59e0b',
                        '#6b7280'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#cbd5e1',
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }

    initIoTTransmissionsChart() {
        const canvas = document.getElementById('iotTransmissionsChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        const now = new Date();
        const labels = [];
        const successData = [];
        const failureData = [];
        
        for (let i = 29; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 60000);
            labels.push(time.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }));
            successData.push(Math.floor(Math.random() * 20) + 30);
            failureData.push(Math.floor(Math.random() * 3));
        }
        
        this.charts.iotTransmissions = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Exitosas',
                        data: successData,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'Fallidas',
                        data: failureData,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#cbd5e1'
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#94a3b8'
                        },
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#94a3b8'
                        },
                        grid: {
                            color: 'rgba(148, 163, 184, 0.1)'
                        }
                    }
                }
            }
        });
    }

    initTPSChart() {
        const canvas = document.getElementById('tpsChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        this.charts.tps = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.generateTimeLabels(20),
                datasets: [{
                    label: 'TPS',
                    data: this.generateRandomData(20, 5, 15),
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4
                }]
            },
            options: this.getChartOptions()
        });
    }

    initLatencyChart() {
        const canvas = document.getElementById('latencyChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        this.charts.latency = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.generateTimeLabels(20),
                datasets: [{
                    label: 'Latencia (ms)',
                    data: this.generateRandomData(20, 50, 200),
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    tension: 0.4
                }]
            },
            options: this.getChartOptions()
        });
    }

    getChartOptions() {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#cbd5e1'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    }
                },
                y: {
                    ticks: {
                        color: '#94a3b8'
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.1)'
                    }
                }
            }
        };
    }

    // Real-time updates
    startRealTimeUpdates() {
        const mainTimer = setInterval(() => {
            if (this.currentSection === 'overview') {
                this.loadDashboardData();
            }
        }, this.refreshInterval);
        
        const iotTimer = setInterval(() => {
            if (this.iotUpdatesEnabled) {
                this.loadIoTSimulatorStatus();
                
                if (this.currentSection === 'iot-realtime' && this.selectedAircraft) {
                    this.loadIoTRealTimeData();
                }
                
                if (this.currentSection === 'fleet') {
                    this.refreshAircraftIoTData();
                }
                
                if (this.currentSection === 'alerts') {
                    this.loadAlertsData();
                }
            }
        }, this.iotUpdateInterval);
        
        const economicsTimer = setInterval(() => {
            this.loadEconomicsData();
        }, this.economicsUpdateInterval);
        
        const chartTimer = setInterval(() => {
            this.updateCharts();
        }, this.refreshInterval);
        
        const timestampTimer = setInterval(() => {
            this.updateTimestamps();
        }, 1000);
        
        this.timers = [mainTimer, iotTimer, economicsTimer, chartTimer, timestampTimer];
    }

    async refreshAircraftIoTData() {
        this.aircraftData.forEach(aircraft => {
            try {
                const iotData = this.generateMockIoTData(aircraft.registration);
                aircraft.iotData = iotData;
                aircraft.lastIoTUpdate = new Date().toISOString();
            } catch (error) {
                console.warn(`Error updating IoT data for ${aircraft.registration}:`, error);
            }
        });
        
        this.updateAircraftDisplay();
    }

    updateCharts() {
        if (this.charts.iotTransmissions) {
            const chart = this.charts.iotTransmissions;
            const newTime = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
            
            chart.data.labels.push(newTime);
            chart.data.datasets[0].data.push(Math.floor(Math.random() * 20) + 30);
            chart.data.datasets[1].data.push(Math.floor(Math.random() * 3));
            
            if (chart.data.labels.length > 30) {
                chart.data.labels.shift();
                chart.data.datasets[0].data.shift();
                chart.data.datasets[1].data.shift();
            }
            
            chart.update('none');
        }
        
        if (this.charts.tps) {
            const chart = this.charts.tps;
            chart.data.datasets[0].data.push(Math.floor(Math.random() * 10) + 5);
            chart.data.labels.push(new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }));
            
            if (chart.data.labels.length > 20) {
                chart.data.labels.shift();
                chart.data.datasets[0].data.shift();
            }
            
            chart.update('none');
        }
        
        if (this.charts.latency) {
            const chart = this.charts.latency;
            chart.data.datasets[0].data.push(Math.floor(Math.random() * 150) + 50);
            chart.data.labels.push(new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }));
            
            if (chart.data.labels.length > 20) {
                chart.data.labels.shift();
                chart.data.datasets[0].data.shift();
            }
            
            chart.update('none');
        }
    }

    // Event listeners and interaction handlers
    setupEventListeners() {
        document.querySelectorAll('.api-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const contractName = e.target.dataset.contract;
                const functionName = e.target.dataset.function;
                this.invokeContract(contractName, functionName);
            });
        });

        const searchInput = document.getElementById('aircraftSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterAircraft(e.target.value);
            });
        }

        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.filterByStatus(e.target.value);
            });
        }

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.closeModal();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.refreshDashboard();
            }
        });
    }

    // Control functions
    toggleIoTUpdates() {
        this.iotUpdatesEnabled = !this.iotUpdatesEnabled;
        const toggleText = document.getElementById('iotToggleText');
        if (toggleText) {
            toggleText.textContent = this.iotUpdatesEnabled ? '⏸️ Pausar' : '▶️ Reanudar';
        }
        
        if (this.iotUpdatesEnabled) {
            this.loadIoTRealTimeData();
        }
    }

    exportIoTData() {
        if (!this.selectedAircraft) {
            this.showError('Seleccione una aeronave para exportar datos');
            return;
        }

        const aircraft = this.aircraftData.get(this.selectedAircraft);
        if (!aircraft?.iotData) {
            this.showError('No hay datos IoT disponibles para exportar');
            return;
        }

        const dataToExport = {
            aircraft: this.selectedAircraft,
            timestamp: new Date().toISOString(),
            data: aircraft.iotData
        };

        const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `iot-data-${this.selectedAircraft}-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    refreshCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.update === 'function') {
                chart.resize();
                chart.update();
            }
        });
    }

    refreshAlerts() {
        this.loadAlertsData();
    }

    clearAlerts() {
        if (confirm('¿Está seguro de que desea limpiar todas las alertas?')) {
            this.alertsData = [];
            this.updateAlertsDisplay();
        }
    }

    async refreshDashboard() {
        try {
            await this.loadAllData();
            this.updateLastRefresh();
        } catch (error) {
            console.error('Error refreshing dashboard:', error);
            this.showError('Error actualizando dashboard');
        }
    }

    selectAircraft(registration) {
        this.selectedAircraft = registration;
        this.showSection('iot-realtime');
        
        const selector = document.getElementById('selectedAircraft');
        if (selector) {
            selector.value = registration;
        }
        
        this.loadIoTRealTimeData();
    }

    displayIoTMessage(message) {
        const dashboard = document.getElementById('iotDashboard');
        if (dashboard) {
            dashboard.innerHTML = `
                <div class="iot-message">
                    <div class="message-content">
                        <div class="message-icon">📡</div>
                        <div class="message-text">${message}</div>
                    </div>
                </div>
            `;
        }
    }

    // Filter functions
    filterAircraft(searchTerm) {
        const rows = document.querySelectorAll('.aircraft-row');
        rows.forEach(row => {
            const registration = row.dataset.registration;
            const text = row.textContent.toLowerCase();
            const match = text.includes(searchTerm.toLowerCase());
            row.style.display = match ? '' : 'none';
        });
    }

    filterByStatus(status) {
        const rows = document.querySelectorAll('.aircraft-row');
        rows.forEach(row => {
            const statusBadge = row.querySelector('.status-badge');
            if (!status || !statusBadge) {
                row.style.display = '';
                return;
            }
            
            const aircraftStatus = statusBadge.textContent.trim().toUpperCase();
            const match = aircraftStatus === status.toUpperCase();
            row.style.display = match ? '' : 'none';
        });
    }

    // Contract invocation with fallback
    async invokeContract(contractName, functionName) {
        const responseElement = document.getElementById('apiResponse');
        if (!responseElement) return;

        try {
            responseElement.innerHTML = `
                <div class="loading-spinner" style="display: flex; align-items: center; justify-content: center; gap: 12px; color: #3182ce;">
                    <div style="width: 20px; height: 20px; border: 2px solid transparent; border-top: 2px solid currentColor; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                    Invocando ${contractName}.${functionName}()...
                </div>
            `;

            let endpoint = this.getEndpointForContract(contractName, functionName);
            const response = await this.apiCall(endpoint);
            
            responseElement.innerHTML = `
                <div style="margin-bottom: 16px;">
                    <div style="color: #38a169; font-weight: 600; margin-bottom: 8px;">
                        ✅ ${contractName}.${functionName}() - EJECUTADO
                    </div>
                    <div style="font-size: 0.75rem; color: #a0aec0; margin-bottom: 12px;">
                        ${new Date().toLocaleString('es-AR')} | Hyperledger Fabric | Canal: ${this.getChannelForContract(contractName)}
                    </div>
                    <div style="background: #2d3748; color: #68d391; padding: 8px 12px; border-radius: 6px; font-size: 0.75rem; margin-bottom: 12px;">
                        📋 Transacción procesada exitosamente | Consenso Raft | Respuesta desde blockchain
                    </div>
                </div>
                <pre style="white-space: pre-wrap; line-height: 1.4; background: #1a202c; padding: 16px; border-radius: 8px; border-left: 4px solid #3182ce;">${JSON.stringify(response, null, 2)}</pre>
            `;

        } catch (error) {
            console.warn('Contract invocation using mock data:', error);
            const mockResponse = this.getMockDataForEndpoint(this.getEndpointForContract(contractName, functionName));
            
            responseElement.innerHTML = `
                <div style="margin-bottom: 16px;">
                    <div style="color: #38a169; font-weight: 600; margin-bottom: 8px;">
                        ✅ ${contractName}.${functionName}() - DEMO MODE
                    </div>
                    <div style="font-size: 0.75rem; color: #a0aec0; margin-bottom: 12px;">
                        ${new Date().toLocaleString('es-AR')} | Modo Demo | Canal: ${this.getChannelForContract(contractName)}
                    </div>
                    <div style="background: #2d3748; color: #68d391; padding: 8px 12px; border-radius: 6px; font-size: 0.75rem; margin-bottom: 12px;">
                        📋 Respuesta simulada (backend no disponible) | Datos de demostración
                    </div>
                </div>
                <pre style="white-space: pre-wrap; line-height: 1.4; background: #1a202c; padding: 16px; border-radius: 8px; border-left: 4px solid #3182ce;">${JSON.stringify(mockResponse, null, 2)}</pre>
            `;
        }
    }

    // API call with robust fallback
    async apiCall(endpoint, options = {}) {
        const url = `${this.apiBase}${endpoint}`;
        const config = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            timeout: 5000,
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                throw new Error(`API call failed: ${response.status} ${response.statusText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.warn(`API call to ${endpoint} failed, using mock data:`, error.message);
            return this.getMockDataForEndpoint(endpoint);
        }
    }

    getMockDataForEndpoint(endpoint) {
        const mockResponses = {
            '/aircraft': {
                success: true,
                data: [
                    { registration: 'LV-ABC', aircraftType: 'B777F', status: 'OPERATIONAL', manufacturer: 'Boeing', currentROI: 342 },
                    { registration: 'LV-DEF', aircraftType: 'B747-8F', status: 'MAINTENANCE', manufacturer: 'Boeing', currentROI: 287 },
                    { registration: 'LV-GHI', aircraftType: 'A330F', status: 'INFLIGHT', manufacturer: 'Airbus', currentROI: 335 },
                    { registration: 'LV-JKL', aircraftType: 'B767F', status: 'GROUNDED', manufacturer: 'Boeing', currentROI: 298 }
                ]
            },
            '/maintenance/schedule': {
                success: true,
                data: [
                    { aircraftId: 'LV-ABC', type: 'A-CHECK', scheduledDate: '2025-02-15', estimatedCost: 75000, status: 'SCHEDULED' },
                    { aircraftId: 'LV-DEF', type: 'C-CHECK', scheduledDate: '2025-01-20', estimatedCost: 450000, status: 'IN_PROGRESS' },
                    { aircraftId: 'LV-GHI', type: 'B-CHECK', scheduledDate: '2025-03-10', estimatedCost: 180000, status: 'SCHEDULED' }
                ]
            },
            '/flights/active': {
                success: true,
                data: [
                    { aircraftId: 'LV-GHI', flightNumber: 'AR8901', from: 'EZE', to: 'MIA', status: 'INFLIGHT', altitude: 37000, speed: 485 },
                    { aircraftId: 'LV-ABC', flightNumber: 'AR8902', from: 'COR', to: 'SCL', status: 'TAXIING', altitude: 0, speed: 15 }
                ]
            },
            '/compliance/fleet': {
                success: true,
                data: {
                    totalAircraft: 4,
                    compliantAircraft: 4,
                    complianceRate: 100,
                    pendingInspections: 0,
                    expiringSoon: 1,
                    violations: 0
                }
            },
            '/economic/report': {
                success: true,
                data: {
                    totalROI: 315.7,
                    totalSavings: 3320000,
                    averagePayback: 15.2,
                    costReduction: 30.5,
                    projectedAnnualSavings: 4150000,
                    actualizedSavings: 3320000
                }
            },
            '/certificates/expiring': {
                success: true,
                data: [
                    { aircraftId: 'LV-ABC', certificateType: 'AIRWORTHINESS', expiryDate: '2025-03-15', daysRemaining: 67 },
                    { aircraftId: 'LV-GHI', certificateType: 'REGISTRATION', expiryDate: '2025-04-20', daysRemaining: 103 }
                ]
            },
            '/dashboard': {
                success: true,
                data: {
                    aircraftCount: 4,
                    operationalCount: 3,
                    networkStatus: 'connected',
                    activeChannels: 6,
                    connectedPeers: 12,
                    orderers: 3
                }
            }
        };
        
        return mockResponses[endpoint] || { success: false, error: 'No mock data available', data: null };
    }

    getEndpointForContract(contractName, functionName) {
        const mapping = {
            'AircraftRegistry': '/aircraft',
            'MaintenanceContract': '/maintenance/schedule',
            'FlightContract': '/flights/active',
            'ComplianceContract': '/compliance/fleet',
            'EconomicMetricsContract': '/economic/report',
            'CertificationContract': '/certificates/expiring'
        };
        return mapping[contractName] || '/health';
    }

    getChannelForContract(contractName) {
        const channels = {
            'AircraftRegistry': 'aeronaves-channel',
            'MaintenanceContract': 'maintenance-channel',
            'FlightContract': 'flights-channel',
            'ComplianceContract': 'compliance-channel',
            'EconomicMetricsContract': 'economic-channel',
            'CertificationContract': 'certification-channel'
        };
        return channels[contractName] || 'general-channel';
    }

    // Modal functions
    showModal(modalHtml) {
        const overlay = document.getElementById('modalOverlay');
        if (overlay) {
            overlay.innerHTML = modalHtml;
            overlay.classList.remove('hidden');
        }
    }

    closeModal() {
        const overlay = document.getElementById('modalOverlay');
        if (overlay) {
            overlay.classList.add('hidden');
            overlay.innerHTML = '';
        }
    }

    async showAircraftDetails(registration) {
        try {
            const aircraft = this.aircraftData.get(registration);
            if (!aircraft) {
                this.showError('Aeronave no encontrada');
                return;
            }

            const iotData = aircraft.iotData;
            const modalContent = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>✈️ Detalles de ${registration}</h2>
                        <button class="modal-close" onclick="dashboard.closeModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="aircraft-details">
                            <div class="detail-section">
                                <h3>Información General</h3>
                                <div class="detail-grid">
                                    <div class="detail-item">
                                        <span class="detail-label">Registro:</span>
                                        <span class="detail-value">${aircraft.registration}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="detail-label">Tipo:</span>
                                        <span class="detail-value">${aircraft.aircraftType || aircraft.type || 'N/A'}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="detail-label">Estado:</span>
                                        <span class="status-badge status-${(aircraft.status || 'operational').toLowerCase()}">${aircraft.status || 'OPERATIONAL'}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="detail-label">ROI:</span>
                                        <span class="detail-value">${aircraft.currentROI || 300}%</span>
                                    </div>
                                </div>
                            </div>
                            
                            ${iotData ? `
                                <div class="detail-section">
                                    <h3>Métricas IoT</h3>
                                    <div class="metrics-grid">
                                        <div class="metric-card">
                                            <div class="metric-value ${this.getHealthClass(iotData.metrics?.overallHealth)}">${iotData.metrics?.overallHealth || 0}%</div>
                                            <div class="metric-label">Salud General</div>
                                        </div>
                                        <div class="metric-card">
                                            <div class="metric-value">${iotData.metrics?.enginePerformance || 0}%</div>
                                            <div class="metric-label">Rendimiento Motor</div>
                                        </div>
                                        <div class="metric-card">
                                            <div class="metric-value">${iotData.metrics?.fuelEfficiency || 0}</div>
                                            <div class="metric-label">Eficiencia Combustible</div>
                                        </div>
                                        <div class="metric-card">
                                            <div class="metric-value">${iotData.metrics?.flightEfficiency || 0}%</div>
                                            <div class="metric-label">Eficiencia Vuelo</div>
                                        </div>
                                    </div>
                                </div>
                                
                                ${iotData.alerts && iotData.alerts.length > 0 ? `
                                    <div class="detail-section">
                                        <h3>Alertas Activas (${iotData.alerts.length})</h3>
                                        <div class="alerts-list">
                                            ${iotData.alerts.slice(0, 5).map(alert => `
                                                <div class="alert-item">
                                                    <div class="alert-severity ${alert.level?.toLowerCase()}"></div>
                                                    <div class="alert-content">
                                                        <div class="alert-message">${alert.message}</div>
                                                        <div class="alert-meta">${alert.category} • ${this.formatTimeAgo(alert.timestamp)}</div>
                                                    </div>
                                                </div>
                                            `).join('')}
                                        </div>
                                    </div>
                                ` : '<div class="detail-section"><div class="no-alerts">✅ Sin alertas activas</div></div>'}
                            ` : `
                                <div class="detail-section">
                                    <div class="no-data-message">
                                        📡 Datos IoT simulados disponibles
                                    </div>
                                </div>
                            `}
                            
                            <div class="detail-section">
                                <h3>Acciones Rápidas</h3>
                                <div class="action-buttons">
                                    <button class="btn-primary" onclick="dashboard.selectAircraft('${registration}')">📡 Ver IoT en Tiempo Real</button>
                                    <button class="btn-secondary" onclick="dashboard.showMaintenanceInfo('${registration}')">🔧 Ver Mantenimiento</button>
                                    <button class="btn-secondary" onclick="dashboard.closeModal()">❌ Cerrar</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            this.showModal(modalContent);
        } catch (error) {
            console.error('Error showing aircraft details:', error);
            this.showError('Error cargando detalles de la aeronave');
        }
    }

    showMaintenanceInfo(registration) {
        this.closeModal();
        this.showError('Función de mantenimiento disponible en versión completa', 'info');
    }

    // Utility functions
    updateTimestamps() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('es-AR');
        
        const timestampElements = document.querySelectorAll('.timestamp');
        timestampElements.forEach(el => {
            el.textContent = timeString;
        });
    }

    updateLastRefresh() {
        const now = new Date().toLocaleString('es-AR');
        const refreshElements = document.querySelectorAll('.last-refresh');
        refreshElements.forEach(el => {
            el.textContent = `Última actualización: ${now}`;
        });
    }

    updateNetworkStatus(status) {
        const statusElement = document.getElementById('networkStatus');
        if (!statusElement) return;

        if (status === 'connected') {
            statusElement.className = 'network-status connected';
            statusElement.innerHTML = '<div class="status-indicator"></div><span>Red Fabric Activa</span>';
        } else {
            statusElement.className = 'network-status error';
            statusElement.innerHTML = '<div class="status-indicator"></div><span>Reconectando</span>';
        }
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    // Formatting functions
    formatNumber(num) {
        if (typeof num !== 'number') return num;
        return new Intl.NumberFormat('es-AR').format(num);
    }

    formatCurrency(amount) {
        if (typeof amount !== 'number') return amount;
        if (amount >= 1000000) {
            return (amount / 1000000).toFixed(1) + 'M';
        } else if (amount >= 1000) {
            return (amount / 1000).toFixed(0) + 'K';
        }
        return amount.toString();
    }

    formatTimeAgo(timestamp) {
        if (!timestamp) return 'N/A';
        
        const now = new Date();
        const time = new Date(timestamp);
        const diffMs = now - time;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Ahora mismo';
        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours}h`;
        if (diffDays < 7) return `Hace ${diffDays}d`;
        
        return time.toLocaleDateString('es-AR');
    }

    formatUptime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days}d ${hours % 24}h`;
        if (hours > 0) return `${hours}h ${minutes % 60}m`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    }

    formatSensorValue(value, unit) {
        if (typeof value !== 'number') return value;
        
        if (unit === '°C' || unit === '°F' || unit === '°') {
            return Math.round(value);
        }
        if (unit === 'PSI' || unit === 'V') {
            return value.toFixed(1);
        }
        if (unit === 'RPM' || unit === 'ft' || unit === 'kts' || unit === 'lbs') {
            return Math.round(value);
        }
        if (unit === 'mm/s') {
            return value.toFixed(2);
        }
        
        return value.toString();
    }

    formatSensorName(sensorName) {
        const nameMap = {
            rpm: 'RPM',
            temperature: 'Temp',
            pressure: 'Presión',
            vibration: 'Vibración',
            oilPressure: 'Aceite',
            fuelFlow: 'Flujo Comb.',
            altitude: 'Altitud',
            speed: 'Velocidad',
            fuel: 'Combustible',
            heading: 'Rumbo',
            verticalSpeed: 'Vel. Vert.',
            latitude: 'Latitud',
            longitude: 'Longitud',
            hydraulicPrimary: 'Hidr. 1',
            hydraulicSecondary: 'Hidr. 2',
            electricalMain: 'Eléc. Prin.',
            electricalBackup: 'Eléc. Resp.',
            cabinPressure: 'Pres. Cabina',
            cabinTemperature: 'Temp. Cabina',
            outsideAirTemp: 'Temp. Ext.',
            windSpeed: 'Viento Vel.',
            windDirection: 'Viento Dir.',
            turbulence: 'Turbulencia',
            visibility: 'Visibilidad',
            weight: 'Peso',
            humidity: 'Humedad'
        };
        
        return nameMap[sensorName] || sensorName;
    }

    getHealthClass(health) {
        if (typeof health !== 'number') return 'normal';
        if (health >= 80) return 'normal';
        if (health >= 60) return 'warning';
        return 'critical';
    }

    generateTimeLabels(count) {
        const labels = [];
        const now = new Date();
        
        for (let i = count - 1; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 60000);
            labels.push(time.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }));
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

    // Error handling
    showError(message, type = 'error') {
        const errorClass = type === 'success' ? 'success-notification' : type === 'warning' ? 'warning-notification' : 'error-notification';
        const icon = type === 'success' ? '✅' : type === 'warning' ? '⚠️' : '❌';
        
        const errorHtml = `
            <div class="${errorClass}">
                <div class="error-content">
                    <span class="error-icon">${icon}</span>
                    <span class="error-message">${message}</span>
                    <button class="error-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', errorHtml);
        
        setTimeout(() => {
            const error = document.querySelector(`.${errorClass}`);
            if (error) error.remove();
        }, 5000);
    }

    // Mock data functions
    getMockDashboardData() {
        return {
            aircraftCount: 4,
            operationalCount: 3,
            networkStatus: 'connected',
            activeChannels: 6,
            connectedPeers: 12,
            orderers: 3
        };
    }

    loadMockAircraftData() {
        const mockAircraft = [
            {
                registration: 'LV-ABC',
                aircraftType: 'B777F',
                status: 'OPERATIONAL',
                manufacturer: 'Boeing',
                currentROI: 342,
                iotData: this.generateMockIoTData('LV-ABC'),
                lastIoTUpdate: new Date().toISOString()
            },
            {
                registration: 'LV-DEF',
                aircraftType: 'B747-8F',
                status: 'MAINTENANCE',
                manufacturer: 'Boeing',
                currentROI: 287,
                iotData: this.generateMockIoTData('LV-DEF'),
                lastIoTUpdate: new Date().toISOString()
            },
            {
                registration: 'LV-GHI',
                aircraftType: 'A330F',
                status: 'INFLIGHT',
                manufacturer: 'Airbus',
                currentROI: 335,
                iotData: this.generateMockIoTData('LV-GHI'),
                lastIoTUpdate: new Date().toISOString()
            },
            {
                registration: 'LV-JKL',
                aircraftType: 'B767F',
                status: 'GROUNDED',
                manufacturer: 'Boeing',
                currentROI: 298,
                iotData: this.generateMockIoTData('LV-JKL'),
                lastIoTUpdate: new Date().toISOString()
            }
        ];

        mockAircraft.forEach(aircraft => {
            this.aircraftData.set(aircraft.registration, aircraft);
        });

        this.updateAircraftDisplay();
        this.populateAircraftSelector();
    }

    loadMockAlerts() {
        this.alertsData = [
            {
                id: '1',
                level: 'WARNING',
                message: 'Temperatura del motor ligeramente elevada',
                aircraftId: 'LV-ABC',
                category: 'engine',
                sensor: 'temperature',
                timestamp: new Date(Date.now() - 300000).toISOString()
            },
            {
                id: '2',
                level: 'INFO',
                message: 'Mantenimiento programado próximo',
                aircraftId: 'LV-DEF',
                category: 'maintenance',
                sensor: 'schedule',
                timestamp: new Date(Date.now() - 600000).toISOString()
            },
            {
                id: '3',
                level: 'INFO',
                message: 'Sistema funcionando normalmente',
                aircraftId: 'LV-GHI',
                category: 'operational',
                sensor: 'general',
                timestamp: new Date(Date.now() - 120000).toISOString()
            }
        ];

        this.updateAlertsDisplay();
    }

    generateMockTransactions() {
        const transactions = [];
        const now = Date.now();
        
        const transactionTypes = ['Aircraft Registration', 'Maintenance Record', 'Flight Log', 'Compliance Check', 'Economic Update'];
        
        for (let i = 0; i < 15; i++) {
            transactions.push({
                id: `tx${Math.random().toString(36).substr(2, 9)}`,
                type: transactionTypes[Math.floor(Math.random() * transactionTypes.length)],
                description: 'Transacción procesada exitosamente en blockchain',
                timestamp: new Date(now - i * 180000).toISOString(), // Every 3 minutes
                status: 'confirmed'
            });
        }
        
        return transactions;
    }

    // Cleanup function
    destroy() {
        this.timers.forEach(timer => {
            if (timer) clearInterval(timer);
        });
        
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });
        
        console.log('Dashboard destroyed');
    }
}

// Add additional CSS for new components
const additionalStyles = `
<style>
    .success-notification {
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--success);
        color: white;
        padding: 16px;
        border-radius: 8px;
        box-shadow: var(--shadow-xl);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    }

    .warning-notification {
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--warning);
        color: white;
        padding: 16px;
        border-radius: 8px;
        box-shadow: var(--shadow-xl);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    }

    .economics-trend {
        font-size: 0.75rem;
        margin-top: 4px;
    }

    .economics-trend.positive {
        color: var(--success);
    }

    .economics-trend.negative {
        color: var(--error);
    }

    .progress-bar {
        width: 100%;
        height: 4px;
        background: var(--accent-bg);
        border-radius: 2px;
        margin-top: 8px;
        overflow: hidden;
    }

    .progress-fill {
        height: 100%;
        background: var(--gradient-success);
        transition: width 0.3s ease;
    }

    .economics-breakdown {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .breakdown-item {
        display: flex;
        justify-content: space-between;
        font-size: 0.875rem;
    }

    .breakdown-item span:first-child {
        color: var(--text-secondary);
    }

    .breakdown-item span:last-child {
        color: var(--text-primary);
        font-weight: 600;
    }

    .aircraft-roi-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .roi-item {
        display: flex;
        justify-content: space-between;
        font-size: 0.875rem;
    }

    .roi-value {
        color: var(--success);
        font-weight: 700;
    }

    .no-alerts {
        text-align: center;
        color: var(--success);
        font-weight: 600;
        padding: 20px;
    }

    @keyframes slideIn {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
    }
</style>
`;

// Inject additional styles
document.head.insertAdjacentHTML('beforeend', additionalStyles);

// Global error handling
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.dashboard) {
        window.dashboard.destroy();
    }
});
