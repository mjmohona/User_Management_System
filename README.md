User Management System for World IT Limited
Overview
This project is built to manage users on the World IT Limited website. It covers everything from user signup and login to managing roles and permissions — all with a focus on security and scalability.

Main Features
User registration and login

Email verification and password resets

Role-based access control (admin, client, developer, moderator)

Admin dashboard for managing users

Profile editing

Tracking user activity

Secure sessions and token management

Technologies
Part Tech Used
Frontend React.js
Backend Node.js + Express
Database MongoDB
Authentication (To be finalized)
Security (To be finalized)

Getting Started
Requirements
Node.js (version 16 or newer is recommended)

npm

MongoDB

Backend Setup
Clone the repo:

git clone https://github.com/your-repo/user-management-system.git
cd user-management-system/backend
Install dependencies:

npm install
Create a .env file in the backend folder and add these environment variables:

npm start
Frontend Setup

cd ../frontend
Install dependencies:

npm install
Created a .env file and add:

REACT_APP_API_URL=http://localhost:5000/api
Start the frontend server:

npm start
