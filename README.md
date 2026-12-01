# SEUSL Hostel Management System

## Prerequisites

Before running the application, ensure you have the following installed:

1.  **Node.js & npm** (Review for Frontend)
    *   Download and install from: [nodejs.org](https://nodejs.org/)
    *   Verify installation by running `node -v` and `npm -v` in your terminal.

2.  **XAMPP / WAMP / MAMP** (For Backend - PHP & MySQL)
    *   Download and install XAMPP from: [apachefriends.org](https://www.apachefriends.org/)
    *   This provides PHP, MySQL (Database), and Apache (Web Server).

---

## Setup Instructions

### 1. Database Setup

1.  Open **XAMPP Control Panel** and Start **Apache** and **MySQL**.
2.  Open your browser and go to `http://localhost/phpmyadmin`.
3.  Click **New** to create a database.
4.  Name the database: `seusl_hostel_db`.
5.  Click the **SQL** tab.
6.  Copy the content from `backend/database/schema.sql` and paste it into the query box.
7.  Click **Go** to create the tables.

### 2. Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Start the PHP built-in server:
    ```bash
    php -S localhost:8000 -t public
    ```
    *   *Note: Keep this terminal window open.*

### 3. Frontend Setup

1.  Open a **new** terminal window.
2.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Start the development server:
    ```bash
    npm run dev
    ```

### 4. Running the App

*   Open your browser and visit the URL shown in the frontend terminal (usually `http://localhost:5173`).
*   The frontend will communicate with the backend running on `http://localhost:8000`.

## Default Admin Credentials
*   **Username:** admin
*   **Password:** password
