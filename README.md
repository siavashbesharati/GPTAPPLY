# راهنمای پذیرش تحصیلی (Study Abroad Assistant)

این یک اپلیکیشن چت‌بات هوشمند است که با استفاده از مدل‌های Gemini گوگل و داده‌های زنده پرشین اپلای (Persian Apply) به دانشجویان برای پیدا کردن فرصت‌های تحصیلی در خارج از کشور کمک می‌کند.

## پیش‌نیازها

1. **Node.js**: نسخه ۱۸ یا بالاتر.
2. **Gemini API Key**: دریافت کلید از [Google AI Studio](https://aistudio.google.com/).

## نصب و راه‌اندازی محلی

```bash
# نصب وابستگی‌ها
npm install

# اجرای برنامه در حالت توسعه
npm run dev
```

## آماده‌سازی برای انتشار (Build)

قبل از انتشار، باید برنامه را بیلد کنید تا فایل‌های نهایی در پوشه `dist` ایجاد شوند:

```bash
# ایجاد فایل‌های نهایی
VITE_GEMINI_API_KEY=your_api_key_here npm run build
```
*نکته: در این پروژه از `process.env.GEMINI_API_KEY` استفاده شده است. هنگام بیلد، مطمئن شوید این متغیر در محیط سیستم یا فایل `.env` تعریف شده باشد.*

---

## راهنمای انتشار در زیردامنه (Subdomain)

### ۱. انتشار در Plesk (هاست اشتراکی)

1. **ایجاد زیردامنه**: در پنل Plesk، یک Subdomain جدید بسازید (مثلاً `study.yourdomain.com`).
2. **آپلود فایل‌ها**: محتویات پوشه `dist` (که پس از اجرای `npm run build` ساخته شده) را به پوشه ریشه زیردامنه (معمولاً `httpdocs/study` یا مشابه) آپلود کنید.
3. **تنظیم Routing (مهم)**: از آنجا که این یک Single Page Application (SPA) است، باید تنظیم کنید که تمام درخواست‌ها به `index.html` هدایت شوند. یک فایل `.htaccess` در پوشه ریشه آپلود کنید:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### ۲. انتشار در سرور لینوکس (VPS) با Nginx

1. **انتقال فایل‌ها**: پوشه `dist` را به سرور منتقل کنید (مثلاً در مسیر `/var/www/study-abroad`).
2. **تنظیم Nginx**: یک فایل کانفیگ در `/etc/nginx/sites-available/` بسازید:

```nginx
server {
    listen 80;
    server_name study.yourdomain.com;
    root /var/www/study-abroad;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```
3. **فعال‌سازی**: لینک سمبلیک بسازید و Nginx را ریستارت کنید:
```bash
sudo ln -s /etc/nginx/sites-available/study-abroad /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## نکات امنیتی و API

- **کلید API**: در حال حاضر کلید API در سمت کلاینت استفاده می‌شود. برای امنیت بیشتر در محیط عملیاتی واقعی، پیشنهاد می‌شود یک Backend ساده (Node.js/Express) بسازید تا کلید API مخفی بماند و کلاینت به جای مستقیم، به سرور شما درخواست بزند.
- **CORS**: اگر از Backend استفاده کردید، تنظیمات CORS را برای دامنه خود انجام دهید.

## تکنولوژی‌های استفاده شده
- React 19
- Tailwind CSS 4
- Google Gemini API (@google/genai)
- Motion (Framer Motion)
- Lucide React (Icons)
