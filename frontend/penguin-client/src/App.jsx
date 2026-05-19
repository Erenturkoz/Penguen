import { useState, useEffect } from 'react';
import socket from './services/socket';
import Lobby from './components/Lobby';
import Board from './components/Board';
import PlayerCard from './components/PlayerCard';
import SelectionScreen from './components/SelectionScreen';
import LevelTransition from './components/LevelTransition';
import './App.css';

function App() {
  const [status, setStatus] = useState('idle');
  const [roomCode, setRoomCode] = useState('');
  const [gameState, setGameState] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  // YENİ: Küresel Tema Durumu ('dungeon' veya 'love')
  const [theme, setTheme] = useState('dungeon');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    socket.on('roomCreated', (code) => { setRoomCode(code); setStatus('waiting'); });
    socket.on('selectionStarted', (room) => { setGameState(room); setStatus('selecting'); });
    socket.on('selectionUpdate', (room) => { setGameState(room); });
    socket.on('gameStarted', (room) => { setGameState(room); setStatus('playing'); });
    socket.on('gameStateUpdate', (room) => { setGameState(room); });

    socket.on('doorsUnlocked', (msg) => {
      showToast(theme === 'dungeon' ? '🚪 ' + msg : '💖 Kapılar Açıldı, Aşka Koşun!');
    });
    socket.on('powerupActivated', (msg) => { showToast('✨ ' + msg); });
    socket.on('playerLeft', (msg) => { showToast('❌ ' + msg); setStatus('idle'); setGameState(null); setRoomCode(''); });
    socket.on('error', (msg) => { showToast('⚠️ ' + msg); });

    socket.on('levelCompleted', (room) => { setGameState(room); setStatus('level_completed'); });
    socket.on('levelReadyUpdate', (room) => { setGameState(room); });
    socket.on('gameOver', (room) => { setGameState(room); setStatus('finished'); });

    return () => {
      socket.off('roomCreated'); socket.off('selectionStarted'); socket.off('selectionUpdate');
      socket.off('gameStarted'); socket.off('gameStateUpdate'); socket.off('doorsUnlocked');
      socket.off('powerupActivated'); socket.off('levelCompleted'); socket.off('levelReadyUpdate');
      socket.off('gameOver'); socket.off('playerLeft'); socket.off('error');
    };
  }, [theme]); // Tema değiştiğinde toast dil güncellemeleri için

  // Dinamik Arka Plan Stili
  const isDungeon = theme === 'dungeon';
  const appBg = isDungeon ? '#1e272e' : '#fff0f5'; // Koyu gri vs Toz Pembe

  return (
    <div style={{
      textAlign: 'center',
      fontFamily: 'sans-serif',
      minHeight: '100vh',
      backgroundColor: appBg,
      paddingTop: '20px',
      transition: 'all 0.5s ease', // Temalar arası yumuşak renk geçişi
      color: isDungeon ? 'white' : '#2c3e50'
    }}>

      {/* ŞIK TEMA SWITCH BUTONU (Her Zaman En Tepede) */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={() => setTheme(isDungeon ? 'love' : 'dungeon')}
          style={{
            padding: '10px 25px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer',
            border: 'none', borderRadius: '30px', color: 'white',
            backgroundColor: isDungeon ? '#e74c3c' : '#ff4757',
            boxShadow: isDungeon ? '0 4px 15px rgba(231, 76, 60, 0.4)' : '0 4px 15px rgba(255, 71, 87, 0.4)',
            transition: 'all 0.3s'
          }}
        >
          {isDungeon ? '❤️ AŞK MODUNA GEÇ' : '⚔️ ZİNDAN MODUNA GEÇ'}
        </button>
      </div>

      {toastMsg && (
        <div style={{
          position: 'fixed', top: '80px', left: '50%', transform: 'translateX(-50%)',
          backgroundColor: isDungeon ? '#34495e' : '#ff6b81', color: '#fff', padding: '15px 30px',
          borderRadius: '30px', fontWeight: 'bold', zIndex: 1000,
          boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
        }}>
          {toastMsg}
        </div>
      )}

      {/* BAŞLIK DİLİ */}
      <h1 style={{ letterSpacing: '2px', textTransform: 'uppercase', margin: '10px 0' }}>
        {isDungeon ? 'Kayıp Zindan Co-op 🏰' : 'Aşk Labirenti Co-op 💘'}
      </h1>

      {(status === 'idle' || status === 'waiting') && <Lobby status={status} roomCode={roomCode} theme={theme} />}
      {status === 'selecting' && <SelectionScreen gameState={gameState} socketId={socket.id} theme={theme} />}

      {status === 'playing' && gameState && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4vw', margin: '20px auto 0 auto', maxWidth: '1400px', flexWrap: 'wrap' }}>

          <PlayerCard
            player={Object.values(gameState.players).find(p => p.id === 'p1')}
            isMe={socket.id === Object.values(gameState.players).find(p => p.id === 'p1')?.socketId}
            title={isDungeon ? "Oyuncu 1" : "Aşık 1"}
            align="left"
            theme={theme}
          />

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* SEVİYE HUD */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '15px',
              backgroundColor: isDungeon ? '#1a252f' : '#ffffff',
              padding: '10px 35px', borderRadius: '30px',
              border: isDungeon ? '2px solid #e74c3c' : '2px solid #ff4757',
              boxShadow: '0 10px 20px rgba(0,0,0,0.1)', marginBottom: '25px'
            }}>
              <span style={{ fontSize: '1.6rem' }}>{isDungeon ? '🏰' : '💝'}</span>
              <span style={{ fontWeight: 'bold', letterSpacing: '3px' }}>
                {isDungeon ? 'ZİNDAN KAT:' : 'SEVGİ KATU:'}
              </span>
              <span style={{ color: isDungeon ? '#e74c3c' : '#ff4757', fontSize: '2.2rem', fontWeight: '900' }}>
                {gameState.level}
              </span>
            </div>

            <Board gameState={gameState} theme={theme} />
          </div>

          <PlayerCard
            player={Object.values(gameState.players).find(p => p.id === 'p2')}
            isMe={socket.id === Object.values(gameState.players).find(p => p.id === 'p2')?.socketId}
            title={isDungeon ? "Oyuncu 2" : "Aşık 2"}
            align="right"
            theme={theme}
          />

        </div>
      )}

      {status === 'level_completed' && <LevelTransition gameState={gameState} socketId={socket.id} theme={theme} />}

      {status === 'finished' && gameState && (
        <div style={{ marginTop: '50px', backgroundColor: isDungeon ? '#2c3e50' : '#fff', padding: '40px', borderRadius: '20px', display: 'inline-block' }}>
          <h1 style={{ color: isDungeon ? '#f1c40f' : '#ff4757', fontSize: '4rem' }}>
            {isDungeon ? 'ZİNDAN FETHEDİLDİ! 🏆' : 'SONSUZ AŞK BULUNDU! 💍'}
          </h1>
          <h2>{isDungeon ? '10 Seviyenin Tümünü Temizlediniz!' : 'Tüm Engelleri Aşıp Kavuştunuz!'}</h2>
          <button onClick={() => { setStatus('idle'); setRoomCode(''); }} style={{ padding: '12px 24px', fontSize: '18px', marginTop: '40px', cursor: 'pointer' }}>
            Ana Menüye Dön
          </button>
        </div>
      )}
    </div>
  );
}

export default App;