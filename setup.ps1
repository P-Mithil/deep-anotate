Set-Location C:\Users\Mithil\.gemini\antigravity\scratch\data_collection_system

Write-Host "Setting up backend..."
New-Item -ItemType Directory -Force -Path backend
Set-Location backend
npm init -y
npm install express cors multer firebase-admin dotenv

Set-Location C:\Users\Mithil\.gemini\antigravity\scratch\data_collection_system
Write-Host "Setting up Admin Dashboard..."
npx -y create-vite@latest admin_dashboard --template react
Set-Location admin_dashboard
npm install
npm install firebase lucide-react react-router-dom
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

Set-Location C:\Users\Mithil\.gemini\antigravity\scratch\data_collection_system
Write-Host "Setting up Flutter App..."
flutter create flutter_app
Set-Location flutter_app
flutter pub add http image_picker record path_provider provider
