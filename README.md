# Dayflow – Human Resource Management System (HRMS)

**Dayflow** is a modern Human Resource Management System designed to simplify and streamline core HR operations such as employee management, attendance tracking, leave management, payroll viewing, and user profile handling.  
The system focuses on usability, scalability, and clean UI to ensure smooth day-to-day HR workflows.

---

## 🚀 Features

- 🔐 **Authentication**
  - User Login & Registration
  - Secure authentication using Supabase

- 🏠 **Dashboard**
  - Centralized HR overview
  - Easy navigation to all modules

- 👥 **Employee Management**
  - View and manage employee records

- 🕒 **Attendance Management**
  - Track employee attendance
  - View attendance history

- 🌴 **Leave Management**
  - Apply for leaves
  - Track leave status

- 💰 **Payroll**
  - View payroll details

- 👤 **Profile Management**
  - View and update user profile

- 🌐 **Landing Page**
  - Clean and professional entry interface

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- React Router DOM
- Lucide React (Icons)

### Backend / Services
- Supabase (Authentication & Database)

### Tools
- Node.js
- npm
- ESLint

---

## 📂 Project Structure

```text
Dayflow/
├── src/
│   ├── pages/
│   │   ├── Landing.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Employees.jsx
│   │   ├── Attendance.jsx
│   │   ├── Leaves.jsx
│   │   ├── Payroll.jsx
│   │   └── Profile.jsx
│   ├── lib/
│   │   └── supabaseClient.js
│   ├── main.jsx
│   └── index.css
├── package.json
├── eslint.config.js
└── vite.config.js
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/omjangid16/odooxgcet.git
cd Dayflow
```

### 2️⃣ Install Dependencies
```bash
npm install
```

### 3️⃣ Configure Environment Variables
Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

### 4️⃣ Run the Development Server
```bash
npm run dev
```

App will run at:
```
http://localhost:5173
```

---

## 🧪 Available Scripts

- `npm run dev` – Start development server
- `npm run build` – Build for production
- `npm run preview` – Preview production build
- `npm run lint` – Run ESLint

---

## 🎯 Use Case

- HR Management System
- Hackathon Project
- College / Academic Project
- Portfolio Project

---

## 🚧 Future Enhancements

- Role-based access control
- Leave approval workflows
- Automated payroll calculation
- Attendance analytics
- Cloud deployment

---

## 🤝 Contributor

- **Om Jangid**
- - **Harsh Singh**
- - **Vansh Patel**

---

## 📄 License

This project is developed for educational and hackathon purposes.

