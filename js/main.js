const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Resize canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const tileSize = 50;
let rows = Math.floor(canvas.height / tileSize);
let cols = Math.floor(canvas.width / tileSize);

// Player coordinates in 3D
let player = { x: 0, y: 0, z: 0 };

// Camera coordinates in 2D plane
let camera = { x: 0, y: 0 };

// Player image
const playerImg = new Image();
playerImg.src = 'images/N.png';

// Mineral images
const goldImg = new Image(); goldImg.src = 'images/gold.jpeg';
const silverImg = new Image(); silverImg.src = 'images/silver.jpeg';
const diamondImg = new Image(); diamondImg.src = 'images/diamond.jpeg';

// Player attributes
let playerAttributes = {
    length: 1000000,
    mass: 20,
    time: 1000,
    current: 10,
    temperature: 300,
    luminosity: 10,
    substance: 10,
    Au: 10,
    Ag: 20,
    D: 2,
    health: 5
};

// F1 toggles attribute panel
document.addEventListener('keydown', (e) => {
    if (e.key === "F1") {
        e.preventDefault();
        const stats = document.getElementById('attributesPanel');
        if (stats.style.display === "none") {
            updateStats();
            stats.style.display = "block";
        } else {
            stats.style.display = "none";
        }
    }
});

function updateStats() {
    const stats = document.getElementById('attributesPanel');
    stats.innerHTML = `
        <h3>Player Attributes</h3>
        <div>m: ${playerAttributes.length}</div>
        <div>kg: ${playerAttributes.mass}</div>
        <div>s: ${playerAttributes.time}</div>
        <div>A: ${playerAttributes.current}</div>
        <div>K: ${playerAttributes.temperature}</div>
        <div>cd: ${playerAttributes.luminosity}</div>
        <div>mol: ${playerAttributes.substance}</div>
        <div>Au: ${playerAttributes.Au}</div>
        <div>Ag: ${playerAttributes.Ag}</div>
        <div>D: ${playerAttributes.D}</div>
        <div>❤️: ${playerAttributes.health}</div>
    `;
}

// 3D world map: key = "x,y,z", value = tile object
let world = new Map();

// Generate a tile for x,y,z
function generateTile(x, y, z) {

    
    
    let key = `${x},${y},${z}`;
    if (world.has(key)) return world.get(key);

    let tile = 'G';
    let variant = 'light';

    // Check neighbors to cluster rocks
    let neighbors = [
        `${x-1},${y},${z}`, `${x+1},${y},${z}`,
        `${x},${y-1},${z}`, `${x},${y+1},${z}`
    ];
    let rockNeighbor = neighbors.some(nKey => {
        let neighborTile = world.get(nKey);
        return neighborTile && neighborTile.type === 'R';
    });

    let rnd = Math.random();
    if (rockNeighbor) {
        if (rnd < 0.6) tile = 'R';
    } else {
        if (rnd < 0.07) tile = 'R';
    }

    if (tile !== 'R') {
        if (rnd < 0.15) tile = 'P';
        else if (rnd < 0.25) tile = 'W';
        else if (rnd < 0.28) tile = 'F';
        else if (rnd < 0.30) tile = 'GOLD';
        else if (rnd < 0.32) tile = 'SILVER';
        else if (rnd < 0.34) tile = 'DIAMOND';
        else tile = 'G';
    }

    if (tile === 'G') variant = Math.random() < 0.5 ? 'light' : 'dark';
let tileObj = { type: tile, variant: variant, ice: false };

// Add ice only on diamonds
if (tile === 'DIAMOND') tileObj.ice = true;

world.set(key, tileObj);
return tileObj;
}

// Draw rocks
function drawRock(x, y) {
    ctx.fillStyle = '#7d7d7d';
    ctx.fillRect(x, y, tileSize, tileSize);
    ctx.strokeStyle = '#666';
    ctx.beginPath();
    for (let i = 0; i < tileSize; i += 5) {
        ctx.moveTo(x + i, y);
        ctx.lineTo(x + (i % 10 === 0 ? 0 : tileSize/2), y + tileSize);
    }
    ctx.stroke();
}

// Draw fire
function drawFire(x, y) {
    let flicker = Math.random() * 10;
    ctx.fillStyle = `rgb(255,${150 + flicker},0)`;
    ctx.fillRect(x + 10, y + 10, tileSize - 20, tileSize - 20);
}

// Draw the current view
function draw() {

    rows = Math.floor(canvas.height / tileSize);
    cols = Math.floor(canvas.width / tileSize);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            let worldX = camera.x + col;
            let worldY = camera.y + row;
            let tile = generateTile(worldX, worldY, player.z);
            let x = col * tileSize;
            let y = row * tileSize;

            switch(tile.type) {
                case 'G':
                    ctx.fillStyle = tile.variant === 'light' ? '#a3d9a5' : '#7bb661';
                    ctx.fillRect(x, y, tileSize, tileSize);
                    break;
                case 'P':
                    ctx.fillStyle = '#b3724f';
                    ctx.fillRect(x, y, tileSize, tileSize);
                    break;
                case 'R':
                    drawRock(x, y);
                    break;
                case 'W':
                    ctx.fillStyle = '#3366cc';
                    ctx.fillRect(x, y, tileSize, tileSize);
                    ctx.strokeStyle = '#2244aa';
                    ctx.strokeRect(x, y, tileSize, tileSize);
                    break;
                case 'F':
                    drawFire(x, y);
                    break;
                case 'GOLD':
                    ctx.drawImage(goldImg, x + 5, y + 5, tileSize-10, tileSize-10);
                    break;
                case 'SILVER':
                    ctx.drawImage(silverImg, x + 5, y + 5, tileSize-10, tileSize-10);
                    break;
                case 'DIAMOND':
                    ctx.drawImage(diamondImg, x + 5, y + 5, tileSize-10, tileSize-10);
                    if(tile.ice) {
                        ctx.fillStyle = 'rgba(173, 216, 230, 0.5)'; // light blue overlay
                        ctx.fillRect(x, y, tileSize, tileSize);
                    }
                    break;
            }
            ctx.strokeStyle = 'black';
            ctx.strokeRect(x, y, tileSize, tileSize);
        }
    }
drawShops(); // after drawPlacedImages() and before drawing player

// Draw placed images (3x3, 2D)
// drawPlacedImages();

    // Draw player
    let playerScreenX = (player.x - camera.x) * tileSize;
    let playerScreenY = (player.y - camera.y) * tileSize;
    ctx.drawImage(playerImg, playerScreenX + 5, playerScreenY + 5, tileSize-10, tileSize-10);
}


// Movement in 3D (cannot jump over rocks)
// Movement in 3D
document.addEventListener('keydown', (e) => {
    if (playerAttributes.length <= 0) return; // stop if no length left

    let dx = 0, dy = 0, dz = 0;
    if (e.key === 'ArrowUp') dy = -1;
    if (e.key === 'ArrowDown') dy = 1;
    if (e.key === 'ArrowLeft') dx = -1;
    if (e.key === 'ArrowRight') dx = 1;
    if (e.key === 'PageUp') dz = 1;
    if (e.key === 'PageDown') dz = -1;


    
let steps;

// If input was given (displacementMeters > 0), use that
if (displacementMeters > 0) {
    steps = displacementMeters / 50;   // 1 step = 50m
} else {
    steps = 1;  // default move
}    // After using it once, reset back to default
console.log("Steps:", steps, "dispBlocks:", displacementBlocks, "dispMeters:", displacementMeters);


// ------------------ Movement ------------------
function movePlayer(dx, dy, dz, steps) {
    for (let i = 0; i < steps; i++) {
        let newX = player.x + dx;  
        let newY = player.y + dy;
        let newZ = player.z + dz;
 if (checkImageCollision(newX, newY, newZ)) {
    break; // stop movement into the image
}

        // tryBreakRock handles rocks, diamonds, ice
        if (tryBreakRock(newX, newY, newZ, dx, dy, dz, 1)) {
            player.x = newX;
            player.y = newY;
            player.z = newZ;

            // After moving, check for collectibles
            let tile = generateTile(player.x, player.y, player.z);

            if (tile.type === 'GOLD') {
                playerAttributes.Au++;
                world.set(`${player.x},${player.y},${player.z}`, { type: 'P', ice: false });
            }

            if (tile.type === 'SILVER') {
                playerAttributes.Ag++;
                world.set(`${player.x},${player.y},${player.z}`, { type: 'P', ice: false });
            }

            if (tile.type === 'DIAMOND' && !tile.ice) {
                playerAttributes.D++;
                world.set(`${player.x},${player.y},${player.z}`, { type: 'P', ice: false });
            }
        } else {
            // Blocked by rock or ice-covered diamond
            break; // stop movement
        }
    }
}


movePlayer(dx, dy, dz, steps);


// for (let i = 0; i < steps; i++) {
//     let newX = player.x + dx;  // dx, dy, dz are direction (unit step)
//     let newY = player.y + dy;
//     let newZ = player.z + dz;

//     if (tryBreakRock(newX, newY, newZ, 1)) {
//         player.x = newX;
//         player.y = newY;
//         player.z = newZ;
//     }

//     let tile = generateTile(player.x, player.y, player.z);
//     if (tile.type === 'GOLD') {
//         playerAttributes.Au++;
//         world.set(`${player.x},${player.y},${player.z}`, {type:'P', ice:false});
//     }
//     if (tile.type === 'SILVER') {
//         playerAttributes.Ag++;
//         world.set(`${player.x},${player.y},${player.z}`, {type:'P', ice:false});
//     }
//     if (tile.type === 'DIAMOND') {
//         if (!tile.ice) {
//             playerAttributes.D++;
//             world.set(`${player.x},${player.y},${player.z}`, {type:'P', ice:false});
//         } else {
//             break;
//         }
//     }
// }
console.log("After:", player.x, player.y);
    // Deduct distance once per full move
// Deduct distance once per full move

// Deduct distance once per full move
if (displacementMeters > 0) {
    playerAttributes.length -= displacementMeters;  
    displacementMeters = 0;   // reset so only one move uses it
} else {
    playerAttributes.length -= steps * 50;
}


if (playerAttributes.length < 0) {
    playerAttributes.length = 0;
}

// Reset displacement so it only applies once/
//displacementBlocks = 0;
//displacementMeters = 0;

    updateStats();

    let playerScreenX = player.x - camera.x;
    let playerScreenY = player.y - camera.y;
    if (playerScreenX < 0) camera.x = player.x;
    if (playerScreenX >= cols) camera.x = player.x - (cols - 1);
    if (playerScreenY < 0) camera.y = player.y;
    if (playerScreenY >= rows) camera.y = player.y - (rows - 1);

    draw();
});
playerImg.onload = draw;
