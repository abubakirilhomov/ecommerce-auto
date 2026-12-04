# 🗺 Дорожная карта AutoUz: от Точки B к Точке C

## 📍 Где мы сейчас (Точка B — Задеплоенный MVP)
- **Frontend**: модульный React-ready Vanilla JS + Vite + Tailwind CSS v4 + DaisyUI v5 + PWA + GSAP + Swiper + Three.js (`https://auto-uz.vercel.app`).
- **Backend**: Node.js + Express (`https://ecommerce-auto.onrender.com`), временно читающий/пишущий `server/db.json` и сохраняющий фото в локальную папку `backend/uploads/`.
- **Главная проблема Точки B**: на бесплатном Render.com при засыпании/перезапуске сервера локальные изменения `db.json` и `uploads/` сбрасываются.

---

## 🎯 Куда идём (Точка C — Боевой продукт + React)

Маршрут разбит на **два последовательных этапа**:

### Этап 1 (Спринт 4): Боевой Production Backend
Цель — сделать так, чтобы данные, фото, пользователи и заявки жили вечно в облаке, а бэкенд был защищён как в реальном коммерческом проекте.

- **База данных**: **MongoDB Atlas** (бесплатный кластер M0) + **Mongoose** (модели `Car`, `Dealer`, `Order`, `User`, `Review`).
  - *Важно для удобства разработки*: если в `.env` не задан `MONGODB_URI`, локально сервер продолжает работать с `server/db.json` (graceful fallback).
- **Хранение фотографий**: **Cloudinary** (бесплатно 25 GB) — `POST /api/upload` загружает фото в Cloudinary и возвращает постоянный `https://res.cloudinary.com/...` URL.
- **Безопасность и авторизация**: **JWT (`jsonwebtoken`) + `bcrypt`** — настоящая регистрация/логин, проверка `Authorization: Bearer <token>` и роли `dealer` на маршрутах изменения данных + `express-rate-limit`.
- **Бизнес-автоматизация**:
  - **Telegram Bot API**: мгновенное уведомление автосалону/менеджеру при каждой новой заявке (`POST /orders`).
  - **Реальные просмотры и отзывы**: инкремент `views` в БД и отзывы 1–5★ по моделям.
  - **Аналитика дилера**: эндпоинт `/dealers/:id/stats` для кабинета автосалона.

### Этап 2 (Спринт 5 — после завершения Этапа 1): Миграция Frontend на React
Цель — выполнить главную учебную задачу проекта: перенести готовый фронтенд на **React + Vite**, используя уже стабильный боевой API из Этапа 1.

1. Инициализация `React` + `react-router-dom` поверх текущего Vite + Tailwind v4 + DaisyUI v5.
2. Перенос `src/core/store.js` в `React Context` или `Zustand`.
3. Перенос компонентов `src/components/*` и страниц `src/pages/*` в JSX-компоненты (сервисы `src/services/*` и утилиты `src/utils/*` переезжают почти без изменений!).
4. Перенос `Three.js`, `Swiper.js` и `GSAP` в React-хуки (`useEffect` / `useRef`).

---

## 👥 Распределение ролей на Этап 1 (Спринт 4)

| Ученик | Задача | Ветка (от `dev`) | Суть задачи |
| :--- | :--- | :--- | :--- |
| **👑 Амирхон** | **T-401** | `feat/amirkhon-mongodb-models` | Подключение MongoDB Atlas + Mongoose схемы + `seed.js` + перевод CRUD |
| **🛡 Абдуллох** | **T-402** | `feat/abdulloh-jwt-auth` | JWT + `bcrypt` + middleware ролей + rate-limit + токен в `apiClient.js` |
| **🎬 Ислом** | **T-403** | `feat/islom-cloudinary-reviews` | Загрузка фото в Cloudinary + API отзывов 1–5★ + блок отзывов на `CarDetailsPage` |
| **⚽ Ахмаджон** | **T-404** | `feat/akhmadjon-telegram-stats` | Уведомления в Telegram при `POST /orders` + статистика дилера в `DealerPage` |
| **🥊 Миразим** | **T-405** | `feat/mirazim-views-api-tests` | Счётчик просмотров `POST /cars/:id/view` + автотесты API (`tests/api.test.js`) |
| **🎨 Руфина** | **T-406** | `feat/rufina-sprint4-ui` | UI-компонент отзывов `ReviewSection.js`, статус входа/выхода в `Header`, индикатор API в `Footer` |
