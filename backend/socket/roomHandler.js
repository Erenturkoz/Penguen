// src/socket/roomHandler.js
const { rooms } = require('../game/state');
const { generateMaze } = require('../game/maze');

function generateRoomCode() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Seviyeye göre düşman üreten yardımcı fonksiyon
function spawnEnemies(level) {
    // Seviye 1'de 3 ayı, Seviye 5'te 5 ayı, Seviye 10'da 7 ayı gibi artar
    const enemyCount = 2 + Math.ceil(level * 0.5);
    const enemies = [];
    const spawnPoints = [
        { x: 10, y: 7 }, { x: 7, y: 10 }, { x: 13, y: 10 },
        { x: 5, y: 5 }, { x: 15, y: 15 }, { x: 5, y: 15 }, { x: 15, y: 5 }
    ];

    for (let i = 0; i < Math.min(enemyCount, spawnPoints.length); i++) {
        enemies.push({
            id: `e${i + 1}`,
            x: spawnPoints[i].x,
            y: spawnPoints[i].y,
            direction: ['UP', 'DOWN', 'LEFT', 'RIGHT'][i % 4]
        });
    }
    return enemies;
}

module.exports = (io, socket) => {
    socket.on('createRoom', () => {
        const roomCode = generateRoomCode();
        rooms[roomCode] = {
            players: {}, status: 'waiting', maze: [], enemies: [], level: 1,
            isFrozen: false, invinciblePlayer: null
        };
        rooms[roomCode].players[socket.id] = { id: 'p1', x: 1, y: 1, score: 0, character: null, isReady: false, isLevelReady: false };
        socket.join(roomCode);
        socket.emit('roomCreated', roomCode);
    });

    socket.on('joinRoom', (roomCode) => {
        const room = rooms[roomCode];
        if (!room) return socket.emit('error', 'Oda bulunamadı!');
        if (Object.keys(room.players).length >= 2) return socket.emit('error', 'Oda dolu!');

        room.players[socket.id] = { id: 'p2', x: 19, y: 19, score: 0, character: null, isReady: false, isLevelReady: false };
        socket.join(roomCode);

        if (Object.keys(room.players).length === 2) {
            room.status = 'selecting';
            io.to(roomCode).emit('selectionStarted', room);
        }
    });

    socket.on('selectCharacter', (charEmoji) => {
        let currentRoomCode = null;
        for (const code in rooms) {
            if (rooms[code].players[socket.id]) { currentRoomCode = code; break; }
        }
        if (!currentRoomCode) return;
        const room = rooms[currentRoomCode];
        if (room.status !== 'selecting') return;

        // Karakteri ata ama isReady'i TRUE YAPMA
        room.players[socket.id].character = charEmoji;
        io.to(currentRoomCode).emit('selectionUpdate', room);
    });

    // SEÇİMİ KİLİTLER VE İKİ KİŞİ DE HAZIRSA OYUNU BAŞLATIR
    socket.on('lockCharacter', () => {
        let currentRoomCode = null;
        for (const code in rooms) {
            if (rooms[code].players[socket.id]) { currentRoomCode = code; break; }
        }
        if (!currentRoomCode) return;
        const room = rooms[currentRoomCode];
        if (room.status !== 'selecting') return;

        // Karakter seçilmeden hazır olunamaz
        if (!room.players[socket.id].character) return;

        room.players[socket.id].isReady = true;
        io.to(currentRoomCode).emit('selectionUpdate', room);

        // İki oyuncu da seçimini kilitledi mi?
        const allReady = Object.values(room.players).every(p => p.isReady);
        if (allReady) {
            room.status = 'playing';
            room.maze = generateMaze(21, 21, room.level);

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

            io.to(currentRoomCode).emit('gameStarted', room);
        }
    });

    // YENİ: SONRAKİ SEVİYEYE GEÇİŞ HAZIRLIK MANTIĞI
    socket.on('nextLevelReady', () => {
        let currentRoomCode = null;
        for (const code in rooms) { if (rooms[code].players[socket.id]) { currentRoomCode = code; break; } }
        if (!currentRoomCode) return;
        const room = rooms[currentRoomCode];

        room.players[socket.id].isLevelReady = true;
        io.to(currentRoomCode).emit('levelReadyUpdate', room);

        // İki oyuncu da hazır mı?
        const bothReady = Object.values(room.players).every(p => p.isLevelReady);
        if (bothReady) {
            room.level += 1;
            room.status = 'playing';
            room.maze = generateMaze(21, 21, room.level);

            let totalCoins = 0;
            room.maze.forEach(row => row.forEach(cell => { if (cell === 2) totalCoins++; }));
            room.totalCoins = totalCoins;
            room.enemies = spawnEnemies(room.level);

            // Oyuncuları başlangıç noktalarına sıfırla, hazır bayraklarını temizle
            Object.values(room.players).forEach(p => {
                p.isLevelReady = false;
                if (p.id === 'p1') { p.x = 1; p.y = 1; }
                if (p.id === 'p2') { p.x = 19; p.y = 19; }
            });

            io.to(currentRoomCode).emit('gameStarted', room);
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