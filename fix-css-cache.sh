#!/bin/bash

echo "🎨 SOLUCIONANDO PROBLEMA DE CACHÉ CSS"
echo "====================================="

cd frontend || exit 1

# 1. Backup del HTML actual
cp index.html index.html.backup-$(date +%Y%m%d_%H%M%S)

# 2. Agregar timestamp al CSS para evitar caché
TIMESTAMP=$(date +%s)
echo "📝 Actualizando referencia CSS con timestamp: $TIMESTAMP"

sed "s/css\/styles\.css/css\/styles.css?v=$TIMESTAMP/g" index.html > index.html.tmp
mv index.html.tmp index.html

# 3. Tocar el archivo CSS para actualizar timestamp
touch css/styles.css

# 4. Verificar que el CSS tiene contenido
echo "📄 Verificando contenido CSS:"
if [ -s css/styles.css ]; then
    echo "✅ CSS tiene contenido ($(wc -l < css/styles.css) líneas)"
else
    echo "❌ CSS está vacío o no existe"
    exit 1
fi

# 5. Mostrar nuevas referencias
echo "🔗 Nueva referencia CSS:"
grep "stylesheet" index.html

echo ""
echo "✅ Solución aplicada"
echo "🌐 Recarga: http://localhost:3001"
echo "🔄 Presiona Ctrl+F5 para forzar recarga completa"
echo "📋 Verifica que styles.css ahora tenga status 200 (no 304)"
