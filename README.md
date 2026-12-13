# Orchiva: Orchard to Door

Orchiva is an online mango shop that connects customers in Bangladesh directly with orchards. Sellers list each day's harvest, customers order by the kilogram, and every box is checked by an AI model at packing. Customers can watch that check before their mangoes arrive.

**Live site:** https://orchard-to-door.vercel.app

## Features

### Customers
- Browse orchards: photos, varieties on sale, lowest price per kg, ratings and harvest videos. Search by name, place or variety, from the search bar at the top on laptops.
- Order mangoes:
  - choose kg, a gift box, the delivery area (each area has its own charge), address and landmark;
  - pick a delivery day 2 or 3 days ahead, with an optional "when are you available" note;
  - pay cash on delivery.
- Track each order: Placed → Approved → Packed → Dispatched → Delivered.
- Cancel while the order waits for the seller's approval.
- Confirm delivery, rate the order (1–5 stars) or report a problem, with up to 2 photos.
- Scan the QR code on a box to see where it came from and its AI check.
- Watch the **AI check of your box**: the packing video with boxes drawn around each mango, the share of healthy and diseased mangoes, and a warning if disease was found.

### Sellers
- Accounts are created by the admin. The seller sets their own password with a one-time link.
- Create orchard profiles, each with a cover photo.
- List harvest batches: variety (or a new one), price per kg, kg available, harvest date, and 2, 3 or 5 days on sale. Change the price, update stock or stop selling at any time.
- Approve or decline new orders within 24 hours. The ordered kg are held straight away, and orders nobody approves in 24 hours are cancelled automatically, returning their kg to stock.
- Pack, dispatch and deliver orders. Cancel before packing, with a reason.
- **AI inspection:** record with the live camera (up to 20 seconds), take a photo, or upload a video or photo of each box at packing.
- Print a QR label for each checked box.
- Upload harvest videos for customers (shown on the home page the same day and on the orchard page for 7 days). Each orchard can keep up to 7 videos; when the oldest is over 30 days old, the seller is reminded to remove old ones.
- **Sales dashboard:** kg sold, earnings, average rating and problem reports for the last 4, 8 or 12 weeks, as weekly charts and a table. It can be filtered by orchard.
- **Decide on problem reports** about their own orders: refund, send a new box, or not approved (with a reason for the customer). Then mark the refund or new box as done.

### Admin
- Add sellers, change user roles and create password-reset links.
- Oversee orchard quality. An orchard is flagged after 10 problem reports in 30 days (whatever the seller decided) or if its rating falls below 3. Pause or resume orchards.
- See every problem report: its photos, the seller's decision and how long the seller took. Admins see only the customer's first name and never handle orders.
- Rename or merge mango varieties that sellers add, and manage delivery areas and charges.

### Everyone
- Log in with phone number or email. Reset a forgotten password with an emailed link.
- **My account** (customers and sellers): change name, phone number, password or language. It opens from the profile icon at the top, which also has the log-out button.
- **Bangla or English:** most customer and seller pages work in both languages. The admin panel is in English.
- On-site notifications with an unread count.

## AI inspection

- **Model:** YOLOv8n. It recognises 4 classes: Alternaria, Anthracnose, Healthy and Scab.
- **Training data:**
  - first training: the MangoFruitBD dataset by Islam et al. (1,310 orchard photos from Natore and Rajshahi; licence CC BY-NC 4.0);
  - second training (2 December 2026): the first model was trained further with 900 close-up photos of picked mangoes from the MangoDHDS dataset, because it was calling healthy picked mangoes diseased.
- **Results on the test photos (current model):**
  - orchard photos: mAP50 0.90, mAP50-95 0.84;
  - healthy picked mangoes: none of the 45 test mangoes wrongly flagged (the first model flagged all 45).
- **Known limit:** it still misses some mangoes when they are packed tightly together in a box.
- **Where it runs:** the model is exported to ONNX (12.7 MB) and runs **in the seller's browser** with ONNX Runtime Web, so no paid GPU server is needed.
- **Videos:**
  - the app checks about 4 frames per second;
  - it follows each mango across frames so it's counted only once.
- **Storage:** videos are kept on Cloudinary; the result (about 3 KB of JSON) is saved with the order.
- **Disease is a warning only.** The seller makes the final decision.

## Tech stack

| Part | Technology |
|---|---|
| Web app | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Database | PostgreSQL on Supabase, through Prisma 5 |
| Login | NextAuth (phone or email + password, bcrypt) |
| Orchard photos | Supabase Storage |
| Inspection videos | Cloudinary |
| AI | YOLOv8n (Ultralytics, trained on Kaggle) → ONNX Runtime Web |
| Email | Supabase Auth for password-reset emails, with Nodemailer (any SMTP server) as backup |
| Hosting | Vercel |

A day-by-day record of the team's work is in [JOURNAL.md](JOURNAL.md).

## Contributions by Sayida Parvin ([@Sayida24](https://github.com/Sayida24))

- **Project setup and database:** created the Next.js project; designed the database (users, orchards, varieties, batches, orders, boxes, reports, reviews, notifications, delivery areas) and wrote every migration; set up Supabase and the Vercel deployment.
- **Accounts:** phone-or-email login, roles (customer, seller, admin), the new login page design, and forgotten-password reset by email or an admin's one-time link.
- **Admin panel:** user management and adding sellers, orchard quality and pause/resume, problem reports (first names only, filtered by orchard), variety rename and merge, delivery areas, and the overview. Removed the admin's access to orders, for customer privacy.
- **Seller side:**
  - orchard profiles with photo upload;
  - harvest batches;
  - the full order flow: 24-hour approval with stock held, automatic cancellation, decline or cancel with reasons, pack, dispatch, deliver;
  - the Reports tab for deciding and finishing problem reports, and the overview.
- **Customer side:**
  - ordering with delivery day, availability, gift box, delivery charge and a price-change check;
  - order tracking, cancelling, delivery confirmation, reviews, problem reports with up to 2 photos, and the notification bell;
  - the redesign of the customer pages, then wider pages, bigger text and the search bar in the header.
- **AI inspection:** trained the YOLOv8n model on Kaggle and evaluated it, then trained it further to recognise picked mangoes; built in-browser detection for photos and videos with mango tracking, Cloudinary video storage, and the "AI check of your box" view for customers and admins.

## Contributions by Payel Saha ([@ps3107](https://github.com/ps3107))

- **Front-end design:** redesigned the home page and the login and sign-up pages; built the first versions of the customer and seller dashboards, with mango variety photos.
- **QR box verification:**
  - a unique code for every checked box (for example `ORC-8F2A1B-7K9M`);
  - the seller's QR labels page, where each label can be printed or downloaded;
  - the public verification page that opens when a box is scanned. It shows the scan count, the AI result, the orchard and variety, the order details and the delivery journey.
- **Orchard media:**
  - the seller's page for uploading harvest videos straight to Cloudinary, and for removing them;
  - the limit of 7 videos per orchard, and a reminder on the dashboard and in notifications when the oldest video is over 30 days old;
  - showing the videos to customers on the home page and orchard pages.
- **Live camera for AI inspection:** sellers can inspect a box with the phone or laptop camera, recording a video of up to 20 seconds or taking a photo, without leaving the page.
- **My account:** the page for changing name, phone number, password and language, and the profile menu in the header.
- **Sales dashboard:** the seller's weekly charts and table for kg sold, earnings, ratings and problem reports.
- **Bangla and English:** the language switch and the translations for the customer and seller pages.
- **Form checks:** stronger passwords, "confirm password" and a required email at sign-up, and a phone/email check on the forgot-password form.
- **Layout:** the mango leaf background, and bigger text, cards and photos on the seller and admin pages.

## Getting started

1. Install packages:
   ```bash
   npm install
   ```
2. Create a `.env` file in the project folder with these settings. Ask a teammate for the values, and never commit this file.
   ```
   DATABASE_URL=            # Supabase pooled connection
   DIRECT_URL=              # Supabase direct connection
   NEXTAUTH_SECRET=
   NEXTAUTH_URL=http://localhost:3000
   SUPABASE_URL=
   SUPABASE_SERVICE_ROLE_KEY=
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   SMTP_HOST=               # optional: for password-reset emails
   SMTP_PORT=
   SMTP_USER=
   SMTP_PASS=
   MAIL_FROM=
   ```
3. Generate the Prisma client. Run this again after every `git pull`. The schema lives in `supabase/schema.prisma`.
   ```bash
   npx prisma generate
   ```
4. Start the site and open http://localhost:3000:
   ```bash
   npm run dev
   ```

> **The team shares one database.** Don't run `prisma migrate dev`, `prisma db push` or `prisma db seed` against it. Schema changes are agreed first and applied once.
