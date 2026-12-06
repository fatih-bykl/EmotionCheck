# 🛡️ EmotionCheck - Duygusal Ton & İletişim Filtresi

🌐 **Canlı:** https://www.internetsihirbazi.com/emotioncheck/

> **"Öfke, stres veya aceleyle yazılan mesajları karşı tarafın gözünden analiz eden, iletişim kazalarını önleyen ve tek tuşla profesyonel formata revize eden yapay zeka asistanı."**

---

## 🌟 Çözülen Problem
İnsanlar öfkeliyken, stresliyken veya aceleyle patronuna, eşine, müşterisine ya da hocasına mesaj yazarken yanlış anlaşılabilecek sert, pasif-agresif veya emir verici ifadeler kullanır. Bu durum kariyer krizlerine, evlilik tartışmalarına ve müşteri kayıplarına yol açabilir.

**EmotionCheck**, e-posta veya WhatsApp mesajınızı göndermeden önce devreye girer:
1. **Duygusal Ton Dağılımı**: Örn: `%70 Pasif-Agresif, %20 Profesyonel, %10 Suçlayıcı`.
2. **Karşı Taraf Ne Hisseder?**: Hedef kitleye (Patron, Eş, Müşteri, Hoca vb.) göre psikolojik algıyı söyler (*"Bu cümle hiyerarşik olarak emir verici görünüyor ve ast-üst dengesini zedeliyor"*).
3. **Tetikleyici Kelime Tespiti**: Cümledeki gizli iğnelemeleri ve riskli kalıpları işaretler (*"bunu daha önce de söyledim"*, *"sen bilirsin"*, *"derhal"*).
4. **Tek Tuşla 4 Farklı Formata Revize**:
   - 🌿 **Daha Nazik & Empatik**
   - 🎯 **Daha Net & Asertif**
   - 🏢 **Kurumsal & Resmi**
   - 💬 **Dostane & Sıcak**
   - *Tek tıkla kopyalama ve doğrudan metne uygulama.*

---

## 💻 Çoklu Platform Desteği (Cross-Platform)

EmotionCheck tüm popüler platformlarda çalışacak şekilde mimarilendirilmiştir:

### 1. 🌐 Web & PWA (Tüm Tarayıcılar)
- Sıfır kurulumla tarayıcıda çalışır.
- PWA desteği sayesinde Chrome/Edge adres çubuğundaki **"Uygulamayı Yükle"** butonuna basılarak masaüstüne bağımsız uygulama olarak kurulabilir.
- **Lokal Çalıştırma:**
  ```bash
  npm run app
  # veya sadece üretim sunucusu:
  npm start
  ```
  Tarayıcınızda `http://localhost:3001` (veya geliştirme için `http://localhost:5173`) adresini açın.

- **🌐 Hosting Kurulumu (https://www.internetsihirbazi.com/emotioncheck/):**
  1. `npm run build:hosting` (veya `npm run build`) komutunu çalıştırın.
  2. Proje içinde üretilen `dist/` klasörünün içindeki tüm dosyaları (veya `emotioncheck_hosting.zip` dosyasını) hosting alanınızdaki `public_html/emotioncheck/` klasörüne kopyalayıp yapıştırın.
  3. `public_html/emotioncheck/` klasöründe `.htaccess` ve `api.php` hazır olarak bulunacaktır.
  4. Artık `https://www.internetsihirbazi.com/emotioncheck/` üzerinden anında kullanıma hazırdır!
  5. **Eski adresten geçiş:** `https://www.internetsihirbazi.com/tonecheck/` adresini kullananlar için `redirect-tonecheck/.htaccess` dosyasını `public_html/tonecheck/.htaccess` olarak yükleyin; eski adres otomatik olarak yeni adrese (301) yönlenir. Varsa `public_html/tonecheck/data/` klasörünü `public_html/emotioncheck/data/` altına taşıyın (eski `tonecheck_db.json` ilk açılışta otomatik olarak `emotioncheck_db.json` adına çevrilir).
  6. İleride kodda yaptığınız düzenlemeleri aktarmak için tek yapmanız gereken: `npm run build` yapıp `dist/` klasöründeki dosyaları tekrar hosting alanınıza kopyalayıp yapıştırmaktır.

---

### 2. 📱 Android (PWA & Yerel APK)
- **Hızlı Yükleme (PWA):** Android Chrome tarayıcısında `http://localhost:3001` adresine girip sağ üstteki `⋮` menüsünden **"Ana Ekrana Ekle"** veya **"Uygulamayı Yükle"** deyin. Bildirim destekli, tam ekran mobil uygulama olarak çalışır.
- **Capacitor ile Yerel APK Derleme:**
  ```bash
  npm run build
  npx cap add android
  npx cap open android
  ```

---

### 3. 🐧 Linux Masaüstü
- Yerel Electron penceresi ve sağ altta **Kompakt Floating Widget** modu mevcuttur.
- **Çalıştırma:**
  ```bash
  npm run electron
  ```

---

### 4. 🪟 Windows Masaüstü
- Windows 10/11 için hem Electron yerel masaüstü penceresi hem de Microsoft Edge PWA kurulumu desteklenir.
- **Çalıştırma:**
  ```bash
  npm run electron
  ```

---

### 5. 🧩 Tarayıcı Eklentisi (Chrome, Edge, Brave, Firefox)
WhatsApp Web ve Gmail üzerinde çalışırken mesajlarınızı kutudan çıkmadan denetleyebilirsiniz.
- `extension/` klasörü hazır Manifest V3 formatındadır.
- **Yükleme:**
  1. Tarayıcınızda `chrome://extensions` adresine gidin.
  2. Sağ üstteki **"Geliştirici Modu" (Developer Mode)** seçeneğini açın.
  3. **"Paketlenmemiş Öğe Yükle" (Load unpacked)** butonuna basıp bu projedeki `extension/` klasörünü seçin.

---

## 🎨 Modern Tema & Arayüz
- **Aydınlık & Karanlık Mod:** Sağ üstteki Güneş / Ay ikonuyla tek tıkla geçiş yapabilir, tercihiniz tarayıcı hafızasında saklanır.
- **Kompakt Widget Modu:** WhatsApp Web veya Outlook'un yanına konumlandırmak için mini pencere moduna geçilebilir.
- **Alıcı Seçici:**
  - 👔 Patron / Yönetici
  - 💼 Müşteri / Ortak
  - ❤️ Eş / Partner / Aile
  - 🎓 Hoca / Akademisyen
  - 🤝 İş Arkadaşı
  - 👥 Genel

---

## 🔐 Google Hesabı ile Giriş
- Google Hesabınız ile güvenli oturum açma desteği.
- Analiz geçmişinizi, kullanım istatistiklerinizi ve tercihlerinizi bulutla senkronize eder.

---

## ⚙️ Yönetici Kontrol Paneli (Admin Dashboard)
Tüm sistem parametrelerini yönetmek için gelişmiş bir kontrol paneli bulunmaktadır.

- **Admin Giriş Bilgileri:**
  - **Kullanıcı Adı:** `admin`
  - **Şifre:** `admin`
- *(Şifreyi kontrol panelinin Güvenlik sekmesinden istediğiniz zaman değiştirebilirsiniz).*

### Kontrol Paneli Özellikleri:
1. **Genel Bakış & Metrikler:** Toplam analiz sayısı, engellenen iletişim kazası oranı, en sık rastlanan negatif ton dağılım grafikleri.
2. **Yapay Zeka & Gemini Ayarları:**
   - Google AI Studio API anahtarı ekleme / güncelleme.
   - Model seçimi (`gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-argon`).
   - Sıcaklık (Temperature) ve sistem psikoloji talimatları.
   - *API anahtarı girilmediğinde sistem dahili psikolinguistik kural motoruyla (offline) %100 kesintisiz çalışmaya devam eder.*
3. **Tetikleyici Filtre Kuralları:** Özel pasif-agresif veya riskli kelime/kalıplar ekleme (`"sen bilirsin"`, `"derhal"`, vb.).
4. **Kullanıcı Yönetimi:** Sisteme giriş yapan Google ve misafir kullanıcıları listeleme, hesap engelleme/engeli kaldırma.
5. **Denetim Günlükleri (Audit Logs):** Gönderilen mesajların filtre geçmişini ve alıcı algısını canlı inceleme.

---

## 🚀 Hızlı Başlangıç

```bash
# 1. Projeyi indirin ve bağımlılıkları kurun
git clone https://github.com/fatih-bykl/EmotionCheck.git
cd EmotionCheck
npm install

# 2. Uygulamayı ve Sunucuyu Başlatın
npm run app
# veya
npm start

# 3. Tarayıcıda Açın
# http://localhost:3001
```
