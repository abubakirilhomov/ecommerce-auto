# 👋 AutoUz loyihasiga xush kelibsiz! (Mirazim va Ahmadjon uchun qo‘llanma)

Salom, **Mirazim** va **Ahmadjon**! Sizlar **AutoUz** (O‘zbekistondagi avtosalonlar uchun onlayn do‘kon) jamoasiga qo‘shildingiz. Ushbu qo‘llanmada loyihani kompyuterga yuklab olish, ishga tushirish va birinchi vazifangizni AI-agent (Antigravity / Codex) yordamida bajarish bosqichma-bosqich yozilgan.

---

## 1. Loyiha haqida qisqacha
- **Texnologiyalar**: HTML5, Tailwind CSS v4, DaisyUI v5, Vanilla JS (ES Modules), Vite, GSAP, Swiper.js, `json-server`, PWA.
- **Qoidalar**:
  - `src/core/*`, `server/db.json`, `package.json` va `index.html` fayllariga tegmang.
  - Foydalanuvchi yoki API dan kelgan har qanday matnni HTML ga qo‘shishdan oldin `escapeHtml()` (`src/utils/sanitize.js`) orqali tozalang.
  - Sayt orqali `.zip` yoki fayl yuklamang — hamma kod **faqat Git terminal** orqali yuboriladi!

---

## 2. Loyihani yuklab olish va ishga tushirish

### 1-qadam: Klonlash va kutubxonalarni o‘rnatish (bir marta qilinadi)
Terminalni oching va quyidagi buyruqlarni ketma-ket yozing:
```bash
git clone https://github.com/abubakirilhomov/ecommerce-auto.git
cd ecommerce-auto
git checkout dev
git pull origin dev
npm install
```

### 2-qadam: Loyihani 2 ta terminalda ishga tushirish (har safar)
Sayt to‘liq ishlashi uchun **ham server**, **ham sayt** yoqilgan bo‘lishi kerak:

- **1-terminal (Backend / Ma’lumotlar bazasi)**:
  ```bash
  npm run server
  ```
  Server `http://localhost:3001` manzilida ishga tushadi.

- **2-terminal (Frontend / Sayt)**:
  ```bash
  npm run dev
  ```
  Brauzerda **`http://localhost:5173`** manzilini oching.

---

## 3. Git bilan ishlash tartibi

Har bir yangi vazifa oldidan albatta `dev` branchdan yangi branch oching:
```bash
git checkout dev
git pull origin dev
git checkout -b feat/ismingiz-vazifa
```

Vazifani tugatgandan keyin:
1. Sbor­kani tekshiring:
   ```bash
   npm run build
   ```
2. `task.md` da vazifangizni `[x]` qilib belgilang va `done.md` ga qisqa hisobot yozing.
3. GitHub'ga yuboring:
   ```bash
   git add .
   git commit -m "feat: qisqacha nima qilingani"
   git push -u origin feat/ismingiz-vazifa
   ```
4. GitHub saytida **`dev`** branchga Pull Request (PR) oching (**`main` ga emas!**) va **Merge tugmasini o‘zingiz bosmang** — timlid tekshirib qo‘shadi.

---

## 4. 🥊 Mirazim uchun 1-vazifa — `T-204` (Bosh sahifa + GSAP animatsiyalar)

### Terminalda branch oching:
```bash
git checkout dev
git pull origin dev
git checkout -b feat/mirazim-gsap-home
```

### AI-agentingizga (Antigravity / Codex) yozing:
```text
Прочитай AGENTS.md, docs/ARCHITECTURE.md, server/db.json и task.md.
Я Миразим. Моя первая задача — T-204:
1. Создай файл src/utils/animations.js с плавными GSAP-анимациями (появление Hero-блока и stagger-анимация карточек).
2. Создай главную страницу src/pages/HomePage.js (Hero-баннер с картинкой /images/hero-showcase.svg, популярные авто из store.getState().cars, быстрый переход в каталог #/catalog и подключение GSAP-анимаций).
3. Подключи renderHomePage к маршруту '/' в src/app.js (не удаляя шапку Руфины, AuthPage Абдуллоха и InstallPrompt).
Используй escapeHtml и sanitizeUrl из src/utils/sanitize.js. Не меняй src/core/* и server/db.json.
После выполнения проверь сборку (npm run build), отметь T-204 в task.md и добавь запись в done.md.
```

---

## 5. ⚽ Ahmadjon uchun 1-vazifa — `T-301` (Bildirishnomalar Toast + Sevimlilar sahifasi)

### Terminalda branch oching:
```bash
git checkout dev
git pull origin dev
git checkout -b feat/akhmadjon-toast-favorites
```

### AI-agentingizga (Antigravity / Codex) yozing:
```text
Прочитай AGENTS.md, docs/ARCHITECTURE.md, src/core/store.js, src/core/eventBus.js и task.md.
Я Ахмаджон. Моя первая задача — T-301:
1. Создай компонент уведомлений src/components/ui/Toast.js, который подписывается на eventBus ('toast:show') и показывает красивые DaisyUI-уведомления внутри контейнера #toast-root (с авто-скрытием и escapeHtml). Подключи его инициализацию в src/app.js.
2. Создай страницу «Избранное» src/pages/FavoritesPage.js, которая берет список избранных авто через selectFavoriteCars() из src/core/store.js, позволяет удалить авто из избранного через toggleFavorite(id) и показывает пустое состояние со ссылкой на #/catalog.
3. Подключи renderFavoritesPage к маршруту '/favorites' в src/app.js (не ломая существующие маршруты и шапку).
Не меняй src/core/* и server/db.json.
После выполнения проверь сборку (npm run build), отметь T-301 в task.md и добавь запись в done.md.
```

---

Omad, yigitlar! Savollar bo‘lsa, mentor (Abubakir) yoki timlid (Amirxon) dan so‘rang 🚀
