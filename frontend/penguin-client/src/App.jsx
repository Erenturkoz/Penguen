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

    socket.on('gameOver', (msg) => {
      alert(msg);
      setStatus('finished');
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
      {/* KAZANMA EKRANI */}
      {status === 'finished' && (
        <div style={{ marginTop: '50px', animation: 'fadeIn 1s ease-in' }}>
          <h1 style={{ color: '#27ae60', fontSize: '3.5rem', marginBottom: '10px' }}>KAZANDINIZ!</h1>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Penguenler Sonunda Kavuştu!</p>

          <div style={{
            fontSize: '5rem',
            display: 'flex',
            justifyContent: 'center',
            gap: '20px',
            marginTop: '30px'
          }}>
            <span>🥶</span>
            <span style={{ color: 'red' }}>❤️</span>
            <span>🐧</span>
          </div>

          <button
            onClick={() => { setStatus('idle'); setRoomCode(''); }}
            style={{ padding: '12px 24px', fontSize: '18px', marginTop: '50px', cursor: 'pointer' }}
          >
            Ana Menüye Dön
          </button>
        </div>
      )}
    </div>
  );
}

export default App;