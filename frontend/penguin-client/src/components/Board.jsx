import { useEffect } from 'react';
import socket from '../services/socket';

export default function Board({ gameState }) {

    useEffect(() => {
        const handleKeyDown = (e) => {
            // WASD ve Yön Tuşlarını dinle
            if (['ArrowUp', 'w'].includes(e.key)) socket.emit('move', 'UP');
            if (['ArrowDown', 's'].includes(e.key)) socket.emit('move', 'DOWN');
            if (['ArrowLeft', 'a'].includes(e.key)) socket.emit('move', 'LEFT');
            if (['ArrowRight', 'd'].includes(e.key)) socket.emit('move', 'RIGHT');
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);


    }, []);

    if (!gameState) return null;

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            // SİHİRLİ DÜZELTME BURASI: 
            // min(95vw, calc(100vh - 220px)) genişlik ve yüksekliği aynı yapar.
            // Ekrana taşmayı ve dikdörtgenleşmeyi önler.
            // '220px', yukarıdaki başlıkların ve boşlukların tahmini alanıdır.
            width: 'min(95vw, calc(100vh - 220px))',
            height: 'min(95vw, calc(100vh - 220px))',
            margin: '0 auto',
            border: '4px solid black',
            backgroundColor: '#eee',
            // Kenarlıkların haritayı büyütmesini engeller
            boxSizing: 'border-box'
        }}>
            {gameState.maze.map((row, y) => (
                <div key={y} style={{ display: 'flex', flex: 1 }}>
                    {row.map((cell, x) => {
                        // Hücre Renk Mantığı (Resimdeki renklere sadık kaldık)
                        let bgColor = cell === 1 ? '#333' : cell === 2 ? '#ffd700' : cell === 3 ? '#8B4513' : 'white';
                        let content = '';

                        // Oyuncu Konumları
                        Object.values(gameState.players).forEach(p => {
                            if (p.x === x && p.y === y) {
                                // Penguen Emoji
                                content = p.id === 'p1' ? '🥶' : '🐧';
                                bgColor = 'transparent';
                            }
                        });
                        gameState.enemies.forEach(enemy => {
                            if (enemy.x === x && enemy.y === y) {
                                content = '🐻‍❄️';
                                bgColor = 'transparent';
                            }
                        });

                        return (
                            <div key={x} style={{
                                flex: 1,
                                aspectRatio: '1 / 1',
                                backgroundColor: bgColor,
                                border: '1px solid #ccc',
                                boxSizing: 'border-box', // İç kenarlıkların taşmasını engeller
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                // Emojilerin hücreye orantılı sığması için dinamik font
                                fontSize: '2.5vh',
                                // Emojinin taşıp scroll yaratmasını engeller
                                overflow: 'hidden'
                            }}>
                                {content}
                            </div>
                        )
                    })}
                </div>
            ))}
        </div>
    );
}