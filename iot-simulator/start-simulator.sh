#!/bin/bash

# ====================================================
# Script de inicio del Simulador IoT Aeronáutico
# Para Hyperledger Fabric + IoT Dashboard
# ====================================================

echo "🚀 Iniciando Simulador IoT Aeronáutico..."
echo "=================================="

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para logging
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar si estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    log_error "No se encontró package.json. Asegúrate de estar en el directorio iot-simulator/"
    exit 1
fi

# Verificar Node.js
if ! command -v node &> /dev/null; then
    log_error "Node.js no está instalado. Por favor instala Node.js versión 14 o superior."
    exit 1
fi

# Verificar npm
if ! command -v npm &> /dev/null; then
    log_error "npm no está disponible. Por favor instala npm."
    exit 1
fi

log_info "Verificando versión de Node.js..."
NODE_VERSION=$(node --version)
log_success "Node.js versión: $NODE_VERSION"

# Verificar si las dependencias están instaladas
if [ ! -d "node_modules" ]; then
    log_warning "Dependencias no encontradas. Instalando..."
    npm install
    if [ $? -ne 0 ]; then
        log_error "Error instalando dependencias"
        exit 1
    fi
    log_success "Dependencias instaladas correctamente"
fi

# Verificar puerto disponible
log_info "Verificando puerto 9101..."
if lsof -Pi :9101 -sTCP:LISTEN -t >/dev/null ; then
    log_warning "Puerto 9101 ya está en uso. Intentando terminar proceso anterior..."
    PID=$(lsof -ti:9101)
    if [ ! -z "$PID" ]; then
        kill -9 $PID
        sleep 2
        log_success "Proceso anterior terminado"
    fi
fi

# Crear directorio de logs si no existe
mkdir -p logs

# Mostrar información del simulador
log_info "Configuración del Simulador:"
echo "  - Puerto: 9101"
echo "  - Aeronaves: 4 (LV-ABC, LV-DEF, LV-GHI, LV-JKL)"
echo "  - Sensores por aeronave: 25+"
echo "  - Frecuencia de actualización: 3 segundos"
echo "  - Endpoints disponibles:"
echo "    * GET /status - Estado del simulador"
echo "    * GET /metrics - Métricas generales"
echo "    * GET /aircraft - Lista de aeronaves"
echo "    * GET /aircraft/:id/metrics - Métricas específicas"
echo "    * GET /alerts - Alertas activas"

echo ""
log_info "Iniciando simulador..."

# Función para manejo de señales
cleanup() {
    log_warning "Recibida señal de terminación..."
    log_info "Deteniendo simulador IoT..."
    kill $NODE_PID 2>/dev/null
    wait $NODE_PID 2>/dev/null
    log_success "Simulador IoT detenido correctamente"
    exit 0
}

# Configurar manejo de señales
trap cleanup SIGTERM SIGINT

# Iniciar el simulador en background y guardar PID
node src/iot-simulator.js > logs/simulator.log 2>&1 &
NODE_PID=$!

# Dar tiempo para que inicie
sleep 3

# Verificar si el proceso sigue corriendo
if ! kill -0 $NODE_PID 2>/dev/null; then
    log_error "El simulador falló al iniciar. Revisando logs..."
    tail -n 20 logs/simulator.log
    exit 1
fi

# Verificar conectividad
log_info "Verificando conectividad del simulador..."
sleep 2

# Intentar conectarse al endpoint de health
if curl -s http://localhost:9101/status > /dev/null; then
    log_success "✅ Simulador IoT iniciado correctamente"
    log_success "🌐 Disponible en: http://localhost:9101"
    echo ""
    echo "📋 Comandos útiles:"
    echo "  - Ver estado: curl http://localhost:9101/status"
    echo "  - Ver métricas: curl http://localhost:9101/metrics"
    echo "  - Ver aeronaves: curl http://localhost:9101/aircraft"
    echo "  - Logs en tiempo real: tail -f logs/simulator.log"
    echo "  - Detener: Ctrl+C"
    echo ""
    log_info "Presiona Ctrl+C para detener el simulador"
    echo "=================================="
    
    # Mostrar logs en tiempo real
    tail -f logs/simulator.log &
    TAIL_PID=$!
    
    # Esperar hasta que se termine el proceso
    wait $NODE_PID
    
    # Terminar tail si aún está corriendo
    kill $TAIL_PID 2>/dev/null
    
else
    log_error "❌ Error: El simulador no responde en el puerto 9101"
    log_info "Revisando logs para diagnosticar el problema..."
    echo ""
    tail -n 10 logs/simulator.log
    echo ""
    log_info "Terminando proceso..."
    kill $NODE_PID 2>/dev/null
    exit 1
fi
