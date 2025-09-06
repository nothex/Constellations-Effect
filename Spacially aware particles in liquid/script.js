//setup
const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const canvas2 = document.getElementById('canvas2');
const ctx2 = canvas2.getContext('2d');
canvas2.width = window.innerWidth;
canvas2.height = window.innerHeight;


const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
gradient.addColorStop(0, 'black');
gradient.addColorStop(0.5, 'black');
gradient.addColorStop(0.5, 'white');
gradient.addColorStop(1, 'white');
ctx.fillStyle = 'blue';
ctx.strokeStyle = 'white';
ctx2.fillStyle = 'blue';
ctx2.strokeStyle = 'white'; // Light stroke for connections

class Particle {
    constructor(effect, i) {
        this.effect = effect;
        this.index = i;
        if (this.index % 20 === 0) {
            this.radius = Math.floor(Math.random() * 20 + 50); // Random radius between 5 and 15 for every 20th particle
        }
        else {
            this.radius = Math.floor(Math.random() * 30 + 5); // Random radius between 5 and 25
 }
        this.x = this.radius + Math.random() * (this.effect.width - this.radius * 2);
        this.y = this.radius + Math.random() * (this.effect.height - this.radius * 2);
        this.vx = Math.random() * 1 - 0.5;
        this.vy = Math.random() * 1 - 0.5;// Random horizontal velocity between -1 and 1
        this.pushX = 0;
        this.pushY = 0;
        this.friction = 0.8; // Friction to slow down the particles
    }
    draw(context) {

        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.fill();
        context.stroke();
    }
    update() {
        // Update logic for the particle can be added here
        if (this.effect.mouse.pressed) {
            const dx = this.x - this.effect.mouse.x;
            const dy = this.y - this.effect.mouse.y;
            const distance = Math.hypot(dx, dy);
            const force = this.effect.mouse.radius / distance; // Force based on distance
            if (distance < this.effect.mouse.radius) {
                // Move the particle away from the mouse
                const angle = Math.atan2(dy, dx);
                this.pushX += Math.cos(angle) * force; // Adjust multiplier for speed
                this.pushY += Math.sin(angle) * force; // Adjust multiplier for speed
            }
        }
        this.x += (this.pushX *= this.friction) + this.vx;
        this.y += (this.pushY *= this.friction) + this.vy;

        if (this.x < this.radius) {
            this.x = this.radius;
            this.vx *= -1;
        }
        else if (this.x > this.effect.width - this.radius) {
            this.x = this.effect.width - this.radius;
            this.vx *= -1;
        }

        if (this.y < this.radius) {
            this.y = this.radius;
            this.vy *= -1;
        }
        else if (this.y > this.effect.height - this.radius) {
            this.y = this.effect.height - this.radius;
            this.vy *= -1;
        }
        //collision with other particles 
        this.effect.particles.forEach(particle=> {
            if(particle.index !== this.index) {
                const dx = this.x - particle.x;
                const dy = this.y - particle.y;
                const distance = Math.hypot(dx, dy);
                const sumOfRadii = this.radius + particle.radius;
                if (distance <=sumOfRadii) {
                   const unit_x=dx/distance;
                   const unit_y=dy/distance;
                   this.x = particle.x + unit_x * (sumOfRadii+0.1);
                   this.y = particle.y + unit_y * (sumOfRadii+0.1);
                }
            }

        });

    }
    reset() {
        this.x = this.radius + Math.random() * (this.effect.width - this.radius * 2);
        this.y = this.radius + Math.random() * (this.effect.height - this.radius * 2);

    }
}

class Effect {
    constructor(canvas, context) {
        this.canvas = canvas;
        this.context = context;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.particles = [];
        this.numParticles = 100;
        this.createParticles();

        this.mouse = {
            x: 0,
            y: 0,
            pressed: false,
            radius: 150 // Radius for mouse interaction
        }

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
            this.particles.push(new Particle(this, i));
        }
    }
    handleParticles(context, context2) {
        //this.connectParticles(context2);
        this.particles.forEach(particle => {
            particle.draw(context);
            particle.draw(context2);
            particle.update();
        });
    }
    connectParticles(context) {
        const maxDistance = 80; // Maximum distance to connect particles
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.hypot(dx, dy);
                if (distance < maxDistance) {
                    context.save();
                    const opacity = 1 - distance / maxDistance; // Calculate opacity based on distance
                    context.globalAlpha = opacity; // Set the global alpha for the stroke
                    context.lineWidth = 3; // Set a light stroke width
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
        const gradient = this.context.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, 'white');
        gradient.addColorStop(0.5, 'gold');
        gradient.addColorStop(1, 'orangered');
        this.context.fillStyle = gradient;
        this.context.strokeStyle = 'white';
        this.particles.forEach(particle => {
            particle.reset();
        });
    }
}
const effect = new Effect(canvas, ctx);
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx2.clearRect(0, 0, canvas2.width, canvas2.height);
    effect.handleParticles(ctx, ctx2);
    requestAnimationFrame(animate);
}
animate();