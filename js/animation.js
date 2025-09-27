
// animation.js - Handles smooth animations for player movement

// queue to prevent overlapping animations
let animationInProgress = false;

/**
 * Animate player movement through blocks
 * dx, dy, dz: direction per step (unit block)
 * steps: number of blocks to move
 * speed: time per block in milliseconds (defines velocity)
 */

export function animateMove(dx, dy, dz, totalSteps, delay = 100) {
    let step = 0;
    function moveStep() {
        if (step >= totalSteps) return;

        // movement logic here...
        player.x += dx;
        player.y += dy;
        player.z += dz;

        // redraw & update camera
        updateCamera();
        draw();

        step++;
        setTimeout(moveStep, delay); // control animation speed
    }
    moveStep();
}

/**
 * Camera logic - tracks player
 */
export function updateCamera() {
    let playerScreenX = player.x - camera.x;
    let playerScreenY = player.y - camera.y;

    if (playerScreenX < 0) camera.x = player.x;
    if (playerScreenX >= cols) camera.x = player.x - (cols - 1);
    if (playerScreenY < 0) camera.y = player.y;
    if (playerScreenY >= rows) camera.y = player.y - (rows - 1);
}

/**
 * Optional animation for effects like rocks breaking
 */
export function animateEffect(callback, duration = 500) {
    let start = null;
    function step(timestamp) {
        if (!start) start = timestamp;
        let progress = (timestamp - start) / duration;
        if (progress >= 1) {
            callback(1); // final state
        } else {
            callback(progress);
            requestAnimationFrame(step);
        }
    }
    requestAnimationFrame(step);
}
