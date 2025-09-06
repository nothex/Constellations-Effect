//setup
window.addEventListener('load', function () {
    const canvas = document.getElementById('canvas1');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(0.5, 'magenta');
    gradient.addColorStop(1, 'pink');
    ctx.fillStyle = gradient;
    ctx.strokeStyle = 'white'; // Light stroke for connections

    class Particle {
        constructor(effect) {
            this.effect = effect;
            this.radius = Math.floor(Math.random() * 7 + 3); // Random radius between 5 and 25
            this.x = this.effect.heading.x + Math.random() * this.effect.heading.width;
            this.y = - Math.random() * this.effect.height * 0.5;
            this.vx = Math.random() * -2;
            this.vy = 0;
            this.gravity = this.radius * 0.001; // Gravity effect to pull particles down
            this.friction = 0.95; // Friction to slow down the particles
            this.width = this.radius * 2;
            this.height = this.radius * 2;
            this.bounced = 0;
        } d
        draw(context) {

            context.beginPath();
            context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            context.fill();
            if (this.effect.debug) {
                context.strokeRect(this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2);
            }
        }
        update() {
            // Update logic for the particle can be added here
            this.vy += this.gravity; // Apply gravity to vertical velocity
            this.x += this.vx;
            this.y += this.vy;

            if (this.y > this.effect.height + this.radius + this.effect.maxDistance || this.x < -this.radius - this.effect.maxDistance || this.x > this.effect.width + this.radius + this.effect.maxDistance) {
                this.reset();
            }
            //collision detection
            if (this.x - this.radius < this.effect.heading.x + this.effect.heading.width &&
                this.x - this.radius + this.width > this.effect.heading.x &&
                this.y - this.radius < this.effect.heading.y + 5 &&
                this.y - this.radius + this.height > this.effect.heading.y && this.bounced < 10) {
                // Collision detected
                this.vy *= -0.6; // Reverse and reduce vertical velocity
                this.vx *= 2;
                this.y = this.effect.heading.y - this.radius; // Position particle just above the heading
                this.bounced++;

            }
        }
        reset() {
            this.x = this.effect.heading.x + Math.random() * this.effect.heading.width;
            this.y = -this.radius - this.effect.maxDistance - Math.random() * this.effect.height * 0.2;
            this.vy = 0;
            this.vx = Math.random() * 2 - 1;
            this.bounced = 0; // Reset bounce count

        }
    }

    class Effect {
        constructor(canvas, context) {
            this.canvas = canvas;
            this.context = context;
            this.width = this.canvas.width;
            this.height = this.canvas.height;

            this.debug = false;
            this.element = document.getElementById('caption').getBoundingClientRect();
            this.canvasSize = this.canvas.getBoundingClientRect();
            this.heading = {
                x: this.element.x - this.canvasSize.x,
                y: this.element.y - this.canvasSize.y,
                width: this.element.width,
                height: this.element.height,
            }
            this.particles = [];
            this.numParticles = 300;
            this.maxDistance = 90; // Maximum distance to connect particles

            this.createParticles();
            this.mouse = {
                x: 0,
                y: 0,
                pressed: false,
                radius: 150 // Radius for mouse interaction
            }

            window.addEventListener('keydown', e => {
                if (e.key == 'd') {
                    this.debug = !this.debug;
                }
            });
            window.addEventListener('resize', e => {
                this.resize(e.target.window.innerWidth, e.target.window.innerHeight);
                ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            });

            window.addEventListener('mousemove', e => {
                if (this.mouse.pressed) {
                    this.mouse.x = e.x;
                    this.mouse.y = e.y;
                }
            });

            window.addEventListener('mousedown', e => {
                this.mouse.pressed = true;
                this.mouse.x = e.x;
                this.mouse.y = e.y;
            });
            window.addEventListener('mouseup', e => {
                this.mouse.pressed = false;
            });
        }
        createParticles() {
            for (let i = 0; i < this.numParticles; i++) {
                this.particles.push(new Particle(this));
            }
        }
        handleParticles(context) {
            context.fillStyle = gradient; // Use the gradient for filling particles
            this.connectParticles(context);
            this.particles.forEach(particle => {
                particle.draw(context);
                particle.update();
            });
            if (this.debug) {
                context.strokeRect(this.heading.x, this.heading.y, this.heading.width, this.heading.height);
            }
        }
        connectParticles(context) {
            for (let i = 0; i < this.particles.length; i++) {
                for (let j = i + 1; j < this.particles.length; j++) {
                    const dx = this.particles[i].x - this.particles[j].x;
                    const dy = this.particles[i].y - this.particles[j].y;
                    const distance = Math.hypot(dx, dy);
                    if (distance < this.maxDistance) {
                        context.save();
                        const opacity = 1 - distance / this.maxDistance; // Calculate opacity based on distance
                        context.globalAlpha = opacity; // Set the global alpha for the stroke
                        context.beginPath();
                        context.moveTo(this.particles[i].x, this.particles[i].y);
                        context.lineTo(this.particles[j].x, this.particles[j].y);
                        context.stroke();
                        context.restore();
                    }
                }
            }
        }
        resize(width, height) {
            this.canvas.width = width;
            this.canvas.height = height;
            this.width = width;
            this.height = height;
            this.element = document.getElementById('caption').getBoundingClientRect();
            this.canvasSize = this.canvas.getBoundingClientRect();
            this.heading = {
                x: this.element.x - this.canvasSize.x,
                y: this.element.y - this.canvasSize.y,
                width: this.element.width,
                height: this.element.height,
            }
            gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, 'white');
            gradient.addColorStop(0.5, 'magenta');
            gradient.addColorStop(1, 'pink');
            this.context.fillStyle = gradient;
            this.context.strokeStyle = 'white';
            this.particles.forEach(particle => {
                particle.reset();
            });
        }
    }
    const effect = new Effect(canvas, ctx);
    effect.handleParticles(ctx);
    function animate() {
        //ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'; // Semi-transparent background for fading effect
        ctx.fillRect(0, 0, canvas.width, canvas.height); // Fill the background with the gradient
        effect.handleParticles(ctx);
        requestAnimationFrame(animate);
    }
    animate();



});
