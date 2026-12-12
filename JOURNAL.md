# 📒 Development Journal

**Sayida Parvin and Payel Saha** · Orchiva: Orchard to Door · 6 November to 12 December 2026
Live site: https://orchard-to-door.vercel.app

Up to 1 December, this journal lists only Sayida's work. Payel's work from that time is in the [README](README.md). From 2 December, it lists the work of both.

---

## At a glance

| Date | What I worked on |
|---|---|
| Fri, 6 Nov | 🚀 Project setup, database and login |
| Sat, 7 Nov | 🛡️ Admin panel |
| Sun, 8 Nov | 🤖 AI: dataset and training notebook |
| Fri, 13 Nov | 🛒 Customer side and password reset |
| Sat, 14 Nov | 🤖 AI: training the model |
| Sun, 15 Nov | 📦 Seller side and admin reports |
| Mon, 16 Nov | 🎨 Seller orchards, order approval, new customer design |
| Wed, 18 Nov | 🤖 AI: preparing the model for the website |
| Thu, 19 Nov | 🔍 AI inspection in the app |
| Fri, 20 Nov | 📝 README, journal, and sellers decide problem reports |
| Mon, 23 Nov | 🔧 Build fix |
| Tue, 24 Nov | 📐 Sequence diagrams |
| Wed, 25 Nov | 📄 Functional requirements and use case descriptions |
| Fri, 27 Nov | 🔑 Password reset with Supabase Auth, use case diagrams |
| Sat, 28 Nov | 📐 Password reset diagrams |
| Mon, 30 Nov | 🛡️ New admin rule, block diagrams, test cases, user manual |
| Tue, 1 Dec | 🤖 AI: found a problem with picked mangoes |
| Wed, 2 Dec | 🤖 AI: new model added to the website · 👤 My account, sales dashboard, Bangla and English |
| Thu, 3 Dec | 🤖 AI: first training repeated |
| Sat, 5 Dec | 🎨 Wider pages and search bar · 📄 Test report · 🔧 Form check |
| Mon, 7 Dec | 👤 Profile menu |
| Tue, 8 Dec | 👤 Language choice in My account · 🎨 Seller dashboard · 📐 Activity diagram |
| Wed, 9 Dec | 📐 Sequence diagrams corrected · 🎨 Seller dashboard |
| Thu, 10 Dec | 🎨 Bigger admin, seller and account pages |
| Sat, 12 Dec | 📝 README and journal updated |

🤖 = AI model work, done on Kaggle.

---

## Daily log

### 🚀 Fri, 6 Nov · Project setup, database and login
- Created the project and connected it to the database
- Designed the database tables (users, orchards, mangoes, orders and more)
- Built sign-up and login with phone number or email
- Added three roles: customer, seller and admin
- Designed the login page

### 🛡️ Sat, 7 Nov · Admin panel
- Built admin pages for orchards, mango varieties and delivery areas
- Added a delivery charge for each area

### 🤖 Sun, 8 Nov · AI: getting ready
- Downloaded the MangoFruitBD dataset: 1,310 mango photos in 4 classes (Healthy, Alternaria, Anthracnose, Scab)
- Started the training notebook on Kaggle

### 🛒 Fri, 13 Nov · Customer side and password reset
- Customers can browse orchards and watch harvest videos
- Customers can order mangoes: choose kg, delivery area, address and gift box
- Added "My orders", order tracking, reviews and problem reports
- Added "Forgot password": reset by email, or with a link from the admin

### 🤖 Sat, 14 Nov · AI: training the model
- Trained the YOLOv8n model on Kaggle (up to 100 epochs)
- Improved the notebook over several runs

### 📦 Sun, 15 Nov · Seller side and admin reports
- 🤖 Training finished. On the test photos, the model scored **0.89 mAP50** and caught **94%** of diseased mangoes
- Sellers can list their harvests, and manage and pack orders
- Customers confirm delivery, and everyone gets notifications
- The admin decides problem reports: refund, replacement or reject
- The admin can see each orchard's quality and pause an orchard
- Protected privacy: the admin sees only customers' first names and never their orders

### 🎨 Mon, 16 Nov · Seller orchards, order approval, new customer design
- The admin creates seller accounts, and sellers set their own password
- Sellers create their orchard profiles with a photo
- Sellers must approve each order within 24 hours, or it is cancelled automatically
- Redesigned the customer pages with a fresh new look

### 🤖 Wed, 18 Nov · AI: preparing the model for the website
- Tested the model again
- Converted it to ONNX so it can run inside a web browser

### 🔍 Thu, 19 Nov · AI inspection in the app
- Sellers record a short video of each box while packing
- The AI checks every mango in the video, right in the browser
- Videos are saved on Cloudinary, and customers can watch their box's check
- Renamed the database folder to `supabase/`

### 📝 Fri, 20 Nov · Documentation and problem reports
- Wrote the project README
- Started this journal
- Sellers now decide problem reports about their own orders: refund, new box, or not approved with a reason
- Customers can add up to 2 photos to a problem report; the admin sees every report

### 🔧 Mon, 23 Nov · Build fix
- Restored the 2-photo limit for problem reports, which fixed the website build

### 📐 Tue, 24 Nov · Sequence diagrams
- Drew 9 sequence diagrams: login, placing an order, approving an order, AI inspection, reporting a problem, handling a report, QR verification, and uploading and removing orchard videos

### 📄 Wed, 25 Nov · Functional requirements
- Wrote a use case description for every functional requirement
- Wrote short descriptions for the activity and sequence diagrams

### 🔑 Fri, 27 Nov · Password reset with Supabase Auth
- Forgot-password emails now come from Supabase Auth, so any user with an email can get a reset link
- Gmail is kept as a backup if Supabase can't send the email
- Setting a new password logs the user out on their other devices
- Added the email settings to Vercel for the live site
- Drew the use case diagrams: overview, customer, seller and admin

### 📐 Sat, 28 Nov · Password reset diagrams
- Drew the activity and sequence diagrams for password reset

### 🛡️ Mon, 30 Nov · New admin rule and report work
- An orchard is now flagged for the admin after 10 problem reports in 30 days (it was 3); the admin then decides whether to pause it
- Drew block diagrams for each user: customer, seller, admin and visitor
- Wrote 33 test cases in an Excel sheet
- Wrote the user manual, with screenshots from the live site
- Wrote the capstone report: introduction, scenarios, stakeholders, scope, feasibility and SRS

### 🤖 Tue, 1 Dec · AI: finding a problem
- Tested the model on photos of picked mangoes: it called 39 of 40 healthy mangoes "Alternaria"
- Cause: in MangoFruitBD, healthy mangoes are mostly on trees, while the Alternaria photos show picked mangoes, so the model learned "picked mango = Alternaria"
- Added 900 close-up photos of picked mangoes from the MangoDHDS dataset (Healthy, Anthracnose, Scab)
- Prepared a Kaggle notebook that fine-tunes the old model with both datasets

### 🤖 Wed, 2 Dec · New AI model, My account, sales dashboard, two languages
**Sayida**
- Fine-tuned the model on Kaggle, starting from the old model
- Healthy picked mangoes: from 0% to 100% correct; orchard photos stayed as good (mAP50 0.895 → 0.900)
- Added the new model to the website
- Tested it on a video of a packing box: it still misses mangoes packed tightly together. This is a known limitation; the fix is to train with photos of packed boxes
- Lined up the functional requirements and use case descriptions in the SRS on one list of 26 FRs

**Payel**
- Built the My account page: customers and sellers can change their name, phone number and password
- Built the seller's sales dashboard: kg sold, earnings, ratings and problem reports, week by week
- Added a Bangla/English switch and translated most customer and seller pages

### 🤖 Thu, 3 Dec · First training repeated
**Sayida**
- Ran the first AI training again on Kaggle: the results were the same (mAP50 0.89, 94% of diseased mangoes caught)

### 🎨 Sat, 5 Dec · New layout and test report
**Sayida**
- Made the pages wider and the text bigger
- Added a search bar at the top, next to the logo
- Joined the new layout with Payel's language switch and fixed the merge conflicts
- Made the test report in Excel, with 54 test cases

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

**Sayida**
- Drew the activity diagram for seller login

### 📐 Wed, 9 Dec · Sequence diagrams
**Sayida**
- Corrected the activation bars in 5 sequence diagrams: reporting a problem, handling a report, uploading an orchard video, approving or declining an order, and password reset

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
