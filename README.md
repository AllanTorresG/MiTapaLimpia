# 🌱 MiTapaLimpia

**A community-driven platform for a cleaner city.**

**Version 1.0**

MiTapaLimpia is a web application designed to help citizens locate public waste containers in Tapachula, Chiapas, Mexico. Through interactive maps and geolocation, users can discover nearby waste disposal points, report new locations, and help verify existing containers.

Our goal is to encourage community participation and promote responsible waste disposal to build cleaner and more sustainable communities.

## ✨ Features

- **Interactive Map:** Explore public waste containers using an interactive map.
- **Geolocation:** Find waste containers near your current location.
- **Container Reporting:** Help the community by reporting new waste disposal locations.
- **Community Verification:** Allow users to verify the existence of reported containers.
- **Nearby Locations:** Discover waste containers based on geographical proximity.

## 🛠️ Tech Stack

### Frontend
- React
- JavaScript
- Vite
- React Leaflet
- Leaflet

### Backend
- Python
- Django
- Django REST Framework

### Database
- PostgreSQL

## 📁 Project Structure

```text
MiTapaLimpia/
├── Backend/
│   ├── MiTapaLimpia/
│   │   ├── MiTapaLimpia/
│   │   ├── MiTapaLimpiaAPI/
│   │   └── manage.py
│   └── requirements.txt
│
├── public/
├── src/
├── package.json
├── vite.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Python 3
- pip
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/MiTapaLimpia.git
cd MiTapaLimpia
```

### 2. Set up the frontend

```bash
npm install
npm run dev
```

### 3. Set up the backend

Navigate to the backend directory:

```bash
cd Backend
```

Create and activate a virtual environment:

**Windows:**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**Linux / macOS:**

```bash
python3 -m venv venv
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables and database settings before running migrations.

Run database migrations:

```bash
python MiTapaLimpia/manage.py migrate
```

Start the Django development server:

```bash
python MiTapaLimpia/manage.py runserver
```

## 🌍 Vision

MiTapaLimpia aims to connect citizens with accessible waste disposal locations while building a collaborative network that helps improve urban cleanliness.

Small community actions can make a big difference.

## 📍 Project Location

Tapachula, Chiapas, Mexico.

## 📄 License

This project is currently under development.
