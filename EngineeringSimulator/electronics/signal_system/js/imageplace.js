let placedImages = [];

const bigImg = new Image();
bigImg.src = 'images/shop.jpeg';

function placeImage(x, y, z) {
    placedImages.push({
        x: x,
        y: y,
        z: z,
        width: 3,
        height: 3,
        img: bigImg
    });
}

// Draw function
function drawPlacedImages() {
    for (let obj of placedImages) {
        let screenX = (obj.x - camera.x) * tileSize;
        let screenY = (obj.y - camera.y) * tileSize;
        ctx.drawImage(obj.img, screenX, screenY, obj.width * tileSize, obj.height * tileSize);
    }
}

// Collision check
function checkImageCollision(newX, newY, newZ) {
    for (let obj of placedImages) {
        if (newZ !== obj.z) continue;
        if (
            newX >= obj.x && newX < obj.x + obj.width &&
            newY >= obj.y && newY < obj.y + obj.height
        ) return true;
    }
    return false;
}

// ✅ Place the image randomly within the visible canvas
function placeImageRandomly() {
    let maxCols = Math.floor(canvas.width / tileSize) - 3; // leave space for image width
    let maxRows = Math.floor(canvas.height / tileSize) - 3; // leave space for image height

    let randX = camera.x + Math.floor(Math.random() * maxCols);
    let randY = camera.y + Math.floor(Math.random() * maxRows);

    placeImage(randX, randY, 0);
}

// Example: place one random image
placeImageRandomly();
