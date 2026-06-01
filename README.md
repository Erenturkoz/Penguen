# Co-op Macerası

Bu proje, iki oyunculu bir çevrimiçi co-op labirent oyunu sunar. Oyuncular, gerçek zamanlı Socket.IO bağlantısı üzerinden aynı odaya katılır, karakter seçer, labirent içinde altınları toplar, güçlendirme eşyaları kullanır ve birlikte merkez odasına ulaşmaya çalışır.

## Genel Bakış

- **Backend:** Node.js, Express ve Socket.IO ile gerçek zamanlı oda yönetimi, oyun durumu senkronizasyonu, hareket, güçlendirme ve seviye ilerleme yönetir.
- **Frontend:** React + Vite tabanlı bir web arayüzü. Oyuncular oynarken anlık bildirimler, tema seçimi ve dinamik oyun tahtası sunar.
- **Oyun Modu:** 2 oyunculu ortak mücadele
- **Hedef:** Labirentteki tüm altınları toplayıp, kapıları açıp, iki oyuncu birlikte merkez odaya ulaşarak bir sonraki seviyeye geçmek.

## Özellikler

- Gerçek zamanlı çok oyunculu co-op oynanış
- Sonraki seviyeye geçiş için her seviyede birlikte hareket
- Rastgele oluşturulan labirentler
- Altın toplama, kapıları açma ve seviye tamamlama sistemi
- Düşman hareketleri, güçlendirmeler ve canavar etkileşimleri
- Tema seçeneği: `Zindan` veya `Aşk` modu
- Oda oluşturma / katılma desteği

## Ekran Görüntüleri

Aşağıdaki görseller, oyunun ana akışını ve kullanıcı arayüzünü yansıtır.

![Lobi Ekranı](./assets/maze-screenshot-1.png)

![Oyun Ekranı](./assets/maze-screenshot-2.png)

![Seviye Tamamlama Ekranı](./assets/maze-screenshot-3.png)

## Teknolojiler

- Backend: `Node.js`, `Express`, `Socket.IO`
- Frontend: `React`, `Vite`, `socket.io-client`
- Kod yapısı: modüler backend dosyaları ve bileşen tabanlı React frontend

## Klasör Yapısı

```
Penguen/
  ├─ backend/
  │   ├─ package.json
  │   ├─ server.js
  │   ├─ game/
  │   │   ├─ enemyAI.js
  │   │   ├─ maze.js
  │   │   └─ state.js
  │   └─ socket/
  │       ├─ gameHandler.js
  │       └─ roomHandler.js
  └─ frontend/
      └─ penguin-client/
          ├─ package.json
          ├─ index.html
          ├─ vite.config.js
          └─ src/
              ├─ App.jsx
              ├─ main.jsx
              ├─ App.css
              ├─ components/
              │   ├─ Board.jsx
              │   ├─ LevelTransition.jsx
              │   ├─ Lobby.jsx
              │   ├─ MobileControls.jsx
              │   ├─ PlayerCard.jsx
              │   ├─ Score.jsx
              │   └─ SelectionScreen.jsx
              └─ services/
                  └─ socket.js
```

## Nasıl Çalıştırılır

### 1. Backend

1. `backend` dizinine geçin:
   ```bash
   cd backend
   ```
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. Sunucuyu başlatın:
   ```bash
   node server.js
   ```
4. Sunucu `3001` portunda çalışacaktır.

### 2. Frontend

1. `frontend/penguin-client` dizinine geçin:
   ```bash
   cd frontend/penguin-client
   ```
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```
4. Tarayıcınızda açılan adrese gidin ve oyuna başlayın.

> Not: Frontend `src/services/socket.js` içinde Socket.IO bağlantı adresi şu anda `http://192.168.1.103:3001` olarak ayarlı. Kendi geliştirme ortamınıza göre `localhost` veya yerel IP adresinizi buraya güncelleyin.

## Oyun Akışı

1. Bir oyuncu yeni bir oda oluşturur.
2. Diğer oyuncu oda kodu ile odaya katılır.
3. Her iki oyuncu da karakter seçer ve seçimlerini kilitler.
4. Oyun başladığında rastgele bir labirent oluşturulur.
5. Oyuncular:
   - Altınları toplar
   - Kapıları açmak için gerekli tüm altınları toplar
   - Düşmanlara çarpmadan veya güçlendiricilerle onları dondurarak/alt ederek ilerler
   - İki oyuncu birlikte merkez odaya ulaşınca seviye tamamlanır
6. 10 seviyeyi tamamlamak oyunu sonlandırır.

## Oynanış Mekanikleri

- `1` = Duvar
- `2` = Altın
- `3` = Kilitli kapı
- `4` = Dondurma güçlendirmesi
- `5` = Yenilmezlik güçlendirmesi
- `p1`, `p2` = Oyuncu pozisyonları
- `e1`, `e2`, `e3` = Düşmanlar

### Güçlendirmeler

- `Dondurma`: Düşmanları 5 saniye boyunca durdurur.
- `Yenilmezlik`: 7 saniye boyunca düşman çarpışmasını etkisiz hale getirir.

### Seviye Geçişi

- Tüm altınlar toplandığında merkezdeki kilitli kapılar açılır.
- Her iki oyuncu da merkez alanına ulaştığında seviye tamamlanır.
- 10. seviyeyi bitirmek oyunu tümüyle sonlandırır.

## Geliştirme İpuçları

- Socket.IO olayları backend `backend/socket` içindedir:
  - `roomHandler.js` - oda oluşturma, katılma, karakter seçimi, seviye geçiş
  - `gameHandler.js` - hareket kontrolü, güçlendirme toplama, oyun durumu güncelleme
- Labirent oluşturma `backend/game/maze.js` dosyasında yapılır.
- Oyun durumları `backend/game/state.js` içinde saklanır.
- Frontend `Board.jsx` klavye olaylarını dinler ve hareketleri backend'e gönderir.
- Tema değişikliği `App.jsx` içinde kontrol edilir.

## Değiştirilebilir Ayarlar

- Sunucu portu: `backend/server.js` içindedir.
- Socket bağlantısı: `frontend/penguin-client/src/services/socket.js` içinde.
- Labirent büyüklüğü ve zorluk: `backend/game/maze.js`.
- Düşman sayısı ve spawn mantığı: `backend/socket/roomHandler.js`.
