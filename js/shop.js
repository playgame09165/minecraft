// imageplace.js - ONLY FOR SHOPS

let shops = [];        // shop images

const shopImg = new Image();
shopImg.src = 'images/shop.jpeg'; // shop image (2x2 tiles)

// Place a shop randomly on screen
function placeShopRandomly() {
    let maxCols = Math.floor(canvas.width / tileSize) - 2; // 2x2 tiles
    let maxRows = Math.floor(canvas.height / tileSize) - 2;

    let randX = camera.x + Math.floor(Math.random() * maxCols);
    let randY = camera.y + Math.floor(Math.random() * maxRows);

    shops.push({
        x: randX,
        y: randY,
        z: 0,
        width: 2,
        height: 2,
        img: shopImg
    });
}

// Draw all shops
function drawShops() {
    for (let shop of shops) {
        let screenX = (shop.x - camera.x) * tileSize;
        let screenY = (shop.y - camera.y) * tileSize;
        ctx.drawImage(shop.img, screenX, screenY, shop.width * tileSize, shop.height * tileSize);
    }
}

// Check if player is trying to move onto a shop
function isPlayerAttemptingShop(dx, dy) {
    for (let shop of shops) {
        if (
            player.z === shop.z &&
            player.x + dx >= shop.x && player.x + dx < shop.x + shop.width &&
            player.y + dy >= shop.y && player.y + dy < shop.y + shop.height
        ) return shop;
    }
    return null;
}

// Open shop menu
function openShop(shop) {
    const menu = document.getElementById('shopMenu');
    const options = document.getElementById('shopOptions');
    menu.style.display = 'block';
    options.innerHTML = `
        <p>Buy Attributes:</p>
        <button onclick="buy('silver')">Buy 10% All (1 Silver)</button>
        <button onclick="buy('gold')">Buy 50% All (1 Gold)</button>
        <button onclick="buy('diamond')">Buy 100% All (1 Diamond)</button>
    `;
}

// Close shop menu
function closeShop() {
    document.getElementById('shopMenu').style.display = 'none';
}

// Buying logic
function buy(type) {
    let silver = playerAttributes.Ag;
    let gold = playerAttributes.Au;
    let diamond = playerAttributes.D;
    let maxHealth = 5;

    if (type === 'silver' && silver >= 1) {
        playerAttributes.Ag--;
        playerAttributes.length += 100000; 
        playerAttributes.mass += 2;
        playerAttributes.time += 100;
        playerAttributes.current += 1;
        playerAttributes.temperature += 30;
        playerAttributes.luminosity += 1;
        playerAttributes.substance += 1;
        playerAttributes.health = Math.min(playerAttributes.health + 1, maxHealth);
    } 
    else if (type === 'gold' && gold >= 1) {
        playerAttributes.Au--;
        playerAttributes.Ag = Math.max(playerAttributes.Ag - 20, 0);
        playerAttributes.length += 500000;
        playerAttributes.mass += 10;
        playerAttributes.time += 500;
        playerAttributes.current += 5;
        playerAttributes.temperature += 150;
        playerAttributes.luminosity += 5;
        playerAttributes.substance += 5;
        playerAttributes.health = Math.min(playerAttributes.health + 3, maxHealth);
    } 
    else if (type === 'diamond' && diamond >= 1) {
        playerAttributes.D--;
        playerAttributes.Au = Math.max(playerAttributes.Au - 10, 0);
        playerAttributes.Ag = Math.max(playerAttributes.Ag - 200, 0);
        playerAttributes.length = 1000000;
        playerAttributes.mass = 20;
        playerAttributes.time = 1000;
        playerAttributes.current = 10;
        playerAttributes.temperature = 300;
        playerAttributes.luminosity = 10;
        playerAttributes.substance = 10;
        playerAttributes.health = maxHealth;
    }

    updateStats();
}

// Listen for arrow keys: only open shop if moving into it
document.addEventListener('keydown', (e) => {
    let dx = 0, dy = 0;

    if (e.key === 'ArrowUp') dy = -1;
    else if (e.key === 'ArrowDown') dy = 1;
    else if (e.key === 'ArrowLeft') dx = -1;
    else if (e.key === 'ArrowRight') dx = 1;
    else return; // ignore other keys

    let shop = isPlayerAttemptingShop(dx, dy);
    if (shop) {
        openShop(shop);
    }
});

// Place multiple shops randomly
for (let i = 0; i < 3; i++) {
    placeShopRandomly();
}

// Redraw canvas after shop image is loaded
shopImg.onload = () => {
    draw(); // make sure main draw() calls drawShops()
};
