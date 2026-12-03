# 🎓 EduLearn LMS – Interactive Learning Management System

**EduLearn LMS** is a full-stack web-based Learning Management System designed to make online education simple, interactive, and accessible.

It provides a platform where students can manage courses, track learning progress, submit assignments, view certificates, and organize their study schedules.

## 🚀 Features

- 🔐 User Registration and Login
- 📊 Interactive Student Dashboard
- 📚 Course Management
- 📝 Assignment Management
- 🏆 Certificate Management
- 📅 Study Schedule
- ⚙️ User Settings
- 🔒 Secure Password Hashing
- 🔑 JWT-based Authentication
- 💾 MongoDB Database Integration

## 🛠️ Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt.js

**Database**
- MongoDB
- Mongoose

**Development Tools**
- Visual Studio Code
- Git & GitHub
- MongoDB Compass

## 📂 Project Structure

```text
EduLearn-LMS/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nehamalviya036-beep/EduLearn-LMS.git
```

```bash
cd EduLearn-LMS
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Setup Backend

Open another terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_private_secret
```

Start the backend:

```bash
npm run dev
```

Make sure MongoDB is running and the environment variables are configured.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register User |
| POST | `/api/auth/login` | Login User |

## 📸 Project Screenshots

Screenshots of the application will be added here.

- Dashboard
- Login Page
- Registration Page
- Courses Page
- Assignments Page

## 👩‍💻 Developer

**Neha Malviya**

B.Tech – Computer Science Engineering

- GitHub: https://github.com/nehamalviya036-beep
- Project Repository: https://github.com/nehamalviya036-beep/EduLearn-LMS

---

⭐ If you find this project useful, consider giving it a star!

**Built with ❤️ by Neha Malviya**
