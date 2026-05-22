# Deployment Instructions for DigitalOcean VPS

This application is ready to be deployed to a DigitalOcean VPS or any similar Linux server.

## Prerequisites
- Node.js (v18+)
- PM2 (Recommended for process management)
- Nginx (Recommended as a reverse proxy)

## Steps to Deploy

### 1. Prepare Environment
On your VPS, create a folder and initialize your environment:
```bash
cp .env.example .env
nano .env # Update JWT_SECRET and GROQ_API_KEY
```

### 2. Install Dependencies and Build
```bash
npm install
npm run build
```

### 3. Run the Application
Use PM2 to ensure the server stays online:
```bash
pm2 start dist/server.cjs --name "school-app"
```

### 4. Setup Nginx Reverse Proxy
Configure Nginx to route traffic from port 80/443 to port 3000:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 5. Database Management
The application uses SQLite. Ensure the directory specified in `DATABASE_PATH` is writable by the user running the process.
