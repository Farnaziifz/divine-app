# divine-app

اپلیکیشن (PWA/SPA) دیواین؛ بدون SSR. فعلاً: **کمد دیجیتال** (کمد، ست‌ها، تقویم استایل، آمار، ورود خریدهای دیواین).

- React 19 + TypeScript + Vite + Tailwind 4 + React Query + React Router
- ورود فقط با OTP پیامکی (`/auth/otp` و `/auth/verify`). **حساب واحد**: کاربر چه از سایت و چه از اپ ثبت‌نام کند، یک ردیف `User` در بک‌اند دیواین است (اپ فقط `source=APP` می‌فرستد تا ادمین آمار کانال‌ها را ببیند).
- بک‌اند: ماژول `closet` در `divine-back`؛ مدیریت از پنل ادمین → «اپلیکیشن و کمد دیجیتال».

## اجرا

```bash
cp .env.example .env.local   # VITE_API_URL را به آدرس بک‌اند تنظیم کنید
npm install
npm run dev
```

## ساختار

```
src/
  lib/        api (refresh تک‌پرواز)، session، format (تاریخ جلالی)، closet (دسته/رنگ/فصل)
  services/   لایهٔ HTTP
  features/   auth، closet (hooks, ItemForm, AddItemSheet)، outfits
  pages/      صفحه‌ها (route-level، lazy)
  components/ UI مشترک (Sheet, Button, Toast, AppShell)
```

## استقرار

`docker compose up --build -d` (پورت ۵۴۷۴ → nginx). `VITE_API_URL` در زمان build تزریق می‌شود.
