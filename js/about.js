/**
 * About Page JavaScript
 * Animations and interactions for the About page
 */

// Initialize GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// DOM Elements
const elements = {
    cursor: document.querySelector('.cursor'),
    cursorFollower: document.querySelector('.cursor-follower'),
    mobileToggle: document.querySelector('.mobile-toggle'),
    mobileNav: document.querySelector('.mobile-nav')
};

// State
let isMenuOpen = false;

/**
 * Initialize Page
 */
function init() {
    // Check for touch device
    if ('ontouchstart' in window) {
        document.body.classList.add('touch');
    }
    
    initCursor();
    initNavigation();
    initScrollAnimations();
    initCounters();
}

/**
 * Custom Cursor
 */
function initCursor() {
    if (!elements.cursor || !elements.cursorFollower) return;
    
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let followerX = 0;
    let followerY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;
        
        elements.cursor.style.left = `${cursorX}px`;
        elements.cursor.style.top = `${cursorY}px`;
        elements.cursorFollower.style.left = `${followerX}px`;
        elements.cursorFollower.style.top = `${followerY}px`;
        
        requestAnimationFrame(animateCursor);
    }
    
    animateCursor();
    
    // Hover effects
    const hoverElements = document.querySelectorAll('a, button, .value-card, .info-card, .interest-tag');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            elements.cursorFollower.classList.add('hovering');
        });
        el.addEventListener('mouseleave', () => {
            elements.cursorFollower.classList.remove('hovering');
        });
    });
    
    // Hide cursor when leaving window
    document.addEventListener('mouseleave', () => {
        elements.cursor.style.opacity = '0';
        elements.cursorFollower.style.opacity = '0';
    });
    
    document.addEventListener('mouseenter', () => {
        elements.cursor.style.opacity = '1';
        elements.cursorFollower.style.opacity = '1';
    });
}

/**
 * Navigation
 */
function initNavigation() {
    if (elements.mobileToggle && elements.mobileNav) {
        elements.mobileToggle.addEventListener('click', () => {
            isMenuOpen = !isMenuOpen;
            elements.mobileToggle.classList.toggle('active', isMenuOpen);
            elements.mobileNav.classList.toggle('active', isMenuOpen);
            document.body.classList.toggle('menu-open', isMenuOpen);
        });
        
        // Close menu on link click
        const mobileLinks = elements.mobileNav.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                isMenuOpen = false;
                elements.mobileToggle.classList.remove('active');
                elements.mobileNav.classList.remove('active');
                document.body.classList.remove('menu-open');
            });
        });
    }
}

/**
 * Scroll Animations
 */
function initScrollAnimations() {
    // About image animation
    gsap.from('.about-image-wrapper', {
        scrollTrigger: {
            trigger: '.about-content',
            start: 'top 80%'
        },
        x: -50,
        opacity: 0,
        duration: 1
    });
    
    // About text animation
    gsap.from('.about-text', {
        scrollTrigger: {
            trigger: '.about-content',
            start: 'top 80%'
        },
        x: 50,
        opacity: 0,
        duration: 1,
        delay: 0.2
    });
    
    // Sidebar cards animation
    gsap.from('.info-card', {
        scrollTrigger: {
            trigger: '.about-sidebar',
            start: 'top 80%'
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15
    });
    
    // Philosophy section
    gsap.from('.philosophy-quote', {
        scrollTrigger: {
            trigger: '.philosophy',
            start: 'top 70%'
        },
        y: 40,
        opacity: 0,
        duration: 1
    });
    
    gsap.from('.value-card', {
        scrollTrigger: {
            trigger: '.philosophy-values',
            start: 'top 80%'
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1
    });
    
    // Value cards hover
    const valueCards = document.querySelectorAll('.value-card');
    valueCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, {
                y: -10,
                duration: 0.3
            });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                y: 0,
                duration: 0.3
            });
        });
    });
    
    // Stats animation
    gsap.from('.stat-item', {
        scrollTrigger: {
            trigger: '.about-stats',
            start: 'top 80%'
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1
    });
    
    // CTA animation
    gsap.from('.cta-content', {
        scrollTrigger: {
            trigger: '.about-cta',
            start: 'top 80%'
        },
        y: 50,
        opacity: 0,
        duration: 1
    });
}

/**
 * Counter Animation
 */
function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = parseInt(counter.dataset.count);
        
        ScrollTrigger.create({
            trigger: counter,
            start: 'top 85%',
            once: true,
            onEnter: () => {
                animateCounter(counter, target);
            }
        });
    });
}

function animateCounter(element, target) {
    const duration = 2000;
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
    }, 16);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMenuOpen) {
        isMenuOpen = false;
        elements.mobileToggle.classList.remove('active');
        elements.mobileNav.classList.remove('active');
        document.body.classList.remove('menu-open');
    }
});

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
