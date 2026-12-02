# 📋 Доска задач (Task Board) — AutoUz

**Обозначения статусов:**
- `[ ]` — К выполнению (Todo)
- `[/]` — В работе (In Progress)
- `[x]` — Выполнено (Done — не забудь перенести отчет в `done.md`!)
- `[!]` — Заблокировано (нужна помощь ментора или Амирхона)

---

## 🎯 План текущего спринта (обновлено 2026-12-02)

| Ученик | Главная задача | Ветка (от `dev`) | Основные файлы |
| :--- | :--- | :--- | :--- |
| **Амирхон** | **T-117**: Фильтр автосалонов по городу в `DealersPage` + статистика каталога в `store.js` | `feat/amirkhon-market-stats` | `src/core/store.js`, `src/pages/DealersPage.js` |
| **Ислом** | **T-208**: Сортировка по цене и году в `CatalogPage` | `feat/islom-catalog-sort` | `src/pages/CatalogPage.js` |
| **Руфина** | **T-107**: SVG-логотипы автосалонов (Tashkent Auto Plaza, BYD Sergeli, Samarkand Motors) | `feat/rufina-dealer-logos` | `public/images/dealers/*` |
| **Абдуллох** | **T-306**: Аудит безопасности и автотесты `tests/security.test.js` | `feat/abdulloh-security-tests` | `tests/security.test.js`, `package.json` |
| **Миразим** | **T-204** (`HomePage.js` + GSAP) → затем **T-205** (`CarFilters.js`) | `feat/mirazim-gsap-home` | `src/utils/animations.js`, `src/pages/HomePage.js` |
| **Ахмаджон** | **T-301** (`Toast.js` + `FavoritesPage.js`) → затем **T-302** | `feat/akhmadjon-toast-favorites` | `src/components/ui/Toast.js`, `src/pages/FavoritesPage.js` |

> **Напоминание**: все ветки создаются строго через `git checkout dev && git pull origin dev && git checkout -b feat/...`, а PR открываются только в `dev`.

---

## 🚀 Спринт 1: Фундамент и запуск проекта

### 👑 Амирхон (16 лет — Архитектор / Тимлид)
*Фокус: архитектура, движок SPA, структура данных (как в играх — главный цикл и состояние).*
- [x] **T-101**: Инициализация проекта Vite + Tailwind CSS + DaisyUI + `json-server` (`package.json`, `vite.config.js`, `index.html`, скрипты `dev`, `server`, `build`).
  - *Файлы*: `package.json`, `vite.config.js`, `index.html`, `src/styles/main.css`
- [x] **T-102**: Создание базы данных `server/db.json` (автосалоны Узбекистана, 6 моделей авто, тестовые заказы и пользователи).
  - *Файлы*: `server/db.json`
- [x] **T-103**: Реализация ядра `src/core/` — SPA-роутер (`router.js`), глобальный `store.js` с подписками и `eventBus.js`.
  - *Файлы*: `src/core/router.js`, `src/core/store.js`, `src/core/eventBus.js`, `src/core/component.js`
- [x] **T-104**: Слой API-клиента (`apiClient.js` и `carsService.js`, `dealersService.js`).
  - *Файлы*: `src/services/apiClient.js`, `src/services/carsService.js`, `src/services/dealersService.js`
- [x] **T-110**: Расширение `store.js` (селекторы фильтрации авто и хелперы `toggleFavorite`, `toggleCompare`) + ревью PR команды в `dev`.
  - *Файлы*: `src/core/store.js`, `src/services/carsService.js`
- [x] **T-111**: Добавить `setTheme(theme)` и `loadInitialData()` (параллельная загрузка `cars` и `dealers` с обработкой ошибок) + ревью PR команды строго в ветку `dev`.
  - *Файлы*: `src/core/store.js`, `src/services/carsService.js`, `src/services/dealersService.js`
- [x] **T-112**: Создать сервис заявок `src/services/ordersService.js` (CRUD для `/orders`: создание брони/тест-драйва, получение заявок по `dealerId`) и добавить обработчик 404/ошибок API в `src/app.js`.
  - *Файлы*: `src/services/ordersService.js`, `src/app.js`
- [x] **T-113**: Добавить селектор `selectDealerById(id)` и хелпер `getCarWithDealer(carId)` в `src/core/store.js` (+ методы store), а в `src/app.js` — глобальное делегирование кликов по `[data-action="toggle-favorite"]`.
  - *Файлы*: `src/core/store.js`, `src/app.js`
- [x] **T-114**: Добавить глобальное делегирование кликов по `[data-action="toggle-compare"]` в `src/app.js` (вызов `toggleCompare(carId)`, событие `'compare-change'` в `eventBus`, и `'toast:show'` при `limitReached`) + селектор `selectCarsByDealer(dealerId)` в `src/core/store.js`.
  - *Файлы*: `src/core/store.js`, `src/app.js`
- [x] **T-115**: Создать страницу автосалонов `src/pages/DealersPage.js` (список дилеров из `store`, рейтинг, город, телефон, количество авто через `selectCarsByDealer`) и подключить маршрут `/dealers` в `src/app.js`.
  - *Файлы*: `src/pages/DealersPage.js`, `src/app.js`
- [x] **T-116**: Добавить страницу конкретного автосалона `renderDealerDetailsPage` (профиль дилера + сетка его автомобилей через `selectCarsByDealer` и `CarCard.js`) и подключить маршрут `/dealers/:id` в `src/app.js`.
  - *Файлы*: `src/pages/DealersPage.js`, `src/app.js`
- [ ] **T-117**: Добавить селектор `selectMarketStats(state)` в `src/core/store.js` (кол-во авто, дилеров, брендов, городов, минимальная/средняя цена) и фильтр автосалонов по городу в `src/pages/DealersPage.js`.
  - *Файлы*: `src/core/store.js`, `src/pages/DealersPage.js`

### 🎨 Руфина (12 лет — UI/UX и Визуал)
*Фокус: красота, цвета, иллюстрации/иконки, гармония интерфейса.*
- [x] **T-105**: Настройка дизайн-системы и тем DaisyUI (светлая и темная тема, брендовые цвета AutoUz, шрифты).
  - *Файлы*: `src/styles/main.css`, `index.html`
- [x] **T-106**: Верстка шапки (`Header.js`), подвала (`Footer.js`) и мобильного меню (`MobileNav.js`) с переключателем темы, логотипом и счётчиками избранного/сравнения.
  - *Файлы*: `src/components/layout/Header.js`, `src/components/layout/Footer.js`, `src/components/layout/MobileNav.js`
- [ ] **T-107**: Подготовка графики: showcase-изображение автомобиля для Hero-баннера, набор SVG-иконок, логотипы автосалонов и заглушка `car-placeholder.svg` + иконки PWA (`192x192`, `512x512`).
  - *Файлы*: `public/icons/*`, `public/images/*`

### 🛡 Абдуллох (12 лет — Безопасность и PWA)
*Фокус: защита от взлома (XSS), валидация, авторизация, оффлайн-режим.*
- [x] **T-108**: Модуль защиты от XSS (`sanitize.js` с функцией `escapeHtml`) и валидаторы форм (`validators.js` — проверка телефона `+998`, цены, года).
  - *Файлы*: `src/utils/sanitize.js`, `src/utils/validators.js`
- [x] **T-109**: PWA-доработка: индикатор оффлайн-режима и кнопка/баннер установки приложения (`InstallPrompt.js`) + проверка кэширования в DevTools.
  - *Файлы*: `src/components/ui/InstallPrompt.js`, `src/app.js`, `public/manifest.webmanifest`, `vite.config.js`

---

## 🚘 Спринт 2: Каталог, Медиа и Интерактив (зависит от T-101..T-104)

### 🎬 Ислом (13 лет — Каталог и Медиа)
*Фокус: машины, характеристики, фото-галереи и визуальная подача авто.*
- [x] **T-201** *(Переделать: не загружать `auto.zip`, создать ветку `feat/islom-car-card` от `dev`)*: Компонент карточки авто (`CarCard.js`) и форматтеры цен в UZS/USD и пробега (`formatters.js`).
  - *Файлы*: `src/components/cars/CarCard.js`, `src/utils/formatters.js`
- [x] **T-202**: Страница каталога (`CatalogPage.js`) с сеткой авто, пагинацией/загрузкой и состоянием «Ничего не найдено».
  - *Файлы*: `src/pages/CatalogPage.js`
- [x] **T-203**: Детальная страница авто (`CarDetailsPage.js`) + интерактивная галерея фото на **Swiper.js** (`CarGallery.js`) и таблица характеристик.
  - *Файлы*: `src/pages/CarDetailsPage.js`, `src/components/cars/CarGallery.js`
- [x] **T-207**: Блок «Похожие автомобили» (до 3 карточек `CarCard.js` того же `bodyType`/`brand`) и кнопка «Оформить заявку / Тест-драйв» на детальной странице.
  - *Файлы*: `src/pages/CarDetailsPage.js`
- [ ] **T-208**: Добавить в `src/pages/CatalogPage.js` сортировку по цене (сначала дешевле / дороже) и году (сначала новее), а также быстрый переход по клику на карточку.
  - *Файлы*: `src/pages/CatalogPage.js`

### 🥊 Миразим (14 лет — Интерактив, Фильтры и GSAP)
*Фокус: скорость, динамика, анимации, сравнение авто.*
- [ ] **T-204**: Главная страница (`HomePage.js`) с Hero-баннером и плавными **GSAP**-анимациями (`animations.js`) появления карточек и скролла.
  - *Файлы*: `src/pages/HomePage.js`, `src/utils/animations.js`
- [ ] **T-205**: Панель умных фильтров и поиска (`CarFilters.js`): по марке, городу (Ташкент, Самарканд и др.), цене, типу топлива.
  - *Файлы*: `src/components/cars/CarFilters.js`
- [ ] **T-206**: Страница сравнения автомобилей (`ComparePage.js`): выбор до 3 авто и наглядное сравнение их характеристик.
  - *Файлы*: `src/pages/ComparePage.js`, `src/components/cars/CarCompareModal.js`

---

## 🛒 Спринт 3: Покупка, Кабинет Автосалона и Авторизация

### ⚽ Ахмаджон (13 лет — Заказы, Избранное и Кабинет дилера)
*Фокус: пользовательский путь покупки, уведомления и добавление авто салонами.*
- [ ] **T-301**: Система уведомлений (`Toast.js`) и страница «Избранное» (`FavoritesPage.js`) с сохранением в `localStorage`.
  - *Файлы*: `src/components/ui/Toast.js`, `src/pages/FavoritesPage.js`
- [ ] **T-302**: Оформление заявки на покупку / бронь / тест-драйв (`CheckoutPage.js` + `ordersService.js` -> POST в `json-server`).
  - *Файлы*: `src/pages/CheckoutPage.js`, `src/services/ordersService.js`
- [ ] **T-303**: Кабинет автосалона (`DealerPage.js` + `DealerCarForm.js`): добавление новой модели авто в каталог, редактирование и удаление своих авто.
  - *Файлы*: `src/pages/DealerPage.js`, `src/components/dealer/DealerCarForm.js`

### 🛡 Абдуллох (12 лет — Роли и Защита кабинета)
- [x] **T-304**: Страница входа и выбора роли (`AuthPage.js` + `authService.js`): Клиент или Автосалон, защита маршрута `DealerPage` от неавторизованных пользователей.
  - *Файлы*: `src/pages/AuthPage.js`, `src/services/authService.js`
- [ ] **T-306**: Аудит безопасности и автотест утилит (`tests/security.test.js`): проверить все компоненты на использование `escapeHtml`/`sanitizeUrl`, написать Node-тест для `sanitize.js` и `validators.js` + скрипт `npm run test:security`.
  - *Файлы*: `tests/security.test.js`, `package.json`

### 🎨 Руфина (12 лет — Финальная полировка UI)
- [x] **T-305**: Компонент `Loader.js` (спиннер загрузки) и скелетон Hero-блока в `src/app.js`.
  - *Файлы*: `src/components/ui/Loader.js`, `src/app.js`
- [x] **T-307**: Компонент модального окна `src/components/ui/Modal.js` (на DaisyUI `dialog.modal` с `openModal()` / `closeModal()` и `escapeHtml`) + финальная проверка отступов/адаптивности на всех страницах (и запись в `done.md`).
  - *Файлы*: `src/components/ui/Modal.js`, `done.md`
