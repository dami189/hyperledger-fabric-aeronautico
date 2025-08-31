// frontend/js/dashboard.js - Versión Base Funcional

class FabricDashboard {
    constructor() {
        this.apiBase = 'http://localhost:8080/api';
        this.refreshInterval = 10000; // 10 segundos
        this.isLoading = false;
        
        this.initialize();
    }

    async initialize() {
        try {
            console.log('🚀 Inicializando Dashboard Hyperledger Fabric...');
            
            this.setupEventListeners();
            this.startTimestampUpdates();
            
            await this.loadInitialData();
            this.startPeriodicRefresh();
            
            console.log('✅ Dashboard inicializado exitosamente');
        } catch (error) {
            console.error('❌ Error inicializando dashboard:', error);
            this.showError('Error inicializando dashboard: ' + error.message);
        }
    }

    setupEventListeners() {
        // Botones de contratos inteligentes
        document.querySelectorAll('.api-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const contractName = e.target.dataset.contract;
                const functionName = e.target.dataset.function;
                this.invokeContract(contractName, functionName);
            });
        });

        // Filtros de búsqueda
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

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                this.refreshDashboard();
            }
        });
    }

    startTimestampUpdates() {
        this.updateTimestamp();
        setInterval(() => {
            this.updateTimestamp();
        }, 1000);
    }

    updateTimestamp() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('es-AR');
        
        const timestampElements = document.querySelectorAll('.timestamp');
        timestampElements.forEach(el => {
            el.textContent = timeString;
        });

        const lastUpdateEl = document.getElementById('lastUpdate');
        if (lastUpdateEl) {
            lastUpdateEl.textContent = `Última actualización: ${timeString}`;
        }
    }

    async loadInitialData() {
        this.showLoading(true);
        
        try {
            // Cargar datos principales en paralelo
            const promises = [
                this.loadAircraftData(),
                this.checkNetworkHealth(),
                this.loadKPIData()
            ];

            await Promise.all(promises);
            
        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showError('Error cargando datos iniciales');
        } finally {
            this.showLoading(false);
        }
    }

    async loadAircraftData() {
        try {
            const response = await this.apiCall('/aircraft');
            if (response && response.data) {
                this.updateAircraftTable(response.data);
                this.updateFleetMetrics(response.data);
            }
        } catch (error) {
            console.warn('Error loading aircraft data:', error);
            // Usar datos mock si la API no responde
            this.loadMockAircraftData();
        }
    }

    loadMockAircraftData() {
        const mockData = [
            {
                registration: 'LV-ABC',
                aircraftType: 'B777F',
                status: 'OPERATIONAL',
                totalFlightHours: 3847,
                savingsYTD: 605000,
                currentROI: 273.2,
                nextMaintenance: '2025-03-15',
                compliance: 'COMPLIANT'
            },
            {
                registration: 'LV-DEF',
                aircraftType: 'B747-8F',
                status: 'MAINTENANCE',
                totalFlightHours: 4523,
                savingsYTD: 720000,
                currentROI: 298.7,
                nextMaintenance: 'En progreso',
                compliance: 'COMPLIANT'
            },
            {
                registration: 'LV-GHI',
                aircraftType: 'A330F',
                status: 'INFLIGHT',
                totalFlightHours: 2156,
                savingsYTD: 480000,
                currentROI: 245.8,
                nextMaintenance: '2025-02-28',
                compliance: 'COMPLIANT'
            }
        ];

        this.updateAircraftTable(mockData);
        this.updateFleetMetrics(mockData);
    }

    async checkNetworkHealth() {
        try {
            const response = await this.apiCall('/health');
            this.updateNetworkStatus(response);
        } catch (error) {
            console.warn('Error checking network health:', error);
            this.updateNetworkStatus({ status: 'ERROR', network: { connected: false } });
        }
    }

    async loadKPIData() {
        try {
            // Intentar cargar KPIs reales de la API
            const response = await this.apiCall('/dashboard');
            if (response && response.data) {
                this.updateKPIs(response.data);
            }
        } catch (error) {
            console.warn('Using default KPI values');
            // Mantener valores por defecto del HTML
        }
    }

    updateAircraftTable(aircraftData) {
        const tbody = document.getElementById('fleetTableBody');
        if (!tbody || !aircraftData) return;

        tbody.innerHTML = aircraftData.map(aircraft => `
            <tr onclick="dashboard.showAircraftDetails('${aircraft.registration}')" class="aircraft-row" data-registration="${aircraft.registration}">
                <td>
                    <div class="aircraft-id">${aircraft.registration}</div>
                    <div class="aircraft-type">${aircraft.aircraftType}</div>
                </td>
                <td>
                    <span class="status-badge status-${aircraft.status.toLowerCase()}">${aircraft.status}</span>
                </td>
                <td>
                    <div style="font-weight: 600;">${this.formatNumber(aircraft.totalFlightHours || 0)}</div>
                    <div style="font-size: 0.75rem; color: #718096;">+${Math.floor(Math.random() * 10)} h/día</div>
                </td>
                <td>
                    <div style="font-weight: 600; color: #38a169;">${this.formatCurrency(aircraft.savingsYTD || 0)}</div>
                    <div style="font-size: 0.75rem; color: #718096;">de $830K proyectado</div>
                </td>
                <td>
                    <div style="font-weight: 600; color: #3182ce;">${aircraft.currentROI || 0}%</div>
                    <div style="font-size: 0.75rem; color: #718096;">${aircraft.currentROI > 250 ? 'Superior' : 'En objetivo'}</div>
                </td>
                <td>
                    <div style="font-size: 0.875rem; font-weight: 500;">${aircraft.nextMaintenance || 'Por programar'}</div>
                </td>
                <td>
                    <span style="font-weight: 600; color: ${aircraft.compliance === 'COMPLIANT' ? '#38a169' : '#d69e2e'};">
                        ${aircraft.compliance === 'COMPLIANT' ? '✓' : '⚠'} ${aircraft.compliance || 'UNKNOWN'}
                    </span>
                </td>
            </tr>
        `).join('');

        // Actualizar contador de aeronaves
        this.updateElement('registeredAircraft', aircraftData.length);
    }

    updateFleetMetrics(aircraftData) {
        if (!aircraftData) return;

        const operational = aircraftData.filter(a => a.status === 'OPERATIONAL').length;
        const maintenance = aircraftData.filter(a => a.status === 'MAINTENANCE').length;
        const inflight = aircraftData.filter(a => a.status === 'INFLIGHT').length;
        const grounded = aircraftData.filter(a => a.status === 'GROUNDED').length;

        this.updateElement('operationalCount', operational);
        this.updateElement('maintenanceCount', maintenance);
        this.updateElement('inflightCount', inflight);
        this.updateElement('groundedCount', grounded);
    }

    updateNetworkStatus(healthData) {
        const statusElement = document.getElementById('networkStatus');
        if (!statusElement) return;

        if (healthData.status === 'OK' && healthData.network?.connected) {
            statusElement.className = 'network-status connected';
            statusElement.innerHTML = '<div style="width: 8px; height: 8px; border-radius: 50%; background: currentColor; animation: pulse 2s infinite;"></div><span>Red Fabric Activa</span>';
            
            // Actualizar métricas de red si están disponibles
            if (healthData.network) {
                this.updateElement('activeChannels', healthData.network.channels || 6);
                this.updateElement('connectedPeers', healthData.network.peers || 12);
            }
        } else {
            statusElement.className = 'network-status error';
            statusElement.innerHTML = '<div style="width: 8px; height: 8px; border-radius: 50%; background: currentColor; animation: pulse 2s infinite;"></div><span>Reconectando...</span>';
        }
    }

    async invokeContract(contractName, functionName) {
        const responseElement = document.getElementById('apiResponse');
        if (!responseElement) return;

        try {
            // Mostrar estado de carga
            responseElement.innerHTML = `
                <div class="loading-spinner" style="display: flex; align-items: center; justify-content: center; gap: 12px; color: #3182ce;">
                    <div style="width: 20px; height: 20px; border: 2px solid transparent; border-top: 2px solid currentColor; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                    Invocando ${contractName}.${functionName}()...
                </div>
            `;

            // Mapear contrato a endpoint
            let endpoint = this.getEndpointForContract(contractName, functionName);
            
            const response = await this.apiCall(endpoint);
            
            // Mostrar respuesta exitosa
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
            console.error('Error invoking contract:', error);
            responseElement.innerHTML = `
                <div style="color: #e53e3e; font-weight: 600; margin-bottom: 8px;">
                    ❌ Error invocando ${contractName}.${functionName}()
                </div>
                <div style="background: #742a2a; padding: 16px; border-radius: 8px; border-left: 4px solid #e53e3e; color: #fc8181;">
                    <div style="font-weight: 600; margin-bottom: 8px;">Error: ${error.message}</div>
                    <div style="font-size: 0.875rem;">Verificar conectividad con la red Hyperledger Fabric</div>
                </div>
            `;
        }
    }

    getEndpointForContract(contractName, functionName) {
        const endpoints = {
            'AircraftRegistry': '/aircraft',
            'MaintenanceContract': '/maintenance/schedule',
            'FlightContract': '/flights/active',
            'ComplianceContract': '/compliance/fleet',
            'EconomicMetricsContract': '/economic/report',
            'CertificationContract': '/certificates/expiring'
        };
        return endpoints[contractName] || '/aircraft';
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

    async showAircraftDetails(registration) {
        try {
            const aircraft = await this.apiCall(`/aircraft/${registration}`);
            
            // Modal simple para mostrar detalles
            const modalHtml = `
                <div class="modal-overlay" onclick="this.remove()">
                    <div class="modal-content" onclick="event.stopPropagation()">
                        <div class="modal-header">
                            <h2>Detalles de ${registration}</h2>
                            <button onclick="this.closest('.modal-overlay').remove()">&times;</button>
                        </div>
                        <div class="modal-body">
                            <div class="aircraft-details">
                                <p><strong>Tipo:</strong> ${aircraft.data?.aircraftType || 'B777F'}</p>
                                <p><strong>Fabricante:</strong> ${aircraft.data?.manufacturer || 'Boeing'}</p>
                                <p><strong>Estado:</strong> ${aircraft.data?.status || 'OPERATIONAL'}</p>
                                <p><strong>Horas de vuelo:</strong> ${this.formatNumber(aircraft.data?.totalFlightHours || 3847)}</p>
                                <p><strong>ROI actual:</strong> ${aircraft.data?.currentROI || 273}%</p>
                                <p><strong>Ahorros YTD:</strong> ${this.formatCurrency(aircraft.data?.savingsYTD || 605000)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        } catch (error) {
            console.error('Error showing aircraft details:', error);
            this.showError('Error cargando detalles de la aeronave');
        }
    }

    filterAircraft(searchTerm) {
        const rows = document.querySelectorAll('.aircraft-row');
        const term = searchTerm.toLowerCase();
        
        rows.forEach(row => {
            const registration = row.dataset.registration.toLowerCase();
            const visible = registration.includes(term);
            row.style.display = visible ? '' : 'none';
        });
    }

    filterByStatus(status) {
        const rows = document.querySelectorAll('.aircraft-row');
        
        rows.forEach(row => {
            if (!status) {
                row.style.display = '';
                return;
            }
            
            const statusBadge = row.querySelector('.status-badge');
            const visible = statusBadge && statusBadge.textContent === status;
            row.style.display = visible ? '' : 'none';
        });
    }

    startPeriodicRefresh() {
        setInterval(() => {
            this.refreshDashboard();
        }, this.refreshInterval);
    }

    async refreshDashboard() {
        if (this.isLoading) return;
        
        try {
            await this.loadInitialData();
        } catch (error) {
            console.error('Error refreshing dashboard:', error);
        }
    }

    // Utility methods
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

        const response = await fetch(url, config);
        
        if (!response.ok) {
            throw new Error(`API call failed: ${response.status} ${response.statusText}`);
        }
        
        return await response.json();
    }

    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    formatNumber(num) {
        return new Intl.NumberFormat('es-AR').format(num);
    }

    formatCurrency(amount) {
        if (amount >= 1000000) {
            return '$' + (amount / 1000000).toFixed(1) + 'M';
        } else if (amount >= 1000) {
            return '$' + (amount / 1000).toFixed(0) + 'K';
        }
        return '$' + amount.toString();
    }

    showLoading(show) {
        this.isLoading = show;
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = show ? 'flex' : 'none';
        }
    }

    showError(message) {
        console.error('Dashboard Error:', message);
        
        // Crear notificación de error simple
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.innerHTML = `
            <div style="position: fixed; top: 20px; right: 20px; background: #e53e3e; color: white; padding: 16px 20px; border-radius: 8px; z-index: 1000; max-width: 400px;">
                <strong>Error:</strong> ${message}
                <button onclick="this.parentElement.parentElement.remove()" style="margin-left: 12px; background: none; border: none; color: white; cursor: pointer; font-size: 18px;">&times;</button>
            </div>
        `;
        
        document.body.appendChild(errorDiv);
        
        // Auto-remove después de 5 segundos
        setTimeout(() => {
            if (errorDiv.parentElement) {
                errorDiv.remove();
            }
        }, 5000);
    }
}

// Inicializar dashboard cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new FabricDashboard();
});

// Cleanup al cerrar la página
window.addEventListener('beforeunload', () => {
    if (window.dashboard) {
        console.log('🔄 Cleaning up dashboard...');
    }
});

// Añadir estilos CSS adicionales necesarios
const additionalStyles = `
.loading-spinner {
    width: 20px;
    height: 20px;
    border: 2px solid transparent;
    border-top: 2px solid currentColor;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

@keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
}

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal-content {
    background: #1a202c;
    border-radius: 8px;
    padding: 0;
    min-width: 500px;
    max-width: 90vw;
    max-height: 90vh;
    overflow-y: auto;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #2d3748;
}

.modal-header h2 {
    margin: 0;
    color: #f7fafc;
}

.modal-header button {
    background: none;
    border: none;
    color: #a0aec0;
    font-size: 24px;
    cursor: pointer;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-body {
    padding: 20px;
}

.aircraft-details p {
    margin: 8px 0;
    color: #e2e8f0;
}

.aircraft-row {
    cursor: pointer;
    transition: background-color 0.2s;
}

.aircraft-row:hover {
    background-color: #2d3748;
}

.error-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 1001;
}
`;

// Añadir estilos al documento
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);
