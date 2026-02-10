# 🎓 LMS Backend API

![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![Express](https://img.shields.io/badge/Express.js-Framework-black)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-brightgreen)
![JWT](https://img.shields.io/badge/Auth-JWT-blue)
![Cloudinary](https://img.shields.io/badge/Media-Cloudinary-blueviolet)

A scalable **Learning Management System (LMS) Backend** similar to Udemy, built with **Node.js, Express, and MongoDB**. Supports courses, batches, subjects, lectures, reviews, and full admin analytics.

---

🌍 **Live API:** 
👉 https://learning-management-system-backend-laac.onrender.com

🌍 **Postman workspace API Testing:** 
👉 https://web.postman.co/workspace/Backend-Project~acb29291-6349-4168-afbc-fcc28285e7b7/collection/42463768-604e013a-5b5a-426a-bfa0-f29e33694229?action=share&source=copy-link&creator=42463768

---

## 🚀 Tech Stack
**Node.js • Express.js • MongoDB • JWT • Google OAuth • Cloudinary • Multer • Email Service**

---

## 🔐 Authentication
Email & Password Login • Google Login • JWT Access Tokens • Role-based Authorization

---

## 👥 User Roles

**👨‍🎓 Student**
- Enroll in free & premium courses  
- Access course batches, subjects, videos & notes  
- Review courses and lectures  
- Participate in global doubt section  

**👨‍🏫 Teacher**
- Answer doubts in discussion section  

**🛠 Admin**
- Create / Update / Delete courses  
- Manage batches & subjects  
- Upload videos, notes, homework  
- Create Teachers & Admins  
- View full platform analytics  

---

## 📚 Platform Structure

**Courses → Batches → Subjects → Lectures**

Each subject can contain:
- 🎥 Video lectures  
- 📝 Notes  
- 📂 Homework  

Students can review both **courses** and **individual lectures**.

---

## 💬 Global Doubt Section
A shared discussion space where **students and teachers** can interact and resolve doubts.

---

## 💰 Course Access
Free and Premium courses available  
Students can enroll in multiple courses

---

## 📊 Admin Analytics

Admin can track:
- Total students & teachers  
- Free vs paid courses  
- Course enrollments  
- Platform revenue  
- Detailed data of any user  

---

## ☁ Media Handling
Course videos, notes, and lecture materials are stored using **Cloudinary** with upload handling via **Multer**.

---

## ⚙ Setup

```bash
git clone https://github.com/israfil-hussainn/Learning-Management-System-Backend.git
npm install
nodemon server.js
```
**🚀 Hosted on Render**
👉 https://e-commerce-store-ggva.onrender.com

---

## 📌 Future Improvements 
🔹Advanced Admin Analytics 
🔹Complete things like result system, accounting and more for shools
🔹Videos DRM protection

---

## 👨‍💻 Author

**Md Israfil Hussain** 🚀  
Passionate Backend Developer | NestJS • PostgreSQL • System Design  • Penetration testing 
