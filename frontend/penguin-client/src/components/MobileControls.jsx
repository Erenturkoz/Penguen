import socket from '../services/socket';

export default function MobileControls() {
    const handleMove = (e, direction) => {
        // Ekrana dokunulduğunda sayfanın kaymasını veya çift tıklama zoom'unu engeller
        e.preventDefault();
        socket.emit('move', direction);
    };

    // Butonların arcade tarzı tasarımı
    const btnStyle = {
        width: '15vmin',
        height: '15vmin',
        maxWidth: '70px',
        maxHeight: '70px',
        fontSize: '2rem',
        backgroundColor: '#34495e',
        color: 'white',
        border: 'none',
        borderRadius: '15px',
        touchAction: 'none', // Dokunmatik ekranda zoom'u kesin engeller
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 6px #2c3e50',
        userSelect: 'none'
    };

    // Basılma (Animasyon) Efektleri
    const handleActive = (e) => {
        e.currentTarget.style.transform = 'translateY(6px)';
        e.currentTarget.style.boxShadow = '0 0px #2c3e50';
    };
    const handleInactive = (e) => {
        e.currentTarget.style.transform = 'translateY(0px)';
        e.currentTarget.style.boxShadow = '0 6px #2c3e50';
    };

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px',
            justifyContent: 'center',
            marginTop: '20px',
            marginBottom: '20px'
        }}>
            <div /> {/* Boşluk */}

            {/* YUKARI */}
            <button
                style={btnStyle}
                onTouchStart={(e) => { handleActive(e); handleMove(e, 'UP'); }}
                onTouchEnd={handleInactive}
                onMouseDown={(e) => { handleActive(e); handleMove(e, 'UP'); }}
                onMouseUp={handleInactive}
                onMouseLeave={handleInactive}
            >⬆️</button>

            <div /> {/* Boşluk */}

            {/* SOL */}
            <button
                style={btnStyle}
                onTouchStart={(e) => { handleActive(e); handleMove(e, 'LEFT'); }}
                onTouchEnd={handleInactive}
                onMouseDown={(e) => { handleActive(e); handleMove(e, 'LEFT'); }}
                onMouseUp={handleInactive}
                onMouseLeave={handleInactive}
            >⬅️</button>

            {/* AŞAĞI */}
            <button
                style={btnStyle}
                onTouchStart={(e) => { handleActive(e); handleMove(e, 'DOWN'); }}
                onTouchEnd={handleInactive}
                onMouseDown={(e) => { handleActive(e); handleMove(e, 'DOWN'); }}
                onMouseUp={handleInactive}
                onMouseLeave={handleInactive}
            >⬇️</button>

            {/* SAĞ */}
            <button
                style={btnStyle}
                onTouchStart={(e) => { handleActive(e); handleMove(e, 'RIGHT'); }}
                onTouchEnd={handleInactive}
                onMouseDown={(e) => { handleActive(e); handleMove(e, 'RIGHT'); }}
                onMouseUp={handleInactive}
                onMouseLeave={handleInactive}
            >➡️</button>
        </div>
    );
}