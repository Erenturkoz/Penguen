const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { updateEnemies } = require('./game/enemyAI');
const { rooms } = require('./game/state');

const roomHandler = require('./socket/roomHandler');
const gameHandler = require('./socket/gameHandler');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});

io.on('connection', (socket) => {
    console.log(`Bağlantı sağlandı: ${socket.id}`);

    // Modülleri bağla
    roomHandler(io, socket);
    gameHandler(io, socket);
});

// Game Loop: Her 300ms'de bir düşmanları hareket ettir ve herkese gönder
setInterval(() => {
    for (const roomCode in rooms) {
        if (rooms[roomCode].status === 'playing') {
            updateEnemies(rooms[roomCode]);
            io.to(roomCode).emit('gameStateUpdate', rooms[roomCode]);
        }
    }
}, 300); // 300ms = Saniyede ~3 hareket (Zorluğu artırmak için bu süreyi kısaltabilirsin)

const PORT = 3001;
// server.listen(PORT, () => {
//     console.log(`Modüler Oyun Sunucusu ${PORT} portunda çalışıyor...`);
// });
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend ağ üzerinde 0.0.0.0:${PORT} adresinde çalışıyor (Tüm ağ arayüzleri)`);
});