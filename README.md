# 🛠️ SupportHub
Modern, Premium IT Destek ve Envanter Yönetim Sistemi.

## 📌 Genel Bakış
**SupportHub**, IT departmanları ve kurum içi destek süreçlerini verimli bir şekilde yönetmek için tasarlanmış kapsamlı bir web uygulamasıdır. Kullanıcı taleplerinden donanım envanterine, mesajlaşmadan raporlamaya kadar tüm operasyonları tek bir modern arayüzde birleştirir.

---

## 📸 Uygulama İçi Görseller ve Özellikler

### 1. 📊 Dashboard (Yönetim Paneli)
Yöneticiler ve IT personeli için tasarlanmış, gerçek zamanlı istatistikler sunan cam görünümünde (Glassmorphism) modern panel.
- **Canlı Veriler:** Açık talepler, çözüm süreleri (MTTR), SLA uyumu ve iş yükü dağılımı.
- **Trend Analizi:** Haftalık talep yoğunluğu ve durum grafikleri.
![Dashboard Genel Bakış](img/dashboard.png)
![Dashboard Detay](img/dashboard1.png)

### 2. 🎫 Destek Talepleri (Tickets)
Kullanıcıların kolayca talep oluşturabildiği, IT ekibinin ise talepleri durumlarına (Açık, İşlemde, Çözüldü) göre filtreleyip yönetebildiği merkezi alan.
- **Gelişmiş Filtreleme:** Durum, öncelik ve arama özellikleri.
- **Liste ve Kanban Görünümü:** Esnek çalışma modları.
![Talep Listesi](img/tickets.png)

#### 📝 Talep Detayları ve İletişim
Her talep için özel bir sohbet alanı. Kullanıcı ve destek ekibi buradan yazışabilir, dosya paylaşabilir.
- **Hızlı Yanıtlar (Canned Responses):** Sık karşılaşılan durumlar için hazır şablonlar.
- **SLA Takibi:** Çözüm süresi için geri sayım göstergesi.
![Talep Sohbeti](img/tickets-icerigi.png)
![Talep Detayı](img/tickets-icerigi1.png)

#### 📥 Veri Dışa Aktarım (Excel Raporlama)
Çözülen veya tüm taleplerin detaylı bir şekilde Excel formatında raporlanması.
![Talep Raporlama](img/cozulen-excel-indirme.png)

### 3. 📚 Bilgi Bankası (Knowledge Base)
Sıkça sorulan sorular ve çözüm makaleleri için kütüphane. Kullanıcılar talep açmadan önce buradan çözüme ulaşabilir.
![Bilgi Bankası](img/bilgi-bankasi.png)

### 4. 💬 Mesajlar (Internal Messaging)
Ekip içi hızlı iletişim ve duyurular için entegre mesajlaşma modülü.
![Mesajlar](img/messages.png)

### 5. 💻 Envanter Yönetimi (Assets)
Kurumdaki tüm donanım ve yazılım varlıklarının takibi.
- **Detaylı Takip:** Seri numarası, zimmetli kişi, marka/model ve durum bilgisi.
- **Filtreleme:** Zimmetli, boşta veya tamirdeki cihazları ayrıştırma.
![Envanter Listesi](img/assets.png)

#### ➕ Yeni Varlık Ekleme
Sisteme kolayca yeni bir cihaz veya yazılım lisansı ekleme arayüzü.
![Varlık Ekleme](img/assets-varlik-ekleme.png)

#### 📥 Envanter Raporu
Tüm envanter listesinin Excel olarak indirilmesi.
![Envanter Excel](img/assets-excel-indirme.png)

### 6. 📈 Sistem Analizi (Reports)
Performansın görselleştirildiği raporlama ekranı. Personel bazlı performans, kategori dağılımı ve haftalık özetler.
- **Yazdırılabilir Format:** Raporlar doğrudan PDF veya yazıcı çıktısı için optimize edilmiştir.
![Sistem Raporları](img/reports.png)

### 7. ⚙️ Ayarlar (Settings)
Kullanıcı profili, güvenlik, bildirim tercihleri ve yönetici araçlarının bulunduğu kapsamlı ayarlar menüsü.
- **Profil Yönetimi:** Şifre ve iletişim bilgileri güncelleme.
- **Yönetici Araçları:** Sistem durumu kontrolü ve önbellek temizliği.
- **Güvenlik:** Aktif oturumları görüntüleme ve sonlandırma.
![Ayarlar](img/settings.png)

---
*Geliştirildi: 2026*

## 🚀 Kullanılan Teknolojiler

Bu proje, modern web geliştirme standartlarına uygun, yüksek performanslı ve ölçeklenebilir teknolojiler kullanılarak geliştirilmiştir.

### Frontend (İstemci Taraflı)
- **React 19**: En güncel React sürümü ile güçlü bileşen yapısı.
- **Vite**: Ultra hızlı geliştirme sunucusu ve build aracı.
- **Tailwind CSS v4**: Modern, responsive ve özelleştirilebilir stil kütüphanesi.
- **Zustand**: Hafif ve güçlü global durum yönetimi (State Management).
- **Lucide React**: Modern ve estetik ikon seti.
- **Recharts & Chart.js**: Gelişmiş veri görselleştirme ve grafikler.
- **Framer Motion**: Akıcı animasyonlar ve geçiş efektleri.
- **Axios**: HTTP istek yönetimi.

### Backend (Sunucu Taraflı)
- **.NET 8**: Yüksek performanslı, cross-platform uygulama çatısı.
- **ASP.NET Core Web API**: RESTful API servisleri.
- **Entity Framework Core**: Code-First yaklaşımı ile veritabanı yönetimi (ORM).
- **MediatR**: CQRS deseni ile temiz ve modüler mimari.
- **SQL Server / PostgreSQL**: Veritabanı (Yapılandırmaya göre değişebilir).

---

## 🛠️ Kurulum ve Çalıştırma

Projeyi yerel makinenizde çalıştırmak için aşağıdaki adımları izleyin.

### Gereksinimler
- Node.js (v18+)
- .NET 8 SDK
- SQL Server veya PostgreSQL

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/kullaniciadi/support-ticket.git
cd support-ticket
```

### 2. Backend Kurulumu
```bash
cd SupportTicket.Api
dotnet restore
dotnet ef database update  # Veritabanını oluşturur
dotnet run
```
*API varsayılan olarak `https://localhost:7153` (veya benzeri) adresinde çalışacaktır.*

### 3. Frontend Kurulumu
Yeni bir terminal açın ve:
```bash
cd client
npm install
npm run dev
```
*Uygulama `http://localhost:5173` adresinde çalışacaktır.*

---

## 🔐 Giriş Bilgileri (Demo)

Uygulamayı test etmek için aşağıdaki varsayılan kullanıcı hesaplarını kullanabilirsiniz:

| Rol | E-posta | Şifre |
| :--- | :--- | :--- |
| **Yönetici (Admin)** | `admin@support.com` | `Admin123!` |
| **IT Personeli** | `it@support.com` | `Password123!` |
| **Standart Kullanıcı** | `user@support.com` | `Password123!` |

---

## 🔒 Lisans
Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
