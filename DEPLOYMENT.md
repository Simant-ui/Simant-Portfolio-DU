# Ubuntu VPS Deployment Guide — Simant Shrestha Portfolio & AI Career Platform

This guide walks through deploying the Next.js App Router application on an Ubuntu VPS with **Node.js**, **MongoDB**, **PM2**, **Nginx**, **Cloudflare DNS**, and **Let's Encrypt SSL**.

## 1. Server Preparation & Node.js Installation

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx ufw

# Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v && npm -v

# Install PM2 globally
sudo npm install -g pm2
```

## 2. MongoDB Installation & Secure Configuration

Install MongoDB Community Edition following official docs, then enable authentication and bind to `127.0.0.1` only in `/etc/mongod.conf`:

```yaml
net:
  port: 27017
  bindIp: 127.0.0.1

security:
  authorization: enabled
```

Create an admin user and application user via `mongosh`, then restart MongoDB:

```bash
sudo systemctl restart mongod
sudo systemctl enable mongod
```

## 3. Clone Repository & Configure Environment

```bash
sudo mkdir -p /var/www/simant-portfolio
sudo chown -R $USER:$USER /var/www/simant-portfolio
cd /var/www/simant-portfolio
git clone <YOUR_GITHUB_REPO_URL> .
cp .env.example .env.local
nano .env.local
```

Set real values for:
- `MONGODB_URI`
- `OPENAI_API_KEY` and `OPENAI_MODEL`
- `AUTH_SECRET` (generate with `openssl rand -base64 48`)
- `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` (`https://yourdomain.com`)
- `ADMIN_EMAIL` (matching the account that should have admin role on signup)
- Optional Cloudinary and SMTP variables

## 4. Build & Start with PM2

```bash
npm ci
npm run build
pm2 start npm --name "simant-portfolio" -- start
pm2 save
pm2 startup
```

## 5. Nginx Reverse Proxy

Create `/etc/nginx/sites-available/simant-portfolio`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and reload Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/simant-portfolio /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 6. Cloudflare DNS & Let's Encrypt SSL

1. Add an `A` record for `@` and `www` pointing to your VPS public IP in Cloudflare DNS.
2. Install Certbot and issue SSL:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Verify auto-renewal with `sudo certbot renew --dry-run`.

## 7. Firewall Configuration (UFW)

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status
```

## 8. Database Backups

Schedule a daily cron job using `mongodump`:

```bash
0 2 * * * mongodump --uri="mongodb://..." --out="/var/backups/mongo/$(date +\%F)"
```

## 9. Monitoring & Updating

```bash
# View logs and process health
pm2 status
pm2 logs simant-portfolio

# Deploy updates
cd /var/www/simant-portfolio
git pull origin main
npm ci
npm run build
pm2 restart simant-portfolio
```
