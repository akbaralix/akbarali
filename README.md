# Akbarali Tursunboyev — Portfolio

React + Vite frontend va Express + MongoDB backend'dan iborat shaxsiy portfolio sayti.

## Ishga tushirish

```bash
npm install

# 1. Muhit o'zgaruvchilari
cp .env.example .env                 # frontend: VITE_API_URL
cp server/.env.example server/.env   # backend: MONGO_URI, ADMIN_PASSWORD, JWT_SECRET, TELEGRAM_BOT_TOKEN ...

# 2. Backend (alohida terminalda)
npm run server:dev   # nodemon bilan
# yoki: npm start    # production

# 3. Frontend
npm run dev
```

> `.env` fayllari maxfiy — ular git'ga qo'shilmaydi. Bot tokeni faqat `server/.env` da saqlanadi.

## Skriptlar

| Buyruq              | Vazifasi                          |
| ------------------- | --------------------------------- |
| `npm run dev`       | Vite dev server                   |
| `npm run build`     | Production build (`dist/`)        |
| `npm run lint`      | ESLint tekshiruvi                 |
| `npm start`         | Backend server (node)             |
| `npm run server:dev`| Backend server (nodemon)          |

## API

| Metod  | Yo'l                     | Himoya | Tavsif                        |
| ------ | ------------------------ | ------ | ----------------------------- |
| GET    | `/api/health`            | —      | Server va DB holati           |
| GET    | `/api/post`              | —      | Maqolalar ro'yxati (matnsiz)  |
| GET    | `/api/post/:slug`        | —      | Bitta maqola                  |
| POST   | `/api/post/view/:id`     | —      | Ko'rishlar sonini oshirish    |
| POST   | `/api/contact`           | limit  | Aloqa formasi → Telegram      |
| POST   | `/api/admin/login`       | limit  | Admin kirishi (JWT)           |
| POST   | `/api/post`              | JWT    | Yangi maqola                  |
| DELETE | `/api/post/:id`          | JWT    | Maqolani o'chirish            |
| GET    | `/api/visitor`           | JWT    | Tashrif statistikasi          |
