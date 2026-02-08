# Real-time Chat Application

A modern, responsive real-time chat app with support for personal chats, group chats, and shareable profile links.

## Features

✅ **Personal & Group Chats** – Create one-on-one or group conversations  
✅ **Shareable Profile Links** – Invite anyone via a unique profile link  
✅ **Auto-Guest Join** – Visitors join automatically when clicking an invite link  
✅ **Message Replies** – Reply to specific messages (double-click, long-press, or swipe)  
✅ **File Sharing** – Send images, videos, and documents  
✅ **Emoji Picker** – Insert emojis while typing  
✅ **Multiple Themes** – Light, Dark, Blue, and Purple color schemes  
✅ **Typing Indicators** – See when someone is typing  
✅ **Mobile Friendly** – Fully responsive design  
✅ **Cross-Device Storage** – Messages sync via browser localStorage  

---

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev -- --host
```

The terminal will show a network URL like:
```
Local:   http://localhost:5173
Network: http://192.168.1.42:5173
```

Use the **Network URL** to access the app from other devices.

### 3. Test Invite Links

**Device 1 (Sender):**
1. Open the Network URL in your browser
2. Log in with a name (e.g., "Alice")
3. Open the menu (⋮) and click "Copy Profile Link"
4. Share the link with another device

**Device 2 (Guest):**
1. Click the shared link on another device
2. A guest user is automatically created
3. The chat with Device 1 opens immediately
4. Start messaging!

---

## Deployment

### Local Network (LAN)
Use `npm run dev -- --host` (see Quick Start above).  
Works for devices on the same WiFi network.

### Public Internet (Recommended for Production)

#### Option A: Vercel (Easiest)
```bash
npm run build
npm install -g vercel
vercel
```

#### Option B: Netlify
```bash
npm run build
# Drag & drop the `dist` folder to https://app.netlify.com/drop
```

#### Option C: GitHub Pages
```bash
npm run build
# Push to GitHub and enable Pages in repository settings
```

#### Option D: ngrok (Quick Testing)
```bash
npm run dev
# In another terminal:
npx ngrok http 5173
# Copy the public ngrok URL and share it
```

---

## Usage

### Send a Message
1. Select a chat from the sidebar
2. Type your message in the input field
3. Press Enter or click the send button (📤)

### Reply to a Message
- **Desktop:** Double-click a message
- **Mobile:** Long-press (hold) a message or swipe right
- A reply preview appears above the input
- Type your reply and send

### Share Files
1. Click the attachment button (📎)
2. Select an image, video, or document
3. The file name appears in the input
4. Send the message

### Create a Group
1. Click the **Group** tab
2. Click **+ Create Group**
3. Enter a group name
4. Invite members by selecting them in personal chats

### Change Theme
Click the theme button (🌙) in the header and select a theme.

### Clear Chat History
1. Open the menu (⋮)
2. Click "Clear Chat"

### Logout
1. Open the menu (⋮)
2. Click "Logout"

---

## How Invite Links Work

When you click "Copy Profile Link":
- A unique URL is generated with your user ID and details
- Anyone who clicks the link becomes a guest
- The guest is automatically added to your contact list
- The chat opens immediately
- Data is stored locally on each device via browser localStorage

**Important:** For the link to work across devices:
- Both devices must be on the same network (LAN), OR
- The app must be deployed to a public URL (Vercel, Netlify, etc.)

Clicking the link from a `file://` local file will NOT work across devices.

---

## Data & Storage

- **All data is stored locally** in browser localStorage
- Each device has its own separate chat history
- Clearing browser cache/cookies will erase your data
- Messages are NOT synced to a server (local-only)

---

## Troubleshooting

### Invite Link Not Working?
- Ensure both devices are on the **same WiFi network**
- Or deploy the app to a public URL (Vercel/Netlify/ngrok)
- Verify the URL in the link is correct (should be `http://...` not `file://`)

### Messages Not Appearing?
- Refresh the page
- Check that you're viewing the correct chat
- Open browser DevTools (F12) → Console to check for errors

### File Upload Not Working?
- Ensure file size is reasonable (< 10MB recommended)
- Try a different file format
- Check browser console for errors

---

## Build for Production

```bash
npm run build
```

This creates a `dist/` folder with optimized static files ready for deployment.

---

## Tech Stack

- **HTML5 / CSS3** – Responsive UI
- **Vanilla JavaScript** – No framework dependencies
- **LocalStorage** – Client-side data persistence
- **Vite** – Build tool & dev server

---

## License

Open source. Use freely!

---

## Support

For issues or questions, check the browser console (F12) for error messages and ensure the app is served over HTTP(S) or a LAN URL.

Happy chatting! 💬
