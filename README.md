Wallet KYC MERN Task

Simple MERN assignment project with JWT auth, OTP login, mock KYC, wallet balance, and transaction history.

Tech used

Node.js
Express.js
MongoDB
Mongoose
React
Vite
Tailwind CSS
JWT

Setup

Install dependencies

npm run install:all

Create backend env file

Copy backend/.env.example to backend/.env

Start MongoDB locally

Default connection:

mongodb://127.0.0.1:27017/wallet_kyc_task

Run the app

npm run dev

Frontend:

http://localhost:5173

Backend:

http://localhost:5000

Notes

OTP is mocked and returned in the API response for demo use.

KYC is mocked. It accepts a 12 digit Aadhaar number and marks the user as verified.

No real payment, SMS, or UIDAI service is used.
