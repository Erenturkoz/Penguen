const { rooms } = require('../game/state');

module.exports = (io, socket) => {
    socket.on('move', (direction) => {
        let currentRoomCode = null;
        for (const code in rooms) {
            if (rooms[code].players[socket.id]) {
                currentRoomCode = code;
                break;
            }
        }

        if (!currentRoomCode || rooms[currentRoomCode].status !== 'playing') return;

        const room = rooms[currentRoomCode];
        const player = room.players[socket.id];
        let newX = player.x;
        let newY = player.y;

        if (direction === 'UP') newY -= 1;
        if (direction === 'DOWN') newY += 1;
        if (direction === 'LEFT') newX -= 1;
        if (direction === 'RIGHT') newX += 1;

        // Harita sınırları ve duvar kontrolü
        if (newY >= 0 && newY < room.maze.length && newX >= 0 && newX < room.maze[0].length) {
            let targetCell = room.maze[newY][newX];

            if (targetCell !== 1 && targetCell !== 3) {

                // BUG FIX: Oyuncu ayının üstüne yürüdü mü?
                const hitEnemy = room.enemies.some(e => e.x === newX && e.y === newY);
                if (hitEnemy) {
                    player.score = Math.max(0, player.score - 50);
                    if (player.id === 'p1') { player.x = 1; player.y = 1; }
                    if (player.id === 'p2') { player.x = 19; player.y = 19; } // 21x21 harita başlangıcı

                    io.to(currentRoomCode).emit('gameStateUpdate', room);
                    return; // Hareketi iptal et ve fonksiyonu bitir
                }

                // Ayı yoksa normal şekilde ilerle
                player.x = newX;
                player.y = newY;

                // Altın toplama
                if (targetCell === 2) {
                    room.maze[newY][newX] = 0;
                    player.score += 10;
                    room.totalCoins--;

                    if (room.totalCoins === 0) {
                        for (let y = 0; y < room.maze.length; y++) {
                            for (let x = 0; x < room.maze[y].length; x++) {
                                if (room.maze[y][x] === 3) room.maze[y][x] = 0;
                            }
                        }
                        io.to(currentRoomCode).emit('doorsUnlocked', 'Merkez Açıldı!');
                    }
                }

                // io.to(currentRoomCode).emit('gameStateUpdate', room);

                // KAZANMA KONTROLÜ (İki penguen de ortada mı?)
                const p1 = Object.values(room.players).find(p => p.id === 'p1');
                const p2 = Object.values(room.players).find(p => p.id === 'p2');

                // Merkez oda koordinatları: X ekseni 9-11 arası, Y ekseni 9-11 arası
                const isP1InCenter = p1.x >= 9 && p1.x <= 11 && p1.y >= 9 && p1.y <= 11;
                const isP2InCenter = p2.x >= 9 && p2.x <= 11 && p2.y >= 9 && p2.y <= 11;

                // Eğer altınlar bittiyse VE iki oyuncu da içerideyse
                if (room.totalCoins === 0 && isP1InCenter && isP2InCenter) {
                    room.status = 'finished'; // Sunucu döngüsü ayıları durdurur
                    io.to(currentRoomCode).emit('gameOver', 'Büyük Kavuşma!');
                } else {
                    io.to(currentRoomCode).emit('gameStateUpdate', room);
                }
            }
        }
    });
};