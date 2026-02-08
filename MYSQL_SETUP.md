# MySQL Setup & Installation Guide

## 📦 Prerequisites

- **Node.js** v14+ (https://nodejs.org/)
- **MySQL** v5.7+ (https://dev.mysql.com/downloads/mysql/)
- **npm** (comes with Node.js)

---

## 🚀 Quick Setup

### Step 1: Install MySQL

**Windows:**
1. Download MySQL Community Server from https://dev.mysql.com/downloads/mysql/
2. Run the installer and follow the setup wizard
3. Default user: `root` (with empty password for development)
4. Ensure MySQL Server is running (check Services or use MySQL Command Line)

**macOS:**
```bash
# Using Homebrew
brew install mysql
brew services start mysql
```

**Linux (Ubuntu):**
```bash
sudo apt-get install mysql-server
sudo systemctl start mysql
```

---

### Step 2: Create Database

**Option A: Using MySQL Command Line**
```bash
mysql -u root -p
# Leave password blank if set during installation (just press Enter)
# Then paste the contents of database.sql:
```

```sql
CREATE DATABASE IF NOT EXISTS chat_app;
USE chat_app;

-- [Paste rest of database.sql contents here]
```

**Option B: Import SQL File Directly**
```bash
mysql -u root < database.sql
```

Or if password is set:
```bash
mysql -u root -p < database.sql
```

---

### Step 3: Configure Environment

Edit `.env` file in the project root:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=          # Leave blank if no password, or enter your MySQL password
DB_NAME=chat_app

# Server Configuration
PORT=3000
NODE_ENV=development

# API Base URL
API_BASE_URL=http://localhost:3000
```

---

### Step 4: Install Dependencies

```bash
# Install all required npm packages
npm install
```

---

### Step 5: Start the Server

**Option A: Run Frontend Only (requires separate server)**
```bash
npm run dev
# Frontend runs on http://localhost:5173
```

**Option B: Run Server Only**
```bash
npm run server
# Server runs on http://localhost:3000
```

**Option C: Run Both (Recommended)**
```bash
npm run dev:full
# Runs both frontend (5173) and server (3000) simultaneously
# Requires `concurrently` package (auto-installed)
```

---

## ✅ Verification

### Check if MySQL is Connected

The server will display:
```
╔════════════════════════════════════╗
║  💬 Chat Server Running            ║
║  🌐 http://localhost:3000           ║
║  📦 MySQL Connected                ║
╚════════════════════════════════════╝
```

### Test API Health

Visit: `http://localhost:3000/api/health`

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-02-09T...Z"
}
```

---

## 📊 Database Schema

### Tables Created:

1. **users** - Stores user profiles
2. **messages** - Stores all messages
3. **groups** - Stores group chat data
4. **personalChats** - Tracks personal 1-to-1 conversations
5. **typingStatus** - Tracks user typing indicators

---

## 🔧 Troubleshooting

### "Connection refused" Error
- Ensure MySQL Server is running
- Check `DB_HOST`, `DB_USER`, `DB_PASSWORD` in `.env`
- Try: `mysql -u root` to test connection manually

### "Database doesn't exist"
- Run: `mysql -u root < database.sql`
- Or manually create database in MySQL

### "Module not found" Error
- Run: `npm install` again
- Check that all dependencies in `package.json` are installed

### Port Already in Use
- Change `PORT` in `.env` (e.g., `PORT=3001`)
- Or kill the process using the port:
  - **Windows:** `netstat -ano | findstr :3000`
  - **macOS/Linux:** `lsof -i :3000`

---

## 📝 API Endpoints Reference

### Users
- `POST /api/users` - Create/register user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id/status` - Update online status

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages/:chatId` - Get messages for chat
- `PUT /api/messages/:id/read` - Mark as read
- `DELETE /api/messages/:id` - Delete message

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups` - Get all groups
- `DELETE /api/groups/:id` - Delete group

### Chats
- `GET /api/chats/:userId` - Get personal chats
- `PUT /api/chats/:id/pin` - Pin/unpin chat

### System
- `GET /api/health` - API health check
- `GET /api/backup` - Download complete backup

---

## 🔐 Security Notes for Production

Before deploying to production:

1. **Change MySQL Root Password**
   ```bash
   mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY 'strong_password';"
   ```

2. **Create App-Specific User**
   ```sql
   CREATE USER 'chat_user'@'localhost' IDENTIFIED BY 'strong_password';
   GRANT ALL PRIVILEGES ON chat_app.* TO 'chat_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. **Update .env**
   ```env
   DB_USER=chat_user
   DB_PASSWORD=strong_password
   NODE_ENV=production
   ```

4. **Enable HTTPS** - Use reverse proxy (nginx, Apache) with SSL certificates

5. **Add Authentication** - Implement JWT tokens for API security

6. **Rate Limiting** - Add express-rate-limit middleware

---

## 📚 Additional Resources

- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Express.js Guide](https://expressjs.com/)
- [Node.js Best Practices](https://nodejs.org/en/docs/)

---

## 💾 Backup & Restore

### Backup Database
```bash
mysqldump -u root chat_app > backup_$(date +%Y%m%d_%H%M%S).sql
```

Or use the API:
```bash
curl http://localhost:3000/api/backup > backup.json
```

### Restore Database
```bash
mysql -u root chat_app < backup.sql
```

---

## 🎯 Next Steps

1. ✅ Start the server: `npm run server`
2. ✅ Open frontend: `http://localhost:5173`
3. ✅ Create a user account
4. ✅ Start chatting!

All data is now stored in MySQL! 📊
