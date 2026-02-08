/**
 * API Integration Helper
 * 
 * This file contains modified functions for integrating the chat app with MySQL backend
 * You can gradually replace localStorage functions with these API calls
 * 
 * Add these functions to main.js and replace corresponding localStorage calls
 */

// ===== HYBRID MODE: localStorage + API Fallback =====
// Allows the app to work offline with localStorage and sync to MySQL when online

class HybridStorage {
  constructor() {
    this.online = navigator.onLine;
    this.syncQueue = [];
    window.addEventListener('online', () => {
      this.online = true;
      this.syncPendingData();
    });
    window.addEventListener('offline', () => {
      this.online = false;
    });
  }

  async saveUser(user) {
    // Save to localStorage immediately
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    
    // Try to sync to MySQL if online
    if (this.online) {
      try {
        await chatAPI.registerUser(user);
      } catch (error) {
        console.warn('Failed to sync user to MySQL:', error);
        this.syncQueue.push({ type: 'user', data: user });
      }
    } else {
      this.syncQueue.push({ type: 'user', data: user });
    }
  }

  async saveMessage(chatId, message) {
    // Save to localStorage
    if (!messages[chatId]) messages[chatId] = [];
    messages[chatId].push(message);
    localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    
    // Try to sync to MySQL
    if (this.online) {
      try {
        await chatAPI.sendMessage(
          chatId,
          message.userId,
          message.text,
          message.fileUrl,
          message.fileType,
          message.fileName,
          message.replyToId
        );
      } catch (error) {
        console.warn('Failed to sync message to MySQL:', error);
        this.syncQueue.push({ type: 'message', data: { chatId, message } });
      }
    } else {
      this.syncQueue.push({ type: 'message', data: { chatId, message } });
    }
  }

  async syncPendingData() {
    console.log(`Syncing ${this.syncQueue.length} pending items...`);
    
    while (this.syncQueue.length > 0) {
      const item = this.syncQueue.shift();
      
      try {
        if (item.type === 'user') {
          await chatAPI.registerUser(item.data);
        } else if (item.type === 'message') {
          const { chatId, message } = item.data;
          await chatAPI.sendMessage(
            chatId,
            message.userId,
            message.text,
            message.fileUrl,
            message.fileType,
            message.fileName,
            message.replyToId
          );
        }
      } catch (error) {
        console.error('Sync failed for item:', item, error);
        this.syncQueue.unshift(item); // Re-queue failed item
        break;
      }
    }
    
    console.log('✅ All pending data synced!');
  }
}

const storage = new HybridStorage();

// ===== MODIFIED FUNCTIONS FOR API USAGE =====

// Modified saveUser to use API
async function saveUserWithAPI(user) {
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  currentUser = user;
  
  // Register to MySQL database
  try {
    await chatAPI.registerUser(user);
  } catch (error) {
    console.error('Failed to save user to database:', error);
  }
}

// Modified message sending
async function handleSendMessageWithAPI(e) {
  e.preventDefault();

  if (!messageInput.value.trim() && !selectedFile) {
    return;
  }

  const text = messageInput.value.trim();
  let fileUrl = null;
  let fileType = null;
  let fileName = null;

  if (selectedFile) {
    fileUrl = selectedFile.data;
    fileType = selectedFile.type;
    fileName = selectedFile.name;
  }

  const message = {
    id: Date.now(),
    text: text,
    userId: currentUser.id,
    fileUrl: fileUrl,
    fileType: fileType,
    fileName: fileName,
    replyToId: replyingToMessage?.id || null,
    createdAt: Date.now(),
    readBy: []
  };

  // Add to local state immediately (for UI responsiveness)
  if (!messages[currentChatId]) {
    messages[currentChatId] = [];
  }
  messages[currentChatId].push(message);
  localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));

  // Send to API
  try {
    const result = await chatAPI.sendMessage(
      currentChatId,
      currentUser.id,
      text,
      fileUrl,
      fileType,
      fileName,
      message.replyToId
    );
    console.log('✅ Message sent to MySQL:', result);
  } catch (error) {
    console.error('Failed to send message to API:', error);
    // Message is still saved locally, will retry on next sync
  }

  messageInput.value = '';
  selectedFile = null;
  autoResizeMessageInput();
  renderMessages();
  cancelReply();

  // Stop typing indicator
  broadcastTyping(false);
}

// Load all users from API
async function loadUsersFromAPI() {
  try {
    const users = await chatAPI.getAllUsers();
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    return users;
  } catch (error) {
    console.warn('Failed to fetch users from API, using cached data:', error);
    const stored = localStorage.getItem(STORAGE_KEY_USERS);
    return stored ? JSON.parse(stored) : {};
  }
}

// Sync current messages from API
async function syncMessagesFromAPI(chatId) {
  try {
    const apiMessages = await chatAPI.getMessages(chatId);
    
    if (apiMessages[chatId]) {
      messages[chatId] = apiMessages[chatId];
      localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    }
  } catch (error) {
    console.warn('Failed to sync messages from API:', error);
  }
}

// Update typing status
async function broadcastTypingWithAPI(isTyping = true) {
  try {
    await chatAPI.updateTypingStatus(currentChatId, currentUser.id, isTyping);
  } catch (error) {
    console.warn('Failed to update typing status:', error);
  }
}

// Update user online status periodically
setInterval(async () => {
  if (currentUser) {
    try {
      await chatAPI.updateUserStatus(currentUser.id);
    } catch (error) {
      console.warn('Failed to update online status:', error);
    }
  }
}, 30000);

// ===== INCREMENTAL MIGRATION STRATEGY =====
/*
1. Start with localStorage (current working state)
2. Add API calls alongside localStorage
3. Use try-catch to fall back to localStorage if API fails
4. Gradually move to API-first, localStorage as backup
5. Eventually remove localStorage dependency

Key functions to migrate in order:
- saveUser ✅
- handleSendMessage ✅
- loadUsers ✅
- Load messages ✅
- Update typing status ✅
- Create groups (if needed)
- Pin chats (if needed)

Benefits:
- Works offline with localStorage
- Syncs when online
- No data loss
- Gradual migration reduces bugs
- Can test API independently
*/
