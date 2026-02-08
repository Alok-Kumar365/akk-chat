// Constants
const STORAGE_KEY_USER = 'user';
const STORAGE_KEY_MESSAGES = 'messages';
const STORAGE_KEY_THEME = 'theme';
const STORAGE_KEY_GROUPS = 'groups';
const STORAGE_KEY_PERSONAL_CHATS = 'personal_chats';
const STORAGE_KEY_USERS = 'users'; // Registry of all users
const STORAGE_KEY_TYPING = 'typing';
const STORAGE_KEY_PINNED = 'pinned_chats';
const AVATAR_COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-green-500', 
  'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500', 'bg-blue-500', 
  'bg-indigo-500', 'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500', 'bg-rose-500'
];

const THEMES = {
  light: { name: 'Light', bg: '#ffffff', header: '#008069', text: '#000000' },
  dark: { name: 'Dark', bg: '#1f2937', header: '#005a47', text: '#ffffff' },
  blue: { name: 'Blue', bg: '#e0f2fe', header: '#0369a1', text: '#001f3f' },
  purple: { name: 'Purple', bg: '#f3e8ff', header: '#7c3aed', text: '#3f0f5c' }
};

// State
let currentUser = null;
let messages = {};
let groups = [];
let selectedColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
let selectedProfilePhoto = null;
let currentTheme = 'light';
let chatType = 'personal'; // 'personal' or 'group'
let currentChatId = null; // ID of selected personal chat or group
let isGroupSelectionMode = false; // Track if user is selecting people for a group
let selectedUsersForGroup = new Set(); // Store selected user IDs
let userOnlineStatus = {}; // Track online status
let readMessages = {}; // Track read status: { chatId: [messageIds] }
let pendingChatId = null; // Track pending chat from invite link
let pinnedChats = new Set(); // Track pinned chats
let replyingToMessage = null; // Track message being replied to
const STORAGE_KEY_PENDING_JOIN = 'pending_join';
// Basic emoji set for picker
const EMOJIS = ['😀','😃','😂','😊','😍','😎','😁','😉','🤔','😅','😭','😡','👍','🙏','🎉','🔥','❤️','😴','🤖','🙌','🤝','😇','😜','🤩','🤗','😬','😐','😶','😏','😌'];

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const chatScreen = document.getElementById('chat-screen');
const appLayout = document.querySelector('.app-layout');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username-input');
const profilePhotoInput = document.getElementById('profile-photo-input');
const profilePreview = document.getElementById('profile-preview');
const colorContainer = document.getElementById('color-container');
const chatHeaderAvatar = document.getElementById('chat-header-avatar');
const chatHeaderName = document.getElementById('chat-header-name');
const backBtn = document.getElementById('back-btn');
const typingIndicator = document.getElementById('typing-indicator');
const chatContainer = document.getElementById('chat-container');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const logoutBtn = document.getElementById('logout-btn');
const clearBtn = document.getElementById('clear-btn');
const shareBtn = document.getElementById('share-btn');
const copyLinkBtn = document.getElementById('copy-link-btn');
const menuBtn = document.getElementById('menu-btn');
const menuDropdown = document.getElementById('menu-dropdown');
const attachBtn = document.getElementById('attach-btn');
const fileInput = document.getElementById('file-input');
const emojiBtn = document.getElementById('emoji-btn');
const emojiPicker = document.getElementById('emoji-picker');
const themeBtn = document.getElementById('theme-btn');
const personalTab = document.getElementById('personal-tab');
const groupTab = document.getElementById('group-tab');
const personalList = document.getElementById('personal-list');
const groupList = document.getElementById('group-list');
const createGroupBtn = document.getElementById('create-group-btn');
const createGroupBtnContainer = document.getElementById('create-group-btn-container');
const groupModal = document.getElementById('group-modal');
const groupNameInput = document.getElementById('group-name-input');
const createGroupConfirmBtn = document.getElementById('create-group-confirm-btn');
const cancelGroupBtn = document.getElementById('cancel-group-btn');
const chatHeaderTitle = document.getElementById('chat-header-title');
const userModal = document.getElementById('user-modal');
const userListModal = document.getElementById('user-list-modal');
const cancelUserBtn = document.getElementById('cancel-user-btn');
const groupCreationContainer = document.getElementById('group-creation-container');
const createGroupFromSelectionBtn = document.getElementById('create-group-from-selection-btn');
const cancelSelectionBtn = document.getElementById('cancel-selection-btn');
const selectForGroupBtn = document.getElementById('select-for-group-btn');
const replyPreview = document.getElementById('reply-preview');
const replyName = document.getElementById('reply-name');
const replyText = document.getElementById('reply-text');
const cancelReplyBtn = document.getElementById('cancel-reply-btn');
const quickJoinBtn = document.getElementById('quick-join-btn');
const quickJoinNotice = document.getElementById('quick-join-notice');
const editProfileBtn = document.getElementById('edit-profile-btn');
const editProfileModal = document.getElementById('edit-profile-modal');
const editUsernameInput = document.getElementById('edit-username-input');
const editProfilePhotoInput = document.getElementById('edit-profile-photo-input');
const uploadPhotoBtn = document.getElementById('upload-photo-btn');
const editAvatarPreview = document.getElementById('edit-avatar-preview');
const editColorContainer = document.getElementById('edit-color-container');
const saveProfileBtn = document.getElementById('save-profile-btn');
const cancelEditProfileBtn = document.getElementById('cancel-edit-profile-btn');
const chatSidebar = document.getElementById('chat-sidebar');
let selectedFile = null;
let editSelectedColor = null;
let editSelectedProfilePhoto = null;

// Initialization
function init() {
  // If a pending join exists (from a shared link), prefer that so it survives reloads
  pendingChatId = localStorage.getItem(STORAGE_KEY_PENDING_JOIN) || checkUrlParams();
  renderColorOptions();
  loadUser();
  loadTheme();
  loadPinnedChats();
  
  if (currentUser) {
    showChat();
  } else {
    // If there's a pending join (from a shared link) and no user logged in, show custom login screen
    const pending = pendingChatId || localStorage.getItem(STORAGE_KEY_PENDING_JOIN);
    if (pending) {
      showLogin(true); // Show login with quick join option
    } else {
      showLogin(false);
    }
  }

  // Event Listeners
  loginForm.addEventListener('submit', handleLogin);
  if (quickJoinBtn) {
    quickJoinBtn.addEventListener('click', handleQuickJoin);
  }
  profilePhotoInput.addEventListener('change', handleProfilePhotoSelect);
  messageForm.addEventListener('submit', handleSendMessage);
  messageInput.addEventListener('input', autoResizeMessageInput);
  messageInput.addEventListener('keydown', handleMessageInputKeydown);
  messageInput.addEventListener('input', () => {
    autoResizeMessageInput();
    broadcastTyping();
  });
  attachBtn.addEventListener('click', handleAttachClick);
  fileInput.addEventListener('change', handleFileSelect);
  if (emojiBtn && emojiPicker) {
    emojiBtn.addEventListener('click', toggleEmojiPicker);
    populateEmojiPicker();
    document.addEventListener('click', (ev) => {
      if (!emojiPicker.contains(ev.target) && !emojiBtn.contains(ev.target)) {
        emojiPicker.classList.add('hidden');
      }
    });
  }
  
  logoutBtn.addEventListener('click', handleLogout);
  clearBtn.addEventListener('click', handleClearChat);
  shareBtn.addEventListener('click', handleShareApp);
  backBtn.addEventListener('click', handleBackToChatList);
  copyLinkBtn.addEventListener('click', handleCopyLink);
  menuBtn.addEventListener('click', toggleMenu);
  themeBtn.addEventListener('click', showThemeSelector);
  personalTab.addEventListener('click', switchToChatType);
  groupTab.addEventListener('click', switchToChatType);
  createGroupBtn.addEventListener('click', toggleGroupSelectionMode);
  cancelGroupBtn.addEventListener('click', () => groupModal.classList.add('hidden'));
  createGroupConfirmBtn.addEventListener('click', handleCreateGroupWithName);
  createGroupFromSelectionBtn.addEventListener('click', handleCreateGroupFromSelection);
  cancelSelectionBtn.addEventListener('click', toggleGroupSelectionMode);
  selectForGroupBtn.addEventListener('click', toggleGroupSelectionMode);
  cancelReplyBtn.addEventListener('click', cancelReply);
  editProfileBtn.addEventListener('click', openEditProfileModal);
  uploadPhotoBtn.addEventListener('click', () => editProfilePhotoInput.click());
  editProfilePhotoInput.addEventListener('change', handleEditProfilePhotoSelect);
  saveProfileBtn.addEventListener('click', handleSaveProfile);
  cancelEditProfileBtn.addEventListener('click', closeEditProfileModal);

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!menuBtn.contains(e.target) && !menuDropdown.contains(e.target)) {
      menuDropdown.classList.add('hidden');
    }
  });



  // Update user online status every 30 seconds
  if (currentUser) {
    setInterval(() => {
      registerUser(currentUser);
    }, 30000);
  }
  
  // Check typing status periodically
  setInterval(checkTypingStatus, 1000);

  // Storage Event for Cross-Tab Sync
  window.addEventListener('storage', (e) => {
    console.log('Storage event received:', e.key);
    if (e.key === STORAGE_KEY_MESSAGES) {
      loadMessages();
      if (currentChatId) {
        renderMessages();
      }
      renderChatList();
    } else if (e.key === STORAGE_KEY_USERS) {
      loadUsers(); // Ensure users are reloaded
      renderChatList();
    } else if (e.key === STORAGE_KEY_GROUPS) {
      loadGroups();
      renderChatList();
    } else if (e.key === STORAGE_KEY_USER && e.newValue) {
      // Another user logged in
      renderChatList();
    } else if (e.key === STORAGE_KEY_TYPING) {
      checkTypingStatus();
    }
  });
}

function createGuestAndJoin(joinId) {
  // Create a lightweight guest user so the visitor can enter the chat immediately
  const guestName = `Guest-${Math.random().toString(36).substr(2,4)}`;
  const guest = {
    id: crypto.randomUUID(),
    name: guestName,
    avatar: guestName.charAt(0).toUpperCase(),
    color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    profilePhoto: null
  };
  saveUser(guest);
  // After saving user and registering, open chat (showChat will pick up pending join from storage)
  showChat();
}

// User Management
function loadUser() {
  const stored = localStorage.getItem(STORAGE_KEY_USER);
  if (stored) {
    try {
      currentUser = JSON.parse(stored);
      selectedProfilePhoto = currentUser.profilePhoto || null;
    } catch (e) {
      console.error('Failed to parse user', e);
    }
  }
}

function handleProfilePhotoSelect(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      selectedProfilePhoto = event.target.result;
      profilePreview.src = selectedProfilePhoto;
      profilePreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
}

function saveUser(user) {
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  currentUser = user;
  
  // Register user in user registry
  registerUser(user);
}

function handleLogin(e) {
  e.preventDefault();
  let name = usernameInput.value.trim();
  
  // Generate default username if empty
  if (!name) {
    name = `User${Math.floor(Math.random() * 10000)}`;
  }

  const user = {
    id: crypto.randomUUID(),
    name: name,
    avatar: name.charAt(0).toUpperCase(),
    color: selectedColor,
    profilePhoto: selectedProfilePhoto || null
  };

  saveUser(user);
  showChat();
}

function handleLogout() {
  localStorage.removeItem(STORAGE_KEY_USER);
  currentUser = null;
  showLogin(false);
  menuDropdown.classList.add('hidden');
}

function handleQuickJoin() {
  // Create a guest user immediately from pending invitation
  const pending = pendingChatId || localStorage.getItem(STORAGE_KEY_PENDING_JOIN);
  if (pending) {
    createGuestAndJoin(pending);
  }
}

// Profile Editing Functions
function openEditProfileModal() {
  // Populate form with current user values
  editUsernameInput.value = currentUser.name;
  
  // Populate color options and mark selected
  editColorContainer.innerHTML = '';
  AVATAR_COLORS.forEach(color => {
    const colorBtn = document.createElement('button');
    colorBtn.className = `avatar ${color}`;
    colorBtn.style.width = '40px';
    colorBtn.style.height = '40px';
    colorBtn.style.borderRadius = '50%';
    colorBtn.style.border = currentUser.color === color ? '3px solid #333' : '2px solid #ddd';
    colorBtn.style.cursor = 'pointer';
    colorBtn.onclick = () => {
      editSelectedColor = color;
      // Update border on all color buttons
      colorBtn.parentElement.querySelectorAll('button').forEach(btn => {
        btn.style.border = '2px solid #ddd';
      });
      colorBtn.style.border = '3px solid #333';
    };
    editColorContainer.appendChild(colorBtn);
  });
  
  // Set current color as selected
  editSelectedColor = currentUser.color;
  
  // Show profile photo preview or avatar
  if (currentUser.profilePhoto) {
    const img = document.createElement('img');
    img.src = currentUser.profilePhoto;
    img.style.width = '100px';
    img.style.height = '100px';
    img.style.borderRadius = '50%';
    img.style.objectFit = 'cover';
    editAvatarPreview.innerHTML = '';
    editAvatarPreview.appendChild(img);
    editSelectedProfilePhoto = currentUser.profilePhoto;
  } else {
    editAvatarPreview.textContent = currentUser.avatar;
    editAvatarPreview.className = `avatar ${currentUser.color}`;
    editSelectedProfilePhoto = null;
  }
  
  // Show modal
  editProfileModal.classList.remove('hidden');
}

function closeEditProfileModal() {
  editProfileModal.classList.add('hidden');
  // Reset form values
  editSelectedColor = null;
  editSelectedProfilePhoto = null;
}

function handleEditProfilePhotoSelect(e) {
  const file = e.target.files[0];
  if (!file) return;
  
  // Check file size (max 1MB)
  if (file.size > 1024 * 1024) {
    alert('Profile photo must be less than 1MB');
    return;
  }
  
  // Read file and convert to base64
  const reader = new FileReader();
  reader.onload = (event) => {
    editSelectedProfilePhoto = event.target.result;
    
    // Preview the photo
    const img = document.createElement('img');
    img.src = editSelectedProfilePhoto;
    img.style.width = '100px';
    img.style.height = '100px';
    img.style.borderRadius = '50%';
    img.style.objectFit = 'cover';
    editAvatarPreview.innerHTML = '';
    editAvatarPreview.appendChild(img);
  };
  reader.readAsDataURL(file);
}

function handleSaveProfile() {
  // Get form values
  const newName = editUsernameInput.value.trim();
  
  // Validate
  if (!newName) {
    alert('Profile name cannot be empty');
    return;
  }
  
  // Update currentUser object
  currentUser.name = newName;
  currentUser.color = editSelectedColor || currentUser.color;
  currentUser.avatar = newName.charAt(0).toUpperCase();
  
  if (editSelectedProfilePhoto) {
    currentUser.profilePhoto = editSelectedProfilePhoto;
  }
  
  // Save to localStorage and register user
  saveUser(currentUser);
  
  // Update UI immediately
  // Update header
  if (currentUser.profilePhoto) {
    const img = document.createElement('img');
    img.src = currentUser.profilePhoto;
    img.style.width = '40px';
    img.style.height = '40px';
    img.style.borderRadius = '50%';
    img.style.objectFit = 'cover';
    chatHeaderAvatar.innerHTML = '';
    chatHeaderAvatar.appendChild(img);
  } else {
    chatHeaderAvatar.textContent = currentUser.avatar;
    chatHeaderAvatar.className = `avatar ${currentUser.color}`;
  }
  chatHeaderName.textContent = `${currentUser.name} (You)`;
  
  // Update in chat list
  renderChatList();
  
  // Close modal
  closeEditProfileModal();
  
  // Show success notification
  alert('Profile updated successfully!');
  
  // Trigger storage event for other windows/tabs
  window.dispatchEvent(new StorageEvent('storage', {
    key: STORAGE_KEY_USER,
    newValue: JSON.stringify(currentUser),
    storageArea: localStorage
  }));
}

// UI Switching
function showLogin(showQuickJoin = false) {
  loginScreen.classList.remove('hidden');
  chatScreen.classList.add('hidden');
  usernameInput.value = '';
  
  // Show/hide quick join option if there's a pending chat
  if (pendingChatId || localStorage.getItem(STORAGE_KEY_PENDING_JOIN)) {
    if (quickJoinNotice) quickJoinNotice.style.display = 'block';
    if (quickJoinBtn) quickJoinBtn.style.display = 'block';
  } else {
    if (quickJoinNotice) quickJoinNotice.style.display = 'none';
    if (quickJoinBtn) quickJoinBtn.style.display = 'none';
  }
}

function showChat() {
  loginScreen.classList.add('hidden');
  chatScreen.classList.remove('hidden');
  
  // Setup Header
  if (currentUser.profilePhoto) {
    const img = document.createElement('img');
    img.src = currentUser.profilePhoto;
    img.style.width = '40px';
    img.style.height = '40px';
    img.style.borderRadius = '50%';
    img.style.objectFit = 'cover';
    chatHeaderAvatar.innerHTML = '';
    chatHeaderAvatar.appendChild(img);
  } else {
    chatHeaderAvatar.textContent = currentUser.avatar;
    chatHeaderAvatar.className = `avatar ${currentUser.color}`;
  }
  chatHeaderName.textContent = `${currentUser.name} (You)`;

  loadMessages();
  loadGroups();
  renderChatList();
  
  // Handle pending chat from link (supports reload/login flow)
  const pending = pendingChatId || localStorage.getItem(STORAGE_KEY_PENDING_JOIN);
  if (pending && pending !== currentUser.id) {
    const users = loadUsers();
    const targetUser = users[pending];
    // If we have some info about the target user, open the personal chat and then clear pending
    if (targetUser) {
      const chatId = `personal_${[currentUser.id, pending].sort().join('_')}`;
      selectChat(chatId, targetUser.name || 'Chat');
      pendingChatId = null;
      try { localStorage.removeItem(STORAGE_KEY_PENDING_JOIN); } catch (e) {}
    }
  }
}

// User Registry Management
function registerUser(user) {
  let users = {};
  const stored = localStorage.getItem(STORAGE_KEY_USERS);
  if (stored) {
    try {
      users = JSON.parse(stored);
    } catch (e) {
      users = {};
    }
  }
  
  users[user.id] = {
    id: user.id,
    name: user.name,
    avatar: user.avatar,
    color: user.color,
    profilePhoto: user.profilePhoto || null,
    lastOnline: Date.now()
  };
  
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
}

function loadUsers() {
  const stored = localStorage.getItem(STORAGE_KEY_USERS);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return {};
    }
  }
  return {};
}

// Message Management
function loadMessages() {
  const stored = localStorage.getItem(STORAGE_KEY_MESSAGES);
  if (stored) {
    try {
      messages = JSON.parse(stored);
    } catch (e) {
      messages = {};
    }
  } else {
    messages = {};
  }
}

function loadGroups() {
  const stored = localStorage.getItem(STORAGE_KEY_GROUPS);
  if (stored) {
    try {
      groups = JSON.parse(stored);
    } catch (e) {
      groups = [];
    }
  } else {
    groups = [];
  }
}

function loadPinnedChats() {
  const stored = localStorage.getItem(STORAGE_KEY_PINNED);
  if (stored) {
    try {
      pinnedChats = new Set(JSON.parse(stored));
    } catch (e) {
      pinnedChats = new Set();
    }
  }
}

function handleAttachClick() {
  fileInput.click();
}

function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      selectedFile = {
        name: file.name,
        type: file.type,
        size: file.size,
        data: event.target.result
      };
      messageInput.placeholder = `📎 ${file.name}`;
    };
    reader.readAsDataURL(file);
  }
  fileInput.value = '';
}

function handleReply(message) {
  replyingToMessage = message;
  replyPreview.classList.remove('hidden');
  replyName.textContent = message.senderName;
  
  let previewText = message.text;
  if (message.file) {
    previewText = `📎 ${message.file.name}`;
  }
  replyText.textContent = previewText || 'Attachment';
  
  messageInput.focus();
}

function cancelReply() {
  replyingToMessage = null;
  replyPreview.classList.add('hidden');
  autoResizeMessageInput();
}

function autoResizeMessageInput() {
  messageInput.style.height = 'auto';
  messageInput.style.height = messageInput.scrollHeight + 'px';
}

function handleMessageInputKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    // Trigger the submit event on the form
    messageForm.dispatchEvent(new Event('submit', { cancelable: true }));
  }
}

function handleSendMessage(e) {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text && !selectedFile) return;

  if (!currentChatId) {
    alert('Please select a chat first');
    return;
  }

  // Initialize chat messages if not exists
  if (!messages[currentChatId]) {
    messages[currentChatId] = [];
  }

  const newMessage = {
    id: crypto.randomUUID(),
    text: text,
    senderId: currentUser.id,
    senderName: currentUser.name,
    timestamp: Date.now(),
    file: selectedFile || null,
    replyTo: replyingToMessage ? { id: replyingToMessage.id, senderName: replyingToMessage.senderName, text: replyingToMessage.text, file: replyingToMessage.file } : null
  };

  messages[currentChatId].push(newMessage);
  localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  
  messageInput.value = '';
  messageInput.placeholder = 'Type a message';
  clearTyping(); // Stop typing status immediately
  messageInput.style.height = '40px'; // Reset height
  selectedFile = null;
  cancelReply();
  
  // Update UI immediately in this tab
  renderMessages();
}

function handleClearChat() {
  if (!currentChatId) {
    alert('Please select a chat first');
    return;
  }
  
  if (confirm('Are you sure you want to clear this chat?')) {
    if (messages[currentChatId]) {
      messages[currentChatId] = [];
    }
    localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    renderMessages();
    menuDropdown.classList.add('hidden');
  }
}

function handleShareApp() {
  const url = window.location.href;
  if (navigator.share) {
    navigator.share({
      title: 'Real-time Chat',
      text: 'Connect with me on this chat app!',
      url: url
    }).catch(console.error);
  } else {
    navigator.clipboard.writeText(url).then(() => alert('Link copied to clipboard!'));
  }
  menuDropdown.classList.add('hidden');
}

function handleBackToChatList() {
  appLayout.classList.remove('mobile-chat-active');
  currentChatId = null;
  // Optional: Delay clearing selection to allow animation to finish
  setTimeout(renderChatList, 300); 
}

function handleCopyLink() {
  // Build a robust base URL (works for file:, http:, and dev setups)
  const base = window.location.href.split(/[?#]/)[0];
  let url;
  try {
    url = new URL(base);
  } catch (err) {
    const origin = window.location.origin || `${window.location.protocol}//${window.location.host}`;
    url = new URL(origin + window.location.pathname);
  }

  url.searchParams.set('join', currentUser.id);
  url.searchParams.set('name', currentUser.name);
  url.searchParams.set('avatar', currentUser.avatar);
  url.searchParams.set('color', currentUser.color);

  const link = url.toString();

  // If running under file: protocol, warn that the link may not be reachable when opened from another device
  const isFileProtocol = url.protocol === 'file:' || window.location.protocol === 'file:';

  // Prefer native share on mobile/devices that support it
  if (navigator.share) {
    const shareData = {
      title: 'Chat profile',
      text: `Join me on this chat: ${currentUser.name}`,
      url: link
    };
    navigator.share(shareData).then(() => {
      // Shared successfully
    }).catch(() => {
      // If share failed or cancelled, fallback to clipboard & modal
      copyAndShowModal(link, isFileProtocol);
    });
  } else {
    copyAndShowModal(link, isFileProtocol);
  }

  menuDropdown.classList.add('hidden');
}

function copyAndShowModal(link, isFileProtocol) {
  navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(link).then(() => {
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      left: 50%;
      top: 18%;
      transform: translateX(-50%);
      background: var(--white);
      color: var(--text-color);
      padding: 12px 14px;
      border-radius: 8px;
      box-shadow: 0 6px 18px rgba(0,0,0,0.12);
      z-index: 2000;
      max-width: 92%;
      word-break: break-word;
    `;
    const warning = isFileProtocol ? '<div style="color:#b45309;margin-bottom:6px;font-size:13px">Note: this app is running from local files; the link will only work if the app is hosted (http/https).</div>' : '';
    modal.innerHTML = `${warning}<div style="font-weight:600;margin-bottom:8px">Profile link copied</div><a href="${link}" target="_blank" rel="noopener" style="color: var(--primary-color); display:block;">${link}</a><div style="text-align:right;margin-top:8px"><button id=\"_close_profile_link_modal\" style=\"padding:6px 10px;border-radius:6px;border:none;background:#eee;cursor:pointer\">Close</button></div>`;
    document.body.appendChild(modal);
    document.getElementById('_close_profile_link_modal').addEventListener('click', () => modal.remove());
    setTimeout(() => modal.remove(), 10000);
  }).catch(() => {
    // Fallback prompt for older browsers/devices
    const promptText = isFileProtocol ? 'This app is running locally; host it to share a working link. Copy this anyway:' : 'Copy this profile link';
    prompt(promptText, link);
  }) : prompt('Copy this profile link', link);
}

function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const joinId = params.get('join');
  
  if (joinId) {
    // Prevent adding self if already logged in
    const storedUser = localStorage.getItem(STORAGE_KEY_USER);
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        if (u.id === joinId) {
          window.history.replaceState({}, document.title, window.location.pathname);
          return null;
        }
      } catch (e) {}
    }

    const name = params.get('name') || 'Unknown User';
    const avatar = params.get('avatar') || name.charAt(0).toUpperCase();
    const color = params.get('color') || 'bg-gray-500';
    
    // Register or update the user from the link into local contacts
    const users = loadUsers();
    users[joinId] = {
      id: joinId,
      name: name,
      avatar: avatar,
      color: color,
      lastOnline: Date.now()
    };
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));

    // Persist pending join so it survives reload/login flow on this device
    try {
      localStorage.setItem(STORAGE_KEY_PENDING_JOIN, joinId);
    } catch (e) {}

    // Clean URL so we don't keep processing it on refresh
    window.history.replaceState({}, document.title, window.location.pathname);
    return joinId;
  }
  return null;
}

function broadcastTyping() {
  if (!currentChatId) return;
  
  const typingData = JSON.parse(localStorage.getItem(STORAGE_KEY_TYPING) || '{}');
  if (!typingData[currentChatId]) typingData[currentChatId] = {};
  
  typingData[currentChatId][currentUser.id] = Date.now();
  localStorage.setItem(STORAGE_KEY_TYPING, JSON.stringify(typingData));
}

function clearTyping() {
  if (!currentChatId) return;
  const typingData = JSON.parse(localStorage.getItem(STORAGE_KEY_TYPING) || '{}');
  if (typingData[currentChatId] && typingData[currentChatId][currentUser.id]) {
    delete typingData[currentChatId][currentUser.id];
    localStorage.setItem(STORAGE_KEY_TYPING, JSON.stringify(typingData));
  }
}

function checkTypingStatus() {
  if (!currentChatId) return;
  
  const typingData = JSON.parse(localStorage.getItem(STORAGE_KEY_TYPING) || '{}');
  const chatTyping = typingData[currentChatId];
  
  if (!chatTyping) {
    typingIndicator.classList.add('hidden');
    chatHeaderName.classList.remove('hidden');
    return;
  }
  
  let typers = [];
  const now = Date.now();
  const users = loadUsers();
  
  Object.entries(chatTyping).forEach(([userId, timestamp]) => {
    // Consider typing if updated within last 3 seconds
    if (userId !== currentUser.id && (now - timestamp) < 3000) {
      if (users[userId]) {
        typers.push(users[userId].name);
      }
    }
  });
  
  if (typers.length > 0) {
    typingIndicator.textContent = typers.length > 1 ? 'Several people are typing...' : `${typers[0]} is typing...`;
    typingIndicator.classList.remove('hidden');
    chatHeaderName.classList.add('hidden'); // Hide subtitle to avoid clutter
  } else {
    typingIndicator.classList.add('hidden');
    chatHeaderName.classList.remove('hidden');
  }
}

// Rendering
function renderColorOptions() {
  colorContainer.innerHTML = '';
  AVATAR_COLORS.forEach(color => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `color-btn ${color} ${selectedColor === color ? 'selected' : ''}`;
    btn.onclick = () => {
      selectedColor = color;
      // Update selection UI
      document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    };
    colorContainer.appendChild(btn);
  });
}

function renderMessages() {
  chatContainer.innerHTML = '';
  
  const chatMessages = messages[currentChatId] || [];
  const grouped = groupMessagesByDate(chatMessages);
  
  // Show welcome message if empty
  if (chatMessages.length === 0) {
    const infoDiv = document.createElement('div');
    infoDiv.className = 'date-separator';
    infoDiv.style.backgroundColor = '#fffbeb';
    infoDiv.style.color = '#92400e';
    infoDiv.textContent = 'Start a conversation!';
    chatContainer.appendChild(infoDiv);
  }

  Object.entries(grouped).forEach(([date, msgs]) => {
    // Date Separator
    const dateDiv = document.createElement('div');
    dateDiv.className = 'date-separator';
    dateDiv.textContent = date;
    chatContainer.appendChild(dateDiv);

    // Messages
    msgs.forEach((msg, index) => {
      const isOwn = msg.senderId === currentUser.id;
      const showName = index === 0 || msgs[index - 1].senderId !== msg.senderId;
      const isRead = readMessages[currentChatId] && readMessages[currentChatId].includes(msg.id);
      
      const row = document.createElement('div');
      row.className = `message-row ${isOwn ? 'outgoing' : 'incoming'}`;
      row.style.position = 'relative';
      row.id = `msg-${msg.id}`;
      
      const bubble = document.createElement('div');
      bubble.className = 'message-bubble';
      bubble.style.position = 'relative';
      
      if (!isOwn && showName) {
        const nameEl = document.createElement('div');
        nameEl.className = 'sender-name';
        nameEl.textContent = msg.senderName;
        bubble.appendChild(nameEl);
      }
      
      // Render Quoted Message
      if (msg.replyTo) {
        const quoteDiv = document.createElement('div');
        quoteDiv.className = 'quoted-message';
        
        const quoteName = document.createElement('span');
        quoteName.style.fontWeight = 'bold';
        quoteName.style.color = 'var(--primary-color)';
        quoteName.textContent = msg.replyTo.senderName;
        quoteDiv.appendChild(quoteName);
        
        const quoteText = document.createElement('span');
        quoteText.style.whiteSpace = 'nowrap';
        quoteText.style.overflow = 'hidden';
        quoteText.style.textOverflow = 'ellipsis';
        quoteText.textContent = msg.replyTo.file ? `📎 ${msg.replyTo.file.name}` : msg.replyTo.text;
        quoteDiv.appendChild(quoteText);
        
        quoteDiv.onclick = (e) => {
          e.stopPropagation();
          scrollToMessage(msg.replyTo.id);
        };
        bubble.appendChild(quoteDiv);
      }
      
      if (msg.text) {
        const textEl = document.createElement('div');
        textEl.className = 'message-text';
        textEl.textContent = msg.text;
        bubble.appendChild(textEl);
      }
      
      // Render file attachment if present
      if (msg.file) {
        const fileDiv = document.createElement('div');
        fileDiv.style.marginTop = '8px';
        
        if (msg.file.type.startsWith('image/')) {
          const img = document.createElement('img');
          img.src = msg.file.data;
          img.style.maxWidth = '200px';
          img.style.borderRadius = '8px';
          fileDiv.appendChild(img);
        } else if (msg.file.type.startsWith('video/')) {
          const video = document.createElement('video');
          video.src = msg.file.data;
          video.style.maxWidth = '200px';
          video.controls = true;
          video.style.borderRadius = '8px';
          fileDiv.appendChild(video);
        } else {
          const link = document.createElement('a');
          link.href = msg.file.data;
          link.download = msg.file.name;
          link.style.color = '#0084ff';
          link.style.textDecoration = 'underline';
          link.textContent = `📎 ${msg.file.name}`;
          fileDiv.appendChild(link);
        }
        
        bubble.appendChild(fileDiv);
      }
      
      // Message footer with time and receipts
      const footerDiv = document.createElement('div');
      footerDiv.style.cssText = `
        display: flex;
        align-items: center;
        gap: 0.25rem;
        margin-top: 0.25rem;
        font-size: 0.75rem;
      `;
      
      const timeEl = document.createElement('span');
      timeEl.textContent = formatTime(msg.timestamp);
      footerDiv.appendChild(timeEl);
      
      // Read receipt for own messages
      if (isOwn) {
        const receiptEl = document.createElement('span');
        receiptEl.style.fontSize = '0.8rem';
        receiptEl.textContent = isRead ? '✓✓' : '✓';
        footerDiv.appendChild(receiptEl);
      }
      
      bubble.appendChild(footerDiv);
      row.appendChild(bubble);
      
      // Double click to reply
      bubble.addEventListener('dblclick', () => handleReply(msg));

      // Pointer-based long-press (tap & hold) and swipe-to-reply for mobile/touch
      (function() {
        let pointerDownX = 0;
        let pointerDownY = 0;
        let pointerDownTime = 0;
        let longPressFired = false;
        let longPressTimer = null;

        const LONG_PRESS_MS = 500; // ms to trigger long-press
        const SWIPE_THRESHOLD = 80; // px horizontal distance to consider swipe
        const VERTICAL_TOLERANCE = 40; // px to ignore vertical movement

        function clearLongPress() {
          if (longPressTimer) {
            clearTimeout(longPressTimer);
            longPressTimer = null;
          }
        }

        bubble.addEventListener('pointerdown', (ev) => {
          // ignore right-click / non-primary buttons
          if (ev.button && ev.button !== 0) return;
          pointerDownX = ev.clientX;
          pointerDownY = ev.clientY;
          pointerDownTime = Date.now();
          longPressFired = false;

          longPressTimer = setTimeout(() => {
            longPressFired = true;
            handleReply(msg);
          }, LONG_PRESS_MS);
        });

        bubble.addEventListener('pointermove', (ev) => {
          if (!pointerDownTime) return;
          const dx = ev.clientX - pointerDownX;
          const dy = ev.clientY - pointerDownY;

          // If user moves vertically too much, cancel swipe detection
          if (Math.abs(dy) > VERTICAL_TOLERANCE) {
            clearLongPress();
            return;
          }

          // Swipe right to reply (common pattern)
          if (dx > SWIPE_THRESHOLD && !longPressFired) {
            clearLongPress();
            longPressFired = true;
            handleReply(msg);
            pointerDownTime = 0;
          }
        });

        bubble.addEventListener('pointerup', () => {
          clearLongPress();
          pointerDownTime = 0;
        });

        bubble.addEventListener('pointercancel', () => {
          clearLongPress();
          pointerDownTime = 0;
        });
      })();

      // Message Actions (Reply & Delete)
      const actionsDiv = document.createElement('div');
      actionsDiv.style.cssText = `
        position: absolute;
        right: ${isOwn ? '100%' : '-60px'};
        top: 0;
        display: none;
        gap: 5px;
        padding: 0 5px;
        height: 100%;
        align-items: center;
      `;
      
      // Reply Button
      const replyBtn = document.createElement('button');
      replyBtn.innerHTML = '↩️';
      replyBtn.title = 'Reply';
      replyBtn.style.cssText = `
        background: none;
        border: none;
        cursor: pointer;
        font-size: 16px;
        opacity: 0.7;
      `;
      replyBtn.onclick = () => handleReply(msg);
      actionsDiv.appendChild(replyBtn);

      // Delete Button (only for own messages)
      if (isOwn) {
        const deleteBtn = document.createElement('button');
        deleteBtn.innerHTML = '🗑️';
        deleteBtn.title = 'Delete';
        deleteBtn.style.cssText = `
          background: none;
          border: none;
          cursor: pointer;
          font-size: 16px;
          opacity: 0.7;
          color: #ff4444;
        `;
        deleteBtn.onclick = () => deleteMessage(currentChatId, msg.id);
        
        row.onmouseover = () => {
          actionsDiv.style.display = 'flex';
        };
        row.onmouseout = () => {
          actionsDiv.style.display = 'none';
        };
        
        actionsDiv.appendChild(deleteBtn);
      }
      
      // For incoming messages, just show reply on hover
      if (!isOwn) {
        row.onmouseover = () => { actionsDiv.style.display = 'flex'; };
        row.onmouseout = () => { actionsDiv.style.display = 'none'; };
      }

      row.appendChild(actionsDiv);
      
      chatContainer.appendChild(row);
    });
  });

  scrollToBottom();
}

// Helper Functions for WhatsApp-like Features
function formatMessageTime(timestamp) {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  } else if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}

function getLastMessage(chatId) {
  const chatMessages = messages[chatId] || [];
  if (chatMessages.length === 0) return null;
  return chatMessages[chatMessages.length - 1];
}

function getUnreadCount(chatId) {
  const chatMessages = messages[chatId] || [];
  const read = readMessages[chatId] || [];
  return chatMessages.length - read.length;
}

function markMessagesAsRead(chatId) {
  if (!readMessages[chatId]) {
    readMessages[chatId] = [];
  }
  const chatMessages = messages[chatId] || [];
  chatMessages.forEach(msg => {
    if (!readMessages[chatId].includes(msg.id)) {
      readMessages[chatId].push(msg.id);
    }
  });
}

function getOnlineStatus(userId) {
  const users = loadUsers();
  const user = users[userId];
  if (!user) return false;
  
  const lastOnline = user.lastOnline || 0;
  const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
  return lastOnline > fiveMinutesAgo;
}

function scrollToBottom() {
  setTimeout(() => {
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }, 0);
}

// Emoji picker helpers
function populateEmojiPicker() {
  if (!emojiPicker) return;
  emojiPicker.innerHTML = '';
  EMOJIS.forEach(e => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = e;
    btn.title = e;
    btn.onclick = (ev) => {
      ev.stopPropagation();
      insertEmoji(e);
      emojiPicker.classList.add('hidden');
    };
    emojiPicker.appendChild(btn);
  });
}

function toggleEmojiPicker(e) {
  if (e) e.stopPropagation();
  if (!emojiPicker) return;
  emojiPicker.classList.toggle('hidden');
}

function insertEmoji(emoji) {
  if (!messageInput) return;
  const start = messageInput.selectionStart || 0;
  const end = messageInput.selectionEnd || 0;
  const before = messageInput.value.slice(0, start);
  const after = messageInput.value.slice(end);
  messageInput.value = before + emoji + after;
  const pos = start + emoji.length;
  messageInput.focus();
  messageInput.setSelectionRange(pos, pos);
  autoResizeMessageInput();
}

function toggleMenu() {
  menuDropdown.classList.toggle('hidden');
}

function togglePin(e, chatId) {
  e.stopPropagation();
  if (pinnedChats.has(chatId)) {
    pinnedChats.delete(chatId);
  } else {
    pinnedChats.add(chatId);
  }
  localStorage.setItem(STORAGE_KEY_PINNED, JSON.stringify([...pinnedChats]));
  renderChatList();
}

function scrollToMessage(messageId) {
  const element = document.getElementById(`msg-${messageId}`);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    element.style.animation = 'highlight 1s ease';
  }
}

// Chat Management
function switchToChatType(e) {
  const isPersonal = e.target.id === 'personal-tab';
  chatType = isPersonal ? 'personal' : 'group';
  
  // Update button styles
  if (isPersonal) {
    personalTab.style.background = 'var(--primary-color)';
    personalTab.style.color = 'white';
    groupTab.style.background = '#ccc';
    groupTab.style.color = '#333';
    personalList.style.display = 'block';
    groupList.style.display = 'none';
    groupCreationContainer.style.display = isGroupSelectionMode ? 'block' : 'none';
    createGroupBtnContainer.style.display = 'none';
  } else {
    groupTab.style.background = 'var(--primary-color)';
    groupTab.style.color = 'white';
    personalTab.style.background = '#ccc';
    personalTab.style.color = '#333';
    personalList.style.display = 'none';
    groupList.style.display = 'block';
    groupCreationContainer.style.display = 'none';
    createGroupBtnContainer.style.display = 'block';
  }
  
  renderChatList();
}

function renderChatList() {
  if (chatType === 'personal') {
    renderPersonalChats();
  } else {
    renderGroupChats();
  }
}

function renderPersonalChats() {
  personalList.innerHTML = '';
  
  // Get all registered users except current user
  const users = loadUsers();
  const otherUsers = Object.values(users).filter(u => u.id !== currentUser.id);

  if (otherUsers.length === 0) {
    personalList.innerHTML = '<div style="padding: 1rem; text-align: center; color: var(--gray-500); font-size: 0.9rem;">No other users online</div>';
    return;
  }

  // Sort users: Pinned first, then by last message time
  otherUsers.sort((a, b) => {
    const chatIdA = `personal_${[currentUser.id, a.id].sort().join('_')}`;
    const chatIdB = `personal_${[currentUser.id, b.id].sort().join('_')}`;
    const isPinnedA = pinnedChats.has(chatIdA);
    const isPinnedB = pinnedChats.has(chatIdB);
    
    if (isPinnedA && !isPinnedB) return -1;
    if (!isPinnedA && isPinnedB) return 1;
    
    const lastMsgA = getLastMessage(chatIdA);
    const lastMsgB = getLastMessage(chatIdB);
    const timeA = lastMsgA ? lastMsgA.timestamp : 0;
    const timeB = lastMsgB ? lastMsgB.timestamp : 0;
    
    return timeB - timeA;
  });

  otherUsers.forEach(user => {
    const chatId = `personal_${[currentUser.id, user.id].sort().join('_')}`; // Consistent chat ID
    const isSelected = selectedUsersForGroup.has(user.id);
    const lastMsg = getLastMessage(chatId);
    const unreadCount = getUnreadCount(chatId);
    const isOnline = getOnlineStatus(user.id);
    const isPinned = pinnedChats.has(chatId);
    
    const btn = document.createElement('button');
    btn.style.cssText = `
      width: 100%;
      padding: 0.75rem;
      margin-bottom: 0.5rem;
      background: ${isSelected ? '#e0f2fe' : currentChatId === chatId ? 'var(--primary-color)' : 'transparent'};
      color: ${currentChatId === chatId && !isSelected ? 'white' : 'var(--text-color)'};
      border: ${isSelected ? '2px solid #0369a1' : '1px solid #e5e7eb'};
      border-radius: 4px;
      cursor: pointer;
      text-align: left;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    `;
    
    if (isGroupSelectionMode) {
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = isSelected;
      checkbox.style.cursor = 'pointer';
      btn.appendChild(checkbox);
    }
    
    // User avatar with online indicator
    const avatarDiv = document.createElement('div');
    avatarDiv.style.cssText = `
      position: relative;
      width: 40px;
      min-width: 40px;
      height: 40px;
      border-radius: 50%;
      background: ${user.color ? user.color : 'var(--primary-color)'};
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 14px;
    `;
    avatarDiv.textContent = user.avatar || user.name.charAt(0).toUpperCase();
    
    // Online indicator
    if (isOnline) {
      const onlineIndicator = document.createElement('div');
      onlineIndicator.style.cssText = `
        position: absolute;
        bottom: 0;
        right: 0;
        width: 10px;
        height: 10px;
        background: #31a24c;
        border-radius: 50%;
        border: 2px solid white;
      `;
      avatarDiv.appendChild(onlineIndicator);
    }
    
    btn.appendChild(avatarDiv);
    
    // Chat info (name and last message)
    const infoDiv = document.createElement('div');
    infoDiv.style.cssText = `
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      overflow: hidden;
    `;
    
    const nameDiv = document.createElement('div');
    nameDiv.style.cssText = `
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    `;
    nameDiv.textContent = user.name;
    infoDiv.appendChild(nameDiv);
    
    const lastMessageDiv = document.createElement('div');
    lastMessageDiv.style.cssText = `
      font-size: 0.85rem;
      color: ${currentChatId === chatId && !isSelected ? 'rgba(255,255,255,0.7)' : '#888'};
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    `;
    if (lastMsg) {
      const msgPreview = lastMsg.text ? lastMsg.text.substring(0, 30) : '📎 File';
      lastMessageDiv.textContent = msgPreview + (lastMsg.text && lastMsg.text.length > 30 ? '...' : '');
    } else {
      lastMessageDiv.textContent = 'No messages yet';
    }
    infoDiv.appendChild(lastMessageDiv);
    
    btn.appendChild(infoDiv);
    
    // Unread badge
    if (unreadCount > 0) {
      const badge = document.createElement('div');
      badge.style.cssText = `
        background: #31a24c;
        color: white;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: bold;
        margin-left: auto;
      `;
      badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
      btn.appendChild(badge);
    }
    
    // Pin Button
    const pinBtn = document.createElement('button');
    pinBtn.innerHTML = isPinned ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M16 12V4H17V2H7V4H8V12L6 14V16H11.2V22H12.8V16H18V14L16 12Z"></path></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 12V4H17V2H7V4H8V12L6 14V16H11.2V22H12.8V16H18V14L16 12Z"></path></svg>';
    pinBtn.title = isPinned ? 'Unpin Chat' : 'Pin Chat';
    pinBtn.style.cssText = `
      background: none;
      border: none;
      cursor: pointer;
      color: ${isPinned ? '#0084ff' : '#9ca3af'};
      padding: 4px;
      margin-left: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: ${isPinned ? '1' : '0'}; 
      transition: opacity 0.2s;
    `;
    
    btn.addEventListener('mouseenter', () => {
      if (!isPinned) pinBtn.style.opacity = '0.6';
    });
    btn.addEventListener('mouseleave', () => {
      if (!isPinned) pinBtn.style.opacity = '0';
    });

    pinBtn.onclick = (e) => togglePin(e, chatId);
    btn.appendChild(pinBtn);

    btn.onmouseover = () => {
      if (!isSelected && currentChatId !== chatId) btn.style.background = '#f0f0f0';
    };
    btn.onmouseout = () => {
      if (currentChatId !== chatId && !isSelected) btn.style.background = 'transparent';
    };
    
    btn.onclick = (e) => {
      if (isGroupSelectionMode) {
        e.preventDefault();
        if (isSelected) {
          selectedUsersForGroup.delete(user.id);
        } else {
          selectedUsersForGroup.add(user.id);
        }
        renderPersonalChats();
      } else {
        markMessagesAsRead(chatId);
        selectChat(chatId, user.name);
      }
    };
    
    personalList.appendChild(btn);
  });
}

function renderGroupChats() {
  groupList.innerHTML = '';
  
  if (groups.length === 0) {
    groupList.innerHTML = '<div style="padding: 1rem; text-align: center; color: var(--gray-500); font-size: 0.9rem;">No groups yet</div>';
    return;
  }

  // Sort groups: Pinned first, then by last message time
  groups.sort((a, b) => {
    const isPinnedA = pinnedChats.has(a.id);
    const isPinnedB = pinnedChats.has(b.id);
    
    if (isPinnedA && !isPinnedB) return -1;
    if (!isPinnedA && isPinnedB) return 1;
    
    const lastMsgA = getLastMessage(a.id);
    const lastMsgB = getLastMessage(b.id);
    const timeA = lastMsgA ? lastMsgA.timestamp : a.createdAt || 0;
    const timeB = lastMsgB ? lastMsgB.timestamp : b.createdAt || 0;
    
    return timeB - timeA;
  });

  groups.forEach(group => {
    const lastMsg = getLastMessage(group.id);
    const unreadCount = getUnreadCount(group.id);
    const isPinned = pinnedChats.has(group.id);
    
    const btn = document.createElement('button');
    btn.style.cssText = `
      width: 100%;
      padding: 0.75rem;
      margin-bottom: 0.5rem;
      background: ${currentChatId === group.id ? 'var(--primary-color)' : 'transparent'};
      color: ${currentChatId === group.id ? 'white' : 'var(--text-color)'};
      border: 1px solid #e5e7eb;
      border-radius: 4px;
      cursor: pointer;
      text-align: left;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    `;
    
    // Group avatar
    const avatarDiv = document.createElement('div');
    avatarDiv.style.cssText = `
      width: 40px;
      min-width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #0369a1;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 18px;
    `;
    avatarDiv.textContent = '👥';
    btn.appendChild(avatarDiv);
    
    // Group info
    const infoDiv = document.createElement('div');
    infoDiv.style.cssText = `
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      overflow: hidden;
    `;
    
    const nameDiv = document.createElement('div');
    nameDiv.style.cssText = `
      font-weight: 500;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    `;
    nameDiv.textContent = group.name;
    infoDiv.appendChild(nameDiv);
    
    const membersDiv = document.createElement('div');
    membersDiv.style.cssText = `
      font-size: 0.8rem;
      color: ${currentChatId === group.id ? 'rgba(255,255,255,0.7)' : '#888'};
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    `;
    membersDiv.textContent = `${group.members.length} members`;
    infoDiv.appendChild(membersDiv);
    
    btn.appendChild(infoDiv);
    
    // Unread badge
    if (unreadCount > 0) {
      const badge = document.createElement('div');
      badge.style.cssText = `
        background: #31a24c;
        color: white;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: bold;
      `;
      badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
      btn.appendChild(badge);
    }
    
    // Pin Button
    const pinBtn = document.createElement('button');
    pinBtn.innerHTML = isPinned ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M16 12V4H17V2H7V4H8V12L6 14V16H11.2V22H12.8V16H18V14L16 12Z"></path></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 12V4H17V2H7V4H8V12L6 14V16H11.2V22H12.8V16H18V14L16 12Z"></path></svg>';
    pinBtn.title = isPinned ? 'Unpin Chat' : 'Pin Chat';
    pinBtn.style.cssText = `
      background: none;
      border: none;
      cursor: pointer;
      color: ${isPinned ? '#0084ff' : '#9ca3af'};
      padding: 4px;
      margin-left: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: ${isPinned ? '1' : '0'}; 
      transition: opacity 0.2s;
    `;
    
    btn.addEventListener('mouseenter', () => {
      if (!isPinned) pinBtn.style.opacity = '0.6';
    });
    btn.addEventListener('mouseleave', () => {
      if (!isPinned) pinBtn.style.opacity = '0';
    });

    pinBtn.onclick = (e) => togglePin(e, group.id);
    btn.appendChild(pinBtn);

    btn.onmouseover = () => {
      if (currentChatId !== group.id) btn.style.background = '#f0f0f0';
    };
    btn.onmouseout = () => {
      if (currentChatId !== group.id) btn.style.background = 'transparent';
    };
    
    btn.onclick = () => {
      markMessagesAsRead(group.id);
      selectChat(group.id, group.name);
    };
    
    groupList.appendChild(btn);
  });
}

function selectChat(chatId, chatName) {
  currentChatId = chatId;
  chatHeaderTitle.textContent = chatName;
  appLayout.classList.add('mobile-chat-active');
  renderChatList();
  renderMessages();
}

function toggleGroupSelectionMode() {
  isGroupSelectionMode = !isGroupSelectionMode;
  selectedUsersForGroup.clear();
  groupCreationContainer.style.display = isGroupSelectionMode ? 'block' : 'none';
  renderChatList();
}

function handleCreateGroupWithName() {
  const name = groupNameInput.value.trim();
  if (!name) {
    alert('Please enter a group name');
    return;
  }

  const newGroup = {
    id: `group_${crypto.randomUUID()}`,
    name: name,
    members: [{ id: currentUser.id, name: currentUser.name }],
    createdAt: Date.now()
  };

  groups.push(newGroup);
  localStorage.setItem(STORAGE_KEY_GROUPS, JSON.stringify(groups));
  messages[newGroup.id] = [];
  localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  
  groupNameInput.value = '';
  groupModal.classList.add('hidden');
  selectChat(newGroup.id, newGroup.name);
  renderGroupChats();
}

function handleCreateGroupFromSelection() {
  if (selectedUsersForGroup.size === 0) {
    alert('Please select at least one person');
    return;
  }

  const users = loadUsers();
  const groupName = prompt('Enter group name:');
  if (!groupName || !groupName.trim()) {
    return;
  }

  const newGroup = {
    id: `group_${crypto.randomUUID()}`,
    name: groupName.trim(),
    members: [
      { id: currentUser.id, name: currentUser.name },
      ...Array.from(selectedUsersForGroup).map(userId => {
        const user = users[userId];
        return { id: user.id, name: user.name };
      })
    ],
    createdAt: Date.now()
  };

  groups.push(newGroup);
  localStorage.setItem(STORAGE_KEY_GROUPS, JSON.stringify(groups));
  messages[newGroup.id] = [];
  localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  
  // Switch to group tab and select new group
  isGroupSelectionMode = false;
  selectedUsersForGroup.clear();
  groupCreationContainer.style.display = 'none';
  switchToChatType({ target: { id: 'group-tab' } });
  selectChat(newGroup.id, newGroup.name);
}

function handleCreateGroup() {
  const name = groupNameInput.value.trim();
  if (!name) {
    alert('Please enter a group name');
    return;
  }

  const newGroup = {
    id: `group_${crypto.randomUUID()}`,
    name: name,
    members: [{ id: currentUser.id, name: currentUser.name }],
    createdAt: Date.now()
  };

  groups.push(newGroup);
  localStorage.setItem(STORAGE_KEY_GROUPS, JSON.stringify(groups));
  messages[newGroup.id] = [];
  localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  
  groupNameInput.value = '';
  groupModal.classList.add('hidden');
  selectChat(newGroup.id, newGroup.name);
  renderGroupChats();
}

// Personal Chat Selection
function showUserSelectionModal() {
  userListModal.innerHTML = '';
  const users = loadUsers();
  const otherUsers = Object.values(users).filter(u => u.id !== currentUser.id);
  
  if (otherUsers.length === 0) {
    userListModal.innerHTML = '<div style="padding: 1rem; text-align: center; color: #999;">No other users available</div>';
  } else {
    otherUsers.forEach(user => {
      const btn = document.createElement('button');
      btn.style.cssText = `
        width: 100%;
        padding: 0.75rem;
        border: none;
        background: transparent;
        border-bottom: 1px solid #eee;
        cursor: pointer;
        text-align: left;
        font-size: 0.95rem;
        transition: background 0.2s;
      `;
      btn.textContent = user.name;
      btn.onmouseover = () => btn.style.background = '#f0f2f5';
      btn.onmouseout = () => btn.style.background = 'transparent';
      btn.onclick = () => {
        const chatId = `personal_${[currentUser.id, user.id].sort().join('_')}`;
        selectChat(chatId, user.name);
        userModal.classList.add('hidden');
        renderChatList();
      };
      userListModal.appendChild(btn);
    });
  }
  
  userModal.classList.remove('hidden');
}

// Utilities
function groupMessagesByDate(msgs) {
  const groups = {};
  msgs.forEach(msg => {
    const date = formatDate(msg.timestamp);
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
  });
  return groups;
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  
  return date.toLocaleDateString();
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function deleteMessage(chatId, messageId) {
  if (confirm('Delete this message?')) {
    const chatMessages = messages[chatId] || [];
    messages[chatId] = chatMessages.filter(msg => msg.id !== messageId);
    localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    renderMessages();
  }
}

// Theme Management
function loadTheme() {
  const saved = localStorage.getItem(STORAGE_KEY_THEME);
  currentTheme = saved || 'light';
  applyTheme(currentTheme);
}

function applyTheme(theme) {
  document.documentElement.classList.remove('theme-dark', 'theme-blue', 'theme-purple');
  if (theme !== 'light') {
    document.documentElement.classList.add(`theme-${theme}`);
  }
  currentTheme = theme;
  localStorage.setItem(STORAGE_KEY_THEME, theme);
}

function showThemeSelector() {
  const themes = ['light', 'dark', 'blue', 'purple'];
  const names = { light: '☀️ Light', dark: '🌙 Dark', blue: '🔵 Blue', purple: '🟣 Purple' };
  
  let menu = document.getElementById('theme-dropdown');
  if (menu) {
    menu.remove();
    return;
  }
  
  menu = document.createElement('div');
  menu.id = 'theme-dropdown';
  menu.style.cssText = `
    position: absolute;
    right: 50px;
    top: 0;
    background: var(--white);
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 1000;
    overflow: hidden;
    border: 1px solid #e5e7eb;
  `;
  
  themes.forEach(theme => {
    const btn = document.createElement('button');
    btn.style.cssText = `
      width: 100%;
      padding: 12px 16px;
      border: none;
      background: ${currentTheme === theme ? '#f0f2f5' : 'transparent'};
      color: var(--text-color);
      cursor: pointer;
      text-align: left;
      font-size: 14px;
      transition: background 0.2s;
      border-bottom: ${themes.indexOf(theme) !== themes.length - 1 ? '1px solid #e5e7eb' : 'none'};
    `;
    btn.textContent = names[theme];
    btn.onmouseover = () => btn.style.background = '#f0f2f5';
    btn.onmouseout = () => btn.style.background = currentTheme === theme ? '#f0f2f5' : 'transparent';
    btn.onclick = () => {
      applyTheme(theme);
      menu.remove();
    };
    menu.appendChild(btn);
  });
  
  themeBtn.parentElement.appendChild(menu);
  
  // Close when clicking outside
  setTimeout(() => {
    document.addEventListener('click', function closeMenu(e) {
      if (!menu.contains(e.target) && !themeBtn.contains(e.target)) {
        menu.remove();
        document.removeEventListener('click', closeMenu);
      }
    });
  }, 0);
}

// Start
document.addEventListener('DOMContentLoaded', init);
