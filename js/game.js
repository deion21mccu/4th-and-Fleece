const canvas = document.getElementById('gameCanvas');

if (canvas) {
    const ctx = canvas.getContext('2d');
    
    // Game State
    let ball = { x: 300, y: 350, r: 12 };
    let arrow = { angle: -Math.PI/2, speed: 0.04 };
    let power = { level: 0, increasing: true };
    let state = 'aim'; 
    let message = { text: "", alpha: 0, color: "white" }; // For "IT'S GOOD" text
    let particles = []; // Confetti

    function drawField() {
        // Grass
        ctx.fillStyle = "#2d5a27";
        ctx.fillRect(0,0,600,400);
        
        // Yard Lines
        ctx.strokeStyle = "rgba(255,255,255,0.3)";
        ctx.lineWidth = 2;
        for(let i=1; i<10; i++) {
            ctx.beginPath(); ctx.moveTo(0, i*40); ctx.lineTo(600, i*40); ctx.stroke();
        }

        // Goal Post
        ctx.fillStyle = "#fbbf24";
        ctx.shadowBlur = 10;
        ctx.shadowColor = "black";
        ctx.fillRect(220, 20, 10, 200); // Left Upright
        ctx.fillRect(370, 20, 10, 200); // Right Upright
        ctx.fillRect(220, 220, 160, 10); // Crossbar
        ctx.fillRect(295, 220, 10, 180); // Base
        ctx.shadowBlur = 0;
    }

    function createConfetti() {
        for(let i=0; i<50; i++) {
            particles.push({
                x: 300, y: 150,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                color: `hsl(${Math.random()*360}, 100%, 50%)`,
                life: 1.0
            });
        }
    }

    function loop() {
        ctx.clearRect(0,0,600,400);
        drawField();

        // Draw Confetti
        particles.forEach((p, index) => {
            p.x += p.vx; p.y += p.vy; p.life -= 0.02;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 6, 6);
            if(p.life <= 0) particles.splice(index, 1);
        });

        // Draw Ball
        ctx.fillStyle = "#78350f";
        ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.stroke(); // Laces

        // Logic
        if (state === 'aim') {
            arrow.angle += arrow.speed;
            if (arrow.angle > -0.8 || arrow.angle < -2.3) arrow.speed *= -1;
            
            // Draw Arrow
            ctx.save();
            ctx.translate(ball.x, ball.y);
            ctx.rotate(arrow.angle);
            ctx.fillStyle = "rgba(255,255,255,0.6)";
            ctx.fillRect(0, -5, 80, 10);
            ctx.restore();
        } 
        else if (state === 'power') {
            // Power Meter Animation
            power.level += power.increasing ? 3 : -3;
            if (power.level > 100) power.increasing = false;
            if (power.level < 0) power.increasing = true;
            
            // Draw Meter
            ctx.fillStyle = "black"; ctx.fillRect(540, 90, 30, 220);
            ctx.fillStyle = "red"; ctx.fillRect(545, 305 - power.level*2, 20, power.level*2);
        }
        else if (state === 'kick') {
            ball.x += Math.cos(arrow.angle) * (power.level * 0.18);
            ball.y += Math.sin(arrow.angle) * (power.level * 0.18);
            ball.r *= 0.98;

            if (ball.y < 50) {
                // Goal Detection
                const isGood = ball.x > 230 && ball.x < 360;
                message.text = isGood ? "IT'S GOOD!" : "NO GOOD!";
                message.color = isGood ? "#22c55e" : "#ef4444";
                message.alpha = 1;
                
                if(isGood) createConfetti();
                
                state = 'result';
                setTimeout(reset, 3000);
            }
        }

        // Draw Message (Fanfare)
        if (message.alpha > 0) {
            ctx.save();
            ctx.globalAlpha = message.alpha;
            ctx.fillStyle = message.color;
            ctx.font = "bold 60px Oswald";
            ctx.textAlign = "center";
            ctx.shadowColor = "black";
            ctx.shadowBlur = 10;
            ctx.fillText(message.text, 300, 200);
            ctx.restore();
            if(state === 'result') message.alpha -= 0.005; // Fade out slowly
        }

        requestAnimationFrame(loop);
    }

    function reset() {
        ball = { x: 300, y: 350, r: 12 };
        state = 'aim';
        power.level = 0;
        message.alpha = 0;
    }

    // Input Handling
    canvas.addEventListener('mousedown', () => {
        if (state === 'aim') state = 'power';
        else if (state === 'power') state = 'kick';
    });
    
    // Start
    loop();
}