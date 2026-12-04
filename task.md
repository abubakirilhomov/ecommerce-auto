# 📋 Доска задач (Task Board) — AutoUz

**Обозначения статусов:**
- `[ ]` — К выполнению (Todo)
- `[/]` — В работе (In Progress)
- `[x]` — Выполнено (Done — не забудь перенести отчёт в `done.md`!)
- `[!]` — Заблокировано (нужна помощь ментора или Амирхона)

---

## 🗺 Дорожная карта до релиза (Roadmap по участникам)

Каждый участник идёт по своей цепочке задач **сверху вниз** (1 задача = 1 ветка от `dev` = 1 PR в `dev`).

| Ученик | Следующая задача | Дальше в цепочке до финала |
| :--- | :--- | :--- |
| **👑 Амирхон** | **T-122** (API генерации 3D `.glb` + `GLTFLoader`) | → **T-119** (финальная интеграция и деплой) |
| **🎬 Ислом** | **T-213** (Поделиться авто + Print/PDF версия) | Полировка медиа-карточки |
| **🎨 Руфина** | **T-314** (Логотипы дилеров в `DealersPage` + SVG-бейджи брендов) | Финальный визуальный лоск |
| **🛡 Абдуллох** | **T-313** (гибрид `uploadService` под Express) | Финальный аудит перед деплоем |
| **🥊 Миразим** | **T-204** (`HomePage.js` + GSAP) | → **T-205** (`CarFilters.js`) → **T-206** (`ComparePage.js` до 3 авто) |
| **⚽ Ахмаджон** | **T-315** (Мои заявки клиента: статусы брони/теста-драйва) | Тестирование воронки заказов |

---

## 👑 Амирхон (16 лет — Архитектор / Тимлид)
*Фокус: ядро SPA, база данных, статистика и финальная интеграция всего проекта.*
- [x] **T-101**: Инициализация проекта Vite + Tailwind CSS + DaisyUI + `json-server`.
- [x] **T-102**: Создание базовой базы данных `server/db.json`.
- [x] **T-103**: Реализация ядра `src/core/` (`router.js`, `store.js`, `eventBus.js`, `component.js`).
- [x] **T-104**: Слой API-клиента (`apiClient.js`, `carsService.js`, `dealersService.js`).
- [x] **T-110**: Селекторы фильтрации авто и хелперы `toggleFavorite`, `toggleCompare`.
- [x] **T-111**: `setTheme(theme)` и `loadInitialData()` (параллельная загрузка `cars` и `dealers`).
- [x] **T-112**: Сервис заявок `src/services/ordersService.js` + обработчик 404/ошибок API в `src/app.js`.
- [x] **T-113**: `selectDealerById(id)`, `getCarWithDealer(carId)` и делегирование `[data-action="toggle-favorite"]`.
- [x] **T-114**: `selectCarsByDealer(dealerId)` и делегирование `[data-action="toggle-compare"]`.
- [x] **T-115**: Страница автосалонов `src/pages/DealersPage.js` и маршрут `/dealers`.
- [x] **T-116**: Страница конкретного автосалона `renderDealerDetailsPage` и маршрут `/dealers/:id`.
- [x] **T-117**: Селектор `selectMarketStats(state?)` в `src/core/store.js` + фильтр автосалонов по городу в `src/pages/DealersPage.js`.
  - *Ветка*: `feat/amirkhon-market-stats` | *Файлы*: `src/core/store.js`, `src/pages/DealersPage.js`
- [x] **T-118**: Расширение `server/db.json` до 10–12 популярных в Узбекистане моделей (Chevrolet Onix, Monza, BYD Han, Chery Tiggo 7 Pro, Jetour X70, Li Auto L7) с валидными фото и характеристиками.
  - *Ветка*: `feat/amirkhon-expand-db` | *Файлы*: `server/db.json`
- [ ] **T-119**: Финальная интеграция в `src/app.js` (убрать все оставшиеся `renderPlaceholderPage`, проверить переходы между всеми 9 маршрутами) + финальное ревью PR.
  - *Ветка*: `feat/amirkhon-final-integration` | *Файлы*: `src/app.js`
- [x] **T-120**: 3D / 360° просмотр авто на **Three.js** (`src/components/cars/Car3DViewer.js`): 3D-подиум с вращением мышкой/пальцем (`OrbitControls`), плавным показом 4 ракурсов (`angles: { front, right, back, left }` или fallback на `images`) и 3D-превью кузова со сменой цвета + вкладка «3D / 360° обзор» на `CarDetailsPage.js`.
  - *Ветка*: `feat/amirkhon-3d-viewer` | *Файлы*: `src/components/cars/Car3DViewer.js`, `src/pages/CarDetailsPage.js`
- [x] **T-121**: Собственный **Node.js + Express** бэкенд в `backend/` (`backend/package.json`, `backend/server.js`, `express`, `cors`, `multer`) на порту `3001`: совместимые эндпоинты `/cars`, `/dealers`, `/orders`, `/users` (чтение/запись `server/db.json`) + реальная загрузка фото `POST /api/upload` через `multer` в `backend/uploads/` с раздачей статики `/uploads/...` + корневой скрипт `npm run backend`.
  - *Ветка*: `feat/amirkhon-express-backend` | *Файлы*: `backend/package.json`, `backend/server.js`, `backend/.env.example`, `package.json`
- [ ] **T-122**: Генерация настоящей **3D-модели (`.glb`)** на Express + обновление `Car3DViewer.js`: эндпоинт `POST /api/3d/generate` в `backend/server.js` (принимает 1–4 фото / `carId`, вызывает Tripo3D или Meshy.ai API по ключу `MODEL3D_API_KEY` из `.env`, а без ключа — возвращает понятный статус/демо-`.glb`) + поддержка `GLTFLoader` в `src/components/cars/Car3DViewer.js` (если у авто есть `model3dUrl`, грузим `.glb`; иначе — 360° просмотр из 4 фото).
  - *Ветка*: `feat/amirkhon-3d-glb-api` | *Файлы*: `backend/server.js`, `src/components/cars/Car3DViewer.js`, `src/services/carsService.js`

---

## 🎬 Ислом (13 лет — Каталог и Медиа)
*Фокус: карточки авто, каталог, галереи Swiper.js, быстрый просмотр.*
- [x] **T-201**: Форматтеры цен в UZS/USD и пробега (`formatters.js`) + `CarCard.js`.
- [x] **T-202**: Страница каталога `CatalogPage.js` (`/catalog`).
- [x] **T-203**: Детальная страница авто `CarDetailsPage.js` (`/cars/:id`) + галерея на **Swiper.js** (`CarGallery.js`).
- [x] **T-207**: Блок «Похожие автомобили» и кнопка «Оформить заявку / Тест-драйв» в `CarDetailsPage.js`.
- [x] **T-208**: Сортировка в `src/pages/CatalogPage.js` по цене (`priceUZS` ↑ / ↓) и году (`year` ↓) вместе с поиском и пагинацией «Показать ещё».
  - *Ветка*: `feat/islom-catalog-sort` | *Файлы*: `src/pages/CatalogPage.js`
- [x] **T-209**: Быстрый просмотр авто (Quick View) в `CatalogPage.js` с использованием `Modal.js` (краткие характеристики, фото и ссылки «Подробнее» / «Заявка»).
  - *Ветка*: `feat/islom-quick-view` | *Файлы*: `src/pages/CatalogPage.js`, `src/components/cars/CarCard.js`
- [x] **T-210**: Переключатель валюты `UZS` / `USD` и бейджи статуса («В наличии» / «Под заказ», «Новый» / «С пробегом») в `src/pages/CarDetailsPage.js`.
  - *Ветка*: `feat/islom-details-badges` | *Файлы*: `src/pages/CarDetailsPage.js`
- [x] **T-211**: Калькулятор автокредита / рассрочки (`src/components/cars/LoanCalculator.js`): ползунки первоначального взноса (`10%–70%`), срока (`12–60 мес.`), ставки и расчёт ежемесячного платежа в `UZS` и `USD` + подключение в `src/pages/CarDetailsPage.js`.
  - *Ветка*: `feat/islom-loan-calculator` | *Файлы*: `src/components/cars/LoanCalculator.js`, `src/pages/CarDetailsPage.js`
- [x] **T-212**: Гибридный блок видео-обзоров (`src/components/cars/CarVideoSection.js`): если у авто в `db.json` есть `videoReviews` (ссылки от автосалона на Instagram Reels / YouTube Shorts / TikTok) — рендерить embed/карточку с модальным плеером (`Modal.js`, `sanitizeUrl`), а если ссылок нет — показывать кнопки мгновенного поиска по модели (`brand + model`) в Instagram, TikTok и YouTube Shorts + подключение в `CarDetailsPage.js`.
  - *Ветка*: `feat/islom-video-reviews` | *Файлы*: `src/components/cars/CarVideoSection.js`, `src/pages/CarDetailsPage.js`
- [ ] **T-213**: Кнопка «Поделиться» (`navigator.share` / `navigator.clipboard` + `'toast:show'`) и «Распечатать / PDF» (`window.print()` + `@media print` стили в `main.css`) на странице `src/pages/CarDetailsPage.js`.
  - *Ветка*: `feat/islom-car-share-print` | *Файлы*: `src/pages/CarDetailsPage.js`, `src/styles/main.css`

---

## 🎨 Руфина (12 лет — UI/UX и Визуал)
*Фокус: темы DaisyUI, шапка/подвал, SVG-графика, модалки и финальная полировка.*
- [x] **T-105**: Дизайн-система и кастомные темы DaisyUI (`light` / `dark`) + шрифты `Inter` / `Manrope`.
- [x] **T-106**: `Header.js`, `Footer.js`, `MobileNav.js`, `navConfig.js`, `icons.js` и базовые SVG (`logo-autouz.svg`, `hero-showcase.svg`, `car-placeholder.svg`).
- [x] **T-305**: Компонент `Loader.js` и скелетон загрузки Hero-блока.
- [x] **T-307**: Компонент `Modal.js` и полировка адаптивности `375px+` в `CatalogPage.js` и `CarDetailsPage.js`.
- [x] **T-107**: SVG-логотипы 3 автосалонов (`dealer-1.svg`, `dealer-2.svg`, `dealer-3.svg`) в `public/images/dealers/` и обновление PWA-иконок в едином стиле.
  - *Ветка*: `feat/rufina-dealer-logos` | *Файлы*: `public/images/dealers/*`, `src/pages/DealersPage.js`
- [x] **T-308**: Красивые SVG-иллюстрации для пустых состояний (`empty-favorites.svg`, `empty-search.svg`, `404-car.svg`) в `public/images/` и подключение на страницах 404 и каталога.
  - *Ветка*: `feat/rufina-empty-illustrations` | *Файлы*: `public/images/*`, `src/app.js`, `src/pages/CatalogPage.js`
- [x] **T-309**: Финальный UI-аудит всех страниц (`light` и `dark` темы, экраны `375px`, `768px`, `1280px`, единые отступы и контрастность).
  - *Ветка*: `feat/rufina-final-ui-audit` | *Файлы*: `src/styles/main.css`, `src/pages/*`
- [ ] **T-314**: Подключить SVG-логотипы автосалонов (`public/images/dealers/dealer-1..3.svg`) в карточки дилеров в `src/pages/DealersPage.js` (с fallback на `/icons/logo-autouz.svg`) + создать стильные SVG-бейджи популярных марок авто (`Chevrolet`, `BYD`, `Kia`, `Hyundai`, `Chery`, `Jetour`, `Li Auto`) в `public/images/brands/`.
  - *Ветка*: `feat/rufina-dealer-badges-theme` | *Файлы*: `src/pages/DealersPage.js`, `public/images/brands/*`

---

## 🛡 Абдуллох (12 лет — Безопасность, Тесты и PWA)
*Фокус: защита от XSS, валидация, авторизация, автотесты и PWA.*
- [x] **T-108**: Защита от XSS (`sanitize.js`: `escapeHtml`, `sanitizeUrl`, `sanitizeText`) и валидаторы (`validators.js`).
- [x] **T-109**: PWA-индикатор оффлайн-режима и баннер установки (`InstallPrompt.js`).
- [x] **T-304**: Авторизация и выбор роли (`AuthPage.js` + `authService.js`) + защита маршрута `/dealer`.
- [x] **T-306**: Аудит XSS всех страниц/компонентов + автотесты `tests/security.test.js` (проверка `sanitize.js` и `validators.js`) + скрипт `npm run test:security` в `package.json`.
  - *Ветка*: `feat/abdulloh-security-tests` | *Файлы*: `tests/security.test.js`, `package.json`
- [x] **T-310**: Автотесты ядра `tests/store.test.js` (проверка `selectFilteredCars`, `toggleFavorite`, `toggleCompare` с лимитом 3, `selectMarketStats`) + скрипт `npm run test`.
  - *Ветка*: `feat/abdulloh-store-tests` | *Файлы*: `tests/store.test.js`, `package.json`
- [x] **T-311**: Финальная проверка PWA (`manifest.webmanifest`, оффлайн-кэш `vite-plugin-pwa`, meta-теги и иконки).
  - *Ветка*: `feat/abdulloh-pwa-audit` | *Файлы*: `public/manifest.webmanifest`, `vite.config.js`, `index.html`
- [x] **T-312**: Безопасная загрузка фото автосалонами: создать `src/services/uploadService.js` (сжатие выбранного файла через `<canvas>` до `900px` JPEG/WebP Data URL, чтобы не перегружать `db.json`, с заделом под замену на `POST /api/upload` в Express) + добавить `sanitizeImageSrc()` в `src/utils/sanitize.js` (разрешает только `http:`, `https:`, `/...` и растровые `data:image/(jpeg|png|webp);base64,...`, блокируя `svg+xml` и `html`).
  - *Ветка*: `feat/abdulloh-image-upload` | *Файлы*: `src/services/uploadService.js`, `src/utils/sanitize.js`
- [ ] **T-313**: Гибридный `uploadService.js` под Express: добавить отправку файла на `POST /api/upload` через `FormData` (если работает Express-бэкенд) с автоматическим fallback на локальное сжатие `<canvas>` (если запущен `json-server`), плюс проверку MIME-типа и автотест.
  - *Ветка*: `feat/abdulloh-express-upload` | *Файлы*: `src/services/uploadService.js`, `tests/security.test.js`

---

## 🥊 Миразим (14 лет — Интерактив, Фильтры и GSAP)
*Фокус: главная страница, GSAP-анимации, умные фильтры и сравнение авто.*
- [ ] **T-204**: Главная страница (`HomePage.js`) с Hero-баннером, популярными авто (`CarCard.js`), блоком статистики и **GSAP**-анимациями (`animations.js`), подключённая к маршруту `'/'` в `src/app.js`.
  - *Ветка*: `feat/mirazim-gsap-home` | *Файлы*: `src/utils/animations.js`, `src/pages/HomePage.js`, `src/app.js`
- [x] **T-205**: Панель умных фильтров (`CarFilters.js`): марка, город, тип топлива, максимальная цена, сброс фильтров + интеграция в `CatalogPage.js`.
  - *Ветка*: `feat/mirazim-car-filters` | *Файлы*: `src/components/cars/CarFilters.js`, `src/pages/CatalogPage.js`
- [ ] **T-206**: Страница сравнения автомобилей (`ComparePage.js` + `CarCompareModal.js`): сравнение до 3 авто из `selectCompareCars()` с подсветкой лучших характеристик, маршрут `'/compare'` в `src/app.js`.
  - *Ветка*: `feat/mirazim-compare-page` | *Файлы*: `src/pages/ComparePage.js`, `src/components/cars/CarCompareModal.js`, `src/app.js`

---

## ⚽ Ахмаджон (13 лет — Заказы, Избранное и Кабинет автосалона)
*Фокус: уведомления, избранное, оформление покупки/теста-драйва и кабинет дилера.*
- [x] **T-301**: Система уведомлений (`Toast.js` через `eventBus` `'toast:show'`) + страница «Избранное» (`FavoritesPage.js` на `selectFavoriteCars()`), маршрут `'/favorites'` в `src/app.js`.
  - *Ветка*: `feat/akhmadjon-toast-favorites` | *Файлы*: `src/components/ui/Toast.js`, `src/pages/FavoritesPage.js`, `src/app.js`
- [x] **T-302**: Страница оформления покупки / брони / тест-драйва (`CheckoutPage.js`): форма с валидацией `+998` (`validators.js`), отправка через `createOrder()` из `ordersService.js`, маршрут `'/checkout/:id'` в `src/app.js`.
  - *Ветка*: `feat/akhmadjon-checkout` | *Файлы*: `src/pages/CheckoutPage.js`, `src/app.js`
- [x] **T-303**: Кабинет автосалона (`DealerPage.js` + `DealerCarForm.js`): добавление/редактирование/удаление своих авто (`carsService`), **4 слота загрузки фото с 4-х сторон (`front`, `right`, `back`, `left`) через `uploadService.js`**, **поле для ссылок на видеообзоры (`videoReviews`: Instagram Reels / YouTube / TikTok)** и управление статусами входящих заявок (`ordersService`), маршрут `'/dealer'` в `src/app.js`.
  - *Ветка*: `feat/akhmadjon-dealer-cabinet` | *Файлы*: `src/pages/DealerPage.js`, `src/components/dealer/DealerCarForm.js`, `src/app.js`
- [ ] **T-315**: История и статус заявок клиента («Мои заявки»): при отправке заявки в `CheckoutPage.js` сохранять `id` заказа в `localStorage` (`autouz_my_orders`), а в `FavoritesPage.js` (или отдельной вкладке в `AuthPage.js`) показывать список отправленных клиентом заявок и их актуальный статус (`pending` / `confirmed` / `cancelled`) из `ordersService`.
  - *Ветка*: `feat/akhmadjon-my-orders` | *Файлы*: `src/pages/CheckoutPage.js`, `src/pages/FavoritesPage.js`

