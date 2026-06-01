import { io } from 'socket.io-client';

const socket = io('http://localhost:3001');
// Kendi yerel IP adresini buraya yazmalısın
// const socket = io('http://192.168.1.103:3001');

// // Backend'e dinamik olarak bağlan - aynı host'u kullan
// const backendURL = `http://${window.location.hostname}:3001`;
// const socket = io(backendURL);
// console.log(`Backend'e bağlanıyor: ${backendURL}`);

export default socket;