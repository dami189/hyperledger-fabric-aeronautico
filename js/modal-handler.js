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
