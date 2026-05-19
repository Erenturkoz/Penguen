function updateEnemies(room) {

    if (room.isFrozen) return;

    const directions = [
        { dir: 'UP', dx: 0, dy: -1 },
        { dir: 'DOWN', dx: 0, dy: 1 },
        { dir: 'LEFT', dx: -1, dy: 0 },
        { dir: 'RIGHT', dx: 1, dy: 0 }
    ];

    room.enemies.forEach(enemy => {
        // Eski konumu aklımızda tutalım (Takas durumunu yakalamak için)
        const oldX = enemy.x;
        const oldY = enemy.y;

        const validMoves = directions.filter(m => {
            const nx = enemy.x + m.dx;
            const ny = enemy.y + m.dy;

            // AYI KISITLAMASI: Hedef kare merkez odanın (9-11 koordinatları) içindeyse gitme!
            const isCenterRoom = nx >= 9 && nx <= 11 && ny >= 9 && ny <= 11;

            return ny >= 0 && ny < room.maze.length && nx >= 0 && nx < room.maze[0].length &&
                room.maze[ny][nx] !== 1 && room.maze[ny][nx] !== 3 && !isCenterRoom;
        });

        if (validMoves.length > 0) {
            const canMoveForward = validMoves.some(m => m.dir === enemy.direction);
            const isIntersection = validMoves.length > 2;

            if (!canMoveForward || isIntersection) {
                const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
                enemy.direction = randomMove.dir;
                enemy.x += randomMove.dx;
                enemy.y += randomMove.dy;
            } else {
                const forwardMove = validMoves.find(m => m.dir === enemy.direction);
                enemy.x += forwardMove.dx;
                enemy.y += forwardMove.dy;
            }
        }

        // Oyuncularla Çarpışma Kontrolü (Bug Fix)
        Object.values(room.players).forEach(player => {
            if ((player.x === enemy.x && player.y === enemy.y) ||
                (player.x === oldX && player.y === oldY)) {

                // OYUNCU YENİLMEZ Mİ?
                if (room.invinciblePlayer === player.id) {
                    player.score += 100;
                    enemy.x = 10; enemy.y = 7; // Ayı ölür ve tekrar doğar
                } else {
                    // OYUNCU YAKALANDI
                    player.score = Math.max(0, player.score - 50);
                    if (player.id === 'p1') { player.x = 1; player.y = 1; }
                    if (player.id === 'p2') { player.x = 19; player.y = 19; }
                }
            }
        });
    });
}

module.exports = { updateEnemies };