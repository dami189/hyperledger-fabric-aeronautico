// ===================================
// HYPERLEDGER FABRIC DASHBOARD ANIMATIONS
// Version 2.0.0
// ===================================

class DashboardAnimations {
    constructor() {
        this.observers = [];
        this.particleCount = 0;
        this.maxParticles = 50;
        this.initialize();
    }

    initialize() {
        this.setupScrollAnimations();
        this.setupHoverEffects();
        this.setupCounterAnimations();
        this.setupParticleSystem();
        this.setupRippleEffects();
        this.startPerformanceMonitoring();
        
        console.log('✨ Animaciones del dashboard inicializadas');
    }

    // ===================================
    // SCROLL ANIMATIONS
    // ===================================

    setupScrollAnimations() {
        // Intersection Observer para animaciones al hacer scroll
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateElement(entry.target);
                }
            });
        }, observerOptions);

        // Observar elementos que deben animarse
        const animatedElements = document.querySelectorAll('.kpi-card, .contract-card, .sensor-group');
        animatedElements.forEach(el => {
            scrollObserver.observe(el);
        });

        this.observers.push(scrollObserver);
    }

    animateElement(element) {
        // Agregar clases de animación según el tipo de elemento
        if (element.classList.contains('kpi-card')) {
            element.classList.add('animate-fadeInUp', 'stagger-animation');
            this.animateKPICounter(element);
        } else if (element.classList.contains('contract-card')) {
            element.classList.add('animate-slideUp');
        } else if (element.classList.contains('sensor-group')) {
            element.classList.add('animate-fadeIn');
            this.animateSensorValues(element);
        }

        // Remover clases después de la animación para permitir re-animación
        setTimeout(() => {
            element.classList.remove('animate-fadeInUp', 'animate-slideUp', 'animate-fadeIn');
        }, 1000);
    }

    // ===================================
    // COUNTER ANIMATIONS
    // ===================================

    animateKPICounter(kpiCard) {
        const valueElement = kpiCard.querySelector('.kpi-value');
        if (!valueElement) return;

        const finalValue = valueElement.textContent;
        const numericValue = parseFloat(finalValue.replace(/[^0-9.-]+/g, ''));
        
        if (isNaN(numericValue)) return;

        // Animar contador desde 0 hasta el valor final
        this.animateCounter(valueElement, 0, numericValue, 1000, (value) => {
            // Formatear el valor según el tipo
            if (finalValue.includes('%')) {
                return Math.round(value) + '%';
            } else if (finalValue.includes('$')) {
                return this.formatCurrency(value);
            } else if (finalValue.includes('s')) {
                return value.toFixed(1) + 's';
            } else {
                return Math.round(value).toLocaleString('es-AR');
            }
        });
    }

    animateCounter(element, start, end, duration, formatter) {
        const startTime = performance.now();
        
        const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Usar easing function para suavizar la animación
            const easedProgress = this.easeOutCubic(progress);
            const currentValue = start + (end - start) * easedProgress;
            
            element.textContent = formatter ? formatter(currentValue) : Math.round(currentValue);
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        };
        
        requestAnimationFrame(updateCounter);
    }

    animateSensorValues(sensorGroup) {
        const valueElements = sensorGroup.querySelectorAll('.sensor-value');
        
        valueElements.forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('animate-countUp');
                this.addGlowEffect(element);
            }, index * 100);
        });
    }

    // ===================================
    // HOVER EFFECTS
    // ===================================

    setupHoverEffects() {
        // Hover effects para tarjetas KPI
        document.querySelectorAll('.kpi-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.classList.add('hover-lift', 'hover-glow');
                this.createParticleEffect(card);
            });
            
            card.addEventListener('mouseleave', () => {
                card.classList.remove('hover-lift', 'hover-glow');
            });
        });

        // Hover effects para contratos
        document.querySelectorAll('.contract-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.classList.add('hover-scale-small');
                this.animateContractIcon(card);
            });
            
            card.addEventListener('mouseleave', () => {
                card.classList.remove('hover-scale-small');
            });
        });

        // Hover effects para botones
        document.querySelectorAll('.api-button').forEach(button => {
            button.addEventListener('mouseenter', () => {
                button.classList.add('hover-lift');
            });
            
            button.addEventListener('mouseleave', () => {
                button.classList.remove('hover-lift');
            });
        });

        // Hover effects para filas de tabla
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest('.aircraft-row')) {
                const row = e.target.closest('.aircraft-row');
                row.style.transform = 'translateX(5px)';
                row.style.transition = 'transform 0.2s ease';
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target.closest('.aircraft-row')) {
                const row = e.target.closest('.aircraft-row');
                row.style.transform = 'translateX(0)';
            }
        });
    }

    animateContractIcon(card) {
        const icon = card.querySelector('.contract-header i');
        if (icon) {
            icon.style.transform = 'scale(1.2) rotate(10deg)';
            icon.style.transition = 'transform 0.3s ease';
            
            setTimeout(() => {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }, 300);
        }
    }

    // ===================================
    // PARTICLE SYSTEM
    // ===================================

    setupParticleSystem() {
        // Crear contenedor para partículas si no existe
        if (!document.getElementById('particle-container')) {
            const container = document.createElement('div');
            container.id = 'particle-container';
            container.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 1;
                overflow: hidden;
            `;
            document.body.appendChild(container);
        }
    }

    createParticleEffect(element) {
        if (this.particleCount >= this.maxParticles) return;

        const rect = element.getBoundingClientRect();
        const container = document.getElementById('particle-container');
        
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.createParticle(
                    rect.left + rect.width / 2,
                    rect.top + rect.height / 2,
                    container
                );
            }, i * 50);
        }
    }

    createParticle(x, y, container) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Posición inicial
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        
        // Propiedades aleatorias
        const angle = Math.random() * Math.PI * 2;
        const velocity = 2 + Math.random() * 3;
        const size = 2 + Math.random() * 4;
        const hue = Math.random() * 60 + 200; // Azules principalmente
        
        particle.style.cssText += `
            width: ${size}px;
            height: ${size}px;
            background: hsl(${hue}, 70%, 60%);
            border-radius: 50%;
            position: absolute;
            pointer-events: none;
            animation: particle-float 3s linear forwards;
        `;
        
        container.appendChild(particle);
        this.particleCount++;
        
        // Animar partícula
        this.animateParticle(particle, angle, velocity);
        
        // Remover después de la animación
        setTimeout(() => {
            if (particle.parentNode) {
                particle.parentNode.removeChild(particle);
                this.particleCount--;
            }
        }, 3000);
    }

    animateParticle(particle, angle, velocity) {
        let x = parseFloat(particle.style.left);
        let y = parseFloat(particle.style.top);
        let opacity = 1;
        let scale = 1;
        
        const animate = () => {
            x += Math.cos(angle) * velocity;
            y += Math.sin(angle) * velocity - 1; // Gravedad
            opacity -= 0.01;
            scale -= 0.01;
            
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.opacity = opacity;
            particle.style.transform = `scale(${scale})`;
            
            if (opacity > 0 && scale > 0) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    // ===================================
    // RIPPLE EFFECTS
    // ===================================

    setupRippleEffects() {
        document.addEventListener('click', (e) => {
            const button = e.target.closest('.api-button, .refresh-btn');
            if (button) {
                this.createRippleEffect(e, button);
            }
        });
    }

    createRippleEffect(event, element) {
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            position: absolute;
            left: ${x}px;
            top: ${y}px;
            transform: scale(0);
            animation: ripple 0.6s ease-out;
            pointer-events: none;
        `;
        
        // Asegurar que el elemento tenga position relative
        if (getComputedStyle(element).position === 'static') {
            element.style.position = 'relative';
        }
        
        element.appendChild(ripple);
        
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.parentNode.removeChild(ripple);
            }
        }, 600);
    }

    // ===================================
    // LOADING ANIMATIONS
    // ===================================

    showLoadingAnimation(element, type = 'spinner') {
        const existingLoader = element.querySelector('.custom-loader');
        if (existingLoader) return;

        const loader = document.createElement('div');
        loader.className = 'custom-loader';
        
        switch (type) {
            case 'dots':
                loader.innerHTML = `
                    <div class="loading-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                `;
                break;
            case 'bars':
                loader.innerHTML = `
                    <div class="loading-bars">
                        <span></span>
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                `;
                break;
            default:
                loader.innerHTML = '<div class="loading-wave"></div>';
        }
        
        loader.style.cssText = `
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        `;
        
        element.appendChild(loader);
    }

    hideLoadingAnimation(element) {
        const loader = element.querySelector('.custom-loader');
        if (loader) {
            loader.classList.add('animate-fadeOut');
            setTimeout(() => {
                if (loader.parentNode) {
                    loader.parentNode.removeChild(loader);
                }
            }, 300);
        }
    }

    // ===================================
    // PROGRESS ANIMATIONS
    // ===================================

    animateProgressBar(element, targetWidth, duration = 1000) {
        element.style.width = '0%';
        element.style.transition = `width ${duration}ms ease-out`;
        
        setTimeout(() => {
            element.style.width = targetWidth + '%';
        }, 50);
    }

    // ===================================
    // UTILITY FUNCTIONS
    // ===================================

    addGlowEffect(element) {
        element.style.boxShadow = '0 0 20px rgba(49, 130, 206, 0.5)';
        element.style.transition = 'box-shadow 0.3s ease';
        
        setTimeout(() => {
            element.style.boxShadow = '';
        }, 1000);
    }

    formatCurrency(amount) {
        if (amount >= 1000000) {
            return '$' + (amount / 1000000).toFixed(1) + 'M';
        } else if (amount >= 1000) {
            return '$' + (amount / 1000).toFixed(0) + 'K';
        }
        return '$' + Math.round(amount).toLocaleString('es-AR');
    }

    // Easing functions
    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    // ===================================
    // PERFORMANCE MONITORING
    // ===================================

    startPerformanceMonitoring() {
        // Monitorear FPS para optimizar animaciones
        let frameCount = 0;
        let lastTime = performance.now();
        
        const monitorFrame = (currentTime) => {
            frameCount++;
            
            if (currentTime - lastTime >= 1000) {
                const fps = frameCount;
                frameCount = 0;
                lastTime = currentTime;
                
                // Reducir animaciones si el FPS es bajo
                if (fps < 30) {
                    this.reducedMotionMode = true;
                    document.body.classList.add('reduced-motion');
                } else if (fps > 50 && this.reducedMotionMode) {
                    this.reducedMotionMode = false;
                    document.body.classList.remove('reduced-motion');
                }
            }
            
            requestAnimationFrame(monitorFrame);
        };
        
        requestAnimationFrame(monitorFrame);
    }

    // ===================================
    // PUBLIC API
    // ===================================

    // Animar un elemento específico
    animateElement(selector, animationType = 'fadeInUp') {
        const elements = document.querySelectorAll(selector);
        elements.forEach((element, index) => {
            setTimeout(() => {
                element.classList.add(`animate-${animationType}`);
            }, index * 100);
        });
    }

    // Mostrar notificación animada
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type} animate-slideInRight`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            border-left: 4px solid ${type === 'success' ? '#38a169' : type === 'error' ? '#e53e3e' : '#3182ce'};
            max-width: 400px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.remove('animate-slideInRight');
            notification.classList.add('animate-slideOutRight');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);
    }

    // Cleanup
    destroy() {
        this.observers.forEach(observer => observer.disconnect());
        this.observers = [];
        
        const particleContainer = document.getElementById('particle-container');
        if (particleContainer) {
            particleContainer.remove();
        }
    }
}

// Inicializar animaciones cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardAnimations = new DashboardAnimations();
});

// Cleanup al cerrar la página
window.addEventListener('beforeunload', () => {
    if (window.dashboardAnimations) {
        window.dashboardAnimations.destroy();
    }
});

// Exportar funciones para uso global
window.animateCounter = (element, start, end, duration, formatter) => {
    if (window.dashboardAnimations) {
        window.dashboardAnimations.animateCounter(element, start, end, duration, formatter);
    }
};

window.showNotification = (message, type, duration) => {
    if (window.dashboardAnimations) {
        window.dashboardAnimations.showNotification(message, type, duration);
    }
};
