//canvas and context
let canvas = document.getElementById("gameCanvas");
let ctx = canvas.getContext("2d");

// grid settings
let tileSize = 40;
let tileCount = 12;
let [dirUp, dirDown, dirLeft, dirRight] = ["up", "down", "left", "right"];
let [keyUp, keyDown, keyLeft, keyRight] = ["arrowup", "arrowdown", "arrowleft", "arrowright"];

// game state
let snakePos = [{ x: 5, y: 5 }];
let currentDir = null;
let nextDir = null;
let isGameStarted = false;
let isMoveStarted = false;

let score = 0; 
//score
let username = ""; 
//username

let lastTime=0; 
//timer
let moveInterval = 240; 
//speed

let foodAllImageList = [ 
    { src: "image/bishop.png", score: 3 },
    { src: "image/rook.png", score: 5 },
    { src: "image/pawn.png", score: 1 },
    { src: "image/knight.png", score: 3 },
    { src: "image/queen.png", score: 9 }
];


//load food images
let foodList = []; 
for (let item of foodAllImageList) {
    const img = new Image();
    img.src = item.src;
    foodList.push({ img: img, score: item.score });
}

// active food object
let currentFood = {
    pos: {x:0, y:0},
    img: new Image(),
    score: 0
};

//init the game
initGame();

document.getElementById("startForm").addEventListener("submit", (e) => {
    e.preventDefault();
    
    username = document.getElementById("usernameInput").value.trim();
    if (username === "") return;

    document.getElementById("startScreen").style.display = "none";
    document.getElementById("gameCanvas").style.display = "block";
    document.getElementById("scoreDisplay").style.display = "block";

    setScore(score);
    isGameStarted = true;
});

//handle the input keys
window.addEventListener("keydown", (e) => {
    let key = e.key.toLowerCase();
    if(isGameStarted){
        console.log("Key pressed: " + key);
        if(!isMoveStarted) isMoveStarted = true;
        if(key === keyUp && currentDir !== dirDown) {
            nextDir = dirUp;
        }else if(key === keyDown && currentDir !== dirUp) {
            nextDir = dirDown;
        }else if(key === keyLeft && currentDir !== dirRight) {
            nextDir = dirLeft;
        }else if(key === keyRight && currentDir !== dirLeft) {
            nextDir = dirRight;
        }else{
            console.log("invalid key or direction");
        }
    }
});

//main game loop
function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    if (timestamp - lastTime > moveInterval) {
        update();
        lastTime = timestamp;
    }

    //draw the game
    draw();
    
    //continue to loop
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

// random food positioning
function randomFood() {
    let pos;
    //make sure food is not on snake
    let invalid = true;
    while (invalid) {
        pos = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        invalid = snakePos.some(s => s.x === pos.x && s.y === pos.y);
    }
    return pos;
}

// random img loading
function loadFoodImage() {
    let index = Math.floor(Math.random() * foodList.length);
    const entry = foodList[index];
    currentFood.pos = randomFood();
    currentFood.img = entry.img; 
    currentFood.score = entry.score;
}

// init the game
function initGame(){
    snakePos = [{ x: 5, y: 5 }];
    currentDir = null;
    nextDir = null;
    isMoveStarted = false;
    score = 0;

    setScore(score);
    loadFoodImage();
}

function setScore(newScore){
    let msgData = "Hello: "+username + ", Your score: " + newScore;
    document.getElementById("scoreDisplay").textContent = msgData;
}

//update v.
function update() {
    //set directions
    if (!isGameStarted || !isMoveStarted) return;
    if (nextDir) currentDir = nextDir;

    //calculate the position
    let tempSnakeHd = { x: snakePos[0].x, y: snakePos[0].y };
    if (currentDir === dirUp) tempSnakeHd.y--;
    else if (currentDir === dirDown) tempSnakeHd.y++;
    else if (currentDir === dirLeft) tempSnakeHd.x--;
    else if (currentDir === dirRight) tempSnakeHd.x++;

    console.log(`new Pos: x=${tempSnakeHd.x}, y=${tempSnakeHd.y}, dir=${currentDir}`);

    //wall collisions
    if (tempSnakeHd.x < 0 || tempSnakeHd.x >= tileCount 
        || tempSnakeHd.y < 0 || tempSnakeHd.y >= tileCount) {
        resetGame();
        return;
    }

    //self collisions
    if (snakePos.some(part => part.x === tempSnakeHd.x && part.y === tempSnakeHd.y)) {
        resetGame();
        return;
    }

    //move snake
    snakePos.unshift(tempSnakeHd);

    if (tempSnakeHd.x === currentFood.pos.x && tempSnakeHd.y === currentFood.pos.y) {
        //if eat food
        score += currentFood.score;
        setScore(score);
        loadFoodImage();
    } else {
        snakePos.pop(); //remove tail
    }

}

//draw
function draw() {
    drawBoard();  
    //board
    drawFood(); 
    //food
    drawSnake(); 
    //snake
}

function drawBoard(){
    // draw board
    for (let y = 0; y < tileCount; y++) {
        for (let x = 0; x < tileCount; x++) {
            ctx.fillStyle = (x + y) % 2 === 0 ? "#117114ff" : "#41c245ff";
            ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        }
    }
}

function drawFood(){
    // draw food image
    ctx.drawImage(
        currentFood.img, currentFood.pos.x * tileSize, currentFood.pos.y * tileSize,
        tileSize, tileSize
    );
}


function drawSnake(){
    // draw snake
    ctx.fillStyle = "white";
    for (let part of snakePos) {
        ctx.fillRect( part.x * tileSize, part.y * tileSize, tileSize, tileSize);
    }
    //draw eyes
    if (currentDir) {
        drawEyes();
    }
}


//draw eyes
function drawEyes() {
    let eyeOffset = 5;

    //get the position
    let currPos = snakePos[0];
    ctx.fillStyle = "black";

    let leftEye = { x: currPos.x * tileSize, y: currPos.y * tileSize };
    let rightEye = { x: currPos.x * tileSize, y: currPos.y * tileSize };

    if (currentDir === dirUp) {
        leftEye.x += eyeOffset; 
        leftEye.y += eyeOffset;
        rightEye.x += tileSize - 10; 
        rightEye.y += eyeOffset;
    } else if (currentDir === dirDown) {
        leftEye.x += eyeOffset; 
        leftEye.y += tileSize - 10;
        rightEye.x += tileSize - 10; 
        rightEye.y += tileSize - 10;
    } else if (currentDir === dirLeft) {
        leftEye.x += eyeOffset; 
        leftEye.y += eyeOffset;
        rightEye.x += eyeOffset; 
        rightEye.y += tileSize - 10;
    } else if (currentDir === dirRight) {
        leftEye.x += tileSize - 10; 
        leftEye.y += eyeOffset;
        rightEye.x += tileSize - 10; 
        rightEye.y += tileSize - 10;
    }

    ctx.fillRect(leftEye.x, leftEye.y, eyeOffset, eyeOffset);
    ctx.fillRect(rightEye.x, rightEye.y, eyeOffset, eyeOffset);
}

//reset game
function resetGame() {
    alert(username + ", you lose, try harder next time! You scored: " + score);
    initGame();
}