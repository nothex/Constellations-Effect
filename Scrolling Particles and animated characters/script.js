//setup
window.addEventListener('load', function(){
const canvas = document.getElementById('canvas1');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;


ctx.strokeStyle = 'white'; // Light stroke for connections

class Particle {
    constructor(effect) {
        this.effect = effect;
        this.radius = Math.floor(Math.random() * 10 + 1); // Random radius between 5 and 25
        this.imageSize = this.radius * 8; // Size of the image based on radius
        this.halfImageSize = this.imageSize * 0.5; // Half size for centering
        this.x = this.imageSize + Math.random() * (this.effect.width + this.effect.maxDistance * 2);
        this.y = Math.random() * this.effect.height;
        this.vx = -1.5;
        this.pushX = 0;
        this.pushY = 0;
        this.friction = 0.99; // Friction to slow down the particles
        this.image = document.getElementById('star');
    }
    draw(context) {
        context.drawImage(this.image, this.x - this.halfImageSize, this.y - this.halfImageSize, this.imageSize, this.imageSize);
    }
    update() {
        // Update logic for the partiimageSizen be added here

        const dx = this.x - this.effect.whale.x;
        const dy = this.y - this.effect.whale.y;
        const distance = Math.hypot(dx, dy);
        const force = this.effect.whale.radius / distance; // Force based on distance
        if (distance < this.effect.whale.radius) {
            // Move the particle away from the mouse
            const angle = Math.atan2(dy, dx);
            this.pushX += Math.cos(angle) * force; // Adjust multiplier for speed
            this.pushY += Math.sin(angle) * force; // Adjust multiplier for speed
        }

        this.x += (this.pushX *= this.friction) + this.vx;
        this.y += (this.pushY *= this.friction);

        if (this.x < -this.imageSize - this.effect.maxDistance) {
            this.x = this.effect.width + this.imageSize + this.effect.maxDistance;
            this.y = this.imageSize + Math.random() * (this.effect.height - this.imageSize * 2);

        }
    }
    reset() {
        this.x = this.imageSize + Math.random() * (this.effect.width + this.effect.maxDistance * 2);
        this.y = Math.random() * this.effect.height;
    }
}
class Whale {
    constructor(effect) {
        this.effect = effect;
        this.x = this.effect.width * 0.4;
        this.y = this.effect.height * 0.5;
        this.image = document.getElementById('whale3');
        this.angle = 0; // Initial angle for rotation
        this.va = 0.01; // Speed of rotation
        this.curve = this.effect.height * 0.2;
        this.spriteWidth = 420;
        this.spriteHeight = 285;
        this.frameX = 0;
        this.frameY = Math.floor(Math.random() * 4); // Randomly select a frame row
        this.maxFrame = 38;
        this.frameTimer = 0;
        this.frameInterval = 1000 / 60; // Time between frames in milliseconds
        this.radius = 200; // Radius for interaction
    }
    draw(context) {
        context.save(); // Save the current state of the context
        context.translate(this.x, this.y); // Move the context to the whale's position
        context.rotate(Math.cos(this.angle) * 0.4); // Rotate the context
        context.drawImage(this.image, this.frameX * this.spriteWidth, this.frameY * this.spriteHeight, this.spriteWidth, this.spriteHeight, 0 - this.spriteWidth * 0.5, 0 - this.spriteHeight * 0.5, this.spriteWidth, this.spriteHeight);
        context.restore(); // Restore the context to its original state
    }
    update(deltaTime) {
        this.angle += this.va; // Update angle for rotation
        this.y = this.effect.height * 0.5 + Math.sin(this.angle) * this.curve; // Vertical oscillation
        if (this.angle > Math.PI * 2) this.angle = 0; // Reset angle to prevent overflow


        if (this.frameTimer > this.frameInterval) {
            this.frameX < this.maxFrame ? this.frameX++ : this.frameX = 0; // Loop through frames
            this.frameTimer = 0; // Reset frame timer
        }
        else {
            this.frameTimer += deltaTime; // Increment frame timer by delta time
        }
    }
}
class Effect {
    constructor(canvas, context) {
        this.canvas = canvas;
        this.context = context;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.particles = [];
        this.numParticles = 300;
        this.maxDistance = 110;
        this.createParticles();
        this.whale = new Whale(this);



        window.addEventListener('resize', e => {
            this.resize(e.target.window.innerWidth, e.target.window.innerHeight);
        });

    }
    createParticles() {
        for (let i = 0; i < this.numParticles; i++) {
            this.particles.push(new Particle(this));
        }
    }
    handleParticles(context, deltaTime) {
        this.whale.draw(context);
        this.whale.update(deltaTime);
        this.connectParticles(context);
        this.particles.forEach(particle => {
            particle.draw(context);
            particle.update();
        });
    }
    connectParticles(context) {
        // Maximum distance to connect particles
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
        this.whale.x = this.width * 0.4;
        this.whale.y = this.height * 0.5;
        this.whale.curve = this.height * 0.2;
        this.context.strokeStyle = 'white';
        this.particles.forEach(particle => {
            particle.reset();
        });
    }
}
const effect = new Effect(canvas, ctx);
effect.handleParticles(ctx);

let lastTime = 0;
function animate(timeStamp) {
    const deltaTime = timeStamp - lastTime;
    lastTime = timeStamp;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    effect.handleParticles(ctx, deltaTime);
    requestAnimationFrame(animate);
}
animate(0);


});

