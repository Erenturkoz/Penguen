function generateMaze(width = 21, height = 21) {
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

    // Çıkmaz sokakları bul ve yık (Looping Maze)
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            if (maze[y][x] === 0) {
                let walls = [];
                if (maze[y - 1][x] === 1) walls.push([0, -1]);
                if (maze[y + 1][x] === 1) walls.push([0, 1]);
                if (maze[y][x - 1] === 1) walls.push([-1, 0]);
                if (maze[y][x + 1] === 1) walls.push([1, 0]);

                if (walls.length === 3) {
                    let w = walls[Math.floor(Math.random() * walls.length)];
                    let nx = x + w[0], ny = y + w[1];
                    if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1) {
                        maze[ny][nx] = 0;
                    }
                }
            }
        }
    }

    // Merkeze 3x3 boyutlarında Kilitli Ödül Odası İnşa Et (Merkez: 10,10)
    for (let y = 9; y <= 11; y++) {
        for (let x = 9; x <= 11; x++) {
            if (x === 9 || x === 11 || y === 9 || y === 11) {
                maze[y][x] = 1; // Odanın duvarları
            } else {
                maze[y][x] = 0; // Odanın içi
            }
        }
    }

    // Kilitli Kapılar (Değeri: 3)
    maze[9][10] = 3; // Üst kapı
    maze[11][10] = 3; // Alt kapı

    // BUG FIX: Kapıların tam önündeki hücreleri kesinlikle yol (0) yap ki kapanmasın.
    maze[8][10] = 0; // Üst kapının önü
    maze[12][10] = 0; // Alt kapının önü

    // Her yeri altınla doldur
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            // Sadece boş yolları altınla doldur, merkez odayı boş bırak
            if (maze[y][x] === 0 && (x < 9 || x > 11 || y < 9 || y > 11)) {
                maze[y][x] = 2;
            }
        }
    }

    // Başlangıç noktalarını boşalt
    maze[1][1] = 0;
    maze[height - 2][width - 2] = 0;

    return maze;
}

module.exports = { generateMaze };