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

        if (newY >= 0 && newY < room.maze.length && newX >= 0 && newX < room.maze[0].length) {
            let targetCell = room.maze[newY][newX];

            // 1 (Duvar) ve 3 (Kilitli Kapı) geçilemez
            if (targetCell !== 1 && targetCell !== 3) {
                player.x = newX;
                player.y = newY;

                // Altın toplama
                if (targetCell === 2) {
                    room.maze[newY][newX] = 0;
                    player.score += 10;
                    room.totalCoins--;

                    // BÜYÜK AN: Bütün altınlar bitti mi?
                    if (room.totalCoins === 0) {
                        // Merkez kapıları aç
                        for (let y = 0; y < room.maze.length; y++) {
                            for (let x = 0; x < room.maze[y].length; x++) {
                                if (room.maze[y][x] === 3) room.maze[y][x] = 0;
                            }
                        }
                        // Frontend'e kapıların açıldığını bildirerek özel bir ses/animasyon tetikleyebiliriz
                        io.to(currentRoomCode).emit('doorsUnlocked', 'Merkez Açıldı! Hemen Ortaya Koşun!');
                    }
                }

                io.to(currentRoomCode).emit('gameStateUpdate', room);
            }
        }
    });
};