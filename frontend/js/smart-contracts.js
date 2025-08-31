/**
 * Smart Contracts Manager para Sistema Blockchain Aeronáutico
 * Gestiona la interacción con todos los contratos inteligentes
 * 
 * @author Blockchain Aeronáutico Team
 * @version 2.0.0
 * @requires APIClient
 */

class SmartContractsManager {
    constructor(apiClient) {
        this.api = apiClient;
        this.contractResults = new Map();
        this.isInitialized = false;
        
        // Contract definitions
        this.contracts = {
            'aircraft-registry': {
                name: 'Aircraft Registry',
                version: 'v1.2',
                channel: 'aeronaves-channel',
                functions: [
                    'registerAircraft',
                    'updateAircraftStatus', 
                    'getAircraft',
                    'getRegisteredAircraft',
                    'validateCompliance'
                ]
            },
            'maintenance': {
                name: 'Maintenance Contract',
                version: 'v2.1',
                channel: 'maintenance-channel',
                functions: [
                    'scheduleMaintenance',
                    'calculateMaintenanceCost',
                    'recordMaintenance',
                    'trackSavingsRealization',
                    'getPredictiveAnalysis'
                ]
            },
            'flight-tracker': {
                name: 'Flight Contract',
                version: 'v1.8',
                channel: 'flights-channel',
                functions: [
                    'initiateFlight',
                    'updateFlightData',
                    'completeFlight',
                    'recordIncident',
                    'getFlightHistory'
                ]
            },
            'compliance-check': {
                name: 'Compliance Contract',
                version: 'v1.5',
                channel: 'compliance-channel',
                functions: [
                    'checkCompliance',
                    'validateCertifications',
                    'reportViolation',
                    'generateAuditReport',
                    'trackRegulatoryChanges'
                ]
            },
            'economic-metrics': {
                name: 'Economic Metrics',
                version: 'v2.0',
                channel: 'economic-channel',
                functions: [
                    'calculateROI',
                    'recordCosts',
                    'recordSavings',
                    'generateProjections',
                    'trackPerformance'
                ]
            },
            'certification': {
                name: 'Certification Contract',
                version: 'v1.3',
                channel: 'certification-channel',
                functions: [
                    'issueCertificate',
                    'renewCertificate',
                    'validateCertificate',
                    'getExpiringCertificates',
                    'trackCertificationHistory'
                ]
            }
        };

        console.log('🔗 SmartContractsManager inicializado');
    }

    async initialize() {
        if (this.isInitialized) {
            console.log('⚠️ SmartContractsManager ya inicializado');
            return;
        }

        try {
            this.initializeContractButtons();
            this.setupDemoData();
            this.createContractStatusIndicators();
            
            this.isInitialized = true;
            console.log('✅ SmartContractsManager inicializado completamente');
        } catch (error) {
            console.error('❌ Error inicializando SmartContractsManager:', error);
        }
    }

    initializeContractButtons() {
        const buttons = document.querySelectorAll('.api-button, [data-contract]');
        
        buttons.forEach(button => {
            const contract = button.dataset.contract;
            const functionName = button.dataset.function;
            
            if (contract && functionName) {
                button.addEventListener('click', async (e) => {
                    e.preventDefault();
                    await this.executeContractFunction(contract, functionName, button);
                });
                
                console.log(`🔘 Button inicializado: ${contract}.${functionName}`);
            }
        });

        console.log(`✅ ${buttons.length} botones de contratos inicializados`);
    }

    async executeContractFunction(contractName, functionName, button) {
        const originalText = button.textContent;
        const loadingText = '⏳ Ejecutando...';
        
        try {
            this.setButtonLoading(button, true, loadingText);
            
            const params = this.generateFunctionParameters(contractName, functionName);
            
            console.log(`🚀 Ejecutando ${contractName}.${functionName} con params:`, params);
            
            const result = await this.api.callSmartContract(contractName, functionName, params);
            
            const resultKey = `${contractName}.${functionName}`;
            this.contractResults.set(resultKey, {
                timestamp: new Date(),
                params,
                result,
                success: true
            });

            this.displayContractResult(contractName, functionName, result, true);
            
            this.setButtonSuccess(button, '✅ Ejecutado');
            
            console.log(`✅ ${contractName}.${functionName} ejecutado exitosamente:`, result);

        } catch (error) {
            console.error(`❌ Error ejecutando ${contractName}.${functionName}:`, error);
            
            const resultKey = `${contractName}.${functionName}`;
            this.contractResults.set(resultKey, {
                timestamp: new Date(),
                error: error.message,
                success: false
            });

            this.displayContractResult(contractName, functionName, error.message, false);
            
            this.setButtonError(button, '❌ Error');
            
        } finally {
            setTimeout(() => {
                this.resetButton(button, originalText);
            }, 3000);
        }
    }

    generateFunctionParameters(contractName, functionName) {
        const currentTime = new Date().toISOString();
        const randomId = Math.random().toString(36).substring(2, 15);
        
        if (contractName === 'aircraft-registry') {
            switch (functionName) {
                case 'registerAircraft':
                    return [
                        `LV-DEMO-${randomId.substring(0, 3).toUpperCase()}`,
                        'B777F', 'Boeing',
                        `B777F-DEMO-${Date.now()}`,
                        'Demo Airlines', 'DA'
                    ];
                case 'updateAircraftStatus':
                    return ['LV-ABC', 'OPERATIONAL'];
                case 'getAircraft':
                    return ['LV-ABC'];
                case 'getRegisteredAircraft':
                    return [];
                case 'validateCompliance':
                    return ['LV-ABC'];
            }
        }
        
        if (contractName === 'maintenance') {
            switch (functionName) {
                case 'scheduleMaintenance':
                    return [
                        'LV-ABC', 'C-CHECK',
                        new Date(Date.now() + 30*24*60*60*1000).toISOString(),
                        595000, 'Scheduled maintenance demo'
                    ];
                case 'calculateMaintenanceCost':
                    return ['LV-ABC', 'C-CHECK'];
                case 'recordMaintenance':
                    return [
                        randomId, 'LV-ABC', 'A-CHECK', currentTime,
                        485000, 'Completed successfully'
                    ];
                case 'trackSavingsRealization':
                    return ['LV-ABC', 2025];
                case 'getPredictiveAnalysis':
                    return ['LV-ABC'];
            }
        }
        
        if (contractName === 'flight-tracker') {
            switch (functionName) {
                case 'initiateFlight':
                    return [
                        `AR${Math.floor(Math.random() * 9000) + 1000}`,
                        'LV-ABC', 'EZE', 'MIA', currentTime,
                        new Date(Date.now() + 8*60*60*1000).toISOString()
                    ];
                case 'updateFlightData':
                    return ['AR8901', 'CRUISE', 37000, 485, 25000];
                case 'completeFlight':
                    return ['AR8901', currentTime, 'COMPLETED'];
                case 'recordIncident':
                    return ['AR8901', 'MINOR', 'Turbulence encountered', currentTime];
                case 'getFlightHistory':
                    return ['LV-ABC', 30];
            }
        }
        
        if (contractName === 'compliance-check') {
            switch (functionName) {
                case 'checkCompliance':
                    return ['LV-ABC'];
                case 'validateCertifications':
                    return ['LV-ABC', 'ANAC'];
                case 'reportViolation':
                    return [
                        'LV-ABC', 'MINOR', 'Documentation missing',
                        'ANAC', currentTime
                    ];
                case 'generateAuditReport':
                    return ['LV-ABC', currentTime.substring(0, 7)];
                case 'trackRegulatoryChanges':
                    return ['ANAC', '2025'];
            }
        }
        
        if (contractName === 'economic-metrics') {
            switch (functionName) {
                case 'calculateROI':
                    return ['LV-ABC', 5];
                case 'recordCosts':
                    return [
                        'LV-ABC', 'MAINTENANCE', 485000,
                        'C-CHECK completed', currentTime
                    ];
                case 'recordSavings':
                    return [
                        'LV-ABC', 'PREDICTIVE_MAINTENANCE', 127000,
                        'Avoided unscheduled maintenance', currentTime
                    ];
                case 'generateProjections':
                    return ['LV-ABC', 60];
                case 'trackPerformance':
                    return ['LV-ABC', 2025];
            }
        }
        
        if (contractName === 'certification') {
            switch (functionName) {
                case 'issueCertificate':
                    return [
                        'LV-ABC', 'AIRWORTHINESS', 'ANAC',
                        new Date(Date.now() + 365*24*60*60*1000).toISOString(),
                        'Standard airworthiness certificate'
                    ];
                case 'renewCertificate':
                    return [
                        `CERT-${randomId}`,
                        new Date(Date.now() + 365*24*60*60*1000).toISOString(),
                        'Renewed after inspection'
                    ];
                case 'validateCertificate':
                    return [`CERT-${randomId}`];
                case 'getExpiringCertificates':
                    return [30];
                case 'trackCertificationHistory':
                    return ['LV-ABC'];
            }
        }

        return [];
    }

    displayContractResult(contractName, functionName, result, success) {
        let resultsContainer = document.getElementById('contract-results');
        if (!resultsContainer) {
            resultsContainer = this.createResultsContainer();
        }

        const resultElement = document.createElement('div');
        resultElement.className = `contract-result ${success ? 'success' : 'error'}`;
        resultElement.innerHTML = `
            <div class="result-header">
                <span class="result-icon">${success ? '✅' : '❌'}</span>
                <span class="result-title">${contractName}.${functionName}</span>
                <span class="result-time">${new Date().toLocaleTimeString()}</span>
            </div>
            <div class="result-content">
                <pre>${success ? JSON.stringify(result, null, 2) : result}</pre>
            </div>
        `;

        resultsContainer.insertBefore(resultElement, resultsContainer.firstChild);

        while (resultsContainer.children.length > 10) {
            resultsContainer.removeChild(resultsContainer.lastChild);
        }

        if (!success) {
            setTimeout(() => {
                if (resultElement.parentNode) {
                    resultElement.remove();
                }
            }, 30000);
        }
    }

    createResultsContainer() {
        const dashboardContent = document.querySelector('.dashboard-content') || 
                                document.querySelector('.main-content') || 
                                document.body;

        const container = document.createElement('div');
        container.id = 'contract-results';
        container.className = 'contract-results-container';
        container.innerHTML = `
            <h3>📋 Resultados de Contratos Inteligentes</h3>
            <div class="results-list"></div>
        `;

        const style = document.createElement('style');
        style.textContent = `
            .contract-results-container {
                position: fixed;
                top: 20px;
                right: 20px;
                width: 400px;
                max-height: 500px;
                overflow-y: auto;
                background: white;
                border: 1px solid #e5e7eb;
                border-radius: 8px;
                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
                z-index: 1000;
                padding: 16px;
                font-family: 'Courier New', monospace;
                font-size: 12px;
            }
            
            .contract-result {
                margin: 8px 0;
                padding: 8px;
                border-radius: 4px;
                border-left: 4px solid;
            }
            
            .contract-result.success {
                background: #f0f9ff;
                border-left-color: #10b981;
            }
            
            .contract-result.error {
                background: #fef2f2;
                border-left-color: #ef4444;
            }
            
            .result-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 4px;
                font-weight: bold;
            }
            
            .result-content pre {
                margin: 0;
                white-space: pre-wrap;
                word-break: break-word;
                max-height: 100px;
                overflow-y: auto;
                background: rgba(0,0,0,0.05);
                padding: 4px;
                border-radius: 2px;
            }
        `;
        
        document.head.appendChild(style);
        dashboardContent.appendChild(container);

        console.log('✅ Container de resultados creado');
        return container;
    }

    createContractStatusIndicators() {
        const statusContainer = document.createElement('div');
        statusContainer.id = 'contract-status';
        statusContainer.className = 'contract-status-indicators';
        
        let statusHTML = '<h4>📊 Estado de Contratos</h4><div class="status-grid">';
        
        Object.entries(this.contracts).forEach(([key, contract]) => {
            statusHTML += `
                <div class="status-item" data-contract="${key}">
                    <div class="status-indicator online"></div>
                    <div class="status-info">
                        <div class="status-name">${contract.name}</div>
                        <div class="status-version">${contract.version}</div>
                        <div class="status-channel">${contract.channel}</div>
                    </div>
                </div>
            `;
        });
        
        statusHTML += '</div>';
        statusContainer.innerHTML = statusHTML;

        const statusStyle = document.createElement('style');
        statusStyle.textContent = `
            .contract-status-indicators {
                position: fixed;
                top: 20px;
                left: 20px;
                width: 300px;
                background: white;
                border: 1px solid #e5e7eb;
                border-radius: 8px;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                padding: 16px;
                z-index: 999;
                font-size: 12px;
            }
            
            .status-grid {
                display: grid;
                gap: 8px;
            }
            
            .status-item {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 4px;
                border-radius: 4px;
                background: #f9fafb;
            }
            
            .status-indicator {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #10b981;
                animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }
            
            .status-info .status-name {
                font-weight: bold;
                color: #1f2937;
            }
            
            .status-info .status-version,
            .status-info .status-channel {
                color: #6b7280;
                font-size: 10px;
            }
        `;
        
        document.head.appendChild(statusStyle);
        document.body.appendChild(statusContainer);

        console.log('✅ Indicadores de estado de contratos creados');
    }

    setupDemoData() {
        this.demoData = {
            aircraft: [
                { registration: 'LV-ABC', type: 'B777F', status: 'OPERATIONAL' },
                { registration: 'LV-XYZ', type: 'A320', status: 'MAINTENANCE' },
                { registration: 'LV-DEF', type: 'B737', status: 'GROUNDED' }
            ],
            flights: [
                { id: 'AR8901', aircraft: 'LV-ABC', status: 'ACTIVE' },
                { id: 'AR1234', aircraft: 'LV-XYZ', status: 'SCHEDULED' }
            ],
            maintenance: [
                { aircraft: 'LV-ABC', type: 'C-CHECK', scheduled: '2025-03-15' },
                { aircraft: 'LV-XYZ', type: 'A-CHECK', scheduled: '2025-02-20' }
            ]
        };

        console.log('✅ Demo data configurado');
    }

    setButtonLoading(button, isLoading, text = '⏳ Cargando...') {
        if (isLoading) {
            button.disabled = true;
            button.textContent = text;
            button.classList.add('loading');
        } else {
            button.disabled = false;
            button.classList.remove('loading');
        }
    }

    setButtonSuccess(button, text = '✅ Éxito') {
        button.classList.add('success');
        button.classList.remove('error', 'loading');
        button.textContent = text;
    }

    setButtonError(button, text = '❌ Error') {
        button.classList.add('error');
        button.classList.remove('success', 'loading');
        button.textContent = text;
    }

    resetButton(button, originalText) {
        button.disabled = false;
        button.textContent = originalText;
        button.classList.remove('loading', 'success', 'error');
    }

    async runComprehensiveDemo() {
        console.log('🚀 Iniciando demo completo de contratos...');
        
        const demoSequence = [
            { contract: 'aircraft-registry', function: 'registerAircraft' },
            { contract: 'maintenance', function: 'scheduleMaintenance' },
            { contract: 'maintenance', function: 'calculateMaintenanceCost' },
            { contract: 'flight-tracker', function: 'initiateFlight' },
            { contract: 'compliance-check', function: 'checkCompliance' },
            { contract: 'economic-metrics', function: 'calculateROI' },
            { contract: 'certification', function: 'issueCertificate' }
        ];

        for (const [index, step] of demoSequence.entries()) {
            console.log(`📝 Demo paso ${index + 1}/${demoSequence.length}: ${step.contract}.${step.function}`);
            
            try {
                await this.executeContractFunction(step.contract, step.function, { 
                    textContent: `Demo ${index + 1}`,
                    classList: { add: () => {}, remove: () => {} }
                });
                
                await new Promise(resolve => setTimeout(resolve, 2000));
            } catch (error) {
                console.error(`❌ Error en demo paso ${index + 1}:`, error);
            }
        }
        
        console.log('✅ Demo completo de contratos finalizado');
    }

    getStats() {
        const stats = {
            totalContracts: Object.keys(this.contracts).length,
            totalExecutions: this.contractResults.size,
            successfulExecutions: 0,
            failedExecutions: 0,
            contractBreakdown: {}
        };

        this.contractResults.forEach((result, key) => {
            const [contract] = key.split('.');
            
            if (result.success) {
                stats.successfulExecutions++;
            } else {
                stats.failedExecutions++;
            }
            
            if (!stats.contractBreakdown[contract]) {
                stats.contractBreakdown[contract] = { success: 0, failed: 0 };
            }
            
            if (result.success) {
                stats.contractBreakdown[contract].success++;
            } else {
                stats.contractBreakdown[contract].failed++;
            }
        });

        return stats;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartContractsManager;
} else if (typeof window !== 'undefined') {
    window.SmartContractsManager = SmartContractsManager;
}

console.log('📦 SmartContractsManager module cargado');
