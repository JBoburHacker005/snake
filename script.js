// O'yin konfiguratsiyasi
const GRID_SIZE = 20;
const CELL_SIZE = 100 / GRID_SIZE; // foizda

// O'yin holati
let gameState = {
    snake: [{ x: 10, y: 10 }],
    direction: { x: 1, y: 0 },
    nextDirection: { x: 1, y: 0 },
    food: { x: 15, y: 15 },
    score: 0,
    highScore: localStorage.getItem('snakeHighScore') || 0,
    isRunning: false,
    isPaused: false,
    gameLoop: null
};

// DOM elementlar
const gameBoard = document.getElementById('gameBoard');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const restartBtn = document.getElementById('restartBtn');
const gameOverModal = document.getElementById('gameOverModal');
const finalScoreElement = document.getElementById('finalScore');
const mobileBtns = document.querySelectorAll('.mobile-btn');

// O'yinni boshlash
function initGame() {
    gameState.snake = [{ x: 10, y: 10 }];
    gameState.direction = { x: 1, y: 0 };
    gameState.nextDirection = { x: 1, y: 0 };
    gameState.score = 0;
    gameState.isRunning = false;
    gameState.isPaused = false;
    
    generateFood();
    updateScore();
    render();
}

// O'yin maydonini render qilish
function render() {
    gameBoard.innerHTML = '';
    
    // Ilon tanasini render qilish
    gameState.snake.forEach((segment, index) => {
        const cell = createCell(segment.x, segment.y);
        if (index === 0) {
            cell.classList.add('snake-head');
        } else {
            cell.classList.add('snake');
        }
        gameBoard.appendChild(cell);
    });
    
    // Ovqatni render qilish
    const foodCell = createCell(gameState.food.x, gameState.food.y);
    foodCell.classList.add('food');
    gameBoard.appendChild(foodCell);
}

// 3D cell yaratish
function createCell(x, y) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.style.width = `${CELL_SIZE}%`;
    cell.style.height = `${CELL_SIZE}%`;
    cell.style.left = `${x * CELL_SIZE}%`;
    cell.style.top = `${y * CELL_SIZE}%`;
    
    // 3D effekt uchun transform
    const depth = Math.random() * 5 + 5;
    cell.style.transform = `translateZ(${depth}px)`;
    
    return cell;
}

// Ovqat yaratish
function generateFood() {
    let newFood;
    let attempts = 0;
    let isValid = false;
    
    do {
        newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
        attempts++;
        
        // Tekshirishlar
        const onSnake = gameState.snake.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        );
        
        isValid = !onSnake;
        
    } while (!isValid && attempts < 200);
    
    // Agar 200 marta urinishdan keyin ham joy topilmasa, bo'sh joy qidiramiz
    if (!isValid) {
        for (let x = 0; x < GRID_SIZE; x++) {
            for (let y = 0; y < GRID_SIZE; y++) {
                const onSnake = gameState.snake.some(segment => 
                    segment.x === x && segment.y === y
                );
                
                if (!onSnake) {
                    gameState.food = { x, y };
                    return;
                }
            }
        }
    } else {
        gameState.food = newFood;
    }
}

// Harakat
function moveSnake() {
    gameState.direction = { ...gameState.nextDirection };
    
    const head = { ...gameState.snake[0] };
    head.x += gameState.direction.x;
    head.y += gameState.direction.y;
    
    // Devor bilan to'qnashuv
    if (head.x < 0 || head.x >= GRID_SIZE || 
        head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    // O'z tanasi bilan to'qnashuv (yangi bosh eski tanaga tegmasligi kerak)
    if (gameState.snake.some(segment => 
        segment.x === head.x && segment.y === head.y
    )) {
        gameOver();
        return;
    }
    
    gameState.snake.unshift(head);
    
    // Ovqatni yeyish
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        gameState.score += 10;
        updateScore();
        generateFood();
        
        // 3D effekt - o'yin maydonini aylantirish
        animateBoard();
    } else {
        gameState.snake.pop();
    }
    
    render();
}

// O'yin maydonini animatsiya qilish
function animateBoard() {
    gameBoard.style.transition = 'transform 0.3s ease';
    gameBoard.style.transform = 'rotateX(10deg) rotateY(-10deg) scale(1.05)';
    
    setTimeout(() => {
        gameBoard.style.transform = 'rotateX(5deg) rotateY(-5deg) scale(1)';
    }, 300);
}

// Ball yangilash
function updateScore() {
    scoreElement.textContent = gameState.score;
    highScoreElement.textContent = gameState.highScore;
    
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('snakeHighScore', gameState.highScore);
        highScoreElement.textContent = gameState.highScore;
    }
}

// Yo'nalish o'zgartirish
function changeDirection(newDirection) {
    // Teskari yo'nalishga o'tishni oldini olish
    if (gameState.direction.x === -newDirection.x && 
        gameState.direction.y === -newDirection.y) {
        return;
    }
    
    gameState.nextDirection = newDirection;
}

// O'yin tugadi
function gameOver() {
    if (!gameState.isRunning) return; // Ikki marta chaqirilishining oldini olish
    
    gameState.isRunning = false;
    if (gameState.gameLoop) {
        clearInterval(gameState.gameLoop);
        gameState.gameLoop = null;
    }
    
    finalScoreElement.textContent = gameState.score;
    gameOverModal.classList.add('show');
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

// O'yinni boshlash
function startGame() {
    if (gameState.isRunning) return;
    
    // Eski intervalni tozalash
    if (gameState.gameLoop) {
        clearInterval(gameState.gameLoop);
    }
    
    gameState.isRunning = true;
    gameState.isPaused = false;
    
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    gameOverModal.classList.remove('show');
    
    gameState.gameLoop = setInterval(() => {
        if (gameState.isRunning && !gameState.isPaused) {
            moveSnake();
        }
    }, 150);
}

// Pauza
function pauseGame() {
    if (!gameState.isRunning) return;
    
    gameState.isPaused = !gameState.isPaused;
    pauseBtn.textContent = gameState.isPaused ? 'Davom Ettirish' : 'Pauza';
}

// Qayta boshlash
function resetGame() {
    if (gameState.gameLoop) {
        clearInterval(gameState.gameLoop);
        gameState.gameLoop = null;
    }
    initGame();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = 'Pauza';
    gameOverModal.classList.remove('show');
}

// Klaviatura boshqaruvi
document.addEventListener('keydown', (e) => {
    if (!gameState.isRunning && e.key !== 'Enter') return;
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            changeDirection({ x: 0, y: -1 });
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            changeDirection({ x: 0, y: 1 });
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            changeDirection({ x: -1, y: 0 });
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            changeDirection({ x: 1, y: 0 });
            break;
        case ' ':
            e.preventDefault();
            if (gameState.isRunning) {
                pauseGame();
            }
            break;
    }
});

// Mobil boshqaruv tugmalari
mobileBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (!gameState.isRunning) return;
        
        const direction = btn.dataset.direction;
        switch(direction) {
            case 'up':
                changeDirection({ x: 0, y: -1 });
                break;
            case 'down':
                changeDirection({ x: 0, y: 1 });
                break;
            case 'left':
                changeDirection({ x: -1, y: 0 });
                break;
            case 'right':
                changeDirection({ x: 1, y: 0 });
                break;
        }
    });
});

// Tugmalar
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
restartBtn.addEventListener('click', () => {
    gameOverModal.classList.remove('show');
    resetGame();
    startGame();
});

// 3D effektlar - o'yin maydonini dinamik aylantirish
let mouseX = 0;
let mouseY = 0;

gameBoard.addEventListener('mousemove', (e) => {
    const rect = gameBoard.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    mouseX = (e.clientX - centerX) / (rect.width / 2);
    mouseY = (e.clientY - centerY) / (rect.height / 2);
    
    const rotateX = -mouseY * 10 + 5;
    const rotateY = mouseX * 10 - 5;
    
    gameBoard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
});

gameBoard.addEventListener('mouseleave', () => {
    gameBoard.style.transform = 'rotateX(5deg) rotateY(-5deg)';
});

// Touch boshqaruvi (mobil uchun)
let touchStartX = 0;
let touchStartY = 0;

gameBoard.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

gameBoard.addEventListener('touchend', (e) => {
    if (!gameState.isRunning) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;
    
    if (Math.abs(diffX) > Math.abs(diffY)) {
        // Gorizontal harakat
        if (diffX > 30) {
            changeDirection({ x: 1, y: 0 }); // O'ng
        } else if (diffX < -30) {
            changeDirection({ x: -1, y: 0 }); // Chap
        }
    } else {
        // Vertikal harakat
        if (diffY > 30) {
            changeDirection({ x: 0, y: 1 }); // Pastga
        } else if (diffY < -30) {
            changeDirection({ x: 0, y: -1 }); // Yuqoriga
        }
    }
});

// O'yinni boshlang'ich holatga keltirish
initGame();

// O'yin maydonini dinamik o'lchamlash
function resizeBoard() {
    const container = gameBoard.parentElement;
    const containerWidth = container.offsetWidth;
    gameBoard.style.width = `${containerWidth}px`;
    gameBoard.style.height = `${containerWidth}px`;
}

window.addEventListener('resize', resizeBoard);
resizeBoard();

