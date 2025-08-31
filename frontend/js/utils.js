/**
 * Funciones utilitarias - Versión Simple
 */

// Formatear números de moneda
function formatCurrency(amount) {
    if (!amount) return '0';
    if (amount >= 1000000) {
        return (amount / 1000000).toFixed(1) + 'M';
    } else if (amount >= 1000) {
        return (amount / 1000).toFixed(0) + 'K';
    }
    return amount.toString();
}

// Debounce para optimizar búsquedas
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// Mostrar notificaciones toast
function showToast(message, type, duration) {
    type = type || 'info';
    duration = duration || 3000;
    
    console.log(`Toast ${type}: ${message}`);
    
    // Crear contenedor si no existe
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.style.cssText = 'position: fixed; top: 1rem; right: 1rem; z-index: 2000;';
        document.body.appendChild(container);
    }
    
    // Crear toast
    const toast = document.createElement('div');
    toast.style.cssText = `
        background: white;
        border-left: 4px solid ${getToastColor(type)};
        border-radius: 4px;
        padding: 12px 16px;
        margin-bottom: 8px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 250px;
        animation: slideIn 0.3s ease;
    `;
    
    toast.innerHTML = `
        <span>${getToastIcon(type)}</span>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Auto remove
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, duration);
}

function getToastColor(type) {
    switch (type) {
        case 'success': return '#10b981';
        case 'error': return '#ef4444';
        case 'warning': return '#f59e0b';
        default: return '#3b82f6';
    }
}

function getToastIcon(type) {
    switch (type) {
        case 'success': return '✅';
        case 'error': return '❌';
        case 'warning': return '⚠️';
        default: return 'ℹ️';
    }
}

// Formatear fechas
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-AR');
    } catch (e) {
        return 'N/A';
    }
}

// Logger simple
const logger = {
    info: (message, data) => console.log('ℹ️', message, data || ''),
    success: (message, data) => console.log('✅', message, data || ''),
    warning: (message, data) => console.warn('⚠️', message, data || ''),
    error: (message, data) => console.error('❌', message, data || ''),
    debug: (message, data) => console.log('🔍', message, data || '')
};

// Exportar a window
window.formatCurrency = formatCurrency;
window.debounce = debounce;
window.showToast = showToast;
window.formatDate = formatDate;
window.logger = logger;

// CSS para animaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);

logger.info('Utils simple cargado correctamente');
