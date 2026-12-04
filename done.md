# ✅ Журнал выполненных задач (Done Log) — AutoUz

Сюда ученики и их AI-агенты записывают каждую завершенную задачу после проверки (`npm run build` и тест в браузере).

---

## 📝 Шаблон записи

```markdown
### [T-XXX] Название задачи
- **Исполнитель**: Имя
- **Ветка / Коммит**: `feat/name-task` (`abc1234`)
- **Дата**: ГГГГ-ММ-ДД
- **Что сделано**:
  - Краткий список созданных/измененных файлов и функций.
- **Как проверено**:
  - `npm run build` прошел успешно; проверено в браузере на ширине 375px и 1280px.
```

---

## 🏆 Выполненные задачи

### [Audit] Финальный аудит безопасности и совместимости перед Спринтом 4
- **Исполнитель**: Абдуллох
- **Ветка**: `feat/abdulloh-final-audit`
- **Дата**: 2026-12-05
- **Что сделано**:
  - В [src/components/cars/CarCard.js](src/components/cars/CarCard.js) удалено обращение к необъявленной переменной `brandLogo` (устранявшее ошибку `ReferenceError`).
  - В [src/components/cars/Car3DViewer.js](src/components/cars/Car3DViewer.js), [src/pages/CatalogPage.js](src/pages/CatalogPage.js) и [src/pages/FavoritesPage.js](src/pages/FavoritesPage.js) проверка URL изображений переведена на `sanitizeImageSrc()` (добавлена поддержка `car.imageAngles` в `Car3DViewer.js` и безопасных Data URL с `<canvas>`).
  - В [src/services/uploadService.js](src/services/uploadService.js) усилена проверка расширений файлов и MIME-типа ответа Express.
  - В [tests/security.test.js](tests/security.test.js) добавлены XSS-тесты для `DealerCarForm`, `CarVideoSection`, `LoanCalculator`, `CarFilters`, `CarCompareModal` и тесты гибридного `uploadService`.
  - В `done.md` удалены остаточные маркеры `<<<<<<< HEAD`.
- **Как проверено**:
  - Ожидает локального запуска `npm.cmd run test` и `npm.cmd run build` в Git Bash.

### [T-121] Express-бэкенд и загрузка фотографий
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-express-backend`
- **Дата**: 2026-12-04
- **Что сделано**:
  - Созданы `backend/package.json`, `backend/server.js` и `backend/.env.example`; добавлены Express CRUD-эндпоинты для `cars`, `dealers`, `orders` и `users`, работающие с `server/db.json`.
  - Добавлена загрузка JPEG/PNG/WebP через `POST /api/upload` в `backend/uploads/`, раздача файлов по `/uploads/...`, настройки CORS и корневой скрипт `npm run backend`.
  - Добавлены backend-зависимости и исключения `.gitignore` для `.env` и загруженных фотографий.
- **Как проверено**:
  - `npm run build` выполнен успешно; `git diff --check` выполнен успешно.
  - На отдельной копии базы проверены `GET /cars`, CRUD `/users`, загрузка PNG и доступность загруженного файла по `/uploads/...`.

### [T-302] Оформление покупки / брони / тест-драйва
- **Исполнитель**: Ахмаджон
- **Ветка**: `feat/akhmadjon-checkout`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Создана страница `src/pages/CheckoutPage.js` с данными автомобиля и автосалона, выбором типа заявки, проверкой имени и телефона `+998`, отправкой через `createOrder()` и состояниями успеха/ошибки.
  - Маршрут `/checkout/:id` подключён в `src/app.js`.
- **Как проверено**:
  - `npm run build` выполнен успешно.

### [T-303] Кабинет автосалона и управление заявками
- **Исполнитель**: Ахмаджон
- **Ветка**: `feat/akhmadjon-dealer-cabinet`
- **Дата**: 2026-12-03
- **Что сделано**:
  - Созданы `src/pages/DealerPage.js` и `src/components/dealer/DealerCarForm.js`: дилер управляет только своими авто, загружает фото с четырёх сторон через `uploadService`, добавляет разрешённые ссылки Instagram/YouTube/TikTok и меняет статусы входящих заявок через `ordersService`.
  - Маршрут `/dealer` подключён к кабинету. `CarCard` и `CarGallery` используют `sanitizeImageSrc`, чтобы безопасно показывать сжатые фото из `uploadService`.
- **Как проверено**:
  - `npm run build` и `git diff --check` выполнены успешно.

### [T-117] Статистика рынка и фильтр автосалонов по городу
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-market-stats`
- **Дата**: 2026-12-02
- **Что сделано**:
  - В `src/core/store.js` добавлен `selectMarketStats(state?)`, который считает автомобили, автосалоны, города и среднюю цену.
  - В `src/pages/DealersPage.js` выведена статистика и добавлен фильтр по городу с обновлением числа результатов.
- **Как проверено**:
  - `npm run build` и `git diff --check` выполнены успешно.

### [T-118] Расширение каталога автомобилей до 12 моделей
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-expand-db`
- **Дата**: 2026-12-02
- **Что сделано**:
  - В `server/db.json` добавлены Chevrolet Onix, Chevrolet Monza, BYD Han EV, Chery Tiggo 7 Pro, Jetour X70 Plus и Li Auto L7; каждой записи назначен существующий дилер, добавлены фото, цены и характеристики.
  - Характеристики сверены с официальными страницами [Chevrolet Uzbekistan](https://chevrolet.uz/ru/onix), [BYD Uzbekistan](https://www.byd.com/uz/car/han), [Chery Uzbekistan](https://www.cheryauto.uz/ru/models/tiggo-7-pro/), [Jetour X70 Plus](https://www.jetouriraq.com/x70Plus/specification) и [Li Auto L7](https://www.liauto.com/L7).
- **Как проверено**:
  - JSON успешно разобран; проверены 12 автомобилей, уникальность ID и наличие у новых записей дилера, фото и характеристик.
  - `npm run build` выполнен успешно.

### [T-120] 3D / 360° просмотр автомобиля на Three.js
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-3d-viewer`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Создан `src/components/cars/Car3DViewer.js`: интерактивная процедурная 3D-модель с OrbitControls, четырьмя плавными ракурсами камеры, выбором цвета кузова и фоторакурсами из `car.angles` либо `car.images`.
  - На `CarDetailsPage.js` добавлены вкладки «Фото» и «3D / 360° обзор»; Three.js загружается динамически при открытии 3D-вкладки, а ресурсы сцены освобождаются при размонтировании страницы.
- **Как проверено**:
  - `npm run build` и `git diff --check` выполнены успешно.
### [T-101 .. T-104] Фундамент проекта AutoUz (Vite + Core SPA + API + DB)
- **Исполнитель**: Абубакир (Тимлид / Ментор)
- **Дата**: 2026-11-25
- **Что сделано**:
  - Настроен `package.json`, `vite.config.js` (Tailwind CSS v4, DaisyUI v5, `vite-plugin-pwa`), `index.html`, `src/styles/main.css`.
  - Создана база данных `server/db.json` (автосалоны, 6 моделей авто, заказы, пользователи) и PWA-манифест `public/manifest.webmanifest` с иконками.
  - Реализовано SPA-ядро: `src/core/router.js`, `src/core/store.js`, `src/core/eventBus.js`, `src/core/component.js`.
  - Реализован слой сервисов: `src/services/apiClient.js`, `src/services/carsService.js`, `src/services/dealersService.js` и базовый `src/utils/sanitize.js`.
  - Собрана стартовая точка входа `src/app.js` с проверкой подключения к `json-server` и маршрутами-заглушками для команды.
- **Как проверено**:
  - `npm run build` выполнен успешно.

### [T-110] Расширение `store.js` и фильтрация в `carsService.js`
- **Исполнитель**: Амирхон
- **Ветка / Коммит**: `feat/amirxon-store-selectors`
- **Дата**: 2026-11-25
- **Что сделано**:
  - В `src/core/store.js` добавлены константы `DEFAULT_FILTERS`, `MAX_COMPARE_ITEMS` (3), селекторы `selectFilteredCars`, `selectFilterOptions`, `selectFavoriteCars`, `selectCompareCars`, `isFavorite`, `isInCompare` и хелперы `toggleFavorite`, `toggleCompare`, `setFilters`, `resetFilters` (доступны как именованные экспорты и методы `store`).
  - В `src/services/carsService.js` добавлена поддержка query-параметров в `getAll(params)`, а также методы `getFiltered(filters)`, `getByDealer(dealerId)` и `getFeatured()`.
- **Как проверено**:
  - `npm run build` прошел успешно; селекторы фильтрации, `toggleFavorite` и `toggleCompare` (включая ограничение до 3 авто) проверены автотестом на данных из `server/db.json`.

### [T-105] Настройка дизайн-системы и тем DaisyUI (AutoUz)
- **Исполнитель**: Руфина
- **Ветка**: `feat/rufina-daisyui-theme`
- **Дата**: 2026-11-25
- **Что сделано**:
  - В `src/styles/main.css` настроены токены Tailwind CSS v4 (`@theme` с `--font-sans` и `--font-display`, фирменные цвета бренда), кастомные темы DaisyUI v5 `light` (по умолчанию) и `dark` (`prefersdark: true`) с брендовой палитрой AutoUz (`#2563eb` / `#3b82f6`, бирюзовый акцент `#06b6d4` / `#22d3ee`, поверхности `#ffffff` / `#f4f7fb` и `#131c31` / `#0f172a`, скругления и базовые хелперы `.autouz-price`, `.autouz-card-hover`).
  - В `index.html` подключены шрифты Google Fonts `Inter` и `Manrope` (с поддержкой кириллицы) и применены базовые классы типографики и плавного переключения темы.
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно за 929ms; в собранном CSS проверено наличие переменных обеих тем (`light` и `dark`) и шрифтов без дублирования стандартных тем DaisyUI.

### [T-108] Модуль защиты от XSS и валидаторы форм
- **Исполнитель**: Абдуллох
- **Ветка**: `feat/abdulloh-validators-xss`
- **Дата**: 2026-11-25
- **Что сделано**:
  - Дополнен `src/utils/sanitize.js`: добавлены `sanitizeUrl` (блокировка `javascript:`, `data:`, `vbscript:`, `//...` и кодирование опасных символов атрибутов) и `sanitizeText`, сохранена `escapeHtml`.
  - Создан `src/utils/validators.js`: реализованы `validateRequired`, `validateLength`, `normalizeUzPhone`, `validateUzPhone`, `validatePrice`, `validateYear`, `validateMileage`, `validateEmail`, `validateSafeUrl`, `validateForm` и булевы хелперы (`isNonEmpty`, `isValidUzPhone`, `isValidPrice`, `isValidYear`, `isValidEmail`).
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно; все функции проверены через Node.js (`assert`).

### [T-109] Компонент установки PWA и индикатор оффлайн-режима
- **Исполнитель**: Абдуллох
- **Ветка**: `feat/abdulloh-pwa-install`
- **Дата**: 2026-11-27
- **Что сделано**:
  - Создан компонент [InstallPrompt.js](src/components/ui/InstallPrompt.js):
    - `InstallPrompt(props)` — чистый рендер баннера установки PWA и индикатора оффлайн/онлайн статуса на DaisyUI + Tailwind CSS с экранированием текста через `escapeHtml`.
    - `initInstallPrompt(customContainer)` — обработка событий `beforeinstallprompt`, `appinstalled`, `online`, `offline`, скрытие баннера на текущую сессию через `sessionStorage`, возврат функции `cleanup()`.
  - Компонент подключен в [src/app.js](src/app.js) внутри `bootstrap()`.
- **Как проверено**:
  - Проверено в браузере через `npm run build` и `npm run preview` (оффлайн/онлайн уведомления и баннер установки PWA).

### [T-106] Шапка, мобильное меню, подвал и SVG-графика
- **Исполнитель**: Руфина
- **Ветка**: `feat/rufina-header-footer` (`049dea9`)
- **Дата**: 2026-11-30
- **Что сделано**:
  - Созданы `Header.js`, `MobileNav.js`, `Footer.js`, `navConfig.js`, `icons.js`.
  - Добавлены SVG-ресурсы: `public/icons/logo-autouz.svg`, `public/images/hero-showcase.svg`, `public/images/car-placeholder.svg`.

### [T-111] Переключение темы `setTheme` и `loadInitialData()`
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-theme-init` (`5b875d0`, перенесены только чистые файлы без `auto_unzipped/`)
- **Дата**: 2026-11-27
- **Что сделано**:
  - В `src/core/store.js` добавлены `setTheme(theme)`, `toggleTheme()`, `loadInitialData()`, обёрнуты `apiClient.js`, `carsService.js`, `dealersService.js`.

### [T-304] Авторизация, выбор роли и защита маршрута `/dealer`
- **Исполнитель**: Абдуллох
- **Ветка**: `feat/abdulloh-auth-guard` (`05b7f70`)
- **Дата**: 2026-11-27
- **Что сделано**:
  - Созданы `src/services/authService.js` и `src/pages/AuthPage.js`, в `src/app.js` добавлен `protectDealerRoute` и маршрут `/auth`.

### [T-112] Сервис заявок `ordersService.js` и обработчик 404/ошибок API
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-orders-service`
- **Дата**: 2026-11-30
- **Что сделано**:
  - Создан `src/services/ordersService.js` (CRUD для `/orders`), в `src/app.js` добавлены `render404Page` и `renderApiErrorPage`.
- **Как проверено**:
  - `npm run build` выполнен успешно; 404-страница проверена по маршруту `#/nonexistent`; баннер ошибки появляется при недоступном `json-server`.

### [T-201] Форматтеры цен (UZS / USD), пробега и компонент `CarCard.js`
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-car-card`
- **Дата**: 2026-11-30
- **Что сделано**:
  - Создан `src/utils/formatters.js`: `formatUzsPrice`, `formatUsdPrice`, `formatPrice`, `convertUsdToUzs`, `formatMileage`, `DEFAULT_USD_TO_UZS_RATE`.
  - Создан `src/components/cars/CarCard.js`: компонент карточки авто на DaisyUI по схеме `server/db.json` (`priceUZS`, `priceUSD`, `images[0]` с fallback `/images/car-placeholder.svg`, `fuelType`, `bodyType`, `transmission`, `mileage`, `city`, `year`, `brand`, `model`, ссылка `#/cars/${id}`), с экранированием через `escapeHtml` и `sanitizeUrl` из `src/utils/sanitize.js`.
- **Как проверено**:
  - `npm run build` прошел успешно; `CarCard` и `formatters` проверены на данных `server/db.json` и XSS-строках через Node.js.

### [T-113] Селектор `selectDealerById`, хелпер `getCarWithDealer` и делегирование избранного
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-store-dealer`
- **Дата**: 2026-11-30
- **Что сделано**:
  - В `src/core/store.js` добавлены `selectDealerById(id, state?)` и `getCarWithDealer(carId, state?)`.
  - В `src/app.js` добавлено глобальное делегирование `initFavoriteDelegation()` для `[data-action="toggle-favorite"]`.
- **Как проверено**:
  - `npm run build` выполнен успешно.

### [T-114] Селектор `selectCarsByDealer` и делегирование сравнения
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-compare-delegation`
- **Дата**: 2026-11-30
- **Что сделано**:
  - В `src/core/store.js` добавлен `selectCarsByDealer(dealerId, state?)` и метод `store.getCarsByDealer(dealerId)`.
  - В `src/app.js` добавлено глобальное делегирование `initCompareDelegation()` для `[data-action="toggle-compare"]` с событиями `'compare-change'` и `'toast:show'` при `limitReached`.
- **Как проверено**:
  - `npm run build` выполнен успешно (22 модуля, 1.86 с, без ошибок).

### [T-202] Страница каталога `CatalogPage.js` и маршрут `/catalog`
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-catalog-page`
- **Дата**: 2026-11-30
- **Что сделано**:
  - Создана страница `src/pages/CatalogPage.js` (`renderCatalogPage`): загрузка через `loadInitialData()`, отображение сетки карточек через `CarCard()`, переключение валют `UZS`/`USD`, пагинация «Показать ещё» (`PAGE_SIZE = 4`), поиск и состояние «Ничего не найдено» со сбросом фильтров (`resetFilters()`), защита вывода через `escapeHtml`.
  - Подключен `renderCatalogPage` к маршруту `/catalog` в `src/app.js`.
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно.

### [T-203] Детальная страница авто `CarDetailsPage.js` + галерея `CarGallery.js`
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-car-details`
- **Дата**: 2026-11-30
- **Что сделано**:
  - Создан `src/components/cars/CarGallery.js`: галерея на Swiper.js (Navigation, Pagination, Thumbs), безопасные URL через `sanitizeUrl`, fallback на `car-placeholder.svg`, функции `CarGallery()` (рендер HTML) и `initCarGallery()` (монтирование + cleanup).
  - Создан `src/pages/CarDetailsPage.js` (`renderCarDetailsPage`): загрузка через `loadInitialData()`, хлебные крошки, цены `priceUZS`/`priceUSD` через `formatters.js`, таблица характеристик из `specs`, блок дилера, кнопки «Избранное» и «Сравнить», маршрут `/cars/:id` с `params.id` через роутер. Весь вывод экранирован через `escapeHtml`.
  - Подключён `renderCarDetailsPage` к маршруту `/cars/:id` в `src/app.js`.
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно.

### [T-305] Компонент `Loader.js` и скелетон загрузки
- **Исполнитель**: Руфина
- **Ветка**: `feat/rufina-loader-modal` (`611a3bf`)
- **Дата**: 2026-11-30
- **Что сделано**:
  - Создан `src/components/ui/Loader.js` (спиннер с размерами `sm`, `md`, `lg`) и добавлен скелетон загрузки Hero-блока в `renderStarterHome` (`src/app.js`).
- **Как проверено**:
  - `npm run build` выполнен успешно.

### [T-115] Страница автосалонов и маршрут `/dealers`
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-dealers-page`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Создана `src/pages/DealersPage.js`: карточки автосалонов с рейтингом, городом, телефоном и количеством автомобилей через `selectCarsByDealer`; загрузка данных из store и адаптивная сетка.
  - В `src/app.js` зарегистрирован маршрут `#/dealers`.
- **Как проверено**:
  - `npm run build` выполнен успешно.

### [T-307] Компонент `Modal.js` на DaisyUI и полировка адаптивности 375px+
- **Исполнитель**: Руфина
- **Ветка**: `feat/rufina-modal-polish`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Создан `src/components/ui/Modal.js` на базе DaisyUI `dialog.modal` (`modal-bottom sm:modal-middle`) с функциями `Modal({ id, title, contentHtml })`, `openModal(id)` и `closeModal(id)`, с экранированием `title`, `id` и `closeLabel` через `escapeHtml`.
  - Проверены и улучшены отступы и адаптивность на ширине 375px+ в `src/pages/CatalogPage.js` (`p-4 sm:p-5`, `gap-4 sm:gap-5`, вертикальное перестроение поиска и переключателя валют на мобильных, `flex-wrap` у алерта) и `src/pages/CarDetailsPage.js` (`min-w-0` для колонок сетки вокруг Swiper-галереи, `max-w-full` у хлебных крошек, `flex-wrap` в блоке дилера, `w-full sm:w-auto sm:flex-1` для главной CTA-кнопки и равные кнопки «Избранное»/«Сравнить» на мобильных).
- **Как проверено**:
  - `npm run build` выполнен успешно (66 модулей, без ошибок); функции `Modal`, `openModal`, `closeModal` и экранирование XSS через `escapeHtml` проверены в Node.js.

### [T-207] Блок «Похожие автомобили» + кнопка «Оформить заявку / Тест-драйв»
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-t207-similar-cars`
- **Дата**: 2026-11-30
- **Что сделано**:
  - В `src/pages/CarDetailsPage.js` добавлена функция `renderSimilarCars(currentCar, allCars, state)`: фильтрует авто с тем же `bodyType` ИЛИ `brand`, исключает текущее, берёт не более 3 штук, рендерит через `CarCard()` в сетку `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, весь вывод через `escapeHtml`.
  - Блок «Похожие автомобили» подключён внутри `renderDetails()` ниже таблицы характеристик.
  - Кнопка «Оформить заявку / Тест-драйв» переработана в заметную `btn btn-primary btn-lg w-full` с иконкой буфера и SVG-тенью `shadow-primary/30`, ссылка `#/checkout/${id}` безопасная через `escapeHtml`.
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно: 64 модуля, 0 ошибок.

### [T-116] Страница профиля автосалона `/dealers/:id`
- **Исполнитель**: Амирхон
- **Ветка**: `feat/amirkhon-dealer-details`
- **Дата**: 2026-12-02
- **Что сделано**:
  - В `src/pages/DealersPage.js` добавлена `renderDealerDetailsPage`: профиль автосалона, рейтинг, город, безопасная ссылка для звонка, сетка его автомобилей через `selectCarsByDealer` и `CarCard`, состояние без автомобилей и обработка неизвестного дилера.
  - В карточках списка автосалонов добавлен переход в профиль, в `src/app.js` подключён маршрут `/dealers/:id`.
- **Как проверено**:
  - `npm run build` и `git diff --check` выполнены успешно.

### [T-208] Сортировка каталога и быстрый переход по клику на карточку
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-catalog-sort`
- **Дата**: 2026-12-02
- **Что сделано**:
  - В `src/pages/CatalogPage.js` добавлен селектор сортировки `#catalog-sort` (`По умолчанию`, `Сначала дешевле`, `Сначала дороже`, `Сначала новее`) и функции `getCarPrice()` / `sortCars()`, учитывающие выбранную валюту (`UZS`/`USD`).
  - Добавлен быстрый переход на `#/cars/${id}` при клике по карточке (`.car-card[data-car-id]`), не перехватывающий клики по ссылкам и кнопкам действий, а также очистка обработчика клика при размонтировании страницы.
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно: 67 модулей, 0 ошибок.

### [T-301] Система уведомлений (`Toast.js`) и страница «Избранное» (`FavoritesPage.js`)
- **Исполнитель**: Ахмаджон
- **Ветка**: `feat/akhmadjon-toast-favorites`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Создан `src/components/ui/Toast.js` (`initToast`, `showToast`): подписка на `'toast'` и `'toast:show'` в `eventBus`, рендер DaisyUI-уведомлений в `#toast-root`, защита текста через `escapeHtml()`, автозакрытие и кнопка закрытия.
  - Создана страница `src/pages/FavoritesPage.js` (`renderFavoritesPage`): чтение избранного из `store` (`localStorage`), дозагрузка через `loadInitialData()`, использование `formatters.js`, `sanitizeUrl()`, `Loader()`, удаление из избранного, очистка списка и переключение сравнения.
  - В `src/app.js` инициализирован `initToast()`, подключен маршрут `/favorites` к `renderFavoritesPage` и предотвращено двойное срабатывание `toggle-favorite` в `initFavoriteDelegation()`.
- **Как проверено**:
  - `npm run build` выполнен успешно после синхронизации с `origin/dev`.

### [T-209] Быстрый просмотр автомобиля (Quick View) в каталоге
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-quick-view`
- **Дата**: 2026-12-02
- **Что сделано**:
  - В `src/components/cars/CarCard.js` добавлена кнопка быстрого просмотра (`data-action="quick-view"`).
  - В `src/pages/CatalogPage.js` реализована функция `renderQuickViewModal(car, currency)` с использованием компонента `Modal.js` (`openModal` / `closeModal`): фото с `sanitizeUrl` и fallback на `CAR_PLACEHOLDER`, бейджи статуса, цены в `UZS`/`USD`, краткие характеристики и ссылки «Подробнее» (`#/cars/:id`) и «Заявка / Тест-драйв» (`#/checkout/:id`). Весь динамический вывод экранирован через `escapeHtml`.
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно: 68 модулей, 0 ошибок.

### [T-210] Переключатель валюты и бейджи статуса на детальной странице
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-details-badges`
- **Дата**: 2026-12-02
- **Что сделано**:
  - В `src/pages/CarDetailsPage.js` добавлена функция `renderPriceBlock(car, currency)` с переключателем валюты `UZS` / `USD`, обновляющим основную и дополнительную цену без пересоздания Swiper-галереи и синхронизирующим валюту в карточках «Похожие автомобили».
  - Добавлен бейдж состояния по пробегу («Новый» при `mileage === 0` и «С пробегом» при `mileage > 0`) рядом со статусом «В наличии» / «Под заказ». Весь вывод экранирован через `escapeHtml`.
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно: 67 модулей, 0 ошибок.

### [T-107] SVG-логотипы автосалонов и обновление PWA-иконок в едином стиле
- **Исполнитель**: Руфина
- **Ветка**: `feat/rufina-dealer-logos`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Созданы 3 SVG-логотипа автосалонов в `public/images/dealers/`: `dealer-1.svg` (Tashkent Auto Plaza), `dealer-2.svg` (BYD Sergeli Center) и `dealer-3.svg` (Samarkand Motors) в брендовой палитре obsidian + gold/platinum.
  - Обновлены PWA-иконки `public/icons/icon-192.svg`, `public/icons/icon-512.svg` и цвета `public/manifest.webmanifest` (`#0c0d10` / `#14151a`) в едином стиле с `logo-autouz.svg` (дополняя ранее подготовленные `hero-showcase.svg` и `car-placeholder.svg`).
- **Как проверено**:
  - Проверены SVG-файлы и `manifest.webmanifest`; `npm run build` выполнен успешно (все новые SVG-ресурсы включены в `dist/` и кэш PWA).

### [T-306] Аудит XSS и автотесты безопасности (`tests/security.test.js`)
- **Исполнитель**: Абдуллох
- **Ветка**: `feat/abdulloh-security-tests`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Проведён аудит XSS всех текущих страниц и компонентов (`AuthPage.js`, `CatalogPage.js`, `CarDetailsPage.js`, `DealersPage.js`, `CarCard.js`, `CarGallery.js`, `Header.js`, `MobileNav.js`, `Footer.js`, `Modal.js`, `InstallPrompt.js`, `app.js`) — во всех выводах пользовательских и API-данных используются `escapeHtml()` и `sanitizeUrl()`, опасных вызовов `eval()`/`new Function()` нет.
  - Создан набор автотестов [tests/security.test.js](tests/security.test.js) на базе `node:test` и `node:assert/strict`: покрытие `sanitize.js` (`escapeHtml`, `sanitizeUrl`, `sanitizeText`), `validators.js` (телефон `+998`, цена, год, пробег, email, непустые поля, `validateForm`), XSS-проверки `CarCard`/`Modal`/`InstallPrompt` и статический аудит файлов `src/`.
  - В [package.json](package.json) добавлен скрипт `test:security` (`node --test tests/security.test.js`).
- **Как проверено**:
  - Ожидает локального запуска `npm.cmd run test:security` и `npm.cmd run build` перед созданием PR.

### [T-312] Безопасная загрузка фото автосалонами (`uploadService.js` + `sanitizeImageSrc`)
- **Исполнитель**: Абдуллох
- **Ветка**: `feat/abdulloh-image-upload`
- **Дата**: 2026-12-02
- **Что сделано**:
  - В [src/utils/sanitize.js](src/utils/sanitize.js) добавлена функция `sanitizeImageSrc(value, fallback)`: разрешает только `http:`, `https:`, относительные пути (`/`, `./`, `../`) и растровые `data:image/(jpeg|png|webp);base64,...`, блокируя `data:image/svg+xml`, `data:text/html`, `javascript:`, `//...` и управляющие символы.
  - Создан сервис [src/services/uploadService.js](src/services/uploadService.js): валидация файла `validateImageFile()` (JPG/PNG/WebP до 10 МБ), пропорциональный расчёт размеров `calculateResizedDimensions()` до `900px`, сжатие через `<canvas>` `compressImageToDataUrl()` (WebP/JPEG Data URL) и `uploadService.uploadCarPhoto` / `uploadCarAngles` (для 4 ракурсов `front`, `right`, `back`, `left`, с комментарием-заделом под `POST /api/upload` в Express).
  - В [tests/security.test.js](tests/security.test.js) добавлены автотесты для `sanitizeImageSrc`, `validateImageFile` и `calculateResizedDimensions`.
- **Как проверено**:
  - Ожидает локального запуска `npm.cmd run test:security` и `npm.cmd run build`.

### [T-211] Калькулятор автокредита / рассрочки (`LoanCalculator.js`)
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-loan-calculator`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Создан компонент `src/components/cars/LoanCalculator.js` (`LoanCalculator`, `initLoanCalculator`, `calculateLoan`): ползунки первоначального взноса (`10%–70%`), срока (`12–60 мес.`) и годовой ставки (`0%–28%`), мгновенный аннуитетный пересчёт первоначального взноса, суммы кредита и ежемесячного платежа в `UZS` и `USD` с защитой через `escapeHtml`.
  - Компонент подключён в `src/pages/CarDetailsPage.js` (рендер под таблицей характеристик + очистка обработчика в cleanup).
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно.

### [T-212] Гибридный блок видео-обзоров авто (`CarVideoSection.js`)
- **Исполнитель**: Ислом
- **Ветка**: `feat/islom-video-reviews`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Создан компонент `src/components/cars/CarVideoSection.js` (`CarVideoSection`, `initCarVideoSection`): при наличии `videoReviews` рендерит карточки с безопасной проверкой ссылок через `sanitizeUrl` и модальным плеером на базе `Modal.js` (`embed` для YouTube/Instagram/TikTok или безопасная ссылка), а при отсутствии `videoReviews` — кнопки мгновенного поиска обзоров модели (`brand + model + year`) в YouTube Shorts, Instagram Reels и TikTok. Весь текстовый вывод экранирован через `escapeHtml`.
  - Компонент подключён в `src/pages/CarDetailsPage.js` с очисткой обработчика при размонтировании.
- **Как проверено**:
  - `npm run build` (`vite build`) выполнен успешно.

### [T-308] SVG-иллюстрации пустых состояний и страницы 404
- **Исполнитель**: Руфина
- **Ветка**: `feat/rufina-t308-309`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Созданы `public/images/empty-favorites.svg`, `public/images/empty-search.svg` и `public/images/404-car.svg` в едином AutoUz стиле.
  - Иллюстрация поиска подключена к пустому состоянию каталога, иллюстрация 404 — к неизвестному маршруту, иллюстрация избранного — к существующей заглушке `/favorites`.
  - Для изображений добавлены описания, размеры и адаптивные ограничения по ширине.
- **Как проверено**:
  - `npm.cmd run build` (`vite build`) выполнен успешно: 67 модулей, 0 ошибок.

### [T-309] Финальный адаптивный UI-аудит
- **Исполнитель**: Руфина
- **Ветка**: `feat/rufina-t308-309`
- **Дата**: 2026-12-03
- **Что сделано**:
  - При проверке 375 px обнаружено и исправлено расширение корневых flex-контейнеров; `#app`, `#app-header` и `#app-footer` теперь не растягивают страницу за ширину экрана.
  - Адаптирована 404-страница: уменьшен заголовок на узком экране, текст и длинный путь переносятся, добавлены доступные контрастные оттенки DaisyUI.
  - Проверены 10 маршрутов AutoUz на ширинах 375, 768 и 1280 px в темах `light` и `dark`.
- **Как проверено**:
  - Браузерный замер DevTools: 60 сочетаний маршрута, ширины и темы; горизонтального переполнения нет.
  - Визуально просмотрены 404 и пустое состояние каталога в обеих темах при 375 px.
  - `npm.cmd run build` (`vite build`) выполнен успешно: 67 модулей, 0 ошибок.

### [T-310] Автотесты ядра (`tests/store.test.js` + `npm run test`)
- **Исполнитель**: Абдуллох
- **Ветка**: `feat/abdulloh-store-tests`
- **Дата**: 2026-12-02
- **Что сделано**:
  - Создан набор автотестов [tests/store.test.js](tests/store.test.js) на `node:test` и `node:assert/strict`: проверяет `selectFilteredCars`, `setFilters`, `resetFilters`, `selectFilterOptions`, `toggleFavorite`, `selectFavoriteCars`, `toggleCompare` (включая лимит 3 в `MAX_COMPARE_ITEMS` и замену после удаления), `selectMarketStats`, `selectDealerById`, `selectCarsByDealer`, `getCarWithDealer`, `setTheme`/`toggleTheme` и `store.subscribe`.
  - В [package.json](package.json) добавлен скрипт `"test": "node --test tests/store.test.js tests/security.test.js"`.
- **Как проверено**:
  - Ожидает локального запуска `npm.cmd run test` и `npm.cmd run build`.

### [T-311] Финальная проверка и полировка PWA
- **Исполнитель**: Абдуллох
- **Ветка**: `feat/abdulloh-pwa-audit`
- **Дата**: 2026-12-02
- **Что сделано**:
  - В [public/manifest.webmanifest](public/manifest.webmanifest) добавлены `id: "/"`, `scope: "/"`, а иконка `512x512` разделена на отдельные записи с `purpose: "any"` и `purpose: "maskable"` (без предупреждений Lighthouse).
  - В [vite.config.js](vite.config.js) расширен `includeAssets` (`logo-autouz.svg`, `car-placeholder.svg`, `hero-showcase.svg`), добавлены `cleanupOutdatedCaches`, `clientsClaim`, `skipWaiting`, `navigateFallback: '/index.html'` и `runtimeCaching` для шрифтов Google Fonts и фото Unsplash.
  - В [index.html](index.html) добавлены PWA meta-теги (`mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`) и `<link rel="apple-touch-icon" href="/icons/icon-192.svg" />`.
- **Как проверено**:
  - Проверено соответствие иконок в `public/icons/`; ожидает локальной проверки `npm.cmd run build` и `npm.cmd run preview` (DevTools → Application → Manifest / Service Workers / Offline).

### [T-119] Completed and integrated
- Date: 2026-12-04
- Changes: Integrated all route pages, removed the placeholder renderer, and checked the registered routes.
- Verification: individual npm run build and final integration npm run build passed.

### [T-122] Completed and integrated
- Date: 2026-12-04
- Changes: Added Meshy generation/status endpoints and GLTFLoader model support.
- Verification: individual npm run build and final integration npm run build passed.

### [T-204] Completed and integrated
- Date: 2026-12-04
- Changes: Added animated homepage, featured cars, and market statistics.
- Verification: individual npm run build and final integration npm run build passed.

### [T-205] Completed and integrated
- Date: 2026-12-04
- Changes: Added catalog brand, city, fuel, and maximum-price filters.
- Verification: individual npm run build and final integration npm run build passed.

### [T-206] Completed and integrated
- Date: 2026-12-04
- Changes: Added comparison page and best-value modal for up to three cars.
- Verification: individual npm run build and final integration npm run build passed.

### [T-213] Completed and integrated
- Date: 2026-12-04
- Changes: Added car sharing and print/PDF actions.
- Verification: individual npm run build and final integration npm run build passed.

### [T-313] Completed and integrated
- Date: 2026-12-04
- Changes: Added Express upload with canvas fallback and MIME autotest.
- Verification: individual npm run build and final integration npm run build passed.

### [T-314] Completed and integrated
- Date: 2026-12-04
- Changes: Added dealer logos and seven brand badges.
- Verification: individual npm run build and final integration npm run build passed.

### [T-315] Completed and integrated
- Date: 2026-12-04
- Changes: Added saved order IDs and current customer order statuses.
- Verification: individual npm run build and final integration npm run build passed.
