# Deployment Guide

This guide provides step-by-step instructions for deploying the Educational Quiz Game on a Linux server.

## Prerequisites

### System Requirements
- Ubuntu 20.04+ or CentOS 8+ (recommended)
- 2GB RAM minimum (4GB recommended)
- 10GB free disk space
- Internet connection

### Required Software
- Docker 20.10+
- Docker Compose 2.0+
- Git

## Quick Deployment

### 1. Automated Deployment (Recommended)

```bash
# Clone the repository
git clone <your-repository-url>
cd quiz-game

# Make deployment script executable
chmod +x deploy.sh

# Run automated deployment
./deploy.sh
```

The script will:
- Check system requirements
- Set up environment variables
- Build and start all services
- Perform health checks
- Display access URLs

### 2. Manual Deployment

#### Step 1: Install Docker and Docker Compose

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Log out and log back in to apply docker group changes
```

#### Step 2: Clone and Configure

```bash
# Clone repository
git clone <your-repository-url>
cd quiz-game

# Create environment file
cp backend/env.example backend/.env

# Edit environment variables
nano backend/.env
```

#### Step 3: Deploy Services

```bash
# Build and start all services
docker-compose up -d --build

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

## Production Deployment

### 1. Environment Configuration

Update `backend/.env` with production values:

```env
NODE_ENV=production
PORT=5000
DB_HOST=postgres
DB_PORT=5432
DB_NAME=quiz_game
DB_USER=quiz_user
DB_PASSWORD=your_secure_database_password
JWT_SECRET=your_super_secure_jwt_secret_key
```

### 2. Security Hardening

#### Database Security
```bash
# Generate strong database password
openssl rand -base64 32

# Update docker-compose.yml with secure password
# Change DB_PASSWORD in environment section
```

#### JWT Secret
```bash
# Generate secure JWT secret
openssl rand -base64 64

# Update backend/.env with new JWT_SECRET
```

### 3. Reverse Proxy Setup (Nginx)

Create `/etc/nginx/sites-available/quiz-game`:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # SSL Configuration
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    
    # Frontend
    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Backend API
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/quiz-game /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 4. SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### 5. Firewall Configuration

```bash
# Configure UFW
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable

# Check status
sudo ufw status
```

## Monitoring and Maintenance

### 1. Health Monitoring

Create monitoring script `/opt/quiz-game/monitor.sh`:

```bash
#!/bin/bash
# Health check script

# Check if services are running
if ! docker-compose ps | grep -q "Up"; then
    echo "Services are down. Restarting..."
    docker-compose restart
fi

# Check disk space
DISK_USAGE=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 80 ]; then
    echo "Warning: Disk usage is ${DISK_USAGE}%"
fi

# Check memory usage
MEMORY_USAGE=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')
if [ $MEMORY_USAGE -gt 90 ]; then
    echo "Warning: Memory usage is ${MEMORY_USAGE}%"
fi
```

Make executable and add to crontab:
```bash
chmod +x /opt/quiz-game/monitor.sh
crontab -e
# Add: */5 * * * * /opt/quiz-game/monitor.sh
```

### 2. Database Backups

Create backup script `/opt/quiz-game/backup.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/opt/backups/quiz-game"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Create database backup
docker-compose exec -T postgres pg_dump -U quiz_user quiz_game > $BACKUP_DIR/quiz_game_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/quiz_game_$DATE.sql

# Keep only last 7 days of backups
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: quiz_game_$DATE.sql.gz"
```

Schedule backups:
```bash
chmod +x /opt/quiz-game/backup.sh
crontab -e
# Add: 0 2 * * * /opt/quiz-game/backup.sh
```

### 3. Log Management

Configure log rotation:

```bash
# Create logrotate configuration
sudo nano /etc/logrotate.d/quiz-game
```

Add:
```
/opt/quiz-game/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 644 root root
}
```

## Troubleshooting

### Common Issues

#### 1. Services Not Starting
```bash
# Check logs
docker-compose logs

# Restart services
docker-compose restart

# Rebuild if needed
docker-compose up -d --build
```

#### 2. Database Connection Issues
```bash
# Check database status
docker-compose exec postgres pg_isready -U quiz_user -d quiz_game

# Reset database
docker-compose down
docker volume rm quiz-game_postgres_data
docker-compose up -d
```

#### 3. Port Conflicts
```bash
# Check port usage
sudo netstat -tlnp | grep :80
sudo netstat -tlnp | grep :5000

# Kill conflicting processes
sudo fuser -k 80/tcp
sudo fuser -k 5000/tcp
```

#### 4. Memory Issues
```bash
# Check memory usage
free -h
docker stats

# Increase swap if needed
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### Performance Optimization

#### 1. Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX idx_user_quiz_sessions_user_id ON user_quiz_sessions(user_id);
CREATE INDEX idx_user_quiz_sessions_subject_id ON user_quiz_sessions(subject_id);
CREATE INDEX idx_questions_subject_id ON questions(subject_id);
```

#### 2. Application Optimization
```bash
# Increase Node.js memory limit
# Edit docker-compose.yml backend service:
environment:
  NODE_OPTIONS: "--max-old-space-size=1024"
```

## Scaling

### Horizontal Scaling

For high-traffic scenarios:

1. **Load Balancer**: Use Nginx or HAProxy
2. **Multiple Backend Instances**: Scale backend service
3. **Database Clustering**: PostgreSQL master-slave setup
4. **Caching**: Redis for session management

### Vertical Scaling

1. **Increase Server Resources**: More CPU/RAM
2. **Database Tuning**: PostgreSQL configuration optimization
3. **CDN**: CloudFlare or AWS CloudFront for static assets

## Security Checklist

- [ ] Strong database passwords
- [ ] Secure JWT secrets
- [ ] SSL/TLS certificates
- [ ] Firewall configuration
- [ ] Regular security updates
- [ ] Database backups
- [ ] Access logging
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Input validation

## Support

For deployment issues:
1. Check logs: `docker-compose logs -f`
2. Verify environment variables
3. Test database connectivity
4. Check firewall settings
5. Review security configurations

## Maintenance Schedule

- **Daily**: Monitor service health
- **Weekly**: Review logs and performance
- **Monthly**: Security updates and backups
- **Quarterly**: Full system review and optimization





