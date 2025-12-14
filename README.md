# Portfolio Website

A stunning, modern portfolio website built with HTML, CSS, JavaScript, Three.js, and GSAP.

![Portfolio Preview](assets/preview.png)

## 🌟 Features

- **Interactive 3D Hero Section** - Built with Three.js for an immersive experience
- **Custom 3D Loader Animation** - Engaging loading experience with animated 3D elements
- **Smooth Animations** - GSAP-powered animations throughout
- **Glassmorphism Design** - Modern, elegant glass-effect cards
- **Responsive Design** - Optimized for all devices
- **Mobile Navigation** - Fully animated mobile menu
- **Timeline Experience Section** - Parallax scrolling experience showcase
- **Animated Skills Section** - Visual skill representation with progress bars
- **Custom Cursor** - Interactive cursor with hover effects
- **Contact Form** - Styled contact form with validation

## 🛠️ Tech Stack

- HTML5
- CSS3 (Custom Properties, Flexbox, Grid)
- JavaScript (ES6+)
- [Three.js](https://threejs.org/) - 3D Graphics
- [GSAP](https://greensock.com/gsap/) - Animations
- [ScrollTrigger](https://greensock.com/scrolltrigger/) - Scroll-based animations

## 📁 Project Structure

```
My_Portfolio/
├── index.html          # Main homepage
├── about.html          # About page
├── css/
│   ├── style.css       # Main styles
│   └── about.css       # About page styles
├── js/
│   ├── main.js         # Main JavaScript
│   ├── three-scene.js  # Three.js 3D scenes
│   ├── animations.js   # GSAP animations
│   └── about.js        # About page scripts
├── assets/
│   ├── avatar.jpg      # Profile photo
│   ├── resume.pdf      # CV/Resume
│   └── projects/       # Project images
└── README.md           # Documentation
```

## 🚀 Getting Started

### Prerequisites

- A modern web browser
- Local server (recommended for 3D features)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/portfolio.git
   ```

2. Navigate to the project:
   ```bash
   cd portfolio
   ```

3. Start a local server:

   Using Python:
   ```bash
   python -m http.server 8000
   ```

   Using Node.js (with live-server):
   ```bash
   npx live-server
   ```

   Using VS Code:
   - Install "Live Server" extension
   - Right-click `index.html` → "Open with Live Server"

4. Open in browser:
   ```
   http://localhost:8000
   ```

## 🎨 Customization

### Colors

Edit CSS variables in `css/style.css`:

```css
:root {
    --color-primary: #4f9cf9;      /* Primary accent */
    --color-secondary: #7c3aed;    /* Secondary accent */
    --color-bg: #0a0a0f;           /* Background */
    /* ... more variables */
}
```

### Content

1. **Personal Info**: Edit text in `index.html` and `about.html`
2. **Skills**: Update skill cards in the Skills section
3. **Experience**: Modify timeline items in the Experience section
4. **Projects**: Update project cards with your work
5. **Contact**: Update email and social links

### 3D Scene

Customize the 3D scene in `js/three-scene.js`:

```javascript
state.scene3D = new Scene3D(elements.heroCanvas, {
    particleCount: 2000,    // Number of particles
    particleSize: 2.5,      // Particle size
    mouseInfluence: 0.08,   // Mouse movement effect
    rotationSpeed: 0.0002   // Scene rotation speed
});
```

## 📱 Responsive Breakpoints

- Desktop: > 1024px
- Tablet: 768px - 1024px
- Mobile: < 768px
- Small Mobile: < 480px

## ⚡ Performance Tips

1. **Optimize Images**: Compress all images before adding
2. **Lazy Loading**: Heavy 3D assets load progressively
3. **Reduce Particles**: Lower `particleCount` for slower devices
4. **Disable Animations**: Add `.reduced-motion` class for accessibility

## 🌐 Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Three.js](https://threejs.org/) for 3D rendering
- [GSAP](https://greensock.com/) for animations
- [Google Fonts](https://fonts.google.com/) for typography
- Inspired by modern creative portfolios

## 📧 Contact

- Email: hello@portfolio.com
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your Name](https://linkedin.com/in/yourprofile)

---

Made with 💙 by [Your Name]
