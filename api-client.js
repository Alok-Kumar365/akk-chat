/**
 * API Client for Chat Application
 * Handles all communication with MySQL backend
 */

const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:3000' 
  : window.location.origin;

class ChatAPI {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(method, endpoint, data = null) {
    const url = `${this.baseURL}/api${endpoint}`;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`API Request Error [${method} ${endpoint}]:`, error);
      throw error;
    }
  }

  // ===== USER METHODS =====
  
  async registerUser(user) {
    return this.request('POST', '/users', user);
  }

  async getUser(userId) {
    return this.request('GET', `/users/${userId}`);
  }

  async getAllUsers() {
    return this.request('GET', '/users');
  }

  async updateUserStatus(userId) {
    return this.request('PUT', `/users/${userId}/status`);
  }

  // ===== MESSAGE METHODS =====

  async sendMessage(chatId, userId, text, fileUrl = null, fileType = null, fileName = null, replyToId = null) {
    return this.request('POST', '/messages', {
      chatId,
      userId,
      text,
      fileUrl,
      fileType,
      fileName,
      replyToId
    });
  }

  async getMessages(chatId) {
    return this.request('GET', `/messages/${chatId}`);
  }

  async markMessageAsRead(messageId, userId) {
    return this.request('PUT', `/messages/${messageId}/read`, { userId });
  }

  async deleteMessage(messageId) {
    return this.request('DELETE', `/messages/${messageId}`);
  }

  // ===== GROUP METHODS =====

  async createGroup(group) {
    return this.request('POST', '/groups', group);
  }

  async getGroups() {
    return this.request('GET', '/groups');
  }

  async deleteGroup(groupId) {
    return this.request('DELETE', `/groups/${groupId}`);
  }

  // ===== CHAT METHODS =====

  async getPersonalChats(userId) {
    return this.request('GET', `/chats/${userId}`);
  }

  async pinChat(chatId, isPinned) {
    return this.request('PUT', `/chats/${chatId}/pin`, { isPinned });
  }

  // ===== TYPING STATUS =====

  async updateTypingStatus(chatId, userId, isTyping) {
    return this.request('POST', '/typing', {
      chatId,
      userId,
      isTyping
    });
  }

  // ===== BACKUP & RESTORE =====

  async backupData() {
    return this.request('GET', '/backup');
  }

  async getHealth() {
    return this.request('GET', '/health');
  }
}

// Create singleton instance
const chatAPI = new ChatAPI();
