const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');
const engineSound = document.getElementById('engineSound');
const crashSound = document.getElementById('crashSound');
const introSound = document.getElementById('introSound');

// Load player car image
const playerCarImg = new Image();
playerCarImg.src = 'player_car.png'; // Replace with your car image file
let playerCarLoaded = false;
playerCarImg.onload = () => {
    playerCarLoaded = true;
    playerCar.w = 40; // Adjust width based on image
    playerCar.h = 60; // Adjust height based on image
};

let playerCar = { x: canvas.width / 2 - 20, y: canvas.height - 60, w: 40, h: 60, speed: 5 };
let road = { y: 0, speed: 4 };
let obstacles = [];
let score = 0;
let gameState = 'stopped';
let breakdownTimer = 0;
let keys = { left: false, right: false };

document.addEventListener('DOMContentLoaded', () => {
    introSound.play();
});

startButton.addEventListener('click', () => {
    if (gameState !== 'playing') {
        resetGame();
        gameState = 'playing';
        startButton.textContent = 'Restart Race';
        engineSound.play();
        gameLoop();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') keys.left = true;
    if (e.key === 'ArrowRight') keys.right = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') keys.left = false;
    if (e.key === 'ArrowRight') keys.right = false;
    if (e.key === 'Enter' && gameState !== 'playing') {
        resetGame();
        gameState = 'playing';
        startButton.textContent = 'Restart Race';
        engineSound.play();
    }
});

function resetGame() {
    playerCar.x = canvas.width / 2 - 20;
    obstacles = [];
    score = 0;
    gameState = 'playing';
    breakdownTimer = 0;
    engineSound.currentTime = 0;
}

function gameLoop() {
    if (gameState !== 'playing') {
        if (gameState === 'gameover' || gameState === 'breakdown') {
            setTimeout(() => {
                alert(gameState === 'breakdown' ? 'LOL! Engine Failure! Try again?' : 'TROLLED! You Crashed! Play again?');
            }, 2000);
        }
        return;
    }

    // Update
    if (keys.left) playerCar.x -= playerCar.speed;
    if (keys.right) playerCar.x += playerCar.speed;
    playerCar.x = Math.max(50, Math.min(canvas.width - 50 - playerCar.w, playerCar.x));

    
    if (breakdownTimer > 300 && Math.random() < 0.02) {
        gameState = 'breakdown';
        engineSound.pause();
        crashSound.play();
        setTimeout(() => document.title = 'LOL! Engine Failure!', 0);
        setTimeout(() => document.title = 'Trick Racer 3000', 1000);
    }

    // Reduced obstacle spawn rate for easier gameplay
    if (Math.random() < 0.02) { // Changed from 0.05 to 0.02
        obstacles.push({
            x: Math.random() * (canvas.width - 100 - 30) + 50,
            y: -30,
            w: 30,
            h: 50,
            speed: road.speed + Math.random() * 2 + 1
        });
    }

    obstacles = obstacles.filter(obs => obs.y <= canvas.height);
    for (let obs of obstacles) {
        obs.y += obs.speed;
        if (playerCar.x < obs.x + obs.w && playerCar.x + playerCar.w > obs.x &&
            playerCar.y < obs.y + obs.h && playerCar.y + playerCar.h > obs.y) {
            gameState = 'gameover';
            engineSound.pause();
            crashSound.play();
            setTimeout(() => document.title = 'TROLLED! You Crashed!', 0);
            setTimeout(() => document.title = 'Trick Racer 3000', 2000);
        }
    }

    score += 0.1;

    // Draw
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#666';
    ctx.fillRect(50, road.y, canvas.width - 100, canvas.height * 2);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 10; i++) {
        ctx.fillRect(canvas.width / 2 - 10, (road.y + i * 100) % (canvas.height + 100) - 100, 20, 50);
    }
    road.y = (road.y + road.speed) % canvas.height;

    // Draw player car with image
    if (playerCarLoaded) {
        ctx.drawImage(playerCarImg, playerCar.x, playerCar.y, playerCar.w, playerCar.h);
    } else {
        ctx.fillStyle = '#f00'; // Fallback to red rectangle if image not loaded
        ctx.fillRect(playerCar.x, playerCar.y, playerCar.w, playerCar.h);
    }

    // Draw obstacles
    ctx.fillStyle = '#00f';
    for (let obs of obstacles) {
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
    }

    ctx.font = '24px Courier New';
    if (gameState === 'playing') {
        ctx.fillStyle = '#0f0';
        ctx.textAlign = 'left';
        ctx.fillText(`Score: ${Math.floor(score)}`, 10, 30);
    } else {
        ctx.fillStyle = '#f00';
        ctx.textAlign = 'center';
        ctx.fillText(gameState === 'breakdown' ? 'ENGINE FAILURE!' : 'CRASHED!', canvas.width / 2, canvas.height / 2);
        ctx.fillStyle = '#0f0';
        ctx.fillText('Press ENTER to retry', canvas.width / 2, canvas.height / 2 + 50);
    }

    requestAnimationFrame(gameLoop);
}