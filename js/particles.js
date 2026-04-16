/**
 * Particle Canvas Background System
 * Optimized: reduced particle count, spatial grid for O(n) connections,
 * throttled animation when tab is hidden, uses requestAnimationFrame efficiently
 */
(function () {
    'use strict';

    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    let particles = [];
    let mouse = { x: null, y: null };
    let animationId;
    let isVisible = true;

    // Optimized configuration — reduced counts for less main-thread load
    const config = {
        particleCount: 50,          // Reduced from 80
        particleMinSize: 1,
        particleMaxSize: 2.5,
        speed: 0.3,
        connectionDistance: 120,     // Reduced from 130
        connectionOpacity: 0.12,
        particleColor: '79, 70, 229',
        connectionColor: '79, 70, 229',
        mouseRadius: 150,
    };

    // Grid-based spatial partitioning for O(n) connection checks
    let grid = {};
    const cellSize = config.connectionDistance;

    function getCellKey(x, y) {
        return `${Math.floor(x / cellSize)},${Math.floor(y / cellSize)}`;
    }

    function buildGrid() {
        grid = {};
        for (let i = 0; i < particles.length; i++) {
            const key = getCellKey(particles[i].x, particles[i].y);
            if (!grid[key]) grid[key] = [];
            grid[key].push(i);
        }
    }

    function getNeighborCells(cx, cy) {
        const cells = [];
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const key = `${cx + dx},${cy + dy}`;
                if (grid[key]) cells.push(grid[key]);
            }
        }
        return cells;
    }

    // Resize canvas
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    // Particle class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * (config.particleMaxSize - config.particleMinSize) + config.particleMinSize;
            this.speedX = (Math.random() - 0.5) * config.speed;
            this.speedY = (Math.random() - 0.5) * config.speed;
            this.opacity = Math.random() * 0.5 + 0.2;
        }

        update() {
            // Mouse interaction
            if (mouse.x !== null && mouse.y !== null) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const distSq = dx * dx + dy * dy;
                const radiusSq = config.mouseRadius * config.mouseRadius;

                if (distSq < radiusSq) {
                    const dist = Math.sqrt(distSq);
                    const force = (config.mouseRadius - dist) / config.mouseRadius;
                    const angle = Math.atan2(dy, dx);
                    this.x += Math.cos(angle) * force * 2;
                    this.y += Math.sin(angle) * force * 2;
                }
            }

            this.x += this.speedX;
            this.y += this.speedY;

            // Wrap around edges
            if (this.x < -10) this.x = canvas.width + 10;
            if (this.x > canvas.width + 10) this.x = -10;
            if (this.y < -10) this.y = canvas.height + 10;
            if (this.y > canvas.height + 10) this.y = -10;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${config.particleColor}, ${this.opacity})`;
            ctx.fill();
        }
    }

    // Initialize particles
    function initParticles() {
        particles = [];
        let count = config.particleCount;
        if (window.innerWidth < 768) count = 25;
        else if (window.innerWidth < 1200) count = 35;

        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }

    // Draw connections using spatial grid — O(n) instead of O(n²)
    function drawConnections() {
        buildGrid();
        const drawn = new Set();
        const connDist = config.connectionDistance;
        const connDistSq = connDist * connDist;

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            const cx = Math.floor(p.x / cellSize);
            const cy = Math.floor(p.y / cellSize);
            const neighbors = getNeighborCells(cx, cy);

            for (let n = 0; n < neighbors.length; n++) {
                const cell = neighbors[n];
                for (let c = 0; c < cell.length; c++) {
                    const j = cell[c];
                    if (j <= i) continue;

                    const pairKey = i * 1000 + j;
                    if (drawn.has(pairKey)) continue;

                    const dx = p.x - particles[j].x;
                    const dy = p.y - particles[j].y;
                    const distSq = dx * dx + dy * dy;

                    if (distSq < connDistSq) {
                        const dist = Math.sqrt(distSq);
                        const opacity = (1 - dist / connDist) * config.connectionOpacity;
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(${config.connectionColor}, ${opacity})`;
                        ctx.lineWidth = 0.6;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                        drawn.add(pairKey);
                    }
                }
            }
        }
    }

    // Animation loop
    function animate() {
        if (!isVisible) {
            animationId = requestAnimationFrame(animate);
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }

        drawConnections();
        animationId = requestAnimationFrame(animate);
    }

    // Visibility change — pause when tab is hidden
    document.addEventListener('visibilitychange', () => {
        isVisible = !document.hidden;
    });

    // Throttled resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            resize();
            initParticles();
        }, 200);
    });

    // Passive mouse tracking
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    }, { passive: true });

    // Reduce motion preference
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
        resize();
        initParticles();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => p.draw());
        drawConnections();
    } else {
        resize();
        initParticles();
        animate();
    }
})();
