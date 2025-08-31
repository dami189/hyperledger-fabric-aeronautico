/**
 * TARGETED MODAL KILLER - Eliminación específica de modales persistentes
 * =====================================================================
 */

function killSpecificModals() {
    console.log('🎯 ELIMINANDO MODALES ESPECÍFICOS...');
    
    // 1. Buscar y eliminar modal "Estado de Contratos"
    const contractStateElements = Array.from(document.querySelectorAll('*')).filter(el => 
        el.textContent && el.textContent.includes('Estado de Contratos')
    );
    
    contractStateElements.forEach(el => {
        // Buscar el contenedor padre que sea un modal
        let parent = el;
        while (parent && parent !== document.body) {
            const style = window.getComputedStyle(parent);
            if (style.position === 'fixed' || style.position === 'absolute') {
                console.log('🗑️ Eliminando modal "Estado de Contratos":', parent);
                parent.remove();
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
                break;
            }
            parent = parent.parentElement;
        }
    });
    
    // 3. Buscar elementos que contengan texto específico de contratos
    const contractKeywords = [
        'Aircraft Registry',
        'Maintenance Contract', 
        'Flight Contract',
        'Compliance Contract',
        'Economic Metrics',
        'Certification Contract',
        'aeronaves-channel',
        'maintenance-channel',
        'flights-channel'
    ];
    
    contractKeywords.forEach(keyword => {
        const elements = Array.from(document.querySelectorAll('*')).filter(el => 
            el.textContent && el.textContent.includes(keyword)
        );
        
        elements.forEach(el => {
            // Solo eliminar si está en un contenedor modal
            let parent = el;
            while (parent && parent !== document.body) {
                const style = window.getComputedStyle(parent);
                if ((style.position === 'fixed' || style.position === 'absolute') && 
                    (style.zIndex > 100 || parent.style.zIndex > 100)) {
                    console.log(`🎯 Eliminando modal con "${keyword}":`, parent);
                    parent.remove();
                    break;
                }
                parent = parent.parentElement;
            }
        });
    });
    
    // 4. Eliminar cualquier elemento flotante con alta z-index
    document.querySelectorAll('*').forEach(el => {
        const style = window.getComputedStyle(el);
        const zIndex = parseInt(style.zIndex) || parseInt(el.style.zIndex) || 0;
        
        if ((style.position === 'fixed' || style.position === 'absolute') && 
            zIndex > 100 && 
            el.id !== 'nuclear-close-btn' && // No eliminar nuestro botón
            !el.innerHTML.includes('💥 CERRAR TODO')) {
            
            console.log('💣 Eliminando elemento flotante con z-index alto:', el);
            el.remove();
        }
    });
    
    console.log('✅ Eliminación específica completada');
}

// Función para agregar botón de eliminación inmediata
function createInstantKillButton() {
    const btn = document.createElement('button');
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
        killSpecificModals();
        // También ejecutar la limpieza nuclear por si acaso
        if (window.nukeAllModals) {
            window.nukeAllModals();
        }
    };
    
    document.body.appendChild(btn);
}

// Función para ejecutar cada segundo hasta que no haya modales
function aggressiveCleanup() {
    const intervalId = setInterval(() => {
        const hasModals = document.querySelectorAll('[style*="position: fixed"], [style*="position:fixed"]').length > 2; // Más de 2 (nuestros botones)
        
        if (hasModals) {
            console.log('🔄 Ejecutando limpieza agresiva automática...');
            killSpecificModals();
        }
    }, 500); // Cada medio segundo
    
    // Detener después de 30 segundos
    setTimeout(() => {
        clearInterval(intervalId);
        console.log('⏹️ Limpieza agresiva detenida');
    }, 30000);
}

// Inicializar todo inmediatamente
function initTargetedKiller() {
    console.log('🎯 Inicializando Targeted Modal Killer...');
    
    // Crear botón de eliminación inmediata
    createInstantKillButton();
    
    // Ejecutar limpieza inmediata
    killSpecificModals();
    
    // Ejecutar limpieza agresiva por 30 segundos
    aggressiveCleanup();
    
    console.log('✅ Targeted Modal Killer inicializado');
}

// Auto-ejecutar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTargetedKiller);
} else {
    initTargetedKiller();
}

// Exponer función globalmente
window.killSpecificModals = killSpecificModals;
