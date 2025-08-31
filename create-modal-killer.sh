#!/bin/bash

echo "🔥 CREANDO ELIMINADOR ESPECÍFICO DE MODALES"
echo "==========================================="

# Crear el archivo JavaScript
echo "📜 Creando kill-specific-modals.js..."

cat > frontend/js/kill-specific-modals.js << 'EOF'
/**
 * TARGETED MODAL KILLER - Eliminación específica de modales persistentes
 * =====================================================================
 */

function killSpecificModals() {
    console.log('🎯 ELIMINANDO MODALES ESPECÍFICOS...');
    let removed = 0;
    
    // 1. Buscar y eliminar modal "Estado de Contratos"
    const contractStateElements = Array.from(document.querySelectorAll('*')).filter(el => 
        el.textContent && el.textContent.includes('Estado de Contratos')
    );
    
    contractStateElements.forEach(el => {
        let parent = el;
        while (parent && parent !== document.body) {
            const style = window.getComputedStyle(parent);
            if (style.position === 'fixed' || style.position === 'absolute') {
                console.log('🗑️ Eliminando modal "Estado de Contratos":', parent);
                parent.remove();
                removed++;
                break;
            }
            parent = parent.parentElement;
        }
    });
    
    // 2. Buscar y eliminar modal "Resultados de Contratos Inteligentes"
    const resultsElements = Array.from(document.querySelectorAll('*')).filter(el => 
        el.textContent && el.textContent.includes('Resultados de Contratos Inteligentes')
    );
    
    resultsElements.forEach(el => {
        let parent = el;
        while (parent && parent !== document.body) {
            const style = window.getComputedStyle(parent);
            if (style.position === 'fixed' || style.position === 'absolute') {
                console.log('🗑️ Eliminando modal "Resultados de Contratos":', parent);
                parent.remove();
                removed++;
                break;
            }
            parent = parent.parentElement;
        }
    });
    
    // 3. Eliminar elementos con keywords específicos
    const keywords = ['Aircraft Registry', 'Maintenance Contract', 'Flight Contract'];
    keywords.forEach(keyword => {
        const elements = Array.from(document.querySelectorAll('*')).filter(el => 
            el.textContent && el.textContent.includes(keyword)
        );
        
        elements.forEach(el => {
            let parent = el;
            while (parent && parent !== document.body) {
                const style = window.getComputedStyle(parent);
                if ((style.position === 'fixed' || style.position === 'absolute') && 
                    (style.zIndex > 100 || parent.style.zIndex > 100)) {
                    console.log(`🎯 Eliminando modal con "${keyword}":`, parent);
                    parent.remove();
                    removed++;
                    break;
                }
                parent = parent.parentElement;
            }
        });
    });
    
    // 4. Eliminar elementos flotantes con z-index alto (pero preservar nuestros botones)
    document.querySelectorAll('*').forEach(el => {
        const style = window.getComputedStyle(el);
        const zIndex = parseInt(style.zIndex) || parseInt(el.style.zIndex) || 0;
        
        if ((style.position === 'fixed' || style.position === 'absolute') && 
            zIndex > 100 && 
            !el.innerHTML.includes('💥 CERRAR TODO') &&
            !el.innerHTML.includes('🔥 MATAR MODALES') &&
            !el.innerHTML.includes('Actualizar') &&
            !el.innerHTML.includes('ONLINE')) {
            
            console.log('💣 Eliminando elemento flotante:', el);
            el.remove();
            removed++;
        }
    });
    
    console.log(`✅ Eliminación específica completada. Removidos: ${removed} elementos`);
    return removed;
}

// Crear botón de eliminación inmediata
function createKillButton() {
    // Remover botón existente si existe
    const existingBtn = document.getElementById('kill-modals-btn');
    if (existingBtn) existingBtn.remove();
    
    const btn = document.createElement('button');
    btn.id = 'kill-modals-btn';
    btn.innerHTML = '🔥 MATAR MODALES';
    btn.style.cssText = `
        position: fixed !important;
        top: 20px !important;
        right: 180px !important;
        background: #dc2626 !important;
        color: white !important;
        border: none !important;
        padding: 12px 20px !important;
        border-radius: 8px !important;
        cursor: pointer !important;
        z-index: 99999 !important;
        font-weight: bold !important;
        font-size: 14px !important;
        box-shadow: 0 4px 8px rgba(0,0,0,0.3) !important;
    `;
    
    btn.onclick = () => {
        const removed = killSpecificModals();
        btn.innerHTML = `🔥 MATADOS: ${removed}`;
        setTimeout(() => {
            btn.innerHTML = '🔥 MATAR MODALES';
        }, 2000);
    };
    
    document.body.appendChild(btn);
}

// Limpieza automática agresiva
function startAggressiveCleanup() {
    // Ejecutar inmediatamente
    killSpecificModals();
    
    // Crear botón
    createKillButton();
    
    // Ejecutar cada 2 segundos por 20 segundos
    let iterations = 0;
    const maxIterations = 10;
    
    const interval = setInterval(() => {
        const removed = killSpecificModals();
        iterations++;
        
        if (removed === 0 || iterations >= maxIterations) {
            clearInterval(interval);
            console.log('⏹️ Limpieza automática detenida');
        }
    }, 2000);
}

// Auto-inicializar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startAggressiveCleanup);
} else {
    startAggressiveCleanup();
}

// Exponer función globalmente
window.killSpecificModals = killSpecificModals;
window.createKillButton = createKillButton;
EOF

echo "✅ kill-specific-modals.js creado!"

# Agregar al HTML si no existe
echo "🔗 Agregando al HTML..."
if ! grep -q "kill-specific-modals.js" frontend/index.html; then
    # Agregar al final del head
    sed -i.bak 's|</head>|    <script src="js/kill-specific-modals.js?v=2024"></script>\n</head>|' frontend/index.html
    echo "✅ Script agregado al HTML!"
else
    echo "⚠️  Script ya existe en el HTML"
fi

echo ""
echo "🎯 ARCHIVO CREADO:"
echo "=================="
ls -la frontend/js/kill-specific-modals.js

echo ""
echo "🔄 PARA APLICAR:"
echo "================"
echo "1. Ve a: http://localhost:3001"
echo "2. Recarga COMPLETAMENTE (Ctrl+F5 o Cmd+Shift+R)"
echo "3. Deberías ver el botón '🔥 MATAR MODALES'"
echo "4. Los modales deberían desaparecer automáticamente"
echo ""
echo "⚡ TAMBIÉN PUEDES usar en la consola del navegador:"
echo "   killSpecificModals()"
