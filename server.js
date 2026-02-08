const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname)));

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'chat_app',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize Database
async function initDatabase() {
  try {
    const connection = await pool.getConnection();
    
    // Create tables
    const tables = [
      `CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        avatar VARCHAR(10),
        color VARCHAR(20),
        profilePhoto LONGTEXT,
        lastOnline BIGINT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`,
      
      `CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        chatId VARCHAR(255) NOT NULL,
        userId VARCHAR(36) NOT NULL,
        text LONGTEXT,
        fileUrl LONGTEXT,
        fileType VARCHAR(50),
        fileName VARCHAR(255),
        replyToId INT,
        createdAt BIGINT,
        readBy JSON,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_chatId (chatId),
        INDEX idx_createdAt (createdAt)
      )`,
      
      `CREATE TABLE IF NOT EXISTS groups (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        members JSON NOT NULL,
        createdBy VARCHAR(36) NOT NULL,
        createdAt BIGINT,
        updatedAt BIGINT,
        FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE
      )`,
      
      `CREATE TABLE IF NOT EXISTS personalChats (
        id VARCHAR(255) PRIMARY KEY,
        userId1 VARCHAR(36) NOT NULL,
        userId2 VARCHAR(36) NOT NULL,
        isPinned BOOLEAN DEFAULT FALSE,
        createdAt BIGINT,
        FOREIGN KEY (userId1) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (userId2) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_userId1 (userId1),
        INDEX idx_userId2 (userId2)
      )`,
      
      `CREATE TABLE IF NOT EXISTS typingStatus (
        chatId VARCHAR(255) PRIMARY KEY,
        userId VARCHAR(36) NOT NULL,
        isTyping BOOLEAN,
        timestamp BIGINT,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      )`
    ];

    for (const table of tables) {
      await connection.execute(table);
    }
    
    connection.release();
    console.log('✅ Database tables initialized');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
}

initDatabase();

// ===== USER ENDPOINTS =====

// Register/Create User
app.post('/api/users', async (req, res) => {
  try {
    const { id, name, avatar, color, profilePhoto } = req.body;
    const connection = await pool.getConnection();
    
    await connection.execute(
      'INSERT INTO users (id, name, avatar, color, profilePhoto, lastOnline) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), avatar=VALUES(avatar), color=VALUES(color), profilePhoto=VALUES(profilePhoto), lastOnline=VALUES(lastOnline)',
      [id, name, avatar, color, profilePhoto || null, Date.now()]
    );
    
    connection.release();
    res.json({ success: true, id });
  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get User
app.get('/api/users/:id', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute('SELECT * FROM users WHERE id = ?', [req.params.id]);
    connection.release();
    
    res.json(rows[0] || null);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get All Users
app.get('/api/users', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute('SELECT id, name, avatar, color, profilePhoto, lastOnline FROM users ORDER BY lastOnline DESC');
    connection.release();
    
    const users = {};
    rows.forEach(user => {
      users[user.id] = user;
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update User Online Status
app.put('/api/users/:id/status', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    await connection.execute('UPDATE users SET lastOnline = ? WHERE id = ?', [Date.now(), req.params.id]);
    connection.release();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== MESSAGE ENDPOINTS =====

// Send Message
app.post('/api/messages', async (req, res) => {
  try {
    const { chatId, userId, text, fileUrl, fileType, fileName, replyToId } = req.body;
    const connection = await pool.getConnection();
    
    const [result] = await connection.execute(
      'INSERT INTO messages (chatId, userId, text, fileUrl, fileType, fileName, replyToId, createdAt, readBy) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [chatId, userId, text, fileUrl || null, fileType || null, fileName || null, replyToId || null, Date.now(), JSON.stringify([])]
    );
    
    connection.release();
    res.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('Message creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Messages for Chat
app.get('/api/messages/:chatId', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      'SELECT * FROM messages WHERE chatId = ? ORDER BY createdAt ASC',
      [req.params.chatId]
    );
    connection.release();
    
    const messages = {};
    rows.forEach(msg => {
      if (!messages[req.params.chatId]) messages[req.params.chatId] = [];
      messages[req.params.chatId].push({
        id: msg.id,
        text: msg.text,
        userId: msg.userId,
        fileUrl: msg.fileUrl,
        fileType: msg.fileType,
        fileName: msg.fileName,
        replyToId: msg.replyToId,
        createdAt: msg.createdAt,
        readBy: JSON.parse(msg.readBy || '[]')
      });
    });
    
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark Message as Read
app.put('/api/messages/:id/read', async (req, res) => {
  try {
    const { userId } = req.body;
    const connection = await pool.getConnection();
    
    const [rows] = await connection.execute('SELECT readBy FROM messages WHERE id = ?', [req.params.id]);
    const readBy = JSON.parse(rows[0].readBy || '[]');
    
    if (!readBy.includes(userId)) {
      readBy.push(userId);
    }
    
    await connection.execute('UPDATE messages SET readBy = ? WHERE id = ?', [JSON.stringify(readBy), req.params.id]);
    connection.release();
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Message
app.delete('/api/messages/:id', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    await connection.execute('DELETE FROM messages WHERE id = ?', [req.params.id]);
    connection.release();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== GROUP ENDPOINTS =====

// Create Group
app.post('/api/groups', async (req, res) => {
  try {
    const { id, name, members, createdBy } = req.body;
    const connection = await pool.getConnection();
    
    await connection.execute(
      'INSERT INTO groups (id, name, members, createdBy, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, JSON.stringify(members), createdBy, Date.now(), Date.now()]
    );
    
    connection.release();
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Groups
app.get('/api/groups', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute('SELECT * FROM groups ORDER BY updatedAt DESC');
    connection.release();
    
    const groups = rows.map(group => ({
      ...group,
      members: JSON.parse(group.members)
    }));
    
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Group
app.delete('/api/groups/:id', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    await connection.execute('DELETE FROM groups WHERE id = ?', [req.params.id]);
    connection.release();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== PERSONAL CHAT ENDPOINTS =====

// Get Personal Chats
app.get('/api/chats/:userId', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      'SELECT * FROM personalChats WHERE userId1 = ? OR userId2 = ? ORDER BY createdAt DESC',
      [req.params.userId, req.params.userId]
    );
    connection.release();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Pin/Unpin Chat
app.put('/api/chats/:id/pin', async (req, res) => {
  try {
    const { isPinned } = req.body;
    const connection = await pool.getConnection();
    
    await connection.execute('UPDATE personalChats SET isPinned = ? WHERE id = ?', [isPinned, req.params.id]);
    connection.release();
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== TYPING STATUS ENDPOINTS =====

// Update Typing Status
app.post('/api/typing', async (req, res) => {
  try {
    const { chatId, userId, isTyping } = req.body;
    const connection = await pool.getConnection();
    
    await connection.execute(
      'INSERT INTO typingStatus (chatId, userId, isTyping, timestamp) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE isTyping=VALUES(isTyping), timestamp=VALUES(timestamp)',
      [chatId, userId, isTyping, Date.now()]
    );
    
    connection.release();
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== BACKUP/RESTORE ENDPOINTS =====

// Backup Data
app.get('/api/backup', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const [users] = await connection.execute('SELECT * FROM users');
    const [messages] = await connection.execute('SELECT * FROM messages');
    const [groups] = await connection.execute('SELECT * FROM groups');
    const [personalChats] = await connection.execute('SELECT * FROM personalChats');
    
    connection.release();
    
    const backup = {
      users,
      messages: messages.map(msg => ({
        ...msg,
        readBy: JSON.parse(msg.readBy || '[]')
      })),
      groups: groups.map(g => ({
        ...g,
        members: JSON.parse(g.members)
      })),
      personalChats,
      timestamp: new Date().toISOString()
    };
    
    res.json(backup);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start Server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════╗
║  💬 Chat Server Running            ║
║  🌐 http://localhost:${PORT}           ║
║  📦 MySQL Connected                ║
╚════════════════════════════════════╝
  `);
});
