#!/bin/bash

echo "🔧 ARREGLANDO MODALES QUE NO SE CIERRAN"
echo "======================================"

# Backup del CSS
echo "📋 Haciendo backup del CSS..."
cp frontend/css/kpi-override.css frontend/css/kpi-override-backup.css

# Agregar estilos para botón de cerrar en modales
echo "🎨 Agregando estilos para cerrar modales..."

cat >> frontend/css/kpi-override.css << 'EOF'

/* MODALES MEJORADOS CON BOTÓN DE CERRAR */
/* ====================================== */

/* Modal overlay con click para cerrar */
.modal-overlay {
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    background-color: rgba(0, 0, 0, 0.5) !important;
    z-index: 1000 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
}

/* Contenido del modal */
.modal-content {
    position: relative !important;
    background: white !important;
    border-radius: 12px !important;
    padding: 2rem !important;
    max-width: 500px !important;
    max-height: 80vh !important;
    overflow-y: auto !important;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1) !important;
}

/* Botón de cerrar X */
.modal-close {
    position: absolute !important;
    top: 1rem !important;
    right: 1rem !important;
    background: #e53e3e !important;
    color: white !important;
    border: none !important;
    border-radius: 50% !important;
    width: 30px !important;
    height: 30px !important;
    cursor: pointer !important;
    font-size: 18px !important;
    font-weight: bold !important;
    line-height: 1 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
}

.modal-close:hover {
    background: #c53030 !important;
    transform: scale(1.1) !important;
}

/* Botón de cerrar en la parte inferior */
.modal-close-bottom {
    background: #4a5568 !important;
    color: white !important;
    border: none !important;
    padding: 0.75rem 1.5rem !important;
    border-radius: 6px !important;
    cursor: pointer !important;
    margin-top: 1rem !important;
    width: 100% !important;
}

.modal-close-bottom:hover {
    background: #2d3748 !important;
}

/* Ocultar modales por defecto */
.modal-hidden {
    display: none !important;
}

/* Animación de entrada */
.modal-overlay.show {
    animation: fadeIn 0.3s ease !important;
}

.modal-content.show {
    animation: slideIn 0.3s ease !important;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes slideIn {
    from { 
        opacity: 0;
        transform: translateY(-20px);
    }
    to { 
        opacity: 1;
        transform: translateY(0);
    }
}

EOF

echo "✅ Estilos para modales agregados!"

# Crear script JavaScript para manejar modales
echo "📜 Creando script para manejar modales..."

cat > frontend/js/modal-handler.js << 'EOF'
/**
 * MODAL HANDLER - Manejo de modales con botón de cerrar
 * =====================================================
 */

class ModalHandler {
    constructor() {
        this.activeModals = [];
        this.init();
    }

    init() {
        // Agregar event listener para ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // Interceptar clicks en overlay para cerrar
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.closeAllModals();
            }
        });
    }

    showModal(title, content) {
        // Crear modal
        const modalId = `modal-${Date.now()}`;
        const modal = this.createModal(modalId, title, content);
        
        // Agregar al DOM
        document.body.appendChild(modal);
        this.activeModals.push(modalId);
        
        // Mostrar con animación
        setTimeout(() => {
            modal.classList.add('show');
            modal.querySelector('.modal-content').classList.add('show');
        }, 10);
        
        return modalId;
    }

    createModal(id, title, content) {
        const modal = document.createElement('div');
        modal.id = id;
        modal.className = 'modal-overlay';
        
        modal.innerHTML = `
            <div class="modal-content">
                <button class="modal-close" onclick="modalHandler.closeModal('${id}')">&times;</button>
                <h3 style="color: #1a202c; margin-bottom: 1rem; font-size: 1.2rem;">${title}</h3>
                <div style="color: #4a5568; margin-bottom: 1rem;">${content}</div>
                <button class="modal-close-bottom" onclick="modalHandler.closeModal('${id}')">Cerrar</button>
            </div>
        `;
        
        return modal;
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.remove();
            this.activeModals = this.activeModals.filter(id => id !== modalId);
        }
    }

    closeAllModals() {
        this.activeModals.forEach(modalId => {
            this.closeModal(modalId);
        });
        this.activeModals = [];
    }

    // Método para limpiar modales existentes sin botón cerrar
    cleanupExistingModals() {
        // Buscar elementos que parezcan modales sin botón cerrar
        const possibleModals = document.querySelectorAll('[style*="position: fixed"], [style*="position:fixed"]');
        possibleModals.forEach(element => {
            // Si no tiene botón de cerrar, agregarlo
            if (!element.querySelector('.modal-close') && element.style.zIndex > 100) {
                const closeBtn = document.createElement('button');
                closeBtn.className = 'modal-close';
                closeBtn.innerHTML = '&times;';
                closeBtn.onclick = () => element.remove();
                element.appendChild(closeBtn);
            }
        });
    }
}

// Instanciar el manejador de modales
const modalHandler = new ModalHandler();

// Limpiar modales existentes cuando carga la página
document.addEventListener('DOMContentLoaded', () => {
    modalHandler.cleanupExistingModals();
    
    // Limpiar cada 2 segundos por si aparecen nuevos modales
    setInterval(() => {
        modalHandler.cleanupExistingModals();
    }, 2000);
});

// Función global para cerrar todos los modales
function closeAllModals() {
    modalHandler.closeAllModals();
    
    // También remover cualquier elemento flotante
    document.querySelectorAll('[style*="position: fixed"], [style*="position:fixed"]').forEach(el => {
        if (el.style.zIndex > 100) {
            el.remove();
        }
    });
}

// Agregar botón global de "Cerrar Todo" 
document.addEventListener('DOMContentLoaded', () => {
    const closeAllBtn = document.createElement('button');
    closeAllBtn.innerHTML = '✕ Cerrar Todo';
    closeAllBtn.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #e53e3e;
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        cursor: pointer;
        z-index: 9999;
        font-weight: bold;
    `;
    closeAllBtn.onclick = closeAllModals;
    document.body.appendChild(closeAllBtn);
});
EOF

echo "✅ Script de modales creado!"

# Agregar referencia al HTML
echo "🔗 Agregando script al HTML..."

if ! grep -q "modal-handler.js" frontend/index.html; then
    # Agregar antes del </body>
    sed -i.bak 's|</body>|    <script src="js/modal-handler.js?v=2024"></script>\n</body>|' frontend/index.html
    echo "✅ Script agregado al HTML!"
else
    echo "⚠️  Script ya existe en el HTML"
fi

echo ""
echo "🎯 CORRECCIÓN APLICADA:"
echo "======================="
echo "✅ Estilos para modales mejorados"
echo "✅ Script para manejar modales"  
echo "✅ Botón 'Cerrar Todo' en esquina superior derecha"
echo "✅ Tecla ESC para cerrar modales"
echo "✅ Click en overlay para cerrar"
echo ""
echo "🔄 Para aplicar los cambios:"
echo "1. Ve a: http://localhost:3001"
echo "2. Recarga completamente (Ctrl+F5 o Cmd+Shift+R)"
echo "3. Verás un botón 'Cerrar Todo' en la esquina superior derecha"
echo "4. Los modales ahora tendrán botón X para cerrar"
echo ""
echo "🎮 CONTROLES:"
echo "- Botón X en cada modal"
echo "- Botón 'Cerrar' en la parte inferior de cada modal"  
echo "- Botón 'Cerrar Todo' en esquina superior derecha"
echo "- Tecla ESC para cerrar todos los modales"
echo "- Click fuera del modal para cerrar"
