import socket from '../services/socket';

export default function LevelTransition({ gameState, socketId, theme }) {
    if (!gameState) return null;

    const isDungeon = theme === 'dungeon';
    const handleReady = () => socket.emit('nextLevelReady');

    // Geçiş ekranına özel harika animasyonlar
    const transitionAnimations = `
    @keyframes slideUpFade {
      0% { opacity: 0; transform: translateY(50px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulseReady {
      0% { transform: scale(1); box-shadow: 0 0 15px rgba(46, 204, 113, 0.4); }
      50% { transform: scale(1.05); box-shadow: 0 0 30px rgba(46, 204, 113, 0.8); }
      100% { transform: scale(1); box-shadow: 0 0 15px rgba(46, 204, 113, 0.4); }
    }
    @keyframes floatCoin {
      0% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-5px) rotate(10deg); }
      100% { transform: translateY(0) rotate(0deg); }
    }
  `;

    return (
        <>
            <style>{transitionAnimations}</style>
            <div style={{
                padding: '50px 40px',
                borderRadius: '24px',
                maxWidth: '900px',
                margin: '40px auto',
                color: isDungeon ? 'white' : '#2c3e50',
                background: isDungeon
                    ? 'linear-gradient(135deg, #1e272e 0%, #0d131a 100%)'
                    : 'linear-gradient(135deg, #ffffff 0%, #ffeaa7 100%)', // Zindan vs Romantik Gün Batımı
                boxShadow: isDungeon
                    ? '0 25px 50px rgba(0,0,0,0.8), inset 0 0 0 2px #34495e'
                    : '0 25px 50px rgba(255, 107, 129, 0.3), inset 0 0 0 2px #ffb6c1',
                animation: 'slideUpFade 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)',
                position: 'relative',
                overflow: 'hidden'
            }}>

                {/* Arka Plan Dekorasyonları */}
                <div style={{ position: 'absolute', top: '-20px', left: '-20px', fontSize: '10rem', opacity: 0.05, pointerEvents: 'none' }}>
                    {isDungeon ? '🏰' : '💘'}
                </div>
                <div style={{ position: 'absolute', bottom: '-20px', right: '-20px', fontSize: '10rem', opacity: 0.05, pointerEvents: 'none' }}>
                    {isDungeon ? '⚔️' : '🌹'}
                </div>

                {/* Başlık Alanı */}
                <div style={{ textAlign: 'center', marginBottom: '40px', position: 'relative', zIndex: 2 }}>
                    <h1 style={{
                        color: isDungeon ? '#f1c40f' : '#ff4757',
                        fontSize: '4rem',
                        margin: '0 0 10px 0',
                        textTransform: 'uppercase',
                        letterSpacing: '4px',
                        textShadow: isDungeon ? '0 5px 15px rgba(241, 196, 15, 0.3)' : '0 5px 15px rgba(255, 71, 87, 0.3)'
                    }}>
                        {isDungeon ? 'KAT TEMİZLENDİ!' : 'ENGEL AŞILDI! 🎉'}
                    </h1>
                    <h2 style={{
                        color: isDungeon ? '#bdc3c7' : '#e84393',
                        fontSize: '1.5rem',
                        fontWeight: 'normal',
                        margin: 0
                    }}>
                        {isDungeon
                            ? `Tebrikler! Şimdi Seviye ${gameState.level} başlıyor, tehlike artıyor!`
                            : `Aşk büyüyor! Birlikte ${gameState.level}. Kata ulaştınız!`}
                    </h2>
                </div>

                {/* Oyuncu İstatistikleri (Scoreboard) */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '20px',
                    marginBottom: '50px',
                    position: 'relative', zIndex: 2
                }}>
                    {Object.entries(gameState.players).map(([id, player]) => {
                        const isMe = id === socketId;
                        const isPlayer1 = player.id === 'p1';
                        const isImage = player.character && player.character.includes('/');

                        return (
                            <div key={id} style={{
                                flex: 1,
                                backgroundColor: isDungeon ? '#2c3e50' : '#ffffff',
                                padding: '25px',
                                borderRadius: '20px',
                                border: player.isLevelReady
                                    ? '3px solid #2ecc71'
                                    : (isDungeon ? '3px solid #34495e' : '3px solid #ffb6c1'),
                                boxShadow: player.isLevelReady ? '0 0 20px rgba(46, 204, 113, 0.3)' : 'none',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                transition: 'all 0.3s'
                            }}>
                                <h3 style={{ margin: '0 0 15px 0', color: isMe ? (isDungeon ? '#3498db' : '#ff4757') : 'inherit' }}>
                                    {isPlayer1 ? (isDungeon ? 'Oyuncu 1' : 'Aşık 1') : (isDungeon ? 'Oyuncu 2' : 'Aşık 2')} {isMe && '(SEN)'}
                                </h3>

                                {/* Avatar */}
                                <div style={{
                                    width: '100px', height: '100px',
                                    backgroundColor: isDungeon ? '#1a252f' : '#fff5f7',
                                    borderRadius: '16px', padding: '10px',
                                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                                    marginBottom: '20px',
                                    boxShadow: 'inset 0 4px 8px rgba(0,0,0,0.2)'
                                }}>
                                    {isImage ? (
                                        <img src={player.character} alt="Hero" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                    ) : (
                                        <span style={{ fontSize: '4rem' }}>{player.character}</span>
                                    )}
                                </div>

                                {/* Skor / Ganimet */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <span style={{ fontSize: '2rem', animation: 'floatCoin 2s infinite' }}>
                                        {isDungeon ? '💎' : '❤️'}
                                    </span>
                                    <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: isDungeon ? '#f1c40f' : '#ff4757' }}>
                                        {player.score}
                                    </span>
                                </div>

                                {/* Hazır Durumu */}
                                <div style={{
                                    padding: '8px 20px',
                                    borderRadius: '30px',
                                    fontWeight: 'bold',
                                    backgroundColor: player.isLevelReady ? 'rgba(46, 204, 113, 0.2)' : (isDungeon ? 'rgba(230, 126, 34, 0.2)' : 'rgba(255, 182, 193, 0.4)'),
                                    color: player.isLevelReady ? '#2ecc71' : (isDungeon ? '#e67e22' : '#e84393')
                                }}>
                                    {player.isLevelReady ? 'SONRAKİ BÖLÜME HAZIR ✅' : 'BEKLENİYOR... ⏳'}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Aksiyon Butonu */}
                <div style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
                    {gameState.players[socketId]?.isLevelReady ? (
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2ecc71', animation: 'floatCoin 2s infinite ease-in-out' }}>
                            Takım arkadaşının onayı bekleniyor... 🛡️
                        </div>
                    ) : (
                        <button
                            onClick={handleReady}
                            style={{
                                padding: '20px 60px',
                                fontSize: '1.8rem',
                                fontWeight: '900',
                                color: 'white',
                                border: 'none',
                                borderRadius: '50px',
                                cursor: 'pointer',
                                backgroundColor: isDungeon ? '#27ae60' : '#ff4757',
                                boxShadow: isDungeon ? '0 10px 0 #219653' : '0 10px 0 #c0392b',
                                transition: 'all 0.1s',
                                animation: 'pulseReady 2s infinite'
                            }}
                            onMouseDown={(e) => {
                                e.currentTarget.style.transform = 'translateY(10px)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                            onMouseUp={(e) => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = isDungeon ? '0 10px 0 #219653' : '0 10px 0 #c0392b';
                            }}
                        >
                            {isDungeon ? 'İLERİ!' : 'AŞKLA DEVAM! 💖'}
                        </button>
                    )}
                </div>

            </div>
        </>
    );
}