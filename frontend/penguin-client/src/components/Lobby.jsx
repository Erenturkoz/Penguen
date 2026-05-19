import { useState } from 'react';
import socket from '../services/socket';

export default function Lobby({ status, roomCode, theme }) {
    const [joinCode, setJoinCode] = useState('');
    const [copied, setCopied] = useState(false);
    const isDungeon = theme === 'dungeon';

    const copyCode = () => {
        navigator.clipboard.writeText(roomCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const lobbyAnimations = `
    @keyframes slideUpIn {
      0% { opacity: 0; transform: translateY(40px) scale(0.95); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes pulseText {
      0% { opacity: 0.6; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.05); }
      100% { opacity: 0.6; transform: scale(1); }
    }
    @keyframes floatBg {
      0% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-10px) rotate(5deg); }
      100% { transform: translateY(0px) rotate(0deg); }
    }
  `;

    // Ortak Kutu Stili
    const boxStyle = {
        padding: '50px 40px',
        borderRadius: '24px',
        maxWidth: '550px',
        margin: '40px auto',
        position: 'relative',
        overflow: 'hidden',
        animation: 'slideUpIn 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
        transition: 'all 0.4s ease',
        backgroundColor: isDungeon ? '#2c3e50' : '#ffffff',
        color: isDungeon ? 'white' : '#2c3e50',
        boxShadow: isDungeon
            ? '0 25px 50px rgba(0,0,0,0.6), inset 0 0 0 2px #34495e'
            : '0 25px 50px rgba(255, 182, 193, 0.4), inset 0 0 0 2px #ffb6c1',
    };

    // Ortak Buton Stili (HATA BURADAYDI, DÜZELTİLDİ)
    const getBtnStyle = (bgColor, shadowColor) => ({
        width: '100%',
        padding: '18px',
        fontSize: '1.4rem',
        fontWeight: '900',
        color: 'white',
        border: 'none',
        borderRadius: '16px',
        cursor: 'pointer',
        backgroundColor: bgColor,
        boxShadow: `0 8px 0 ${shadowColor}`,
        transition: 'all 0.1s',
        textTransform: 'uppercase',
        letterSpacing: '2px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '10px'
    });

    // ODA KURULDU BEKLEME EKRANI
    if (status === 'waiting') {
        return (
            <>
                <style>{lobbyAnimations}</style>
                <div style={boxStyle}>
                    {/* Arka Plan Dekoratif İkonlar */}
                    <div style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '6rem', opacity: 0.05, animation: 'floatBg 4s infinite ease-in-out' }}>
                        {isDungeon ? '🛡️' : '💍'}
                    </div>

                    <h2 style={{
                        color: isDungeon ? '#f1c40f' : '#ff4757',
                        fontSize: '2.5rem',
                        margin: '0 0 20px 0',
                        textTransform: 'uppercase',
                        letterSpacing: '3px',
                        textShadow: isDungeon ? '0 4px 10px rgba(241,196,15,0.3)' : '0 4px 10px rgba(255,71,87,0.3)'
                    }}>
                        {isDungeon ? 'ZİNDAN OLUŞTURULDU!' : 'AŞK YUVASI HAZIR!'}
                    </h2>

                    <p style={{ fontSize: '1.2rem', color: isDungeon ? '#bdc3c7' : '#e84393', marginBottom: '15px' }}>
                        Arkadaşına bu kodu gönder:
                    </p>

                    <div style={{
                        padding: '25px',
                        borderRadius: '16px',
                        fontSize: '3.5rem',
                        letterSpacing: '8px',
                        fontWeight: '900',
                        marginBottom: '30px',
                        backgroundColor: isDungeon ? '#1a252f' : '#fff5f7',
                        border: isDungeon ? '2px dashed #3498db' : '2px dashed #ff6b81',
                        color: isDungeon ? '#3498db' : '#ff4757',
                        textShadow: isDungeon ? '0 0 15px rgba(52,152,219,0.5)' : '0 0 15px rgba(255,71,87,0.5)'
                    }}>
                        {roomCode}
                    </div>

                    <button
                        onClick={copyCode}
                        style={getBtnStyle(isDungeon ? '#2980b9' : '#ff4757', isDungeon ? '#1c5980' : '#c0392b')}
                        onMouseDown={(e) => { e.currentTarget.style.transform = 'translateY(8px)'; e.currentTarget.style.boxShadow = 'none'; }}
                        onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = `0 8px 0 ${isDungeon ? '#1c5980' : '#c0392b'}`; }}
                    >
                        {copied ? (isDungeon ? 'KOPYALANDI! ⚔️' : 'KOPYALANDI! 💌') : 'KODU KOPYALA 📋'}
                    </button>

                    <div style={{
                        marginTop: '30px',
                        fontSize: '1.2rem',
                        fontWeight: 'bold',
                        color: isDungeon ? '#2ecc71' : '#ff7494',
                        animation: 'pulseText 2s infinite'
                    }}>
                        {isDungeon ? 'Silah arkadaşının katılması bekleniyor... ⏳' : 'Ruh ikizinin gelmesi bekleniyor... 💘'}
                    </div>
                </div>
            </>
        );
    }

    // ANA GİRİŞ EKRANI
    return (
        <>
            <style>{lobbyAnimations}</style>
            <div style={boxStyle}>

                <div style={{ position: 'absolute', top: '-20px', left: '-20px', fontSize: '8rem', opacity: 0.05, animation: 'floatBg 5s infinite ease-in-out' }}>
                    {isDungeon ? '🏰' : '💝'}
                </div>

                <h2 style={{
                    fontSize: '2.5rem',
                    margin: '0 0 10px 0',
                    color: isDungeon ? '#ecf0f1' : '#2c3e50',
                    textTransform: 'uppercase',
                    letterSpacing: '2px'
                }}>
                    {isDungeon ? 'Maceraya Başla' : 'Sevgi Yolculuğu'}
                </h2>
                <p style={{ color: isDungeon ? '#95a5a6' : '#e84393', fontSize: '1.1rem', marginBottom: '30px' }}>
                    {isDungeon ? 'Yeni bir zindan kur veya savaş alanına katıl!' : 'Kendi aşk odanı yarat veya davete katıl!'}
                </p>

                {/* ODA KUR BUTONU */}
                <button
                    onClick={() => socket.emit('createRoom')}
                    style={getBtnStyle(isDungeon ? '#27ae60' : '#ff4757', isDungeon ? '#1e8449' : '#c0392b')}
                    onMouseDown={(e) => { e.currentTarget.style.transform = 'translateY(8px)'; e.currentTarget.style.boxShadow = 'none'; }}
                    onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = `0 8px 0 ${isDungeon ? '#1e8449' : '#c0392b'}`; }}
                >
                    {isDungeon ? 'YENİ ZİNDAN KUR ⚔️' : 'AŞK ODASI KUR 💖'}
                </button>

                {/* VEYA AYIRICI */}
                <div style={{ display: 'flex', alignItems: 'center', margin: '35px 0' }}>
                    <div style={{ flex: 1, height: '2px', backgroundColor: isDungeon ? '#34495e' : '#ffb6c1' }} />
                    <span style={{
                        padding: '0 15px',
                        color: isDungeon ? '#7f8c8d' : '#ff6b81',
                        fontWeight: '900',
                        letterSpacing: '2px'
                    }}>
                        VEYA
                    </span>
                    <div style={{ flex: 1, height: '2px', backgroundColor: isDungeon ? '#34495e' : '#ffb6c1' }} />
                </div>

                {/* ODAYA KATILMA ALANI */}
                <div style={{
                    backgroundColor: isDungeon ? '#1a252f' : '#fff5f7',
                    padding: '25px',
                    borderRadius: '16px',
                    border: isDungeon ? '1px solid #34495e' : '1px solid #ffeaa7'
                }}>
                    <input
                        type="text"
                        placeholder="DAVET KODU"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        maxLength={6}
                        style={{
                            width: '100%',
                            padding: '18px',
                            fontSize: '1.5rem',
                            textAlign: 'center',
                            borderRadius: '12px',
                            border: isDungeon ? '2px solid #34495e' : '2px solid #ffb6c1',
                            backgroundColor: isDungeon ? '#0d131a' : '#ffffff',
                            color: isDungeon ? '#f1c40f' : '#ff4757',
                            marginBottom: '20px',
                            boxSizing: 'border-box',
                            fontWeight: '900',
                            letterSpacing: '5px',
                            outline: 'none',
                            transition: 'border 0.3s'
                        }}
                        onFocus={(e) => e.target.style.border = isDungeon ? '2px solid #3498db' : '2px solid #ff4757'}
                        onBlur={(e) => e.target.style.border = isDungeon ? '2px solid #34495e' : '2px solid #ffb6c1'}
                    />
                    <button
                        onClick={() => { if (joinCode) socket.emit('joinRoom', joinCode); }}
                        disabled={!joinCode}
                        style={{
                            ...getBtnStyle(
                                joinCode ? (isDungeon ? '#e67e22' : '#ff7494') : (isDungeon ? '#7f8c8d' : '#ffdae0'),
                                joinCode ? (isDungeon ? '#d35400' : '#e84393') : 'transparent'
                            ),
                            cursor: joinCode ? 'pointer' : 'not-allowed',
                            boxShadow: joinCode ? `0 8px 0 ${isDungeon ? '#d35400' : '#e84393'}` : 'none',
                            transform: joinCode ? 'translateY(0)' : 'translateY(8px)'
                        }}
                        onMouseDown={(e) => { if (joinCode) { e.currentTarget.style.transform = 'translateY(8px)'; e.currentTarget.style.boxShadow = 'none'; } }}
                        onMouseUp={(e) => { if (joinCode) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = `0 8px 0 ${isDungeon ? '#d35400' : '#e84393'}`; } }}
                    >
                        {isDungeon ? 'ZİNDANA KATIL 🛡️' : 'ODAYA GİRİŞ YAP 🌹'}
                    </button>
                </div>

            </div>
        </>
    );
}