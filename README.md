# Data Collection System

A complete end-to-end data collection system consisting of a Node.js Express backend, a React Admin Dashboard, and a Flutter Mobile App.

## Project Structure
- `/backend`: Node.js + Express backend with Firebase Admin.
- `/admin_dashboard`: React + Vite dashboard for managing tasks and viewing submissions.
- `/flutter_app`: Flutter mobile application for fetching tasks and submitting media.

---

## 1. Firebase Setup Instructions

1. **Create a Firebase Project:**
   - Go to the [Firebase Console](https://console.firebase.google.com/).
   - Click "Add project" and follow the steps.

2. **Enable Firestore Database:**
   - In the left menu, select "Build" > "Firestore Database".
   - Click "Create database" and start in **Test mode** (or configure security rules directly).
   - Once created, add two collections: `tasks` and `submissions`.

3. **Enable Firebase Storage:**
   - In the left menu, select "Build" > "Storage".
   - Click "Get started" and start in **Test mode** (or configure security rules directly).

4. **Service Account for Backend:**
   - Go to Project Settings (gear icon) > "Service accounts".
   - Click "Generate new private key".
   - Save the downloaded `.json` file as `serviceAccountKey.json` inside the `/backend` folder.

5. **Web App Configuration for Admin Dashboard:**
   - Go to Project Settings > "General".
   - Under "Your apps", click the Web icon (`</>`) to add a Web App.
   - Copy the Firebase configuration object provided into your `.env` for the React app.

---

## 2. Environment Variables Required

### Backend (`/backend/.env`)
Create a `.env` file in the `/backend` directory:
```env
PORT=3000
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

### Admin Dashboard (`/admin_dashboard/.env`)
Create a `.env` file in the `/admin_dashboard` directory:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_BACKEND_URL=http://localhost:3000
```

---

## 3. Commands to Run Everything

### Run Backend
```bash
cd backend
npm install
npm start
# or use `node index.js`
# Runs on http://localhost:3000
```

### Run Admin Dashboard
```bash
cd admin_dashboard
npm install
npm run dev
# Runs on http://localhost:5173
```

### Run Flutter Mobile App
Make sure you have an Android/iOS emulator running or a device connected.
Since you are testing locally with an emulator, the `ApiService` in Flutter defaults to `http://10.0.2.2:3000` (which points to localhost on Windows/Mac).
```bash
cd flutter_app
flutter pub get
flutter run
```

---

## 4. Example API Requests (Backend)

**1. Create Task (POST /task)**
```bash
curl -X POST http://localhost:3000/task \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Record street video",
    "description": "Record 5 seconds outside",
    "type": "video"
  }'
```

**2. List Tasks (GET /tasks)**
```bash
curl -X GET http://localhost:3000/tasks
```

**3. Submit Media (POST /submission)**
*This accepts a `multipart/form-data` upload.*
```bash
curl -X POST http://localhost:3000/submission \
  -F "task_id=task_id_from_get_tasks" \
  -F "file=@/path/to/your/test_video.mp4"
```
