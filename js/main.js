/**
 * Main JavaScript
 * Initializes all components and handles interactions
 */

// Global state
const state = {
    isLoading: true,
    isMenuOpen: false,
    scene3D: null,
    loader3D: null,
    animationController: null,
    loadProgress: 0
};

// DOM Elements
const elements = {
    loader: document.getElementById('loader'),
    loaderPercentage: document.querySelector('.loader-percentage'),
    loaderBarFill: document.querySelector('.loader-bar-fill'),
    loaderStatus: document.querySelector('.loader-status'),
    loaderCanvas: document.getElementById('loader-canvas'),
    heroCanvas: document.getElementById('hero-canvas'),
    cursor: document.querySelector('.cursor'),
    cursorFollower: document.querySelector('.cursor-follower'),
    mobileToggle: document.querySelector('.mobile-toggle'),
    mobileNav: document.querySelector('.mobile-nav'),
    navLinks: document.querySelectorAll('.nav-link, .mobile-nav-link'),
    contactForm: document.getElementById('contact-form')
};

/**
 * Initialize Application
 */
async function init() {
    // Check for touch device
    if ('ontouchstart' in window) {
        document.body.classList.add('touch');
    }
    
    // Only add loading class and show loader if loader element exists
    if (elements.loader) {
        // Add loading class to body
        document.body.classList.add('loading');
        
        // Initialize loader animation
        initLoader();
        
        // Simulate loading progress
        await simulateLoading();
    }
    
    // Initialize main scene after loading
    initHeroScene();
    
    // Initialize animations
    state.animationController = new AnimationController();
    
    // Initialize interactions
    initCursor();
    initNavigation();
    initContactForm();
    initActiveNav();
    
    // Ensure loading state is removed
    document.body.classList.remove('loading');
}

/**
 * Loader Animation
 */
function initLoader() {
    if (elements.loaderCanvas && typeof Loader3D !== 'undefined') {
        state.loader3D = new Loader3D(elements.loaderCanvas);
    }
}

/**
 * Simulate Loading Progress
 */
function simulateLoading() {
    return new Promise((resolve) => {
        const loadingSteps = [
            { progress: 20, text: 'Loading Assets...' },
            { progress: 40, text: 'Initializing 3D Scene...' },
            { progress: 60, text: 'Preparing Animations...' },
            { progress: 80, text: 'Almost Ready...' },
            { progress: 100, text: 'Welcome!' }
        ];
        
        let currentStep = 0;
        
        const updateProgress = () => {
            if (currentStep >= loadingSteps.length) {
                // Complete loading
                setTimeout(() => {
                    elements.loader.classList.add('hidden');
                    
                    // Destroy loader 3D
                    if (state.loader3D) {
                        state.loader3D.destroy();
                    }
                    
                    state.isLoading = false;
                    resolve();
                }, 500);
                return;
            }
            
            const step = loadingSteps[currentStep];
            const targetProgress = step.progress;
            
            // Animate progress
            const animateProgress = () => {
                if (state.loadProgress < targetProgress) {
                    state.loadProgress += 1;
                    
                    if (elements.loaderPercentage) {
                        elements.loaderPercentage.textContent = `${state.loadProgress}%`;
                    }
                    if (elements.loaderBarFill) {
                        elements.loaderBarFill.style.width = `${state.loadProgress}%`;
                    }
                    
                    requestAnimationFrame(animateProgress);
                } else {
                    if (elements.loaderStatus) {
                        elements.loaderStatus.textContent = step.text;
                    }
                    currentStep++;
                    setTimeout(updateProgress, 300 + Math.random() * 400);
                }
            };
            
            animateProgress();
        };
        
        // Start loading
        setTimeout(updateProgress, 500);
    });
}

/**
 * Initialize Hero 3D Scene
 */
function initHeroScene() {
    if (elements.heroCanvas && typeof Scene3D !== 'undefined') {
        state.scene3D = new Scene3D(elements.heroCanvas, {
            particleCount: 2000,
            particleSize: 2.5,
            mouseInfluence: 0.08,
            rotationSpeed: 0.0002
        });
    }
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
    
    // Update mouse position
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    // Animate cursor
    function animateCursor() {
        // Smooth follow for main cursor
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        
        // Smoother follow for follower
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
    const hoverElements = document.querySelectorAll('a, button, .project-card, .skill-card');
    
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
    // Mobile menu toggle
    if (elements.mobileToggle && elements.mobileNav) {
        elements.mobileToggle.addEventListener('click', () => {
            state.isMenuOpen = !state.isMenuOpen;
            
            elements.mobileToggle.classList.toggle('active', state.isMenuOpen);
            elements.mobileNav.classList.toggle('active', state.isMenuOpen);
            document.body.classList.toggle('menu-open', state.isMenuOpen);
        });
        
        // Close menu on link click
        const mobileLinks = elements.mobileNav.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                state.isMenuOpen = false;
                elements.mobileToggle.classList.remove('active');
                elements.mobileNav.classList.remove('active');
                document.body.classList.remove('menu-open');
            });
        });
    }
    
    // Smooth scroll for all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const target = document.querySelector(targetId);
            
            if (target) {
                const offsetTop = target.offsetTop - 80;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * Active Navigation State
 */
function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    
    function updateActiveNav() {
        const scrollPos = window.scrollY + 200;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                elements.navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }
    
    window.addEventListener('scroll', updateActiveNav);
    updateActiveNav();
}

/**
 * Contact Form
 */
function initContactForm() {
    if (!elements.contactForm) return;
    
    // API Base URL - automatically detects environment
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const API_BASE = isLocal 
        ? 'http://localhost:3000/api'
        : 'https://YOUR-BACKEND-URL.railway.app/api'; // TODO: Replace with your Railway/Render URL
    
    elements.contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(elements.contactForm);
        const submitBtn = elements.contactForm.querySelector('.form-submit');
        const originalText = submitBtn.innerHTML;
        
        // Get form data
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            subject: formData.get('subject'),
            message: formData.get('message')
        };
        
        // Update button state
        submitBtn.innerHTML = '<span>Sending...</span>';
        submitBtn.disabled = true;
        
        try {
            // Send to backend API
            const response = await fetch(`${API_BASE}/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                // Success state
                submitBtn.innerHTML = '<span>Message Sent! ✓</span>';
                submitBtn.style.background = 'linear-gradient(135deg, #06d6a0 0%, #4f9cf9 100%)';
                
                // Reset form
                setTimeout(() => {
                    elements.contactForm.reset();
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                    submitBtn.style.background = '';
                }, 3000);
            } else {
                throw new Error(result.error || 'Failed to send message');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            
            // Error state
            submitBtn.innerHTML = '<span>Failed to Send ✗</span>';
            submitBtn.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
            
            // Reset button
            setTimeout(() => {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                submitBtn.style.background = '';
            }, 3000);
        }
    });
}

/**
 * Lazy Load Images
 */
function initLazyLoad() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

/**
 * Scroll to Top
 */
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

/**
 * Reveal Animation for elements
 */
function initRevealAnimations() {
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, {
        threshold: 0.1
    });
    
    revealElements.forEach(el => revealObserver.observe(el));
}

/**
 * Handle Window Resize
 */
function handleResize() {
    // Update 3D scene on resize
    if (state.scene3D) {
        state.scene3D.onResize();
    }
}

// Event Listeners
window.addEventListener('resize', handleResize);
window.addEventListener('load', () => {
    initLazyLoad();
    initRevealAnimations();
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // ESC to close mobile menu
    if (e.key === 'Escape' && state.isMenuOpen) {
        state.isMenuOpen = false;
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

// Export for global access
window.Portfolio = {
    state,
    scrollToTop,
    toggleMenu: () => {
        state.isMenuOpen = !state.isMenuOpen;
        elements.mobileToggle.classList.toggle('active', state.isMenuOpen);
        elements.mobileNav.classList.toggle('active', state.isMenuOpen);
        document.body.classList.toggle('menu-open', state.isMenuOpen);
    }
};
