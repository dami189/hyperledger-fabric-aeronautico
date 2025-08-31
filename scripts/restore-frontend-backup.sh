#!/bin/bash
# scripts/restore-frontend-backup.sh

echo "🔍 Verificando backups disponibles..."

# Listar todos los backups de frontend
BACKUPS=($(ls -d frontend-backup-* 2>/dev/null | sort -r))

if [ ${#BACKUPS[@]} -eq 0 ]; then
    echo "❌ No se encontraron backups de frontend"
    exit 1
fi

echo "📋 Backups disponibles:"
for i in "${!BACKUPS[@]}"; do
    BACKUP=${BACKUPS[$i]}
    SIZE=$(du -sh "$BACKUP" | cut -f1)
    FILES=$(find "$BACKUP" -type f | wc -l)
    echo "  $((i+1)). $BACKUP (${SIZE}, ${FILES} archivos)"
done

# Usar el backup más reciente por defecto
LATEST_BACKUP=${BACKUPS[0]}
echo ""
echo "🔄 Usando backup más reciente: $LATEST_BACKUP"

# Verificar contenido del backup
echo "🔍 Verificando contenido del backup..."

REQUIRED_FILES=(
    "index.html"
    "css/dashboard.css"
    "js/dashboard.js"
)

BACKUP_VALID=true
for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$LATEST_BACKUP/$file" ]; then
        echo "✅ $file - OK"
    else
        echo "❌ $file - MISSING"
        BACKUP_VALID=false
    fi
done

if [ "$BACKUP_VALID" = false ]; then
    echo "❌ Backup incompleto. Revisando otros backups..."
    exit 1
fi

# Backup del frontend actual (si existe)
if [ -d "frontend" ]; then
    echo "💾 Creando backup del frontend actual..."
    mv frontend "frontend-broken-$(date +%Y%m%d-%H%M%S)"
fi

# Restaurar backup
echo "🔄 Restaurando frontend desde backup..."
cp -r "$LATEST_BACKUP" frontend

echo "✅ Frontend restaurado exitosamente"
echo "🚀 Puedes acceder al dashboard en: http://localhost:3000"
