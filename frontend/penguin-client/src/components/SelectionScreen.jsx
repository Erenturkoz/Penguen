import socket from '../services/socket';

const CHARACTERS = [

    { id: 'c1', name: 'Bear', src: '/assets/char1.png' },

    { id: 'c2', name: 'Monke', src: '/assets/char2.png' },

    { id: 'c3', name: 'Star', src: '/assets/char3.png' },

    { id: 'c4', name: 'Ducky', src: '/assets/char4.png' },

    { id: 'c5', name: 'Hammy', src: '/assets/char5.png' },

    { id: 'c6', name: 'Pengu', src: '/assets/char6.png' },

    { id: 'c7', name: 'Foxy', src: '/assets/char7.png' },

];

export default function SelectionScreen({ gameState, socketId, theme }) {
    if (!gameState) return null;
    const isDungeon = theme === 'dungeon';
    const myPlayer = gameState.players[socketId];

    return (
        <div style={{
            marginTop: '20px', padding: '40px', borderRadius: '20px', maxWidth: '900px', margin: '0 auto', transition: 'all 0.3s',
            backgroundColor: isDungeon ? '#1e272e' : '#ffffff',
            color: isDungeon ? 'white' : '#2c3e50',
            boxShadow: isDungeon ? '0 20px 50px rgba(0,0,0,0.6)' : '0 20px 50px rgba(255,182,193,0.3)',
        }}>
            <h2 style={{ color: isDungeon ? '#f1c40f' : '#ff4757', fontSize: '2.5rem', letterSpacing: '3px', textTransform: 'uppercase', margin: 0 }}>
                {isDungeon ? 'Kahramanını Seç!' : 'Ruh İkizini Seç!'}
            </h2>
            <p style={{ color: '#95a5a6', fontSize: '1.2rem', marginBottom: '30px' }}>
                {isDungeon ? 'Zindana girmeden önce kaderini belirle...' : 'Kalbinin sesini dinle ve kahramanını onayla.'}
            </p>

            {/* KADRO */}
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' }}>
                {CHARACTERS.map((char) => {
                    const isSelectedByMe = myPlayer?.character === char.src;
                    return (
                        <div key={char.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <button
                                onClick={() => { if (!myPlayer?.isReady) socket.emit('selectCharacter', char.src); }}
                                disabled={myPlayer?.isReady}
                                style={{
                                    width: '100px', height: '100px', cursor: myPlayer?.isReady ? 'default' : 'pointer', borderRadius: '16px', padding: '10px', transition: 'all 0.2s',
                                    border: isSelectedByMe
                                        ? (isDungeon ? '4px solid #f1c40f' : '4px solid #ff4757')
                                        : (isDungeon ? '4px solid #34495e' : '4px solid #f1f2f6'),
                                    backgroundColor: isSelectedByMe
                                        ? (isDungeon ? 'rgba(241, 196, 15, 0.2)' : 'rgba(255, 71, 87, 0.1)')
                                        : (isDungeon ? '#2c3e50' : '#f5f6fa'),
                                }}
                            >
                                <img src={char.src} alt={char.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            </button>
                            <span style={{ marginTop: '12px', fontWeight: 'bold', color: isSelectedByMe ? (isDungeon ? '#f1c40f' : '#ff4757') : '#bdc3c7' }}>
                                {char.name}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* HAZIR BUTONU */}
            <div style={{ marginBottom: '40px', height: '60px' }}>
                {!myPlayer?.isReady ? (
                    <button
                        onClick={() => { if (myPlayer?.character) socket.emit('lockCharacter'); }}
                        disabled={!myPlayer?.character}
                        style={{
                            padding: '15px 40px', fontSize: '1.5rem', fontWeight: 'bold', color: 'white', border: 'none', borderRadius: '30px',
                            cursor: myPlayer?.character ? 'pointer' : 'not-allowed',
                            backgroundColor: isDungeon ? '#e74c3c' : '#ff4757',
                        }}
                    >
                        {isDungeon ? 'SAVAŞA HAZIRIM! ⚔️' : 'AŞKA HAZIRIM! 💖'}
                    </button>
                ) : (
                    <div style={{ color: '#2ecc71', fontSize: '1.8rem', fontWeight: 'bold' }}>
                        {isDungeon ? 'DİĞER SAVAŞÇI BEKLENİYOR... ⏳' : 'DİĞER AŞIK BEKLENİYOR... 🏹'}
                    </div>
                )}
            </div>

            {/* VS / LOVE PANELİ */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', borderRadius: '15px', backgroundColor: isDungeon ? '#2c3e50' : '#fff5f7' }}>
                {Object.entries(gameState.players).map(([id, player]) => {
                    const isPlayer1 = player.id === 'p1';
                    return (
                        <div key={id} style={{ display: 'flex', flexDirection: isPlayer1 ? 'row' : 'row-reverse', alignItems: 'center', gap: '20px', width: '40%' }}>
                            <div style={{
                                width: '80px', height: '80px', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '5px',
                                backgroundColor: isDungeon ? '#1e272e' : '#ffffff',
                                border: player.isReady ? '3px solid #2ecc71' : '3px dashed #7f8c8d'
                            }}>
                                {player.character ? <img src={player.character} alt="Selected" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span style={{ color: '#7f8c8d' }}>?</span>}
                            </div>
                            <div style={{ textAlign: isPlayer1 ? 'left' : 'right' }}>
                                <h3 style={{ margin: 0 }}>{isPlayer1 ? (isDungeon ? 'Oyuncu 1' : 'Aşık 1') : (isDungeon ? 'Oyuncu 2' : 'Aşık 2')}</h3>
                                <p style={{ margin: 0, color: player.isReady ? '#2ecc71' : '#e67e22' }}>{player.isReady ? 'ONAYLADI!' : 'Seçiyor...'}</p>
                            </div>
                        </div>
                    );
                })}
                <div style={{ fontSize: '2rem', fontWeight: '900', color: isDungeon ? '#e74c3c' : '#ff4757', fontStyle: 'italic' }}>
                    {isDungeon ? 'VS' : '❤️'}
                </div>
            </div>
        </div>
    );
}