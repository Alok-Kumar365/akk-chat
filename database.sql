-- Create Chat Application Database
CREATE DATABASE IF NOT EXISTS chat_app;
USE chat_app;

-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  avatar VARCHAR(10),
  color VARCHAR(20),
  profilePhoto LONGTEXT,
  lastOnline BIGINT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_lastOnline (lastOnline)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Messages Table
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  chatId VARCHAR(255) NOT NULL,
  userId VARCHAR(36) NOT NULL,
  text LONGTEXT,
  fileUrl LONGTEXT,
  fileType VARCHAR(50),
  fileName VARCHAR(255),
  replyToId INT,
  createdAt BIGINT NOT NULL,
  readBy JSON,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_chatId (chatId),
  INDEX idx_createdAt (createdAt),
  INDEX idx_userId (userId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Groups Table
CREATE TABLE IF NOT EXISTS groups (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  members JSON NOT NULL,
  createdBy VARCHAR(36) NOT NULL,
  createdAt BIGINT NOT NULL,
  updatedAt BIGINT NOT NULL,
  FOREIGN KEY (createdBy) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_createdBy (createdBy),
  INDEX idx_updatedAt (updatedAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Personal Chats Table
CREATE TABLE IF NOT EXISTS personalChats (
  id VARCHAR(255) PRIMARY KEY,
  userId1 VARCHAR(36) NOT NULL,
  userId2 VARCHAR(36) NOT NULL,
  isPinned BOOLEAN DEFAULT FALSE,
  createdAt BIGINT NOT NULL,
  FOREIGN KEY (userId1) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (userId2) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_userId1 (userId1),
  INDEX idx_userId2 (userId2),
  INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create Typing Status Table
CREATE TABLE IF NOT EXISTS typingStatus (
  chatId VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  isTyping BOOLEAN,
  timestamp BIGINT,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample Data (Optional)
-- INSERT INTO users (id, name, avatar, color, lastOnline) VALUES
-- ('user-1', 'Alice', 'A', 'bg-blue-500', UNIX_TIMESTAMP() * 1000),
-- ('user-2', 'Bob', 'B', 'bg-green-500', UNIX_TIMESTAMP() * 1000);

COMMIT;
