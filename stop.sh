#!/bin/bash

echo "🛑 DETENIENDO SISTEMA BLOCKCHAIN AERONÁUTICO v2.0"
echo "================================================="
echo "Fecha: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# Función para detener un proceso por PID
stop_process() {
    local pid_file=$1
    local service_name=$2
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if ps -p $pid > /dev/null 2>&1; then
            echo "🔄 Deteniendo $service_name (PID: $pid)..."
            kill $pid
            sleep 2
            
            # Verificar si el proceso terminó
            if ps -p $pid > /dev/null 2>&1; then
                echo "⚠️  Forzando terminación de $service_name..."
                kill -9 $pid
                sleep 1
            fi
            
            if ps -p $pid > /dev/null 2>&1; then
                echo "❌ No se pudo detener $service_name"
            else
                echo "✅ $service_name detenido correctamente"
            fi
        else
            echo "⚠️  $service_name no estaba corriendo (PID $pid no existe)"
        fi
        rm -f "$pid_file"
    else
        echo "⚠️  Archivo PID de $service_name no encontrado"
    fi
}

# Detener por puertos también
stop_port() {
    local port=$1
    local service_name=$2
    
    local pid=$(lsof -ti :$port 2>/dev/null)
    if [ ! -z "$pid" ]; then
        echo "🔄 Deteniendo $service_name en puerto $port (PID: $pid)..."
        kill $pid 2>/dev/null
        sleep 2
        
        # Verificar si sigue corriendo
        local new_pid=$(lsof -ti :$port 2>/dev/null)
        if [ ! -z "$new_pid" ]; then
            echo "⚠️  Forzando terminación en puerto $port..."
            kill -9 $new_pid 2>/dev/null
        fi
        
        # Verificación final
        local final_pid=$(lsof -ti :$port 2>/dev/null)
        if [ -z "$final_pid" ]; then
            echo "✅ Puerto $port liberado"
        else
            echo "❌ No se pudo liberar puerto $port"
        fi
    else
        echo "✅ Puerto $port ya está libre"
    fi
}

echo "1️⃣ DETENIENDO FRONTEND..."
echo "========================"
stop_process "frontend/logs/frontend.pid" "Frontend"
stop_port 3000 "Frontend"

echo ""

echo "2️⃣ DETENIENDO BACKEND..."
echo "======================="
stop_process "backend/logs/backend.pid" "Backend"  
stop_port 8080 "Backend"

echo ""

echo "3️⃣ DETENIENDO SIMULADOR IOT..."
echo "=============================="
stop_process "iot-simulator/logs/iot.pid" "IoT Simulator"

echo ""

echo "4️⃣ LIMPIEZA ADICIONAL..."
echo "======================="

# Detener cualquier proceso Python en puerto 3000
python_pids=$(ps aux | grep "python.*http.server.*3000" | grep -v grep | awk '{print $2}')
if [ ! -z "$python_pids" ]; then
    echo "🔄 Deteniendo servidores Python adicionales..."
    echo $python_pids | xargs kill 2>/dev/null
fi

# Detener cualquier proceso Node.js que pueda estar corriendo
node_pids=$(ps aux | grep "node.*app" | grep -v grep | awk '{print $2}')
if [ ! -z "$node_pids" ]; then
    echo "🔄 Deteniendo procesos Node.js adicionales..."
    echo $node_pids | xargs kill 2>/dev/null
fi

echo ""

echo "🔍 VERIFICACIÓN FINAL..."
echo "======================="

# Verificar puertos
port_3000=$(lsof -ti :3000 2>/dev/null)
port_8080=$(lsof -ti :8080 2>/dev/null)

if [ -z "$port_3000" ]; then
    echo "✅ Puerto 3000 libre"
else
    echo "❌ Puerto 3000 aún en uso (PID: $port_3000)"
fi

if [ -z "$port_8080" ]; then
    echo "✅ Puerto 8080 libre"
else
    echo "❌ Puerto 8080 aún en uso (PID: $port_8080)"
fi

echo ""
echo "🎯 SISTEMA DETENIDO"
echo "=================="
echo "Para reiniciar el sistema: ./start.sh"
echo "Para diagnóstico: ./diagnostic.sh"
echo ""
echo "Detención completada - $(date '+%H:%M:%S')"
