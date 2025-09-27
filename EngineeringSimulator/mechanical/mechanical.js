// mechanical.js - Handles force and displacement input, and rock breaking

let forceValue = 0;           // Last applied force
const forceThreshold = 2000;  // Force required to break 1 rock
let displacementBlocks = 0;   // Blocks to move on next arrow key press
let displacementMeters = 0;   // Exact meters for deduction
let inputActive = false;      // Is the input currently open?
let playerVelocity = 0; // meters per second

// Get the input element
const forceInput = document.getElementById('forceInput');

// ------------------ Force ------------------
function processForceInput(input) {
    let match =  input.match(/([\d.]+)kg\*([\d.]+)m\/([\d.]+)s\^2/);    if (!match) {
        alert("Invalid force format! Use: 2kg*1000m/1s");
        return false;
    }

    let kgUsed = parseFloat(match[1]);
    let mUsed = parseFloat(match[2]);
    let sUsed = parseFloat(match[3]);

    if (sUsed === 0) {
        alert("Time cannot be zero!");
        return false;
    }

    if (
        kgUsed > playerAttributes.mass ||
        mUsed > playerAttributes.length ||
        sUsed > playerAttributes.time
    ) {
        alert("Not enough player attributes!");
        return false;
    }

    // Correct Physics: Force = mass * distance / time^2
    forceValue = (kgUsed * mUsed) / (sUsed * sUsed);

    // Deduct attributes immediately for force
    playerAttributes.mass -= kgUsed;
    playerAttributes.length -= mUsed;
    playerAttributes.time -= sUsed;

    updateStats();
    return true;
}

// ------------------ Displacement ------------------
function processDisplacementInput(input) {
    let match = input.match(/([\d.]+)m/); // matches "100m"
    if (!match) {
        alert("Invalid displacement format! Use: 100m");
        return false;
    }

    let meters = parseFloat(match[1]);

    // Convert meters to blocks (1 block = 50m)
    displacementBlocks = Math.max(1, Math.floor(meters / 50));
    displacementMeters = meters;

    return true;
}

// ------------------ Enter Key Listener ------------------
document.addEventListener('keydown', (e) => {
    if (e.key === "Enter") {
        if (!inputActive) {
            forceInput.style.display = "block";
            forceInput.focus();
            inputActive = true;
        } else {
            let input = forceInput.value.trim();

            if (input.includes("kg*")) {
                processForceInput(input);
            } else if (input.includes("m")) {
                processDisplacementInput(input);
            } else {
                alert("Invalid input format!");
            }

            forceInput.value = '';
            forceInput.style.display = "none";
            inputActive = false;
        }
    }
});

// ------------------ Rock Breaking ------------------
function breakRocks(dx, dy, dz, blocksToCheck) {
    let rocksToBreak = Math.floor(forceValue / forceThreshold);
    if (rocksToBreak < 1) return 0;

    let rocksBroken = 0;
    let checkX = player.x;
    let checkY = player.y;
    let checkZ = player.z;

    let steps = blocksToCheck || 1; // if displacement, check multiple blocks

    while (rocksBroken < rocksToBreak && steps > 0) {
        checkX += dx;
        checkY += dy;
        checkZ += dz;
        let key = `${checkX},${checkY},${checkZ}`;

        // Always check world state first
        let tile = world.get(key) || generateTile(checkX, checkY, checkZ);

        if (tile.type === 'R') {
            world.set(key, { type: 'P' }); // break rock
            rocksBroken++;
        } else {
            break;
        }
        steps--;
    }

    forceValue -= rocksBroken * forceThreshold;
    return rocksBroken;
}

// ------------------ Public Movement Checker ------------------
function tryBreakRock(newX, newY, newZ, dx, dy, dz, blocksToCheck = 1) {
    let nextTileObj = generateTile(newX, newY, newZ);

    // Case 1: Rock
    if (nextTileObj.type === 'R') {
        let rocksBroken = breakRocks(dx, dy, dz, blocksToCheck);
        return rocksBroken >= 1; // move only if broke rock
    }

    // Case 2: Diamond
    if (nextTileObj.type === 'DIAMOND') {
        // If diamond is still covered in ice → block movement
        if (nextTileObj.ice) return false;

        // Diamond is exposed → allow player to step on it
        return true;
    }

    // Case 3: Everything else is free
    return true;
}


function collectDiamond(x, y, z) {
    let key = `${x},${y},${z}`;
    if (world.has(key) && world.get(key).type === 'D') {
        world.set(key, { type: 'P' }); // replace diamond with path
        playerAttributes.diamonds = (playerAttributes.diamonds || 0) + 1;
        updateStats();
        alert("You collected a diamond!");
    }
}



function processDisplacementInput(input) {
    let match = input.match(/([\d.]+)m\/([\d.]+)s/); // "100m/1s"
    if (!match) {
        alert("Invalid format! Use: 100m/1s");
        return false;
    }

    let meters = parseFloat(match[1]);
    let seconds = parseFloat(match[2]);
    if (seconds === 0) seconds = 0.001; // avoid division by zero

    playerVelocity = meters / seconds; // m/s

    // Convert meters to blocks for later movement
    displacementBlocks = Math.max(1, Math.floor(meters / 50));
    displacementMeters = meters;

    return true;
}


function movePlayerByVelocity(dx, dy, dz) {
    let metersToMove = playerVelocity;       // distance in meters
    let steps = Math.max(1, Math.floor(metersToMove / 50)); // 1 block = 50m

    for (let i = 0; i < steps; i++) {
        let newX = player.x + dx;
        let newY = player.y + dy;
        let newZ = player.z + dz;

        if (tryBreakRock(newX, newY, newZ, dx, dy, dz, 1)) {
            player.x = newX;
            player.y = newY;
            player.z = newZ;

            // Check for collectibles
            let tile = generateTile(player.x, player.y, player.z);
            if (tile.type === 'GOLD') { playerAttributes.Au++; world.set(`${player.x},${player.y},${player.z}`, { type: 'P' }); }
            if (tile.type === 'SILVER') { playerAttributes.Ag++; world.set(`${player.x},${player.y},${player.z}`, { type: 'P' }); }
            if (tile.type === 'DIAMOND' && !tile.ice) { playerAttributes.D++; world.set(`${player.x},${player.y},${player.z}`, { type: 'P' }); }
        } else {
            break; // blocked
        }
    }

    // Deduct displacement
    playerAttributes.length -= metersToMove;
    if (playerAttributes.length < 0) playerAttributes.length = 0;

    updateStats();
}
