import { useEffect } from 'react';
import socket from '../services/socket';

export default function Board({ gameState, theme }) {
    const isDungeon = theme === 'dungeon';

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
            if (['ArrowUp', 'w', 'W'].includes(e.key)) socket.emit('move', 'UP');
            if (['ArrowDown', 's', 'S'].includes(e.key)) socket.emit('move', 'DOWN');
            if (['ArrowLeft', 'a', 'A'].includes(e.key)) socket.emit('move', 'LEFT');
            if (['ArrowRight', 'd', 'D'].includes(e.key)) socket.emit('move', 'RIGHT');
        };
        window.addEventListener('keydown', handleKeyDown, { passive: false });
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    if (!gameState) return null;

    const animations = `
    @keyframes floatItem {
      0% { transform: translateY(0px) scale(0.9); }
      50% { transform: translateY(-4px) scale(1.1); }
      100% { transform: translateY(0px) scale(0.9); }
    }
    @keyframes pulseDoor {
      0% { opacity: 0.8; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.05); }
      100% { opacity: 0.8; transform: scale(1); }
    }
    @keyframes heroBreathe {
      0% { transform: translateY(0); }
      50% { transform: translateY(-2px); }
      100% { transform: translateY(0); }
    }
  `;

    return (
        <>
            <style>{animations}</style>
            <div style={{
                display: 'flex', flexDirection: 'column',
                width: 'min(90vw, calc(100vh - 250px))', height: 'min(90vw, calc(100vh - 250px))',
                margin: '0 auto', boxSizing: 'border-box', overflow: 'hidden',
                borderRadius: '16px',
                // TEMA ÖZEL DIŞ ÇERÇEVE
                border: isDungeon ? '8px solid #1a252f' : '8px solid #ffb6c1',
                backgroundColor: isDungeon ? '#0d131a' : '#fff5f7',
                boxShadow: isDungeon ? '0 20px 50px rgba(0,0,0,0.8)' : '0 20px 50px rgba(255,182,193,0.4)',
            }}>
                {gameState.maze.map((row, y) => (
                    <div key={y} style={{ display: 'flex', flex: 1 }}>
                        {row.map((cell, x) => {

                            let cellStyle = { flex: 1, aspectRatio: '1 / 1', boxSizing: 'border-box', position: 'relative', minWidth: 0, minHeight: 0 };
                            let content = null;

                            // 1. DUVARLAR
                            if (cell === 1) {
                                cellStyle.backgroundColor = isDungeon ? '#2c3e50' : '#ff6b81'; // Koyu Çelik vs Tatlı Pembe
                                cellStyle.borderRadius = '4px';
                                cellStyle.transform = 'scale(0.92)';
                                cellStyle.boxShadow = isDungeon
                                    ? 'inset -2px -4px 6px rgba(0,0,0,0.6)'
                                    : 'inset -2px -4px 6px rgba(211,47,47,0.3), 0 2px 4px rgba(0,0,0,0.05)';
                            }

                            // 3. KİLİTLİ KAPILAR
                            else if (cell === 3) {
                                cellStyle.background = isDungeon
                                    ? 'linear-gradient(45deg, #c0392b, #e74c3c)'
                                    : 'linear-gradient(45deg, #ff4757, #ff6b81)';
                                cellStyle.borderRadius = '4px';
                                cellStyle.animation = 'pulseDoor 1.5s infinite alternate';
                                content = <span style={{ fontSize: '1.5vh' }}>{isDungeon ? '🔒' : '💖'}</span>;
                            }

                            // OYUNCULAR (Karakter Assetleri)
                            let hasPlayer = false;
                            Object.values(gameState.players).forEach(p => {
                                if (p.x === x && p.y === y) {
                                    hasPlayer = true;
                                    const isImage = p.character && p.character.includes('/');
                                    const isInvincible = gameState.invinciblePlayer === p.id;

                                    content = (
                                        <div style={{
                                            width: '90%', height: '90%', animation: 'heroBreathe 2s infinite ease-in-out', zIndex: 10,
                                            display: 'flex', justifyContent: 'center', alignItems: 'center',
                                            filter: isInvincible ? (isDungeon ? 'drop-shadow(0 0 15px #f1c40f)' : 'drop-shadow(0 0 15px #ff4757)') : 'none'
                                        }}>
                                            {isImage ? (
                                                <img src={p.character} alt="Hero" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                            ) : (
                                                <span style={{ fontSize: '100%' }}>{p.character}</span>
                                            )}
                                        </div>
                                    );
                                }
                            });

                            // DÜŞMANLAR (Zindanda Canavar, Aşkta Kırık Kalpler!)
                            let hasEnemy = false;
                            if (!hasPlayer) {
                                gameState.enemies.forEach(enemy => {
                                    if (enemy.x === x && enemy.y === y) {
                                        hasEnemy = true;
                                        content = (
                                            <span style={{ fontSize: '2.5vh', lineHeight: 1 }}>
                                                {gameState.isFrozen
                                                    ? '🧊'
                                                    : (isDungeon ? '👹' : '💔')}
                                            </span>
                                        );
                                    }
                                });
                            }

                            // LOOT / GÜÇLENDİRİCİLER
                            if (!hasPlayer && !hasEnemy) {
                                if (cell === 2) {
                                    // Altın: Elmas vs Gül
                                    content = <span style={{ fontSize: '1.8vh', animation: 'floatItem 2s infinite ease-in-out' }}>{isDungeon ? '💎' : '🌹'}</span>;
                                } else if (cell === 4) {
                                    // Dondurma: Yıldırım vs Cupid'in Oku (Aşkıyla Dondurur)
                                    content = <span style={{ fontSize: '2vh' }}>{isDungeon ? '⚡' : '💘'}</span>;
                                } else if (cell === 5) {
                                    // Yenilmezlik: Yıldız vs Hediye Kutusu
                                    content = <span style={{ fontSize: '2.2vh' }}>{isDungeon ? '⭐' : '💝'}</span>;
                                }
                            }

                            return (
                                <div key={x} style={cellStyle}>
                                    {content && (
                                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
                                            {content}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                ))}
            </div>
        </>
    );
}