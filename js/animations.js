/**
 * GSAP Animations
 * Scroll-triggered animations and micro-interactions
 */

class AnimationController {
    constructor() {
        this.init();
    }
    
    init() {
        // Register GSAP plugins
        gsap.registerPlugin(ScrollTrigger);
        
        // Set up default ease
        gsap.defaults({
            ease: 'power3.out',
            duration: 1
        });
        
        // Initialize all animations
        this.initNavbarAnimation();
        this.initHeroAnimation();
        this.initSkillsAnimation();
        this.initExperienceAnimation();
        this.initProjectsAnimation();
        this.initContactAnimation();
        this.initSmoothScroll();
        this.initParallaxEffects();
    }
    
    // Navbar scroll effect
    initNavbarAnimation() {
        const navbar = document.querySelector('.navbar');
        
        ScrollTrigger.create({
            start: 'top -100',
            end: 99999,
            toggleClass: { className: 'scrolled', targets: navbar }
        });
        
        // Navbar links hover effect
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('mouseenter', () => {
                gsap.to(link, {
                    y: -2,
                    duration: 0.3
                });
            });
            link.addEventListener('mouseleave', () => {
                gsap.to(link, {
                    y: 0,
                    duration: 0.3
                });
            });
        });
    }
    
    // Hero section entrance animation
    initHeroAnimation() {
        const tl = gsap.timeline({
            defaults: { ease: 'power3.out' }
        });
        
        // Wait for loader to complete
        tl.to('.hero-card', {
            opacity: 1,
            y: 0,
            duration: 1.2,
            delay: 0.5
        })
        .to('.hero-subtitle', {
            opacity: 1,
            x: 0,
            duration: 0.8
        }, '-=0.8')
        .to('.hero-title .title-line', {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.2
        }, '-=0.6')
        .to('.hero-description', {
            opacity: 1,
            y: 0,
            duration: 0.8
        }, '-=0.4')
        .to('.hero-cta .btn', {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.15
        }, '-=0.4')
        .to('.hero-scroll-indicator', {
            opacity: 1,
            duration: 0.8
        }, '-=0.2');
        
        // Set initial states
        gsap.set('.hero-card', { opacity: 0, y: 50 });
        gsap.set('.hero-subtitle', { opacity: 0, x: -30 });
        gsap.set('.hero-title .title-line', { opacity: 0, y: 30 });
        gsap.set('.hero-description', { opacity: 0, y: 20 });
        gsap.set('.hero-cta .btn', { opacity: 0, y: 20 });
        gsap.set('.hero-scroll-indicator', { opacity: 0 });
        
        return tl;
    }
    
    // Skills section animation
    initSkillsAnimation() {
        // Animate section header
        gsap.from('.skills .section-header', {
            scrollTrigger: {
                trigger: '.skills',
                start: 'top 80%'
            },
            y: 50,
            opacity: 0,
            duration: 1
        });
        
        // Animate skill categories
        const skillCategories = document.querySelectorAll('.skill-category');
        skillCategories.forEach((category, index) => {
            gsap.to(category, {
                scrollTrigger: {
                    trigger: category,
                    start: 'top 85%'
                },
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: index * 0.2
            });
        });
        
        // Animate skill bars
        const skillBars = document.querySelectorAll('.skill-bar-fill');
        skillBars.forEach(bar => {
            const width = bar.dataset.width;
            
            gsap.to(bar, {
                scrollTrigger: {
                    trigger: bar,
                    start: 'top 90%'
                },
                width: `${width}%`,
                duration: 1.5,
                ease: 'power2.out'
            });
        });
        
        // Floating skills parallax
        const floatingSkills = document.querySelectorAll('.floating-skill');
        floatingSkills.forEach(skill => {
            const speed = skill.dataset.speed || 0.5;
            
            gsap.to(skill, {
                scrollTrigger: {
                    trigger: '.skills',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 1
                },
                y: -100 * speed,
                ease: 'none'
            });
        });
    }
    
    // Experience timeline animation
    initExperienceAnimation() {
        // Animate section header
        gsap.from('.experience .section-header', {
            scrollTrigger: {
                trigger: '.experience',
                start: 'top 80%'
            },
            y: 50,
            opacity: 0,
            duration: 1
        });
        
        // Timeline progress line
        gsap.to('.timeline-progress', {
            scrollTrigger: {
                trigger: '.timeline',
                start: 'top 60%',
                end: 'bottom 40%',
                scrub: 1
            },
            height: '100%',
            ease: 'none'
        });
        
        // Animate timeline items
        const timelineItems = document.querySelectorAll('.timeline-item');
        timelineItems.forEach((item, index) => {
            const direction = index % 2 === 0 ? -50 : 50;
            
            gsap.to(item, {
                scrollTrigger: {
                    trigger: item,
                    start: 'top 80%'
                },
                opacity: 1,
                y: 0,
                duration: 0.8
            });
            
            // Marker animation
            const marker = item.querySelector('.marker-dot');
            gsap.to(marker, {
                scrollTrigger: {
                    trigger: item,
                    start: 'top 80%'
                },
                scale: 1,
                duration: 0.5,
                ease: 'back.out(1.7)'
            });
            
            gsap.set(marker, { scale: 0 });
        });
    }
    
    // Projects animation
    initProjectsAnimation() {
        // Animate section header
        gsap.from('.projects .section-header', {
            scrollTrigger: {
                trigger: '.projects',
                start: 'top 80%'
            },
            y: 50,
            opacity: 0,
            duration: 1
        });
        
        // Animate project cards
        const projectCards = document.querySelectorAll('.project-card');
        projectCards.forEach((card, index) => {
            gsap.to(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 85%'
                },
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: index * 0.15
            });
            
            // Hover effect
            card.addEventListener('mouseenter', () => {
                gsap.to(card, {
                    scale: 1.02,
                    duration: 0.4,
                    ease: 'power2.out'
                });
            });
            
            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    scale: 1,
                    duration: 0.4,
                    ease: 'power2.out'
                });
            });
        });
    }
    
    // Contact section animation
    initContactAnimation() {
        // Animate content
        gsap.from('.contact-content', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top 70%'
            },
            x: -50,
            opacity: 0,
            duration: 1
        });
        
        // Animate form
        gsap.from('.contact-form-wrapper', {
            scrollTrigger: {
                trigger: '.contact',
                start: 'top 70%'
            },
            x: 50,
            opacity: 0,
            duration: 1,
            delay: 0.2
        });
        
        // Form focus animations
        const formInputs = document.querySelectorAll('.form-group input, .form-group textarea');
        formInputs.forEach(input => {
            input.addEventListener('focus', () => {
                gsap.to(input.parentElement, {
                    y: -5,
                    duration: 0.3
                });
            });
            
            input.addEventListener('blur', () => {
                gsap.to(input.parentElement, {
                    y: 0,
                    duration: 0.3
                });
            });
        });
    }
    
    // Smooth scroll
    initSmoothScroll() {
        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                
                if (target) {
                    gsap.to(window, {
                        duration: 1.5,
                        scrollTo: {
                            y: target,
                            offsetY: 80
                        },
                        ease: 'power3.inOut'
                    });
                }
            });
        });
    }
    
    // Parallax effects
    initParallaxEffects() {
        // Hero parallax
        gsap.to('.hero-content', {
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1
            },
            y: 150,
            opacity: 0,
            ease: 'none'
        });
        
        // Section backgrounds
        const sections = document.querySelectorAll('section');
        sections.forEach(section => {
            gsap.fromTo(section, 
                { backgroundPositionY: '0%' },
                {
                    scrollTrigger: {
                        trigger: section,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: 1
                    },
                    backgroundPositionY: '100%',
                    ease: 'none'
                }
            );
        });
    }
    
    // Button hover animations
    initButtonAnimations() {
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(btn => {
            btn.addEventListener('mouseenter', () => {
                gsap.to(btn, {
                    scale: 1.05,
                    duration: 0.3
                });
            });
            
            btn.addEventListener('mouseleave', () => {
                gsap.to(btn, {
                    scale: 1,
                    duration: 0.3
                });
            });
        });
    }
    
    // Magnetic effect for buttons
    initMagneticEffect() {
        const magneticElements = document.querySelectorAll('.nav-cta, .btn-primary');
        
        magneticElements.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                gsap.to(el, {
                    x: x * 0.3,
                    y: y * 0.3,
                    duration: 0.3
                });
            });
            
            el.addEventListener('mouseleave', () => {
                gsap.to(el, {
                    x: 0,
                    y: 0,
                    duration: 0.5,
                    ease: 'elastic.out(1, 0.3)'
                });
            });
        });
    }
}

// Page transition effect
class PageTransition {
    constructor() {
        this.init();
    }
    
    init() {
        // Create transition overlay
        const overlay = document.createElement('div');
        overlay.className = 'page-transition';
        overlay.innerHTML = `
            <div class="transition-panel"></div>
            <div class="transition-panel"></div>
        `;
        document.body.appendChild(overlay);
        
        // Style the overlay
        const style = document.createElement('style');
        style.textContent = `
            .page-transition {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 9999;
                pointer-events: none;
                display: flex;
            }
            .transition-panel {
                flex: 1;
                background: var(--color-bg);
                transform: scaleY(0);
                transform-origin: top;
            }
            .page-transition.active .transition-panel {
                transform: scaleY(1);
            }
        `;
        document.head.appendChild(style);
        
        // Add transition to links
        document.querySelectorAll('a:not([href^="#"]):not([target="_blank"])').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                
                this.out().then(() => {
                    window.location.href = href;
                });
            });
        });
        
        // Play in transition on page load
        this.in();
    }
    
    in() {
        const panels = document.querySelectorAll('.transition-panel');
        
        gsap.fromTo(panels, 
            { scaleY: 1, transformOrigin: 'bottom' },
            {
                scaleY: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: 'power3.inOut'
            }
        );
    }
    
    out() {
        return new Promise(resolve => {
            const panels = document.querySelectorAll('.transition-panel');
            
            gsap.fromTo(panels,
                { scaleY: 0, transformOrigin: 'top' },
                {
                    scaleY: 1,
                    duration: 0.8,
                    stagger: 0.1,
                    ease: 'power3.inOut',
                    onComplete: resolve
                }
            );
        });
    }
}

// Text split and animate
class TextAnimator {
    static splitText(element, type = 'chars') {
        const text = element.textContent;
        element.innerHTML = '';
        
        if (type === 'chars') {
            text.split('').forEach(char => {
                const span = document.createElement('span');
                span.className = 'char';
                span.textContent = char === ' ' ? '\u00A0' : char;
                span.style.display = 'inline-block';
                element.appendChild(span);
            });
        } else if (type === 'words') {
            text.split(' ').forEach((word, i, arr) => {
                const span = document.createElement('span');
                span.className = 'word';
                span.textContent = word;
                span.style.display = 'inline-block';
                element.appendChild(span);
                if (i < arr.length - 1) {
                    element.appendChild(document.createTextNode(' '));
                }
            });
        }
        
        return element.querySelectorAll(`.${type.slice(0, -1)}`);
    }
    
    static animateText(element, options = {}) {
        const defaults = {
            type: 'chars',
            stagger: 0.03,
            duration: 0.8,
            y: 50,
            opacity: 0,
            ease: 'power3.out'
        };
        
        const settings = { ...defaults, ...options };
        const elements = this.splitText(element, settings.type);
        
        gsap.from(elements, {
            y: settings.y,
            opacity: settings.opacity,
            duration: settings.duration,
            stagger: settings.stagger,
            ease: settings.ease
        });
    }
}

// Export for use in main.js
window.AnimationController = AnimationController;
window.PageTransition = PageTransition;
window.TextAnimator = TextAnimator;
