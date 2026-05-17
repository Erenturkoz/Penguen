export default function Score({ players }) {
    if (!players) return null;

    return (
        <div style={{ display: 'flex', gap: '20px', marginBottom: '10px', fontSize: '20px', fontWeight: 'bold' }}>
            {Object.values(players).map(p => (
                <div key={p.id} style={{ color: p.id === 'p1' ? 'blue' : 'red' }}>
                    {p.id === 'p1' ? 'Oyuncu 1' : 'Oyuncu 2'} Skor: {p.score}
                </div>
            ))}
        </div>
    );
}