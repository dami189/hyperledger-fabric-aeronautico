/**
 * Charts Manager para Sistema Blockchain Aeronáutico
 * Gestiona todas las visualizaciones y gráficos del dashboard
 * 
 * @author Blockchain Aeronáutico Team
 * @version 2.0.0
 * @requires Chart.js 3.0+
 */

class ChartsManager {
    constructor() {
        this.charts = new Map(); // Store chart instances
        this.colors = this.getColorPalette();
        this.defaultOptions = this.getDefaultOptions();
        
        // Check if Chart.js is available
        if (typeof Chart === 'undefined') {
            console.error('❌ Chart.js no está disponible. Incluir desde CDN.');
            throw new Error('Chart.js is required');
        }
        
        console.log('📊 ChartsManager inicializado correctamente');
    }

    getColorPalette() {
        return {
            primary: '#3B82F6',      // Blue
            success: '#10B981',      // Green  
            warning: '#F59E0B',      // Amber
            danger: '#EF4444',       // Red
            secondary: '#6B7280',    // Gray
            info: '#06B6D4',         // Cyan
            dark: '#1F2937',         // Gray-800
            light: '#F9FAFB',        // Gray-50
            
            // Gradients
            primaryGradient: ['#3B82F6', '#1D4ED8'],
            successGradient: ['#10B981', '#059669'],
            warningGradient: ['#F59E0B', '#D97706'],
            dangerGradient: ['#EF4444', '#DC2626']
        };
    }

    getDefaultOptions() {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: 'white',
                    bodyColor: 'white',
                    borderColor: this.colors.primary,
                    borderWidth: 1,
                    cornerRadius: 8,
                    displayColors: true,
                    titleFont: { size: 14, weight: 'bold' },
                    bodyFont: { size: 12 }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        };
    }

    createROIChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) {
            console.error(`❌ Canvas ${containerId} no encontrado`);
            return null;
        }

        const ctx = canvas.getContext('2d');
        
        if (this.charts.has(containerId)) {
            this.charts.get(containerId).destroy();
        }

        const chartConfig = {
            type: 'line',
            data: {
                labels: data.periods || ['Año 1', 'Año 2', 'Año 3', 'Año 4', 'Año 5'],
                datasets: [{
                    label: 'ROI Proyectado (%)',
                    data: data.roiValues || [45, 125, 200, 275, 315],
                    borderColor: this.colors.success,
                    backgroundColor: this.createGradient(ctx, this.colors.successGradient, 'vertical'),
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: this.colors.success,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 3,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }, {
                    label: 'Breakeven Point',
                    data: [0, 0, 0, 0, 0],
                    borderColor: this.colors.secondary,
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false,
                    pointRadius: 0
                }]
            },
            options: {
                ...this.defaultOptions,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'ROI (%)',
                            font: { size: 12, weight: 'bold' }
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Período',
                            font: { size: 12, weight: 'bold' }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    title: {
                        display: true,
                        text: 'Proyección ROI a 5 Años',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    }
                }
            }
        };

        const chart = new Chart(ctx, chartConfig);
        this.charts.set(containerId, chart);
        
        console.log(`✅ ROI Chart creado: ${containerId}`);
        return chart;
    }

    createFlightTrackingChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');
        
        if (this.charts.has(containerId)) {
            this.charts.get(containerId).destroy();
        }

        const chartConfig = {
            type: 'doughnut',
            data: {
                labels: ['Vuelos Activos', 'En Preparación', 'Completados Hoy', 'Cancelados'],
                datasets: [{
                    data: [
                        data.activeFlights || 23,
                        data.preparingFlights || 8,
                        data.completedToday || 45,
                        data.cancelledToday || 2
                    ],
                    backgroundColor: [
                        this.colors.success,
                        this.colors.warning,
                        this.colors.primary,
                        this.colors.danger
                    ],
                    borderWidth: 3,
                    borderColor: '#ffffff',
                    hoverBorderWidth: 5
                }]
            },
            options: {
                ...this.defaultOptions,
                cutout: '60%',
                plugins: {
                    ...this.defaultOptions.plugins,
                    title: {
                        display: true,
                        text: 'Estado de Vuelos en Tiempo Real',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    }
                }
            }
        };

        const chart = new Chart(ctx, chartConfig);
        this.charts.set(containerId, chart);
        
        console.log(`✅ Flight Tracking Chart creado: ${containerId}`);
        return chart;
    }

    createMaintenanceChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) {
            console.error(`❌ Canvas ${containerId} no encontrado`);
            return null;
        }

        const ctx = canvas.getContext('2d');
        
        if (this.charts.has(containerId)) {
            this.charts.get(containerId).destroy();
        }

        const chartConfig = {
            type: 'bar',
            data: {
                labels: data.categories || [
                    'Inspecciones\nPreventivas', 
                    'Reparaciones\nCorrectivas', 
                    'Mantenimiento\nPredictivo', 
                    'Overhaul\nCompleto'
                ],
                datasets: [{
                    label: 'Método Tradicional ($K)',
                    data: data.traditionalCosts || [450, 890, 320, 1200],
                    backgroundColor: this.colors.danger,
                    borderColor: this.colors.danger,
                    borderWidth: 2,
                    borderRadius: 4,
                    borderSkipped: false,
                }, {
                    label: 'Con Blockchain ($K)', 
                    data: data.blockchainCosts || [315, 534, 224, 840],
                    backgroundColor: this.colors.success,
                    borderColor: this.colors.success,
                    borderWidth: 2,
                    borderRadius: 4,
                    borderSkipped: false,
                }, {
                    label: 'Ahorros Proyectados ($K)',
                    data: data.savings || [135, 356, 96, 360],
                    backgroundColor: this.colors.warning,
                    borderColor: this.colors.warning,
                    borderWidth: 2,
                    borderRadius: 4,
                    borderSkipped: false,
                    type: 'line',
                    yAxisID: 'y1',
                    tension: 0.4,
                    pointBackgroundColor: this.colors.warning,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                ...this.defaultOptions,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Costo de Mantenimiento (Miles USD)',
                            font: { size: 12, weight: 'bold' }
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value + 'K';
                            }
                        },
                        grid: {
                            color: 'rgba(0,0,0,0.1)'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Ahorros Proyectados ($K)',
                            font: { size: 12, weight: 'bold' }
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value + 'K';
                            }
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Tipos de Mantenimiento Aeronáutico',
                            font: { size: 12, weight: 'bold' }
                        },
                        ticks: {
                            maxRotation: 0,
                            font: { size: 10 }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    title: {
                        display: true,
                        text: 'Análisis de Costos: Blockchain vs Métodos Tradicionales',
                        font: {
                            size: 16,
                            weight: 'bold'
                        },
                        color: '#1f2937'
                    },
                    legend: {
                        position: 'top',
                        labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: { size: 11 }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            title: function(context) {
                                return context[0].label.replace('\n', ' ');
                            },
                            label: function(context) {
                                const label = context.dataset.label || '';
                                const value = context.parsed.y;
                                
                                if (label.includes('Ahorros')) {
                                    const traditional = context.chart.data.datasets[0].data[context.dataIndex];
                                    const blockchain = context.chart.data.datasets[1].data[context.dataIndex];
                                    const savings = traditional - blockchain;
                                    const percentage = ((savings / traditional) * 100).toFixed(1);
                                    return `${label}: $${savings}K (${percentage}% menos)`;
                                }
                                
                                return `${label}: $${value}K`;
                            },
                            afterBody: function(context) {
                                if (context.length > 0) {
                                    const index = context[0].dataIndex;
                                    const traditional = context[0].chart.data.datasets[0].data[index];
                                    const blockchain = context[0].chart.data.datasets[1].data[index];
                                    const savings = traditional - blockchain;
                                    const roi = ((savings / blockchain) * 100).toFixed(1);
                                    
                                    return [
                                        '',
                                        `💰 Ahorro total: $${savings}K`,
                                        `📊 ROI: ${roi}%`,
                                        `⏱️ Payback: ${(blockchain/savings*12).toFixed(1)} meses`
                                    ];
                                }
                                return '';
                            }
                        },
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: 'white',
                        bodyColor: 'white',
                        footerColor: '#a3a3a3',
                        borderColor: this.colors.primary,
                        borderWidth: 1,
                        cornerRadius: 8,
                        displayColors: true,
                        titleFont: { size: 13, weight: 'bold' },
                        bodyFont: { size: 12 },
                        footerFont: { size: 11 }
                    }
                },
                animation: {
                    duration: 1500,
                    easing: 'easeInOutQuart'
                }
            }
        };

        const chart = new Chart(ctx, chartConfig);
        this.charts.set(containerId, chart);
        
        console.log(`✅ Maintenance Chart creado: ${containerId}`);
        return chart;
    }
                }, {
                    label: 'Costos con Blockchain ($K)', 
                    data: data.blockchainCosts || [315, 534, 224, 840],
                    backgroundColor: this.colors.success,
                    borderColor: this.colors.success,
                    borderWidth: 1
                }]
            },
            options: {
                ...this.defaultOptions,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Costo (Miles USD)',
                            font: { size: 12, weight: 'bold' }
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value + 'K';
                            }
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Tipo de Mantenimiento',
                            font: { size: 12, weight: 'bold' }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    title: {
                        display: true,
                        text: 'Análisis de Costos de Mantenimiento',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    }
                }
            }
        };

        const chart = new Chart(ctx, chartConfig);
        this.charts.set(containerId, chart);
        
        console.log(`✅ Maintenance Chart creado: ${containerId}`);
        return chart;
    }

    createIoTSensorsChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');
        
        if (this.charts.has(containerId)) {
            this.charts.get(containerId).destroy();
        }

        const chartConfig = {
            type: 'line',
            data: {
                labels: data.timestamps || this.generateTimeLabels(20),
                datasets: [{
                    label: 'Temperatura Motor (°C)',
                    data: data.engineTemp || this.generateRandomData(20, 800, 900),
                    borderColor: this.colors.danger,
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'RPM Motor',
                    data: data.engineRPM || this.generateRandomData(20, 3000, 3500),
                    borderColor: this.colors.primary,
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1'
                }, {
                    label: 'Combustible (lbs)',
                    data: data.fuelLevel || this.generateRandomData(20, 20000, 30000),
                    borderColor: this.colors.warning,
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y2'
                }]
            },
            options: {
                ...this.defaultOptions,
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Temperatura (°C)',
                            font: { size: 12, weight: 'bold' }
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'RPM',
                            font: { size: 12, weight: 'bold' }
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    },
                    y2: {
                        type: 'linear',
                        display: false,
                        position: 'right'
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Tiempo',
                            font: { size: 12, weight: 'bold' }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    title: {
                        display: true,
                        text: 'Sensores IoT en Tiempo Real',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    }
                }
            }
        };

        const chart = new Chart(ctx, chartConfig);
        this.charts.set(containerId, chart);
        
        console.log(`✅ IoT Sensors Chart creado: ${containerId}`);
        return chart;
    }

    createComplianceChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');
        
        if (this.charts.has(containerId)) {
            this.charts.get(containerId).destroy();
        }

        const chartConfig = {
            type: 'radar',
            data: {
                labels: data.regulations || ['ANAC', 'FAA', 'ICAO', 'EASA', 'Local', 'Safety'],
                datasets: [{
                    label: 'Cumplimiento Actual (%)',
                    data: data.currentCompliance || [98, 95, 97, 89, 100, 92],
                    borderColor: this.colors.primary,
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderWidth: 2,
                    pointBackgroundColor: this.colors.primary,
                    pointBorderColor: '#ffffff',
                    pointRadius: 5
                }, {
                    label: 'Meta de Cumplimiento (%)',
                    data: [100, 100, 100, 100, 100, 100],
                    borderColor: this.colors.success,
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: 0
                }]
            },
            options: {
                ...this.defaultOptions,
                scales: {
                    r: {
                        beginAtZero: true,
                        min: 0,
                        max: 100,
                        ticks: {
                            stepSize: 20,
                            callback: function(value) {
                                return value + '%';
                            }
                        },
                        pointLabels: {
                            font: {
                                size: 12
                            }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    title: {
                        display: true,
                        text: 'Estado de Cumplimiento Normativo',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    }
                }
            }
        };

        const chart = new Chart(ctx, chartConfig);
        this.charts.set(containerId, chart);
        
        console.log(`✅ Compliance Chart creado: ${containerId}`);
        return chart;
    }

    createEconomicOverviewChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');
        
        if (this.charts.has(containerId)) {
            this.charts.get(containerId).destroy();
        }

        const chartConfig = {
            type: 'line',
            data: {
                labels: data.months || ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
                datasets: [{
                    label: 'Ahorros Acumulados ($K)',
                    data: data.cumulativeSavings || [85, 172, 268, 365, 478, 592, 715, 843, 976, 1120, 1275, 1445],
                    borderColor: this.colors.success,
                    backgroundColor: this.createGradient(ctx, this.colors.successGradient, 'vertical'),
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }, {
                    label: 'Inversión Acumulada ($K)',
                    data: data.cumulativeInvestment || [160, 320, 480, 640, 800, 960, 960, 960, 960, 960, 960, 960],
                    borderColor: this.colors.danger,
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.1
                }]
            },
            options: {
                ...this.defaultOptions,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Miles USD ($K)',
                            font: { size: 12, weight: 'bold' }
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value + 'K';
                            }
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Período (2025)',
                            font: { size: 12, weight: 'bold' }
                        }
                    }
                },
                plugins: {
                    ...this.defaultOptions.plugins,
                    title: {
                        display: true,
                        text: 'Análisis Económico - Ahorros vs Inversión',
                        font: {
                            size: 16,
                            weight: 'bold'
                        }
                    }
                }
            }
        };

        const chart = new Chart(ctx, chartConfig);
        this.charts.set(containerId, chart);
        
        console.log(`✅ Economic Overview Chart creado: ${containerId}`);
        return chart;
    }

    updateChartData(containerId, newData) {
        const chart = this.charts.get(containerId);
        if (!chart) {
            console.warn(`⚠️ Chart ${containerId} no encontrado para actualización`);
            return;
        }

        try {
            if (newData.datasets) {
                chart.data.datasets = newData.datasets;
            }
            
            if (newData.labels) {
                chart.data.labels = newData.labels;
            }
            
            if (newData.data && Array.isArray(newData.data)) {
                chart.data.datasets.forEach((dataset, index) => {
                    if (newData.data[index]) {
                        dataset.data = newData.data[index];
                    }
                });
            }

            chart.update('active');
            console.log(`✅ Chart ${containerId} actualizado`);
        } catch (error) {
            console.error(`❌ Error actualizando chart ${containerId}:`, error);
        }
    }

    addRealTimeData(containerId, dataPoint, maxPoints = 20) {
        const chart = this.charts.get(containerId);
        if (!chart) return;

        try {
            chart.data.labels.push(dataPoint.label || new Date().toLocaleTimeString());
            if (chart.data.labels.length > maxPoints) {
                chart.data.labels.shift();
            }

            chart.data.datasets.forEach((dataset, index) => {
                if (dataPoint.values && dataPoint.values[index] !== undefined) {
                    dataset.data.push(dataPoint.values[index]);
                    if (dataset.data.length > maxPoints) {
                        dataset.data.shift();
                    }
                }
            });

            chart.update('none');
            console.log(`🔄 Real-time data agregado a ${containerId}`);
        } catch (error) {
            console.error(`❌ Error agregando data real-time a ${containerId}:`, error);
        }
    }

    createGradient(ctx, colors, direction = 'vertical') {
        const gradient = direction === 'vertical' 
            ? ctx.createLinearGradient(0, 0, 0, 400)
            : ctx.createLinearGradient(0, 0, 400, 0);
            
        gradient.addColorStop(0, colors[0] + '40'); // 40 = 25% opacity
        gradient.addColorStop(1, colors[1] + '10'); // 10 = 6% opacity
        
        return gradient;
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

    destroyChart(containerId) {
        const chart = this.charts.get(containerId);
        if (chart) {
            chart.destroy();
            this.charts.delete(containerId);
            console.log(`🗑️ Chart ${containerId} destruido`);
        }
    }

    destroyAllCharts() {
        this.charts.forEach((chart, containerId) => {
            chart.destroy();
            console.log(`🗑️ Chart ${containerId} destruido`);
        });
        this.charts.clear();
        console.log('🗑️ Todos los charts destruidos');
    }

    getChart(containerId) {
        return this.charts.get(containerId) || null;
    }

    getAllCharts() {
        return this.charts;
    }

    getStats() {
        return {
            totalCharts: this.charts.size,
            chartIds: Array.from(this.charts.keys()),
            chartTypes: Array.from(this.charts.values()).map(chart => chart.config.type)
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartsManager;
} else if (typeof window !== 'undefined') {
    window.ChartsManager = ChartsManager;
}

console.log('📦 ChartsManager module cargado');
