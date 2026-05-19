// src/game/maze.js
function generateMaze(width = 21, height = 21, level = 1) {
    let maze = Array(height).fill().map(() => Array(width).fill(1));
    const dirs = [[0, -2], [0, 2], [-2, 0], [2, 0]];

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function carve(x, y) {
        maze[y][x] = 0;
        const shuffledDirs = shuffle([...dirs]);
        for (let [dx, dy] of shuffledDirs) {
            let nx = x + dx, ny = y + dy;
            if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1 && maze[ny][nx] === 1) {
                maze[y + dy / 2][x + dx / 2] = 0;
                carve(nx, ny);
            }
        }
    }
    carve(1, 1);

    // DUVAR ZORLUĞU: Seviye arttıkça daha az duvar yıkılır, labirent zorlaşır.
    // Seviye 1'de %35 duvar yıkılırken, Seviye 10'da sadece %10 duvar yıkılır.
    const wallDestroyChance = Math.max(0.10, 0.35 - (level * 0.025));
    for (let y = 2; y < height - 2; y++) {
        for (let x = 2; x < width - 2; x++) {
            if (maze[y][x] === 1 && Math.random() < wallDestroyChance) {
                maze[y][x] = 0;
            }
        }
    }

    // MERKEZ ODA (3x3)
    for (let y = 9; y <= 11; y++) {
        for (let x = 9; x <= 11; x++) {
            if (x === 9 || x === 11 || y === 9 || y === 11) {
                maze[y][x] = 1;
            } else {
                maze[y][x] = 0;
            }
        }
    }

    // GARANTİ ÇEMBER
    for (let i = 8; i <= 12; i++) {
        maze[8][i] = 0; maze[12][i] = 0; maze[i][8] = 0; maze[i][12] = 0;
    }

    maze[9][10] = 3; maze[11][10] = 3;

    // ALTIN SIKLIĞI: Seviye arttıkça altın sayısı da tatlı bir şekilde artsın
    const coinChance = 0.10 + (level * 0.015);
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            if (maze[y][x] === 0 && (x < 8 || x > 12 || y < 8 || y > 12)) {
                if (Math.random() < coinChance) {
                    maze[y][x] = 2;
                }
            }
        }
    }

    maze[1][1] = 0;
    maze[height - 2][width - 2] = 0;

    function placePowerUp(itemCode) {
        let placed = false;
        while (!placed) {
            let x = Math.floor(Math.random() * width);
            let y = Math.floor(Math.random() * height);
            // Sadece boş yollara ve merkez oda dışına koy
            if (maze[y][x] === 0 && (x < 8 || x > 12 || y < 8 || y > 12)) {
                // Başlangıç noktalarına denk gelmesin
                if (!(x === 1 && y === 1) && !(x === width - 2 && y === height - 2)) {
                    maze[y][x] = itemCode;
                    placed = true;
                }
            }
        }
    }
    placePowerUp(4); // 4 = Kar Tanesi ❄️
    placePowerUp(5);

    return maze;
}

module.exports = { generateMaze };