#!/bin/bash

echo "🌐 Iniciando servidor de desarrollo del frontend..."
echo "📍 URL: http://localhost:3000"
echo "🔄 El servidor se recargará automáticamente cuando hagas cambios"
echo "⏹️  Presiona Ctrl+C para detener"
echo ""

# Check if Python is available
if command -v python3 &> /dev/null; then
    echo "🐍 Usando Python 3 HTTP Server..."
    cd "$(dirname "$0")"
    python3 -m http.server 3000
elif command -v python &> /dev/null; then
    echo "🐍 Usando Python HTTP Server..."
    cd "$(dirname "$0")"
    python -m SimpleHTTPServer 3000
elif command -v node &> /dev/null; then
    echo "🟢 Usando Node.js HTTP Server..."
    cd "$(dirname "$0")"
    npx http-server -p 3000 -c-1
else
    echo "❌ Error: No se encontró Python o Node.js"
    echo "   Instala uno de estos para ejecutar el servidor:"
    echo "   - Python: apt install python3"
    echo "   - Node.js: https://nodejs.org"
    exit 1
fi
