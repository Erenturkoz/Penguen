// src/game/enemyAI.js
function updateEnemies(room) {
    const directions = [
        { dir: 'UP', dx: 0, dy: -1 },
        { dir: 'DOWN', dx: 0, dy: 1 },
        { dir: 'LEFT', dx: -1, dy: 0 },
        { dir: 'RIGHT', dx: 1, dy: 0 }
    ];

    room.enemies.forEach(enemy => {
        // Gidilebilecek geçerli yolları bul (Duvar 1 ve Kapı 3 harici)
        const validMoves = directions.filter(m => {
            const nx = enemy.x + m.dx;
            const ny = enemy.y + m.dy;
            return ny >= 0 && ny < room.maze.length && nx >= 0 && nx < room.maze[0].length &&
                room.maze[ny][nx] !== 1 && room.maze[ny][nx] !== 3;
        });

        if (validMoves.length > 0) {
            // Mevcut yönde ilerleyebiliyor mu?
            const canMoveForward = validMoves.some(m => m.dir === enemy.direction);
            // Yol ayrımında mı? (Geri dönme hariç birden fazla seçenek varsa)
            const isIntersection = validMoves.length > 2;

            if (!canMoveForward || isIntersection) {
                // Rastgele yeni bir yön seç
                const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
                enemy.direction = randomMove.dir;
                enemy.x += randomMove.dx;
                enemy.y += randomMove.dy;
            } else {
                // Aynı yönde gitmeye devam et
                const forwardMove = validMoves.find(m => m.dir === enemy.direction);
                enemy.x += forwardMove.dx;
                enemy.y += forwardMove.dy;
            }
        }

        // Oyuncularla Çarpışma Kontrolü!
        Object.values(room.players).forEach(player => {
            if (player.x === enemy.x && player.y === enemy.y) {
                // Yakalandı! Puanını düşür ve başlangıç noktasına ışınla
                player.score = Math.max(0, player.score - 50);
                if (player.id === 'p1') { player.x = 1; player.y = 1; }
                if (player.id === 'p2') { player.x = 19; player.y = 19; } // 21x21 harita için
            }
        });
    });
}

module.exports = { updateEnemies };