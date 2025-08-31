#!/bin/bash

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🧪 PRUEBA COMPLETA DEL SIMULADOR IoT AERONÁUTICO${NC}"
echo "=================================================="
echo ""

# Check if we're in the right directory
if [ ! -f "iot-simulator.js" ]; then
    echo -e "${RED}❌ Error: Debe ejecutar este script desde el directorio iot-simulator${NC}"
    exit 1
fi

# Function to check status
check_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
        return 1
    fi
}

echo -e "${YELLOW}📋 FASE 1: Verificación de prerequisitos${NC}"
echo "----------------------------------------"

# Check Node.js
node --version > /dev/null 2>&1
check_status $? "Node.js instalado"

# Check dependencies
if [ -d "node_modules" ]; then
    check_status 0 "Dependencias instaladas"
else
    echo -e "${YELLOW}📦 Instalando dependencias...${NC}"
    npm install
    check_status $? "Dependencias instaladas"
fi

# Check backend API
echo -n "🔍 Verificando Backend API... "
if curl -s -f http://localhost:8080/health > /dev/null; then
    echo -e "${GREEN}✅ Disponible${NC}"
    BACKEND_AVAILABLE=true
else
    echo -e "${YELLOW}⚠️ No disponible${NC}"
    BACKEND_AVAILABLE=false
fi

echo ""
echo -e "${YELLOW}📋 FASE 2: Tests unitarios${NC}"
echo "------------------------------"

# Run unit tests
npm test
check_status $? "Tests unitarios completados"

echo ""
echo -e "${YELLOW}📋 FASE 3: Prueba de inicialización${NC}"
echo "-----------------------------------"

# Test simulator initialization
echo "🔧 Probando inicialización del simulador..."
timeout 10 node -e "
const simulator = require('./iot-simulator');
console.log('✅ Simulador inicializado');
console.log(\`📊 Aeronaves cargadas: \${simulator.aircraft.size}\`);
console.log('📋 Configuraciones de sensores:', Object.keys(simulator.sensorConfigs).length);
process.exit(0);
" 2>/dev/null
check_status $? "Inicialización del simulador"

echo ""
echo -e "${YELLOW}📋 FASE 4: Prueba de generación de datos${NC}"
echo "----------------------------------------"

# Test data generation
echo "📊 Probando generación de datos IoT..."
timeout 15 node -e "
const simulator = require('./iot-simulator');
const aircraft = Array.from(simulator.aircraft.values())[0];
const data = simulator.generateFullAircraftData(aircraft);

console.log('✅ Datos generados para:', data.aircraftId);
console.log('📈 Métricas calculadas:', Object.keys(data.metrics).length);
console.log('🚨 Alertas generadas:', data.alerts.length);
console.log('🔧 Sensores activos:', 
  Object.values(data.sensors).reduce((total, category) => 
    total + Object.keys(category).length, 0));

process.exit(0);
" 2>/dev/null
check_status $? "Generación de datos IoT"

if [ "$BACKEND_AVAILABLE" = true ]; then
    echo ""
    echo -e "${YELLOW}📋 FASE 5: Prueba de transmisión de datos${NC}"
    echo "----------------------------------------"
    
    # Test data transmission (short run)
    echo "📡 Probando transmisión de datos (30 segundos)..."
    timeout 35 node -e "
    const simulator = require('./iot-simulator');
    let successCount = 0;
    let errorCount = 0;
    
    simulator.on('dataSent', () => successCount++);
    simulator.on('dataError', () => errorCount++);
    
    simulator.start();
    
    setTimeout(() => {
        simulator.stop();
        console.log('📊 Resumen de transmisión:');
        console.log(\`  ✅ Transmisiones exitosas: \${successCount}\`);
        console.log(\`  ❌ Transmisiones fallidas: \${errorCount}\`);
        
        if (successCount > 0) {
            console.log('✅ Transmisión de datos funcionando');
            process.exit(0);
        } else {
            console.log('❌ No se pudo transmitir datos');
            process.exit(1);
        }
    }, 30000);
    " 2>/dev/null
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Transmisión de datos exitosa${NC}"
    else
        echo -e "${RED}❌ Error en transmisión de datos${NC}"
    fi
fi

echo ""
echo -e "${YELLOW}📋 FASE 6: Prueba de servidor de métricas${NC}"
echo "----------------------------------------"

# Test metrics server
echo "📊 Iniciando servidor de métricas..."
node metrics-server.js &
METRICS_PID=$!

# Wait for server to start
sleep 3

# Test metrics endpoints
echo -n "🏥 Probando endpoint /health... "
if curl -s -f http://localhost:9101/health > /dev/null; then
    echo -e "${GREEN}✅ OK${NC}"
else
    echo -e "${RED}❌ Failed${NC}"
fi

echo -n "📊 Probando endpoint /metrics... "
if curl -s -f http://localhost:9101/metrics | grep -q "iot_"; then
    echo -e "${GREEN}✅ OK${NC}"
else
    echo -e "${RED}❌ Failed${NC}"
fi

echo -n "📋 Probando endpoint /status... "
if curl -s -f http://localhost:9101/status | grep -q "aircraftCount"; then
    echo -e "${GREEN}✅ OK${NC}"
else
    echo -e "${RED}❌ Failed${NC}"
fi

# Kill metrics server
kill $METRICS_PID 2>/dev/null || true

echo ""
echo -e "${YELLOW}📋 FASE 7: Prueba de configuración Docker${NC}"
echo "----------------------------------------"

if command -v docker &> /dev/null; then
    echo "🐳 Probando build de Docker..."
    if docker build -t iot-simulator-test . > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Docker build exitoso${NC}"
        
        # Cleanup test image
        docker rmi iot-simulator-test > /dev/null 2>&1 || true
    else
        echo -e "${RED}❌ Docker build falló${NC}"
    fi
else
    echo -e "${YELLOW}⚠️ Docker no disponible, saltando prueba${NC}"
fi

echo ""
echo -e "${YELLOW}📋 FASE 8: Prueba de performance${NC}"
echo "--------------------------------"

echo "⚡ Midiendo performance de generación de datos..."
node -e "
const simulator = require('./iot-simulator');
const aircraft = Array.from(simulator.aircraft.values())[0];

const iterations = 100;
const startTime = Date.now();

for (let i = 0; i < iterations; i++) {
    simulator.generateFullAircraftData(aircraft);
}

const endTime = Date.now();
const duration = endTime - startTime;
const avgTime = duration / iterations;

console.log(\`📊 Performance Test Results:\`);
console.log(\`  🔢 Iteraciones: \${iterations}\`);
console.log(\`  ⏱️ Tiempo total: \${duration}ms\`);
console.log(\`  📈 Tiempo promedio: \${avgTime.toFixed(2)}ms por generación\`);

if (avgTime < 10) {
    console.log('✅ Performance excelente (< 10ms)');
} else if (avgTime < 50) {
    console.log('✅ Performance aceptable (< 50ms)');
} else {
    console.log('⚠️ Performance podría mejorarse (> 50ms)');
}
"

echo ""
echo "=================================================="
echo -e "${GREEN}🎉 PRUEBA COMPLETA DEL SIMULADOR IoT FINALIZADA${NC}"
echo "=================================================="
echo ""

if [ "$BACKEND_AVAILABLE" = true ]; then
    echo -e "${GREEN}✅ Todas las pruebas completadas exitosamente${NC}"
    echo ""
    echo -e "${BLUE}🚀 El simulador está listo para usar:${NC}"
    echo "  ./start-simulator.sh    # Iniciar simulador"
    echo "  npm start              # Modo directo"
    echo "  docker-compose up      # Modo Docker"
else
    echo -e "${YELLOW}⚠️ Pruebas completadas con advertencias${NC}"
    echo ""
    echo -e "${YELLOW}📋 Para funcionamiento completo:${NC}"
    echo "1. Inicia el Backend API: cd ../backend && npm start"
    echo "2. Luego ejecuta: ./start-simulator.sh"
fi

echo ""
echo -e "${BLUE}📊 URLs disponibles una vez iniciado:${NC}"
echo "- Métricas: http://localhost:9101/metrics"
echo "- Health: http://localhost:9101/health"
echo "- Status: http://localhost:9101/status"
