//setup
const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
ctx.fillStyle = 'white';

class Particle {
    constructor(effect) {
        this.effect = effect;
        this.radius = Math.random() * 40 + 5; // Random radius between 5 and 25
        this.x = this.radius+Math.random() * (this.effect.width - this.radius * 2);
        this.y = this.radius+Math.random() * (this.effect.height - this.radius * 2);
        this.vx=Math.random() * 4-2; 
        this.vy=Math.random()*4-2;// Random horizontal velocity between -1 and 1
    }
    draw(context) {
        context.fillStyle = 'hsl('+this.x*0.5+',100%,50%)';
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.fill();
        context.stroke();
    }
    update() {
        // Update logic for the particle can be added here
        this.x+=this.vx;
        if(this.x > this.effect.width - this.radius || this.x < this.radius) {
            this.vx *= -1; // Reverse direction if it hits the edge
        }
        this.y+=this.vy;
        if(this.y > this.effect.height - this.radius || this.y < this.radius) {
            this.vy *= -1; // Reverse direction if it hits the edge
        }
    }
}

class Effect {
    constructor(canvas) {
        this.canvas = canvas;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.particles = [];
        this.numParticles = 200;
        this.createParticles();
    }
    createParticles() {
        for (let i = 0; i < this.numParticles; i++) {
            this.particles.push(new Particle(this));
        }
    }
    handleParticles(context) {
        this.particles.forEach(particle => {
            particle.draw(context);
            particle.update();
        });
    }
}
const effect = new Effect(canvas);
effect.handleParticles(ctx);
function animate() {
    ctx.clearRect(0,0,canvas.width, canvas.height);
   effect.handleParticles(ctx);
   requestAnimationFrame(animate);
}
animate();