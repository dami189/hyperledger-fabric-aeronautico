# 🛩️ Simulador IoT Aeronáutico - Hyperledger Fabric

Simulador avanzado de sensores IoT para aeronaves que genera datos realistas y los envía al sistema blockchain Hyperledger Fabric Aeronáutico.

## 🎯 Características Principales

- **90+ Sensores por Aeronave**: Motor, navegación, sistemas, ambiente, carga
- **Datos Realistas**: Valores basados en fases de vuelo y estado de aeronave
- **Alertas Inteligentes**: Detección automática de valores críticos
- **Métricas Avanzadas**: Cálculo de eficiencia, rendimiento y compliance
- **Prometheus Integration**: Métricas para monitoreo
- **Docker Ready**: Containerización completa
- **Altamente Configurable**: Variables de entorno para todos los parámetros

## 📊 Aeronaves Simuladas

| Registro | Tipo | Estado Inicial | Características |
|----------|------|----------------|-----------------|
| LV-ABC | B777F | OPERATIONAL | Vuelo de carga internacional |
| LV-DEF | B747-8F | MAINTENANCE | En mantenimiento programado |
| LV-GHI | A330F | INFLIGHT | Vuelo doméstico activo |
| LV-JKL | B767F | GROUNDED | En tierra, preparándose |

## 🔧 Instalación y Uso

### Prerequisitos
- Node.js 16+
- NPM 8+
- Backend API corriendo en puerto 8080

### Instalación Rápida
```bash
# Clonar y configurar
cd iot-simulator
npm install

# Ejecutar pruebas
./test-simulator.sh

# Iniciar simulador
./start-simulator.sh
