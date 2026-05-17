const { rooms } = require('../game/state');
const { generateMaze } = require('../game/maze');

function generateRoomCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

module.exports = (io, socket) => {
    socket.on('createRoom', () => {
        const roomCode = generateRoomCode();
        rooms[roomCode] = { players: {}, status: 'waiting', maze: [], enemies: [] };
        rooms[roomCode].players[socket.id] = { id: 'p1', x: 1, y: 1, score: 0 };

        socket.join(roomCode);
        socket.emit('roomCreated', roomCode);
    });

    socket.on('joinRoom', (roomCode) => {
        const room = rooms[roomCode];
        if (!room) return socket.emit('error', 'Oda bulunamadı!');
        if (Object.keys(room.players).length >= 2) return socket.emit('error', 'Oda dolu!');

        room.players[socket.id] = { id: 'p2', x: 19, y: 19, score: 0 };
        socket.join(roomCode);

        if (Object.keys(room.players).length === 2) {
            room.status = 'playing';
            room.maze = generateMaze();

            // Toplam altını say ve odaya kaydet
            let totalCoins = 0;
            room.maze.forEach(row => row.forEach(cell => {
                if (cell === 2) totalCoins++;
            }));
            room.totalCoins = totalCoins;

            room.enemies = [
                { id: 'e1', x: 10, y: 8, direction: 'UP' },
                { id: 'e2', x: 8, y: 10, direction: 'LEFT' },
                { id: 'e3', x: 12, y: 10, direction: 'RIGHT' }
            ];

            io.to(roomCode).emit('gameStarted', room);
        }
    });

    socket.on('disconnect', () => {
        for (const roomCode in rooms) {
            if (rooms[roomCode].players[socket.id]) {
                io.to(roomCode).emit('playerLeft', 'Rakip ayrıldı, oda kapatılıyor.');
                delete rooms[roomCode];
                break;
            }
        }
    });
};