// 🚨 DIAGNÓSTICO DE EMERGENCIA - Copiar y pegar en la consola del navegador
// Ejecutar en: http://localhost:3001 (F12 → Console)

console.log("🚨 INICIANDO DIAGNÓSTICO DE EMERGENCIA");
console.log("=====================================");

// 1. Verificar que Chart.js está disponible
console.log("\n📈 1. VERIFICANDO CHART.JS:");
if (typeof Chart !== 'undefined') {
    console.log("✅ Chart.js disponible, versión:", Chart.version);
} else {
    console.log("❌ Chart.js NO DISPONIBLE - PROBLEMA CRÍTICO");
}

// 2. Verificar contenedores HTML
console.log("\n📊 2. VERIFICANDO CONTENEDORES:");
const chartContainers = [
    'roi-chart',
    'flight-tracking-chart', 
    'maintenance-chart',
    'iot-sensors-chart',
    'compliance-chart',
    'economic-overview-chart'
];

chartContainers.forEach(id => {
    const container = document.getElementById(id);
    if (container) {
        const canvas = container.querySelector('canvas');
        console.log(`✅ ${id}: Container existe`);
        if (canvas) {
            console.log(`  📈 Canvas: ${canvas.width}x${canvas.height}px`);
        } else {
            console.log(`  ❌ NO HAY CANVAS en ${id}`);
        }
    } else {
        console.log(`❌ ${id}: Container NO EXISTE`);
    }
});

// 3. Verificar dashboard y chartsManager
console.log("\n🎛️ 3. VERIFICANDO DASHBOARD:");
if (typeof window.dashboard !== 'undefined') {
    console.log("✅ window.dashboard existe");
    
    if (window.dashboard.chartsManager) {
        console.log("✅ chartsManager existe");
        console.log("📊 Gráficos en memoria:", Object.keys(window.dashboard.chartsManager.charts));
        console.log("🎨 Colores disponibles:", window.dashboard.chartsManager.colors ? "Sí" : "No");
    } else {
        console.log("❌ chartsManager NO EXISTE");
    }
    
    if (window.dashboard.api) {
        console.log("✅ API client existe");
    } else {
        console.log("❌ API client NO EXISTE");
    }
} else {
    console.log("❌ window.dashboard NO EXISTE - PROBLEMA CRÍTICO");
}

// 4. Verificar errores en consola
console.log("\n🚨 4. VERIFICANDO ERRORES:");
const originalError = console.error;
let errorCount = 0;
console.error = function(...args) {
    errorCount++;
    console.log(`🔴 ERROR #${errorCount}:`, ...args);
    originalError.apply(console, args);
};

// 5. Intentar crear un gráfico de prueba simple
console.log("\n🧪 5. PRUEBA DE GRÁFICO SIMPLE:");
try {
    // Buscar el primer contenedor disponible
    const firstContainer = document.getElementById('roi-chart');
    if (firstContainer) {
        // Limpiar contenedor
        firstContainer.innerHTML = '<canvas></canvas>';
        const canvas = firstContainer.querySelector('canvas');
        
        // Crear gráfico básico
        const testChart = new Chart(canvas.getContext('2d'), {
            type: 'line',
            data: {
                labels: ['Ene', 'Feb', 'Mar'],
                datasets: [{
                    label: 'Test',
                    data: [10, 20, 30],
                    borderColor: 'red',
                    backgroundColor: 'rgba(255,0,0,0.1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
        
        console.log("✅ GRÁFICO DE PRUEBA CREADO EXITOSAMENTE");
        console.log("📊 Test Chart:", testChart);
        
        // Destruir después de 3 segundos
        setTimeout(() => {
            testChart.destroy();
            console.log("🗑️ Gráfico de prueba destruido");
        }, 3000);
        
    } else {
        console.log("❌ No se encontró contenedor para prueba");
    }
} catch (error) {
    console.log("❌ ERROR CREANDO GRÁFICO DE PRUEBA:", error);
}

// 6. Verificar scripts cargados
console.log("\n📜 6. VERIFICANDO SCRIPTS:");
const scripts = Array.from(document.getElementsByTagName('script'));
const relevantScripts = scripts.filter(script => 
    script.src.includes('chart') || 
    script.src.includes('dashboard') || 
    script.src.includes('api')
);

relevantScripts.forEach(script => {
    console.log(`📄 Script: ${script.src}`);
});

// 7. Función de reparación inmediata
console.log("\n🔧 7. FUNCIONES DE REPARACIÓN DISPONIBLES:");

window.emergencyCreateChart = function(containerId, type = 'line') {
    console.log(`🔧 Creando gráfico de emergencia en ${containerId}`);
    
    try {
        const container = document.getElementById(containerId);
        if (!container) {
            console.log(`❌ Container ${containerId} no encontrado`);
            return;
        }
        
        container.innerHTML = '<canvas style="width: 100%; height: 300px;"></canvas>';
        const canvas = container.querySelector('canvas');
        
        const data = {
            line: {
                labels: ['2023', '2024', '2025', '2026', '2027'],
                datasets: [{
                    label: 'ROI (%)',
                    data: [45, 125, 200, 275, 315],
                    borderColor: '#1f77b4',
                    backgroundColor: 'rgba(31, 119, 180, 0.1)',
                    fill: true
                }]
            },
            doughnut: {
                labels: ['Activos', 'Preparación', 'Completados', 'Cancelados'],
                datasets: [{
                    data: [23, 8, 45, 2],
                    backgroundColor: ['#28a745', '#ffc107', '#17a2b8', '#dc3545']
                }]
            },
            bar: {
                labels: ['Preventivo', 'Correctivo', 'Predictivo', 'Overhaul'],
                datasets: [{
                    label: 'Costos ($K)',
                    data: [450, 780, 320, 1200],
                    backgroundColor: '#4ecdc4'
                }]
            }
        };
        
        const chart = new Chart(canvas.getContext('2d'), {
            type: type,
            data: data[type] || data.line,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: `Gráfico de Emergencia - ${containerId}`
                    }
                }
            }
        });
        
        console.log(`✅ Gráfico creado en ${containerId}`);
        return chart;
        
    } catch (error) {
        console.log(`❌ Error creando gráfico en ${containerId}:`, error);
    }
};

// 8. Crear todos los gráficos inmediatamente
window.createAllEmergencyCharts = function() {
    console.log("🚨 CREANDO TODOS LOS GRÁFICOS DE EMERGENCIA");
    
    emergencyCreateChart('roi-chart', 'line');
    emergencyCreateChart('flight-tracking-chart', 'doughnut');
    emergencyCreateChart('maintenance-chart', 'bar');
    emergencyCreateChart('iot-sensors-chart', 'line');
    
    console.log("✅ TODOS LOS GRÁFICOS DE EMERGENCIA CREADOS");
};

console.log("\n💡 COMANDOS DISPONIBLES:");
console.log("========================");
console.log("• emergencyCreateChart('roi-chart', 'line')");
console.log("• createAllEmergencyCharts()");
console.log("\n🎯 EJECUTA AHORA: createAllEmergencyCharts()");
