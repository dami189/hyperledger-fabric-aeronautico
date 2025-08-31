#!/bin/bash

echo "💥 APLICANDO SOLUCIÓN NUCLEAR PARA MODALES"
echo "==========================================="

# Crear el archivo JavaScript
echo "📜 Creando nuclear-modal-fix.js..."
cat > frontend/js/nuclear-modal-fix.js << 'EOF'
/**
 * NUCLEAR MODAL FIX - Solución agresiva para modales persistentes
 * =============================================================
 */

// Función para limpiar TODOS los modales inmediatamente
function nukeAllModals() {
    console.log('🚀 NUCLEAR MODAL FIX: Limpiando todos los modales...');
    
    // 1. Remover todos los elementos con position fixed/absolute que parezcan modales
    const fixedElements = document.querySelectorAll('*');
    fixedElements.forEach(el => {
        const style = window.getComputedStyle(el);
        const isFixed = style.position === 'fixed' || style.position === 'absolute';
        const isModal = (
            isFixed && 
            (style.zIndex > 100 || el.style.zIndex > 100) &&
            el !== document.querySelector('button[onclick="closeAllModals()"]') // No remover nuestro botón
        );
        
        if (isModal) {
            console.log('🧹 Removiendo modal:', el);
            el.remove();
        }
    });
    
    // 2. Remover elementos que contengan texto específico de modales
    const modalKeywords = ['Estado de Contratos', 'Resultados de Contratos', 'Aircraft Registry', 'Smart Contract'];
    modalKeywords.forEach(keyword => {
        const elements = Array.from(document.querySelectorAll('*')).filter(el => 
            el.textContent && el.textContent.includes(keyword) && 
            (el.style.position === 'fixed' || el.style.position === 'absolute')
        );
        elements.forEach(el => {
            console.log(`🎯 Removiendo modal con keyword "${keyword}":`, el);
            el.remove();
        });
    });
    
    // 3. Limpiar cualquier overlay o backdrop
    document.querySelectorAll('.modal-overlay, .backdrop, [style*="rgba(0,0,0"]').forEach(el => {
        console.log('🌫️ Removiendo overlay:', el);
        el.remove();
    });
    
    console.log('✅ Limpieza de modales completada');
}

// Función para agregar botón de cerrar a elementos existentes
function addCloseButtonToExistingModals() {
    const possibleModals = document.querySelectorAll('[style*="position: fixed"], [style*="position:fixed"]');
    
    possibleModals.forEach(modal => {
        // Skip if it's our close button
        if (modal.onclick && modal.onclick.toString().includes('closeAllModals')) return;
        
        // Add close button if it doesn't have one
        if (!modal.querySelector('.nuclear-close-btn')) {
            const closeBtn = document.createElement('button');
            closeBtn.className = 'nuclear-close-btn';
            closeBtn.innerHTML = '✕';
            closeBtn.style.cssText = `
                position: absolute !important;
                top: 10px !important;
                right: 10px !important;
                background: #dc2626 !important;
                color: white !important;
                border: none !important;
                border-radius: 50% !important;
                width: 30px !important;
                height: 30px !important;
                cursor: pointer !important;
                z-index: 10000 !important;
                font-size: 16px !important;
                font-weight: bold !important;
                line-height: 1 !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
            `;
            
            closeBtn.onclick = (e) => {
                e.stopPropagation();
                modal.remove();
            };
            
            modal.appendChild(closeBtn);
            
            // Also make the modal itself clickable to close
            modal.style.cursor = 'pointer';
            modal.onclick = (e) => {
                if (e.target === modal) {
                    modal.remove();
                }
            };
        }
    });
}

// Crear botón principal de limpieza
function createNuclearCloseButton() {
    // Remove existing button if any
    const existingBtn = document.getElementById('nuclear-close-btn');
    if (existingBtn) existingBtn.remove();
    
    const btn = document.createElement('button');
    btn.id = 'nuclear-close-btn';
    btn.innerHTML = '💥 CERRAR TODO';
    btn.style.cssText = `
        position: fixed !important;
        top: 20px !important;
        right: 20px !important;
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
        transition: all 0.2s ease !important;
    `;
    
    btn.onmouseover = () => {
        btn.style.background = '#b91c1c';
        btn.style.transform = 'scale(1.05)';
    };
    
    btn.onmouseout = () => {
        btn.style.background = '#dc2626';
        btn.style.transform = 'scale(1)';
    };
    
    btn.onclick = () => {
        nukeAllModals();
        // Re-add close buttons to any remaining modals
        setTimeout(addCloseButtonToExistingModals, 100);
    };
    
    document.body.appendChild(btn);
}

// Interceptar creación de nuevos elementos
function interceptModalCreation() {
    // Override appendChild to catch new modals
    const originalAppendChild = Node.prototype.appendChild;
    Node.prototype.appendChild = function(child) {
        const result = originalAppendChild.call(this, child);
        
        // Check if the new element looks like a modal
        if (child.nodeType === 1) { // Element node
            setTimeout(() => {
                const style = window.getComputedStyle(child);
                if ((style.position === 'fixed' || style.position === 'absolute') && 
                    (style.zIndex > 100 || child.style.zIndex > 100)) {
                    addCloseButtonToExistingModals();
                }
            }, 50);
        }
        
        return result;
    };
}

// Agregar listener para tecla ESC
function addEscapeListener() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            nukeAllModals();
        }
    });
}

// Ejecutar limpieza periódica
function startPeriodicCleanup() {
    setInterval(() => {
        addCloseButtonToExistingModals();
    }, 1000); // Cada segundo buscar nuevos modales
}

// Inicializar todo
function initNuclearModalFix() {
    console.log('🚀 Inicializando Nuclear Modal Fix...');
    
    // Crear botón principal
    createNuclearCloseButton();
    
    // Limpiar modales existentes
    nukeAllModals();
    
    // Agregar botones de cerrar a cualquier modal que quede
    setTimeout(addCloseButtonToExistingModals, 100);
    
    // Interceptar creación de nuevos modales
    interceptModalCreation();
    
    // Listener para ESC
    addEscapeListener();
    
    // Limpieza periódica
    startPeriodicCleanup();
    
    console.log('✅ Nuclear Modal Fix inicializado');
}

// Auto-inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNuclearModalFix);
} else {
    initNuclearModalFix();
}

// Exponer funciones globalmente para uso manual
window.nukeAllModals = nukeAllModals;
window.addCloseButtonToExistingModals = addCloseButtonToExistingModals;
window.initNuclearModalFix = initNuclearModalFix;
EOF

echo "✅ nuclear-modal-fix.js creado!"

# Agregar al HTML si no existe
echo "🔗 Agregando al HTML..."
if ! grep -q "nuclear-modal-fix.js" frontend/index.html; then
    # Agregar al principio del head para que cargue primero
    sed -i.bak 's|<head>|<head>\n    <script src="js/nuclear-modal-fix.js?v=2024"></script>|' frontend/index.html
    echo "✅ Script agregado al HTML!"
else
    echo "⚠️  Script ya existe en el HTML"
fi

echo ""
echo "💥 SOLUCIÓN NUCLEAR APLICADA!"
echo "============================="
echo ""
echo "🎯 FUNCIONALIDADES:"
echo "✅ Botón '💥 CERRAR TODO' en esquina superior derecha"
echo "✅ Botón ✕ en cada modal existente"
echo "✅ Click fuera del modal para cerrar"
echo "✅ Tecla ESC para cerrar todos los modales"
echo "✅ Detección automática de nuevos modales"
echo "✅ Limpieza periódica cada segundo"
echo ""
echo "🔄 PARA APLICAR:"
echo "1. Ve a: http://localhost:3001"
echo "2. Recarga COMPLETAMENTE (Ctrl+F5 o Cmd+Shift+R)"
echo "3. Deberías ver el botón '💥 CERRAR TODO' inmediatamente"
echo ""
echo "⌨️  TAMBIÉN PUEDES USAR EN LA CONSOLA:"
echo "- nukeAllModals() - para limpiar todo manualmente"
echo "- addCloseButtonToExistingModals() - para agregar botones de cerrar"
echo ""
echo "🎮 ¡Ahora CUALQUIER modal debería poder cerrarse fácilmente!"
