/**
 * Componentes UI - Versión Simple
 */

// Componente Modal Simple
class Modal {
    constructor(id) {
        this.modal = document.getElementById(id);
        this.isOpen = false;
        this.setupEventListeners();
    }

    setupEventListeners() {
        if (!this.modal) return;

        const closeBtn = this.modal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }

        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });
    }

    open() {
        if (this.modal) {
            this.modal.classList.add('show');
            document.body.style.overflow = 'hidden';
            this.isOpen = true;
        }
    }

    close() {
        if (this.modal) {
            this.modal.classList.remove('show');
            document.body.style.overflow = 'auto';
            this.isOpen = false;
        }
    }

    setTitle(title) {
        const titleElement = this.modal.querySelector('#modalTitle');
        if (titleElement) {
            titleElement.textContent = title;
        }
    }

    setContent(content) {
        const bodyElement = this.modal.querySelector('#modalBody');
        if (bodyElement) {
            bodyElement.innerHTML = content;
        }
    }
}

// Componente Loading Manager Simple
class LoadingManager {
    constructor() {
        this.activeLoaders = new Set();
    }

    show(id, message) {
        id = id || 'default';
        message = message || 'Cargando...';
        
        this.activeLoaders.add(id);
        console.log(`Loading: ${message}`);
    }

    hide(id) {
        id = id || 'default';
        this.activeLoaders.delete(id);
        console.log(`Loading complete: ${id}`);
    }

    isLoading(id) {
        id = id || 'default';
        return this.activeLoaders.has(id);
    }
}

// Chart Simple (fallback sin Chart.js)
class SimpleChart {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.data = null;
        this.type = 'bar';
    }

    setData(data, type) {
        this.data = data;
        this.type = type || 'bar';
        this.render();
    }

    render() {
        if (!this.ctx || !this.data) return;

        const { width, height } = this.canvas;
        this.ctx.clearRect(0, 0, width, height);

        // Fondo
        this.ctx.fillStyle = '#f9fafb';
        this.ctx.fillRect(0, 0, width, height);

        // Título simple
        this.ctx.fillStyle = '#374151';
        this.ctx.font = '14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Gráfico Simple', width / 2, 20);

        if (this.type === 'bar') {
            this.renderBarChart();
        } else if (this.type === 'pie') {
            this.renderPieChart();
        } else {
            this.renderBarChart();
        }
    }

    renderBarChart() {
        const { labels, values } = this.data;
        if (!labels || !values) return;

        const { width, height } = this.canvas;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2 - 30;
        
        const maxValue = Math.max(...values);
        const barWidth = chartWidth / labels.length;
        
        this.ctx.fillStyle = '#3b82f6';
        
        values.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartHeight;
            const x = padding + (index * barWidth) + barWidth * 0.1;
            const y = padding + 30 + chartHeight - barHeight;
            const w = barWidth * 0.8;
            
            this.ctx.fillRect(x, y, w, barHeight);
            
            // Etiquetas
            this.ctx.fillStyle = '#6b7280';
            this.ctx.font = '10px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(labels[index], x + w/2, height - 10);
            this.ctx.fillText(value.toString(), x + w/2, y - 5);
            this.ctx.fillStyle = '#3b82f6';
        });
    }

    renderPieChart() {
        const { labels, values } = this.data;
        if (!labels || !values) return;

        const { width, height } = this.canvas;
        const centerX = width / 2;
        const centerY = height / 2 + 10;
        const radius = Math.min(centerX, centerY) - 30;
        
        const total = values.reduce((sum, val) => sum + val, 0);
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
        
        let currentAngle = 0;
        
        values.forEach((value, index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;
            
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            this.ctx.closePath();
            this.ctx.fillStyle = colors[index % colors.length];
            this.ctx.fill();
            
            currentAngle += sliceAngle;
        });
    }
}

// Exportar a window
window.Modal = Modal;
window.LoadingManager = LoadingManager;
window.SimpleChart = SimpleChart;

// Instancias globales
window.loadingManager = new LoadingManager();

logger.info('Components simple cargado correctamente');
