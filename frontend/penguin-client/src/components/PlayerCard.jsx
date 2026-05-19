export default function PlayerCard({ player, isMe, title, align, theme }) {
    if (!player) return null;
    const isDungeon = theme === 'dungeon';
    const isImage = player.character && player.character.includes('/');

    return (
        <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            borderRadius: '24px', padding: '20px', width: '180px', transition: 'all 0.3s ease',
            // TEMA ÖZEL RENKLER
            backgroundColor: isDungeon ? '#1a252f' : '#ffffff',
            border: isMe
                ? (isDungeon ? '2px solid #3498db' : '2px solid #ff4757')
                : (isDungeon ? '2px solid #34495e' : '2px solid #f1f2f6'),
            boxShadow: isDungeon ? '0 15px 25px rgba(0,0,0,0.6)' : '0 15px 25px rgba(255,182,193,0.3)',
            color: isDungeon ? 'white' : '#2c3e50',
            transform: align === 'left' ? 'perspective(600px) rotateY(8deg)' : 'perspective(600px) rotateY(-8deg)',
        }}>

            <div style={{
                padding: '6px 18px', borderRadius: '20px', marginBottom: '20px', fontSize: '1rem', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase', color: 'white',
                backgroundColor: isMe
                    ? (isDungeon ? '#2980b9' : '#ff4757')
                    : (isDungeon ? '#2c3e50' : '#ff7494'),
            }}>
                {title} {isMe && '(SEN)'}
            </div>

            <div style={{
                width: '110px', height: '110px', borderRadius: '50%', padding: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', border: '4px solid #2c3e50', marginBottom: '25px',
                backgroundColor: isDungeon ? '#0d131a' : '#fff5f7',
                borderColor: isDungeon ? '#2c3e50' : '#ffb6c1'
            }}>
                {isImage ? (
                    <img src={player.character} alt="Hero" style={{ width: '90%', height: '90%', objectFit: 'contain' }} />
                ) : (
                    <span style={{ fontSize: '4rem' }}>{player.character || '❔'}</span>
                )}
            </div>

            {/* SKOR ALANI */}
            <div style={{
                width: '100%', padding: '12px', borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center',
                backgroundColor: isDungeon ? '#0d131a' : '#fff5f7',
                border: isDungeon ? '1px solid #2c3e50' : '1px solid #ffb6c1',
            }}>
                <span style={{ fontSize: '0.8rem', color: '#7f8c8d', textTransform: 'uppercase', letterSpacing: '3px', marginBottom: '8px' }}>
                    {isDungeon ? 'GANİMET' : 'AŞK BAĞI'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '1.5rem' }}>{isDungeon ? '💎' : '❤️'}</span>
                    <span style={{ fontSize: '2.5rem', fontWeight: '900', color: isDungeon ? '#f1c40f' : '#ff4757' }}>
                        {player.score}
                    </span>
                </div>
            </div>

        </div>
    );
}