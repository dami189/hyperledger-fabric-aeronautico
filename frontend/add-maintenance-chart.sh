#!/bin/bash
# Script para agregar Maintenance Chart al ChartsManager

echo "🔧 Agregando Maintenance Chart al dashboard..."

# Verificar que estamos en el directorio correcto
if [ ! -f "js/charts.js" ]; then
    echo "❌ No se encuentra js/charts.js"
    echo "💡 Ejecutar desde el directorio frontend/"
    exit 1
fi

# Backup del archivo actual
cp js/charts.js js/charts-backup-$(date +%Y%m%d-%H%M%S).js
echo "📋 Backup creado"

# Crear implementación completa del Maintenance Chart
cat > js/maintenance-chart-addition.js << 'MAINTEOF'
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
MAINTEOF

# Encontrar donde insertar el nuevo método
line_number=$(grep -n "createMaintenanceChart(containerId, data) {" js/charts.js | head -1 | cut -d: -f1)

if [ -z "$line_number" ]; then
    echo "❌ No se encontró el placeholder createMaintenanceChart"
    exit 1
fi

# Crear archivo temporal con el nuevo contenido
head -n $((line_number-1)) js/charts.js > js/charts-temp.js
cat js/maintenance-chart-addition.js >> js/charts-temp.js
tail -n +$((line_number+20)) js/charts.js >> js/charts-temp.js

# Reemplazar el archivo original
mv js/charts-temp.js js/charts.js
rm js/maintenance-chart-addition.js

# Actualizar dashboard.js para usar el nuevo gráfico
echo "📊 Actualizando dashboard.js para incluir Maintenance Chart..."

# Verificar si ya está en dashboard.js
if grep -q "createMaintenanceChart" js/dashboard.js; then
    echo "✅ createMaintenanceChart ya está en dashboard.js"
else
    # Agregar al initializeCharts()
    sed -i.bak '/\/\/ Maintenance Chart/,/}/c\
            \/\/ Maintenance Chart\
            if (document.getElementById('\''maintenance-chart'\'')) {\
                const maintenanceData = {\
                    categories: ['\''Inspecciones\\nPreventivas'\'', '\''Reparaciones\\nCorrectivas'\'', '\''Mantenimiento\\nPredictivo'\'', '\''Overhaul\\nCompleto'\''],\
                    traditionalCosts: [450, 890, 320, 1200],\
                    blockchainCosts: [315, 534, 224, 840],\
                    savings: [135, 356, 96, 360]\
                };\
                this.chartsManager.createMaintenanceChart('\''maintenance-chart'\'', maintenanceData);\
            }' js/dashboard.js

    if [ $? -eq 0 ]; then
        echo "✅ dashboard.js actualizado"
        rm js/dashboard.js.bak
    else
        echo "⚠️ Error actualizando dashboard.js, haciéndolo manual..."
        # Restore backup if sed failed
        mv js/dashboard.js.bak js/dashboard.js
        
        # Manual insertion
        grep -n "\/\/ IoT Sensors Chart" js/dashboard.js | head -1 | cut -d: -f1 | while read line_num; do
            head -n $((line_num-1)) js/dashboard.js > js/dashboard-temp.js
            cat >> js/dashboard-temp.js << 'DASHEOF'
            // Maintenance Chart
            if (document.getElementById('maintenance-chart')) {
                const maintenanceData = {
                    categories: ['Inspecciones\nPreventivas', 'Reparaciones\nCorrectivas', 'Mantenimiento\nPredictivo', 'Overhaul\nCompleto'],
                    traditionalCosts: [450, 890, 320, 1200],
                    blockchainCosts: [315, 534, 224, 840],
                    savings: [135, 356, 96, 360]
                };
                this.chartsManager.createMaintenanceChart('maintenance-chart', maintenanceData);
            }

            
DASHEOF
            tail -n +$line_num js/dashboard.js >> js/dashboard-temp.js
            mv js/dashboard-temp.js js/dashboard.js
        done
        echo "✅ dashboard.js actualizado manualmente"
    fi
fi

# Verificar archivos
echo ""
echo "📊 Verificando archivos actualizados:"
if grep -q "createMaintenanceChart" js/charts.js && grep -q "traditionalCosts" js/charts.js; then
    echo "✅ charts.js: Maintenance Chart implementado"
else
    echo "❌ charts.js: Error en implementación"
fi

if grep -q "createMaintenanceChart" js/dashboard.js; then
    echo "✅ dashboard.js: Llamada al gráfico agregada"
else
    echo "❌ dashboard.js: Error agregando llamada"
fi

echo ""
echo "🎉 MAINTENANCE CHART AGREGADO EXITOSAMENTE"
echo "📋 Características implementadas:"
echo "   • Gráfico de barras combinado con línea"
echo "   • Comparación costos tradicionales vs blockchain"
echo "   • Cálculo automático de ahorros y ROI"
echo "   • Tooltips avanzados con métricas de negocio"
echo "   • Doble eje Y para costos y ahorros"
echo "   • Animaciones profesionales"
echo ""
echo "🔄 PRÓXIMOS PASOS:"
echo "1. Recargar la página: http://localhost:3000"
echo "2. Verificar que el tercer gráfico aparece"
echo "3. Probar hover sobre las barras para ver tooltips"
echo ""
echo "✅ Gráficos completados: 3/6 (50%)"
echo "📊 Siguiente: IoT Sensors Chart"
