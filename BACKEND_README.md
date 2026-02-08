# 💬 Real-Time Chat Application with MySQL Backend

A mobile-first real-time chat application with **MySQL database persistence**, **multi-user support**, and **local data sync**.

## 🎯 Features

✅ **Mobile-First Design** - Optimized exclusively for mobile phones  
✅ **Multi-User Chat** - Support for personal and group conversations  
✅ **MySQL Database** - Persistent data storage with fallback to localStorage  
✅ **Offline Support** - Works without internet & syncs when online  
✅ **File Sharing** - Send images, videos, PDFs, and documents  
✅ **Profile Customization** - Edit name, avatar color, and photo in real-time  
✅ **Message Features** - Reply, emoji, typing indicators, read status  
✅ **Multiple Themes** - Light, Dark, Blue, Purple themes  
✅ **Link-Based Sharing** - Share chat links to connect with others  
✅ **Cross-Device Sync** - Data synced via MySQL backend  

---

## 🏗️ Architecture

### Frontend
- **HTML5** - Semantic structure
- **Vanilla JavaScript (ES6+)** - No framework needed
- **Mobile CSS** - 100% responsive for mobile phones
- **localStorage** - Offline caching
- **API Client** - Communicates with backend

### Backend
- **Node.js + Express.js** - Server framework
- **MySQL 5.7+** - Primary database
- **Async/Await** - Modern async handling
- **Connection Pooling** - Optimized database connections

---

## 📋 Prerequisites

- **Node.js** v14+ (https://nodejs.org/)
- **MySQL** v5.7+ (https://dev.mysql.com/downloads/mysql/)
- **npm** (comes with Node.js)

---

## 🚀 Quick Start

### 1️⃣ Clone/Setup Project
```bash
cd "real time chat application 01"
npm install
```

### 2️⃣ Setup MySQL Database

**Create Database and Tables:**
```bash
mysql -u root < database.sql
```

Or manually create using MySQL Workbench/Command Line.

### 3️⃣ Configure .env File
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=          # Leave blank if no password
DB_NAME=chat_app

# Server Configuration
PORT=3000
NODE_ENV=development
API_BASE_URL=http://localhost:3000
```

### 4️⃣ Start the Application

**Run Both Server & Frontend (Recommended):**
```bash
npm run dev:full
```

**Or Separately:**
```bash
# Terminal 1 - Start Backend Server
npm run server

# Terminal 2 - Start Frontend (Vite)
npm run dev
```

### 5️⃣ Open in Browser
- **Frontend:** http://localhost:5173
- **Backend Server:** http://localhost:3000
- **API Health Check:** http://localhost:3000/api/health

---

## 📱 Usage

### Register / Login
1. Open the app on your mobile browser
2. Enter your display name
3. Choose an avatar color
4. Optionally upload a profile photo
5. Click "Create Profile & Chat"

### Start Chatting
1. **Personal Chat:** Tap on a user in the sidebar to start 1-to-1 chat
2. **Group Chat:** Tap "Group" tab and create a new group
3. **Share Link:** Tap menu (⋮) → "Copy Profile Link" to share with others

### Features
- **Edit Profile:** Menu → ✏️ Edit Profile (without logout)
- **Change Theme:** Menu → Theme icon
- **File Sharing:** Tap 📎 to attach files
- **Emoji:** Tap 😊 to add emojis
- **Reply:** Long-press a message to reply
- **Pin Chat:** Pin important conversations

---

## 📚 Project Structure

```
real time chat application 01/
├── index.html              # Mobile UI structure
├── main.js                 # Frontend application logic
├── style.css               # Mobile-optimized styles
├── api-client.js           # API client for backend communication
├── server.js               # Express.js backend server
├── database.sql            # MySQL database schema
├── package.json            # Dependencies & scripts
├── .env                    # Environment configuration
├── MYSQL_SETUP.md          # Detailed MySQL setup guide
├── API_INTEGRATION.md      # API integration code examples
├── manifest.json           # PWA configuration
├── vite.config.ts          # Vite configuration
└── tsconfig.json           # TypeScript configuration
```

---

## 🔌 API Endpoints

### Users
```
POST   /api/users                    # Register user
GET    /api/users                    # Get all users
GET    /api/users/:id                # Get user profile
PUT    /api/users/:id/status         # Update online status
```

### Messages
```
POST   /api/messages                 # Send message
GET    /api/messages/:chatId         # Get messages
PUT    /api/messages/:id/read        # Mark as read
DELETE /api/messages/:id             # Delete message
```

### Groups
```
POST   /api/groups                   # Create group
GET    /api/groups                   # Get all groups
DELETE /api/groups/:id               # Delete group
```

### Chats
```
GET    /api/chats/:userId            # Get user's chats
PUT    /api/chats/:id/pin            # Pin/unpin chat
```

### System
```
GET    /api/health                   # API health check
GET    /api/backup                   # Download backup
POST   /api/typing                   # Update typing status
```

---

## 💾 Data Storage

### When Online
Data is automatically synced to **MySQL Database**:
- User profiles
- Messages & file metadata
- Group information
- Chat history

### When Offline
App uses **localStorage** for offline mode:
- All data cached locally
- Full functionality available
- Auto-syncs when back online

### Syncing Strategy
```javascript
// localStorage (instant, offline) 
↓
// → API → MySQL (persistent, cloud)
↓
// Cross-device sync (all devices updated)
```

---

## 🔒 Security Features

- ✅ **Password Protection** (when deployed with auth)
- ✅ **CORS Enabled** - Cross-origin requests allowed
- ✅ **Input Validation** - Server-side checks
- ✅ **SQL Injection Protection** - Parameterized queries
- ✅ **File Size Limits** - 50MB upload limit
- ✅ **Safe Area Insets** - Notch device support

### Production Deployment

Before deploying:

1. **Change MySQL root password:**
   ```bash
   mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED BY 'strong_password';"
   ```

2. **Create app-specific database user:**
   ```sql
   CREATE USER 'chat_user'@'localhost' IDENTIFIED BY 'app_password';
   GRANT ALL PRIVILEGES ON chat_app.* TO 'chat_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. **Update .env:**
   ```env
   DB_USER=chat_user
   DB_PASSWORD=app_password
   NODE_ENV=production
   ```

4. **Enable HTTPS** - Use reverse proxy (nginx/Apache) with SSL

5. **Add Rate Limiting** - Prevent abuse with express-rate-limit

6. **Implement Authentication** - Add JWT tokens for API security

---

## 🐛 Troubleshooting

### "Connection Refused" on localhost:3000
```bash
# Check if MySQL is running
mysql -u root -e "SELECT 1"

# Check if port 3000 is in use
# Windows: netstat -ano | findstr :3000
# Mac/Linux: lsof -i :3000
```

### "Database doesn't exist"
```bash
mysql -u root < database.sql
```

### "Module not found" Error
```bash
npm install
# Or reinstall specific package:
npm install mysql2 express cors dotenv
```

### Port Already Used
Change in `.env`:
```env
PORT=3001
```

### Offline Mode Issues
- Clear localStorage: DevTools → Application → Storage → Clear All
- Restart browser
- Check internet connection status

---

## 📊 Database Schema

### users
```sql
id (UUID)              -- Unique user ID
name (VARCHAR)         -- Display name
avatar (VARCHAR)       -- Initial character
color (VARCHAR)        -- Avatar color class
profilePhoto (LONGTEXT) -- Base64 encoded photo
lastOnline (BIGINT)    -- Unix timestamp
createdAt (TIMESTAMP)  -- Account creation date
updatedAt (TIMESTAMP)  -- Last updated
```

### messages
```sql
id (INT AUTO)          -- Message ID
chatId (VARCHAR)       -- Chat identifier
userId (VARCHAR)       -- Sender user ID
text (LONGTEXT)        -- Message content
fileUrl (LONGTEXT)     -- Attached file
fileType (VARCHAR)     -- MIME type
fileName (VARCHAR)     -- File name
replyToId (INT)        -- Referenced message
createdAt (BIGINT)     -- Send timestamp
readBy (JSON)          -- Read status array
```

### groups
```sql
id (UUID)              -- Group ID
name (VARCHAR)         -- Group name
members (JSON)         -- Member IDs array
createdBy (UUID)       -- Creator user ID
createdAt (BIGINT)     -- Creation timestamp
updatedAt (BIGINT)     -- Last modified
```

---

## 🎓 Learning Resources

- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Express.js API](https://expressjs.com/en/4x/api.html)
- [Node.js Best Practices](https://nodejs.org/en/docs/guides/)
- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

---

## 📝 Scripts

```bash
npm run dev              # Start frontend only (Vite)
npm run server          # Start backend API server
npm run dev:full        # Run both frontend & backend
npm install             # Install dependencies
npm run build           # Build frontend (production)
```

---

## 📱 Browser Support

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | Latest | ✅ Full Support |
| Safari | 12+ | ✅ Full Support |
| Firefox | Latest | ✅ Full Support |
| Edge | Latest | ✅ Full Support |
| Samsung Internet | Latest | ✅ Full Support |

---

## 🚢 Deployment

### Deploy Frontend (Vercel/Netlify)
```bash
npm run build
# Upload 'dist' folder to hosting service
```

### Deploy Backend (Heroku/Railway)
```bash
# Create Procfile
echo "web: node server.js" > Procfile

# Push to deployment service
git push heroku main
```

### Setup Cloud MySQL
- Use RDS (AWS), Cloud SQL (Google), or Azure Database
- Update `.env` with cloud database credentials
- Ensure firewall allows your server IP

---

## 📄 License

Open Source - Use freely in your projects

---

## 💡 Tips & Tricks

1. **Fast Data Sync:** Messages sync instantly when online, queue automatically otherwise
2. **Backup Data:** `GET /api/backup` downloads complete database as JSON
3. **Share Links:** Copy profile link to share with anyone (works cross-device!)
4. **Offline Mode:** Works perfectly without internet, syncs when online
5. **Mobile PWA:** Install as app on home screen (iOS/Android) for native feel

---

## 🤝 Contributing

Have ideas? Found a bug?
- Report issues in GitHub Issues
- Submit pull requests for improvements
- Share feature suggestions

---

## ✨ Credits

Built with ❤️ for mobile chat lovers

---

## 🆘 Support

- 📖 Read [MYSQL_SETUP.md](MYSQL_SETUP.md) for database setup
- 📖 Read [API_INTEGRATION.md](API_INTEGRATION.md) for code examples
- 💬 Check inline comments in source code
- 🔍 View API docs at http://localhost:3000 (when running)

---

**Happy Chatting! 🎉**

Start the app and begin connecting with people in real-time!
