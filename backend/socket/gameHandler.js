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

                const hitEnemy = room.enemies.find(e => e.x === newX && e.y === newY);
                if (hitEnemy) {
                    // EĞER OYUNCU YENİLMEZSE (Sihirli Balık)
                    if (room.invinciblePlayer === player.id) {
                        player.score += 100; // Ayı yeme puanı
                        hitEnemy.x = 10; hitEnemy.y = 7; // Ayıyı merkezin dışına postala (Respawn)
                        io.to(currentRoomCode).emit('powerupActivated', 'Bir ayıyı yedin! +100 Puan!');
                    } else {
                        // NORMAL ÇARPIŞMA (Yakalandı)
                        player.score = Math.max(0, player.score - 50);
                        if (player.id === 'p1') { player.x = 1; player.y = 1; }
                        if (player.id === 'p2') { player.x = 19; player.y = 19; }
                        io.to(currentRoomCode).emit('gameStateUpdate', room);
                        return;
                    }
                }

                // Ayı yoksa veya ayıyı yediysen normal şekilde ilerle
                player.x = newX;
                player.y = newY;

                // --- GÜÇLENDİRİCİLERİ TOPLAMA ---
                if (targetCell === 4) { // Kar Tanesi ❄️
                    room.maze[newY][newX] = 0;
                    room.isFrozen = true;
                    io.to(currentRoomCode).emit('powerupActivated', '❄️ Ayılar 5 saniye dondu!');
                    setTimeout(() => { room.isFrozen = false; }, 5000);
                }

                if (targetCell === 5) { // Sihirli Balık 🐟
                    room.maze[newY][newX] = 0;
                    room.invinciblePlayer = player.id;
                    io.to(currentRoomCode).emit('powerupActivated', '🐟 YENİLMEZSİN! Ayıları ye!');
                    setTimeout(() => { room.invinciblePlayer = null; }, 7000);
                }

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
                    if (room.level >= 10) {
                        // 10. Seviye bittiyse oyun tamamen biter
                        room.status = 'finished';
                        io.to(currentRoomCode).emit('gameOver', room);
                    } else {
                        // Diğer seviyelerde ara geçiş ekranı açılır
                        room.status = 'level_completed';
                        // Oyuncuların sonraki seviye için hazır olma durumlarını sıfırla
                        Object.values(room.players).forEach(p => p.isLevelReady = false);
                        io.to(currentRoomCode).emit('levelCompleted', room);
                    }
                } else {
                    io.to(currentRoomCode).emit('gameStateUpdate', room);
                }
            }
        }
    });
};