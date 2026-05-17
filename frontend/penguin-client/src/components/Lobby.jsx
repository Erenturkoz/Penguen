import { useState } from 'react';
import socket from '../services/socket';

export default function Lobby({ status, roomCode }) {
    const [joinCode, setJoinCode] = useState('');
    const [copied, setCopied] = useState(false);

    const createRoom = () => socket.emit('createRoom');

    const joinRoom = () => {
        if (joinCode) socket.emit('joinRoom', joinCode);
    };

    const copyCode = () => {
        navigator.clipboard.writeText(roomCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000); // 2 saniye sonra yazıyı eski haline getir
    };

    if (status === 'waiting') {
        return (
            <div>
                <h2>Oda Kuruldu! Kod: <span style={{ color: 'blue', marginRight: '10px' }}>{roomCode}</span></h2>
                <button onClick={copyCode} style={{ padding: '8px 16px', cursor: 'pointer', fontSize: '14px' }}>
                    {copied ? 'Kopyalandı! ✅' : 'Kodu Kopyala 📋'}
                </button>
                <p style={{ marginTop: '20px' }}>İkinci oyuncunun katılması bekleniyor...</p>
            </div>
        );
    }

    return (
        <div>
            <button onClick={createRoom} style={{ padding: '10px 20px', fontSize: '16px' }}>Oda Kur</button>
            <div style={{ margin: '20px 0' }}>- VEYA -</div>
            <input
                type="text"
                placeholder="Oda Kodu"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                style={{ padding: '10px', fontSize: '16px', marginRight: '10px' }}
            />
            <button onClick={joinRoom} style={{ padding: '10px 20px', fontSize: '16px' }}>Odaya Katıl</button>
        </div>
    );
}