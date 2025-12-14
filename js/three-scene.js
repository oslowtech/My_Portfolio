/**
 * Three.js 3D Scene
 * Interactive hero background and loader animation
 */

class Scene3D {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            particleCount: options.particleCount || 2000,
            particleSize: options.particleSize || 2,
            mouseInfluence: options.mouseInfluence || 0.1,
            rotationSpeed: options.rotationSpeed || 0.0003,
            color1: options.color1 || 0x4f9cf9,
            color2: options.color2 || 0x7c3aed,
            ...options
        };
        
        this.mouse = { x: 0, y: 0 };
        this.targetMouse = { x: 0, y: 0 };
        this.clock = new THREE.Clock();
        this.isRunning = false;
        
        this.init();
    }
    
    init() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x0a0a0f, 0.0008);
        
        // Camera
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
        this.camera.position.z = 500;
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.container.appendChild(this.renderer.domElement);
        
        // Create elements
        this.createParticles();
        this.createGeometricShapes();
        this.createLights();
        
        // Events
        this.bindEvents();
        
        // Start animation
        this.isRunning = true;
        this.animate();
    }
    
    createParticles() {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(this.options.particleCount * 3);
        const colors = new Float32Array(this.options.particleCount * 3);
        const sizes = new Float32Array(this.options.particleCount);
        
        const color1 = new THREE.Color(this.options.color1);
        const color2 = new THREE.Color(this.options.color2);
        
        for (let i = 0; i < this.options.particleCount; i++) {
            const i3 = i * 3;
            
            // Position - spherical distribution
            const radius = 200 + Math.random() * 400;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i3 + 2] = radius * Math.cos(phi);
            
            // Color - gradient between two colors
            const mixFactor = Math.random();
            const color = color1.clone().lerp(color2, mixFactor);
            
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
            
            // Size variation
            sizes[i] = Math.random() * this.options.particleSize + 0.5;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        // Shader material for better particles
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                pixelRatio: { value: this.renderer.getPixelRatio() }
            },
            vertexShader: `
                attribute float size;
                varying vec3 vColor;
                uniform float time;
                uniform float pixelRatio;
                
                void main() {
                    vColor = color;
                    vec3 pos = position;
                    
                    // Subtle wave motion
                    pos.x += sin(time * 0.5 + position.y * 0.01) * 5.0;
                    pos.y += cos(time * 0.3 + position.x * 0.01) * 5.0;
                    
                    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                    gl_PointSize = size * pixelRatio * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float dist = length(gl_PointCoord - vec2(0.5));
                    if (dist > 0.5) discard;
                    
                    float alpha = 1.0 - smoothstep(0.3, 0.5, dist);
                    gl_FragColor = vec4(vColor, alpha * 0.8);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }
    
    createGeometricShapes() {
        this.geometricGroup = new THREE.Group();
        
        // Central icosahedron with glow
        const icoGeometry = new THREE.IcosahedronGeometry(80, 1);
        const icoMaterial = new THREE.MeshBasicMaterial({
            color: 0x4f9cf9,
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });
        this.icosahedron = new THREE.Mesh(icoGeometry, icoMaterial);
        this.geometricGroup.add(this.icosahedron);
        
        // Outer ring
        const torusGeometry = new THREE.TorusGeometry(150, 2, 16, 100);
        const torusMaterial = new THREE.MeshBasicMaterial({
            color: 0x7c3aed,
            transparent: true,
            opacity: 0.4
        });
        this.torus = new THREE.Mesh(torusGeometry, torusMaterial);
        this.torus.rotation.x = Math.PI / 2;
        this.geometricGroup.add(this.torus);
        
        // Second ring
        const torus2 = new THREE.Mesh(
            new THREE.TorusGeometry(180, 1.5, 16, 100),
            new THREE.MeshBasicMaterial({
                color: 0x4f9cf9,
                transparent: true,
                opacity: 0.3
            })
        );
        torus2.rotation.x = Math.PI / 3;
        torus2.rotation.y = Math.PI / 4;
        this.torus2 = torus2;
        this.geometricGroup.add(torus2);
        
        // Floating small spheres
        this.floatingSpheres = [];
        for (let i = 0; i < 8; i++) {
            const sphereGeometry = new THREE.SphereGeometry(5 + Math.random() * 10, 16, 16);
            const sphereMaterial = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x4f9cf9 : 0x7c3aed,
                transparent: true,
                opacity: 0.6
            });
            const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
            
            const angle = (i / 8) * Math.PI * 2;
            const radius = 200 + Math.random() * 100;
            sphere.position.x = Math.cos(angle) * radius;
            sphere.position.y = (Math.random() - 0.5) * 200;
            sphere.position.z = Math.sin(angle) * radius;
            
            sphere.userData = {
                angle: angle,
                radius: radius,
                speed: 0.2 + Math.random() * 0.3,
                yOffset: Math.random() * Math.PI * 2
            };
            
            this.floatingSpheres.push(sphere);
            this.geometricGroup.add(sphere);
        }
        
        this.scene.add(this.geometricGroup);
    }
    
    createLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        // Point lights
        const pointLight1 = new THREE.PointLight(0x4f9cf9, 2, 500);
        pointLight1.position.set(200, 200, 200);
        this.scene.add(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0x7c3aed, 2, 500);
        pointLight2.position.set(-200, -200, -200);
        this.scene.add(pointLight2);
    }
    
    bindEvents() {
        // Mouse movement
        window.addEventListener('mousemove', (e) => {
            this.targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });
        
        // Resize
        window.addEventListener('resize', () => this.onResize());
    }
    
    onResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    
    animate() {
        if (!this.isRunning) return;
        
        requestAnimationFrame(() => this.animate());
        
        const time = this.clock.getElapsedTime();
        
        // Smooth mouse follow
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;
        
        // Update particle shader
        if (this.particles.material.uniforms) {
            this.particles.material.uniforms.time.value = time;
        }
        
        // Rotate particles based on mouse
        this.particles.rotation.y += this.options.rotationSpeed;
        this.particles.rotation.x = this.mouse.y * this.options.mouseInfluence;
        this.particles.rotation.y += this.mouse.x * this.options.mouseInfluence * 0.1;
        
        // Animate geometric shapes
        if (this.icosahedron) {
            this.icosahedron.rotation.x = time * 0.2;
            this.icosahedron.rotation.y = time * 0.3;
            this.icosahedron.scale.setScalar(1 + Math.sin(time * 0.5) * 0.1);
        }
        
        if (this.torus) {
            this.torus.rotation.z = time * 0.5;
        }
        
        if (this.torus2) {
            this.torus2.rotation.z = -time * 0.3;
            this.torus2.rotation.x = Math.PI / 3 + Math.sin(time * 0.5) * 0.1;
        }
        
        // Animate floating spheres
        this.floatingSpheres.forEach((sphere) => {
            const data = sphere.userData;
            data.angle += data.speed * 0.01;
            
            sphere.position.x = Math.cos(data.angle) * data.radius;
            sphere.position.z = Math.sin(data.angle) * data.radius;
            sphere.position.y = Math.sin(time * data.speed + data.yOffset) * 50;
        });
        
        // Camera parallax
        this.camera.position.x += (this.mouse.x * 50 - this.camera.position.x) * 0.02;
        this.camera.position.y += (this.mouse.y * 30 - this.camera.position.y) * 0.02;
        this.camera.lookAt(this.scene.position);
        
        this.renderer.render(this.scene, this.camera);
    }
    
    destroy() {
        this.isRunning = false;
        
        // Clean up
        this.scene.traverse((object) => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) {
                if (Array.isArray(object.material)) {
                    object.material.forEach(mat => mat.dispose());
                } else {
                    object.material.dispose();
                }
            }
        });
        
        this.renderer.dispose();
        this.container.removeChild(this.renderer.domElement);
    }
}

/**
 * Loader 3D Animation
 * Custom 3D loader with animated elements
 */
class Loader3D {
    constructor(container) {
        this.container = container;
        this.clock = new THREE.Clock();
        this.isRunning = true;
        
        this.init();
    }
    
    init() {
        // Scene
        this.scene = new THREE.Scene();
        
        // Camera
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
        this.camera.position.z = 5;
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.container.appendChild(this.renderer.domElement);
        
        // Create loader elements
        this.createLoaderMesh();
        
        // Animate
        this.animate();
    }
    
    createLoaderMesh() {
        this.loaderGroup = new THREE.Group();
        
        // Central sphere
        const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);
        const sphereMaterial = new THREE.MeshBasicMaterial({
            color: 0x4f9cf9,
            transparent: true,
            opacity: 0.8
        });
        this.centralSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        this.loaderGroup.add(this.centralSphere);
        
        // Orbiting rings
        this.rings = [];
        const ringColors = [0x4f9cf9, 0x7c3aed, 0x4f9cf9];
        const ringRadii = [1.2, 1.5, 1.8];
        
        ringColors.forEach((color, i) => {
            const ringGeometry = new THREE.TorusGeometry(ringRadii[i], 0.03, 16, 100);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.6 - i * 0.15
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.userData.rotationSpeed = 1 + i * 0.5;
            ring.userData.axis = i;
            this.rings.push(ring);
            this.loaderGroup.add(ring);
        });
        
        // Small orbiting spheres
        this.orbitSpheres = [];
        for (let i = 0; i < 6; i++) {
            const smallSphereGeometry = new THREE.SphereGeometry(0.08, 16, 16);
            const smallSphereMaterial = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x4f9cf9 : 0x7c3aed,
                transparent: true,
                opacity: 0.8
            });
            const smallSphere = new THREE.Mesh(smallSphereGeometry, smallSphereMaterial);
            smallSphere.userData.angle = (i / 6) * Math.PI * 2;
            smallSphere.userData.radius = 1 + (i % 3) * 0.3;
            smallSphere.userData.speed = 1 + Math.random() * 0.5;
            this.orbitSpheres.push(smallSphere);
            this.loaderGroup.add(smallSphere);
        }
        
        this.scene.add(this.loaderGroup);
    }
    
    animate() {
        if (!this.isRunning) return;
        
        requestAnimationFrame(() => this.animate());
        
        const time = this.clock.getElapsedTime();
        
        // Pulse central sphere
        if (this.centralSphere) {
            this.centralSphere.scale.setScalar(1 + Math.sin(time * 3) * 0.15);
            this.centralSphere.material.opacity = 0.6 + Math.sin(time * 3) * 0.2;
        }
        
        // Rotate rings
        this.rings.forEach((ring, i) => {
            switch (i) {
                case 0:
                    ring.rotation.x = time * ring.userData.rotationSpeed;
                    ring.rotation.y = time * 0.5;
                    break;
                case 1:
                    ring.rotation.y = time * ring.userData.rotationSpeed;
                    ring.rotation.z = time * 0.3;
                    break;
                case 2:
                    ring.rotation.z = time * ring.userData.rotationSpeed;
                    ring.rotation.x = time * 0.4;
                    break;
            }
        });
        
        // Animate orbiting spheres
        this.orbitSpheres.forEach((sphere) => {
            const data = sphere.userData;
            data.angle += data.speed * 0.02;
            
            sphere.position.x = Math.cos(data.angle) * data.radius;
            sphere.position.y = Math.sin(data.angle * 0.5) * data.radius * 0.5;
            sphere.position.z = Math.sin(data.angle) * data.radius;
        });
        
        // Rotate entire group
        this.loaderGroup.rotation.y = time * 0.5;
        
        this.renderer.render(this.scene, this.camera);
    }
    
    destroy() {
        this.isRunning = false;
        
        this.scene.traverse((object) => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) object.material.dispose();
        });
        
        this.renderer.dispose();
        if (this.container.contains(this.renderer.domElement)) {
            this.container.removeChild(this.renderer.domElement);
        }
    }
}

// Export for use in main.js
window.Scene3D = Scene3D;
window.Loader3D = Loader3D;
