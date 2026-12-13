# TemplateHub – Role-Based Website Template Management Platform

## Project Overview
TemplateHub is a full-stack web application designed to simplify website template management. It provides separate Admin and User roles, allowing administrators to manage templates while users can explore, search, filter, and save their favourite templates.

## Key Features

### Admin
- Secure Admin Login
- Add new website templates
- Edit existing templates
- Delete templates
- Manage template categories and content

### User
- User Registration and Login
- Browse available templates
- Search and filter templates
- Add templates to favourites
- View saved templates

### Security
- Password hashing using bcrypt
- JWT-based authentication
- Role-based access control
- Input validation

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| CSS | Styling |
| Node.js | Backend runtime |
| Express.js | Backend framework |
| SQLite | Database |
| bcryptjs | Password hashing |
| JSON Web Token | Authentication |
| Vite | Frontend development server |

## Project Structure

```text
TemplateHub/
├── backend/
│   ├── createAdmin.js
│   ├── database.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vennila-03/TemplateHub.git
cd TemplateHub
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Start the Backend

```bash
node server.js
```

### 4. Install Frontend Dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### 5. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## Project Objective
The main objective of TemplateHub is to provide a centralized platform for managing and accessing website templates through a secure, role-based system.

## Future Enhancements
- Template preview functionality
- Advanced filtering options
- Cloud-based deployment
- User profile management
- Improved template recommendations

## Author
**Vennila D**

Computer Science and Engineering  
Prathyusha Engineering College

---

*Developed as a full-stack web development project.*