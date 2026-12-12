# 📒 Development Journal

**Sayida Parvin and Payel Saha** · Orchiva: Orchard to Door · 6 November to 12 December 2026
Live site: https://orchard-to-door.vercel.app

This journal lists the work of both team members, day by day.

---

## At a glance

| Date | What we worked on |
|---|---|
| Fri, 6 Nov | 🚀 Project setup, database and login · 🎨 Home and sign-up pages |
| Sat, 7 Nov | 🛡️ Admin panel · 🎨 First seller dashboard |
| Sun, 8 Nov | 🤖 AI: dataset and training notebook · 🎨 Orchard media previews |
| Tue, 10 Nov | 🎨 First customer dashboard |
| Thu, 12 Nov | 🎨 Bigger seller dashboard |
| Fri, 13 Nov | 🛒 Customer side and password reset |
| Sat, 14 Nov | 🤖 AI: training the model |
| Sun, 15 Nov | 📦 Seller side and admin reports |
| Mon, 16 Nov | 🎨 Seller orchards, order approval, new customer design |
| Wed, 18 Nov | 🤖 AI: preparing the model for the website |
| Thu, 19 Nov | 🔍 AI inspection in the app |
| Fri, 20 Nov | 📝 README, journal, and sellers decide problem reports · 📦 QR labels, orchard videos, live camera |
| Mon, 23 Nov | 🔧 Build fix |
| Fri, 27 Nov | 🔑 Password reset with Supabase Auth |
| Sat, 28 Nov | 🎨 Mango leaf background and video player |
| Mon, 30 Nov | 🔧 Sign-up form |
| Wed, 2 Dec | 👤 My account, sales dashboard, Bangla and English |
| Sat, 5 Dec | 🎨 Wider pages and search bar · 🔧 Form check |
| Mon, 7 Dec | 👤 Profile menu |
| Tue, 8 Dec | 👤 Language choice in My account · 🎨 Seller dashboard |
| Wed, 9 Dec | 🎨 Seller menu and orchards page |
| Thu, 10 Dec | 🎨 Bigger admin, seller and account pages |
| Sat, 12 Dec | 📝 README and journal updated |

🤖 = AI model work, done on Kaggle.

---

## Daily log

### 🚀 Fri, 6 Nov · Project setup, database and login
**Sayida**
- Created the project and connected it to the database
- Designed the database tables (users, orchards, mangoes, orders and more)
- Built sign-up and login with phone number or email
- Added three roles: customer, seller and admin
- Designed the login page

**Payel**
- Redesigned the home page
- Redesigned the login and sign-up pages
- After login, each user goes to the right dashboard for their role

### 🛡️ Sat, 7 Nov · Admin panel
**Sayida**
- Built admin pages for orchards, mango varieties and delivery areas
- Added a delivery charge for each area

**Payel**
- Built the first seller dashboard design, with sample data: overview, harvest batches, orders, quality check and QR pages

### 🤖 Sun, 8 Nov · AI: getting ready
**Sayida**
- Started the training notebook on Kaggle


### 🎨 Tue, 10 Nov · First customer dashboard
**Payel**
- Built the first customer page design, with sample data: browse fresh batches, search, filter by mango variety, and order
- Added an orchard video

### 🎨 Thu, 12 Nov · Bigger seller dashboard
**Payel**
- Improved the seller dashboard design: batch cards, the packing queue, AI check and QR previews, and video uploads

### 🛒 Fri, 13 Nov · Customer side and password reset
**Sayida**
- Customers can browse orchards and watch harvest videos
- Customers can order mangoes: choose kg, delivery area, address and gift box
- Added "My orders", order tracking, reviews and problem reports
- Added "Forgot password": reset by email, or with a link from the admin


### 🤖 Sat, 14 Nov · AI: training the model
**Sayida**
- Trained the YOLOv8n model on Kaggle (up to 100 epochs)
- Improved the notebook over several runs

### 📦 Sun, 15 Nov · Seller side and admin reports
**Sayida**
- 🤖 Training finished.
- Sellers can list their harvests, and manage and pack orders
- Customers confirm delivery, and everyone gets notifications
- The admin decides problem reports: refund, replacement or reject
- The admin can see each orchard's quality and pause an orchard
- Protected privacy: the admin sees only customers' first names and never their orders

### 🎨 Mon, 16 Nov · Seller orchards, order approval, new customer design
**Sayida**
- The admin creates seller accounts, and sellers set their own password
- Sellers create their orchard profiles with a photo
- Sellers must approve each order within 24 hours, or it is cancelled automatically
- Redesigned the customer pages with a fresh new look

### 🤖 Wed, 18 Nov · AI: preparing the model for the website
**Sayida**
- Tested the model again
- Converted it to ONNX so it can run inside a web browser

### 🔍 Thu, 19 Nov · AI inspection in the app
**Sayida**
- Sellers record a short video of each box while packing
- The AI checks every mango in the video, right in the browser
- Videos are saved on Cloudinary, and customers can watch their box's check


### 📝 Fri, 20 Nov · Documentation and problem reports
**Sayida**
- Wrote the project README
- Started this journal
- Sellers now decide problem reports about their own orders: refund, new box, or not approved with a reason
- Customers can add up to 2 photos to a problem report; the admin sees every report

**Payel**
- Every checked box gets its own QR code, and sellers can print or download the label
- Built the page that opens when a box is scanned: AI result, orchard, variety, order details and delivery journey
- Built the orchard media page, where sellers upload and remove harvest videos
- Set the limit of 7 videos per orchard, with a reminder when the oldest is over 30 days old
- Added a live camera to AI inspection, so sellers can record a video or take a photo without leaving the page

### 🔧 Mon, 23 Nov · Build fix
**Sayida**
- Restored the 2-photo limit for problem reports, which fixed the website build

### 🔑 Fri, 27 Nov · Password reset with Supabase Auth
**Sayida**
- Forgot-password emails now come from Supabase Auth, so any user with an email can get a reset link
- Gmail is kept as a backup if Supabase can't send the email
- Setting a new password logs the user out on their other devices
- Added the email settings to Vercel for the live site

### 🎨 Sat, 28 Nov · New background and video player
**Payel**
- Added a mango leaf background to the home, sign-up and password pages
- Improved the harvest video section for customers: one large player with a row of small videos below it

### 🛡️ Mon, 30 Nov · New admin rule and report work
**Sayida**
- An orchard is now flagged for the admin after 10 problem reports in 30 days (it was 3); the admin then decides whether to pause it


**Payel**
- Improved the sign-up form: email is now required, the password must be typed twice, and it needs a capital letter, a small letter and a number

### 👤 Wed, 2 Dec · My account, sales dashboard, two languages

**Payel**
- Built the My account page: customers and sellers can change their name, phone number and password
- Built the seller's sales dashboard: kg sold, earnings, ratings and problem reports, week by week
- Added a Bangla/English switch and translated most customer and seller pages

### 🎨 Sat, 5 Dec · New layout and test report
**Sayida**
- Made the pages wider and the text bigger
- Added a search bar at the top, next to the logo
- Joined the new layout with Payel's language switch and fixed the merge conflicts


**Payel**
- The forgot-password form now checks that the phone number or email is written correctly

### 👤 Mon, 7 Dec · Profile menu
**Payel**
- Added a profile icon at the top, with links to My account and log out

### 👤 Tue, 8 Dec · My account and seller dashboard
**Payel**
- Customers now choose Bangla or English in My account
- Made the profile menu smaller
- Made the seller dashboard bigger and easier to read

### 🎨 Wed, 9 Dec · Seller pages
**Payel**
- Adjusted the seller menu and the orchards page

### 🎨 Thu, 10 Dec · Page sizes
**Payel**
- Made the text, cards and photos bigger on the admin, seller, My account and My orders pages

### 📝 Sat, 12 Dec · Documentation
**Sayida**
- Updated the README and this journal with the work of both team members

---

*The Git history of this repository has the full details of each day's work.*
