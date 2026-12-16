# DordoiMap

Карта рынка Дордой: поиск магазинов, схема рынка, маршрут, страницы магазинов, кабинет продавца, поддержка и AI-ассистент.
Сайт: https://dordoi-connect.onrender.com

## Структура проекта

```
frontend/   сайт: React + Vite (страницы, карта, переводы RU/EN/KG)
backend/    сервер: Node.js, без фреймворков (API + раздача сайта)
database/   данные: магазины, части рынка, контакты поддержки
design/     дизайн: ссылки на Figma и картинки экранов
```

| Часть | Где | Что делает |
|---|---|---|
| Фронтенд | `frontend/src/pages/` | Страницы: главная, карта, маршрут, каталог, магазин, кабинет продавца |
| | `frontend/src/components/MarketMap.jsx` | Карта: OpenStreetMap + Leaflet, поверх — наша схема рядов и контейнеров |
| | `frontend/src/map/` | Схема рынка, поиск маршрута по проходам, геолокация «Где я?» |
| | `frontend/src/i18n.jsx` | Переводы на английский и кыргызский |
| Бэкенд | `backend/server.mjs` | API, поиск, AI-ассистент, загрузка фото, кабинет продавца |
| База | `database/shops.json` | 20 магазинов, собраны командой из 2ГИС |
| | `database/zones.json` | Части рынка и их место на схеме |
| | `database/support.json` | Контакты поддержки |
| | `database/added-shops.json`, `database/uploads/` | Магазины и фото из кабинета продавца (создаются сами) |

## API

| Запрос | Ответ |
|---|---|
| `GET /api/bootstrap` | зоны, категории, магазины и контакты поддержки одним ответом |
| `GET /api/shops`, `GET /api/shops/:id` | магазины |
| `GET /api/search?q=пальто до 4000&gender=female&zone=evropa` | поиск |
| `GET /api/zones`, `GET /api/categories`, `GET /api/support` | справочники |
| `POST /api/assistant` `{lang, messages:[{role,content}]}` | ответ ассистента и `shopIds` |
| `POST /api/shops`, `POST /api/shops/:id/products` | кабинет продавца |
| `POST /api/upload` `{data: "data:image/jpeg;base64,…"}` | загрузка фото товара, ответ `{url}` |
| `GET /api/health` | проверка, что сервер жив |

AI-ассистент отвечает через Claude, если на сервере задан `ANTHROPIC_API_KEY`. Без ключа он отвечает обычным поиском по базе.

## Запуск

```bash
npm install   # ставит пакеты и сразу собирает фронтенд
npm start     # http://localhost:4173
```

Для работы над фронтендом: `npm start` в одном окне и `npm run dev` в другом (http://localhost:5173, запросы `/api` уходят на бэкенд).
