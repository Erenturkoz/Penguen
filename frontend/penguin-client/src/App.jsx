import { useState, useEffect } from 'react';
import socket from './services/socket';
import Lobby from './components/Lobby';
import Board from './components/Board';
import Score from './components/Score';
import './App.css';

function App() {
  const [status, setStatus] = useState('idle'); // idle, waiting, playing
  const [roomCode, setRoomCode] = useState('');
  const [gameState, setGameState] = useState(null);

  useEffect(() => {
    socket.on('roomCreated', (code) => { setRoomCode(code); setStatus('waiting'); });
    socket.on('gameStarted', (room) => { setGameState(room); setStatus('playing'); });
    socket.on('gameStateUpdate', (room) => { setGameState(room); });

    socket.on('playerLeft', (msg) => {
      alert(msg);
      setStatus('idle');
      setGameState(null);
      setRoomCode('');
    });

    socket.on('error', (msg) => { alert(msg); });

    return () => {
      socket.off('roomCreated'); socket.off('gameStarted'); socket.off('gameStateUpdate');
      socket.off('playerLeft'); socket.off('error');
    };
  }, []);

  return (
    <div style={{ textAlign: 'center', fontFamily: 'sans-serif', marginTop: '50px' }}>
      <h1>Penguen Co-op 🐧</h1>

      {(status === 'idle' || status === 'waiting') && (
        <Lobby status={status} roomCode={roomCode} />
      )}

      {status === 'playing' && gameState && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Score players={gameState.players} />
          <Board gameState={gameState} />
        </div>
      )}
    </div>
  );
}

export default App;