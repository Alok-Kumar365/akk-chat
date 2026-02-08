# Multi-User Chat Application Test Guide

## ✅ Overview
This guide tests whether your chat application supports **multiple users** creating profiles, sharing links, and having simultaneous conversations.

---

## 📋 Test Scenarios

### Scenario 1: Three Users (Alice, Bob, Charlie)

#### Setup
```
Alice (User 1)
  ├─ Creates profile
  ├─ Generates link
  └─ Shares with Bob & Charlie

Bob (User 2)
  ├─ Opens Alice's link
  ├─ Creates profile "Bob"
  └─ Can also share his own link

Charlie (User 3)
  ├─ Opens Alice's link (or Bob's)
  ├─ Creates profile "Charlie"
  └─ Can chat with Alice & Bob
```

---

## 🧪 Test Steps

### Phase 1: Alice Creates Profile and Shares

**Step 1.1: Alice opens the app**
```
Browser 1 (or Tab 1):
- URL: http://localhost:5173/
- Enter name: "Alice"
- Select avatar color: Blue
- Click "Create Profile & Chat"
```

**Expected Result**:
- ✅ Chat screen opens
- ✅ "Alice (You)" shown in the header
- ✅ Empty contact list

**Step 1.2: Alice generates and copies her profile link**
```
- Click menu (⋮) → "Copy Profile Link"
- Link copied (contains Alice's UUID + name + color)
- Example: http://localhost:5173/?join=uuid-alice&name=Alice&avatar=A&color=bg-blue-500
```

**Expected Result**:
- ✅ Link contains Alice's profile information
- ✅ Link is in clipboard
- ✅ Modal shows the sharable link

---

### Phase 2: Bob Joins via Alice's Link

**Step 2.1: Bob opens Alice's link**
```
Browser 2 (or Incognito Window 1):
- Paste Alice's link
- Login screen appears with invitation notice
```

**Expected Result**:
- ✅ "📌 You've been invited to chat!" notice visible
- ✅ "🚀 Quick Join as Guest" button visible
- ✅ Username field optional

**Step 2.2: Bob creates profile**
```
- Enter name: "Bob"
- Click "Create Profile & Chat"
```

**Expected Result**:
- ✅ Bob's chat screen opens
- ✅ "Bob (You)" shown in header
- ✅ "Alice" automatically appears in Personal contacts
- ✅ Chat with Alice is pre-selected

**Step 2.3: Bob also generates his link**
```
- Click menu (⋮) → "Copy Profile Link"
- Bob's link is different (contains Bob's UUID)
- Example: http://localhost:5173/?join=uuid-bob&name=Bob&avatar=B&color=bg-green-500
```

**Expected Result**:
- ✅ Bob's link is unique
- ✅ Can be shared separately to Charlie

---

### Phase 3: Charlie Joins via Alice's Link

**Step 3.1: Charlie opens Alice's link**
```
Browser 3 (or Incognito Window 2):
- Paste Alice's link (the SAME link Alice shared)
- Login screen appears
```

**Expected Result**:
- ✅ Invitation notice appears
- ✅ Username field ready for input

**Step 3.2: Charlie creates profile**
```
- Enter name: "Charlie"
- Click "Create Profile & Chat"
```

**Expected Result**:
- ✅ Charlie's chat screen opens
- ✅ "Charlie (You)" in header
- ✅ "Alice" in Personal contacts
- ✅ Chat with Alice pre-selected

---

### Phase 4: Verify Contact Registries

**Check Alice's contacts** (Browser 1):
```
- Personal tab shows:
  - [ ] Bob (online/offline indicator)
  - [ ] Charlie (online/offline indicator)
```

**Expected Result**:
❌ **ISSUE**: Alice won't automatically see Bob & Charlie
✅ **Why**: Alice created her profile BEFORE they joined
✅ **Solution**: See "Update Alice After Bob/Charlie Join" below

**Check Bob's contacts** (Browser 2):
```
- Personal tab shows:
  - [✅] Alice (should be there)
```

**Expected Result**:
- ✅ Alice appears because Bob opened her link

**Check Charlie's contacts** (Browser 3):
```
- Personal tab shows:
  - [✅] Alice (should be there)
```

**Expected Result**:
- ✅ Alice appears because Charlie opened her link

---

### Phase 5: Enable Multi-User Messaging

#### Step 5.1: Alice Updates Her Contact List

**Option A: Generate a NEW profile with updated contacts**
```
- Alice refreshes the page (or opens new window)
- Opens Bob's link (or Charlie's link)
- This will register Bob/Charlie
```

**Option B: Bob sends message first**
```
- Bob types to Alice: "Hi Alice! It's Bob"
- Send message
- Message saved in Alice's localStorage
```

**Expected Result**:
- ✅ Message appears in Bob's chat window
- ✅ Alice sees Bob in her contacts after refresh

#### Step 5.2: All Users Send Messages

**Message Flow Test**:

1. **Bob messages Alice**:
   ```
   Bob's Browser: Type "Hi Alice, it's Bob here!"
   - Click Send
   ```
   
   **Expected**: Message appears in Bob's chat immediately
   
   ```
   Alice's Browser: Should see message
   - Check Alice's chat with Bob
   ```
   
   **Expected**: Message appears in Alice's chat

2. **Alice replies to Bob**:
   ```
   Alice's Browser: Type "Hi Bob! I can see you!"
   - Click Send
   ```
   
   **Expected**: Message in Alice's chat
   
   ```
   Bob's Browser: Should update automatically
   ```
   
   **Expected**: Bob sees Alice's reply

3. **Charlie messages Alice**:
   ```
   Charlie's Browser: Type "Hi Alice, Charlie here!"
   - Click Send
   ```
   
   **Expected**: Message appears in Charlie's chat
   
   ```
   Alice's Browser: Should see Charlie's message
   ```
   
   **Expected**: Alice sees message

---

### Phase 6: Multi-Conversation Test

Now test if users can have separate conversations:

**Test Setup**:
- Alice has chats with Bob AND Charlie
- Each conversation is separate
- Messages don't mix between conversations

**Bob tries to message Charlie**:
1. Bob needs Charlie's link
2. Charlie generates and shares his link
3. Bob opens Charlie's link
4. Bob & Charlie can chat

**Expected Result**:
```
User Registry:
Alice:     Chats with Bob & Charlie
Bob:       Chats with Alice & Charlie  
Charlie:   Chats with Alice & Bob
```

---

## 🔍 Multi-User Verification Checklist

### User Profile Creation
- [ ] Alice can create profile
- [ ] Bob can create profile
- [ ] Charlie can create profile
- [ ] Each has unique UUID
- [ ] Each has own avatar color
- [ ] Names display correctly

### Link Sharing
- [ ] Alice's link works
- [ ] Bob's link works
- [ ] Charlie's link works
- [ ] Each link is unique
- [ ] Links contain correct user info

### Contact Registration
- [ ] Bob sees Alice when opening her link
- [ ] Charlie sees Alice when opening her link
- [ ] After Alice opens Bob's link, she sees Bob
- [ ] After Alice opens Charlie's link, she sees Charlie

### Direct Messaging (1-to-1)
- [ ] Bob → Alice messaging works
- [ ] Alice → Bob messaging works
- [ ] Charlie → Alice messaging works
- [ ] Alice → Charlie messaging works
- [ ] Bob → Charlie messaging works
- [ ] Charlie → Bob messaging works

### Message Persistence
- [ ] Messages survive page refresh
- [ ] Each user has their own message history
- [ ] Messages show correct sender names
- [ ] Timestamps are accurate

### Simultaneous Conversations
- [ ] Alice can chat with Bob and Charlie separately
- [ ] Bob can chat with Alice and Charlie separately
- [ ] Charlie can chat with Alice and Bob separately
- [ ] Messages don't mix between conversations

### Contact List
- [ ] Alice can see all her contacts
- [ ] Bob can see all his contacts
- [ ] Charlie can see all his contacts
- [ ] Contact list updates as new users join

---

## 📊 Data Structure Verification

To verify the app supports multiple users, check localStorage:

**Press F12 → Application → localStorage → http://localhost:5173**

### Should contain:
```javascript
// Current user profile
user: {
  "id": "uuid-alice",
  "name": "Alice",
  "avatar": "A",
  "color": "bg-blue-500"
}

// All known users registry
users: {
  "uuid-alice": { "id": "uuid-alice", "name": "Alice", ... },
  "uuid-bob": { "id": "uuid-bob", "name": "Bob", ... },
  "uuid-charlie": { "id": "uuid-charlie", "name": "Charlie", ... }
}

// All messages (organized by chat ID)
messages: {
  "personal_uuid-alice_uuid-bob": [
    { "id": "...", "text": "Hi Bob", "senderId": "uuid-alice", ... },
    { "id": "...", "text": "Hi Alice", "senderId": "uuid-bob", ... }
  ],
  "personal_uuid-alice_uuid-charlie": [
    { "id": "...", "text": "Hi Charlie", "senderId": "uuid-alice", ... },
    { "id": "...", "text": "Hi Alice", "senderId": "uuid-charlie", ... }
  ]
}

// Pending join (when opening a link)
pending_join: "uuid-bob"
```

---

## 🎯 Success Criteria for Multi-User Support

### ✅ PASS if:
- [ ] Multiple users can create profiles simultaneously
- [ ] Each user gets a unique UUID
- [ ] Links can be shared between any users
- [ ] Opening a link automatically registers the link owner
- [ ] Users can message each other 1-to-1
- [ ] Each conversation is separate
- [ ] Messages sync across windows instantly
- [ ] Contact list shows all registered users
- [ ] localStorage shows multiple users and messages
- [ ] 3+ users can interact without conflicts

### ❌ FAIL if:
- [ ] Users can't create separate profiles
- [ ] Links don't work between different users
- [ ] Messages get mixed between conversations
- [ ] App crashes with multiple users
- [ ] localStorage corrupts with multiple messages
- [ ] Contact lists don't update properly

---

## 🔧 Multi-User Scenarios to Try

### Scenario A: Sequential Joining
```
1. Alice joins → Creates profile
2. Bob opens Alice's link → Joins
3. Charlie opens Alice's link → Joins
4. Result: Alice has 2 new contacts (Bob & Charlie)
```

### Scenario B: Cross-Linking
```
1. Alice joins
2. Bob opens Alice's link → Joins
3. Charlie opens Bob's link (not Alice's) → Joins
4. Result: Charlie sees Bob, but not Alice directly
           (Until Alice opens Bob's link)
```

### Scenario C: Concurrent Users
```
All 3 opening app at same time with different links:
1. Alice: http://localhost:5173/
2. Bob: http://localhost:5173/?join=uuid-alice&name=Alice...
3. Charlie: http://localhost:5173/?join=uuid-bob&name=Bob...
Result: All create profiles and can eventually message
```

### Scenario D: Guest Users
```
1. Alice joins (full profile)
2. Bob opens Alice's link → Clicks "Quick Join as Guest"
3. Charlie opens Alice's link → Clicks "Quick Join as Guest"
4. Result: Guests can chat without profile creation
```

### Scenario E: Profile Updates
```
1. Alice creates profile with name "Alice"
2. Bob joins via link
3. Alice changes her display name to "Alice Smith"
4. Result: Bob still sees "Alice" (names are cached at link time)
           New users would see "Alice Smith"
```

---

## 🧠 How Multi-User Works Behind the Scenes

### User Registry (localStorage)
```
users = {
  "uuid-a": { id: "uuid-a", name: "Alice", ... },
  "uuid-b": { id: "uuid-b", name: "Bob", ... },
  "uuid-c": { id: "uuid-c", name: "Charlie", ... }
}
```

### Chat ID Generation (Consistent)
```
Chat between Alice & Bob:
chatId = "personal_" + [uuid-a, uuid-b].sort().join("_")
       = "personal_uuid-a_uuid-b"
       
(Same ID whether Alice or Bob starts the chat)
```

### Message Storage (By Chat ID)
```
messages["personal_uuid-a_uuid-b"] = [
  { senderId: "uuid-a", text: "Hi Bob", ... },
  { senderId: "uuid-b", text: "Hi Alice", ... }
]
```

### Contact Detection
```
When Bob opens Alice's link:
1. checkUrlParams() extracts Alice's UUID
2. Registers Alice in users registry
3. Creates chatId with Alice
4. Marks Alice as pending contact
5. After login, opens chat with Alice
```

---

## 📱 Test Across Multiple Browser Windows

**Recommended Setup**:
```
Window 1: http://localhost:5173/
  - Alice creates profile

Window 2: Private/Incognito window
  - Paste Alice's link
  - Bob joins via link

Window 3: Private/Incognito window  
  - Paste Alice's link
  - Charlie joins via link

Window 4: New regular window (if needed)
  - For testing more users
```

**Why Private Windows?**:
- Separate localStorage per window
- Each has independent user profile
- Simulates different devices
- Prevents confusion between users

---

## 🐛 Potential Issues & Fixes

### Issue 1: Users Can't See Each Other Without Links
**Why**: Contact registry only includes users whose links they've opened  
**Solution**: Users need to share links with each other first  
**Workaround**: Create a "user directory" or share links in a group chat first

### Issue 2: Messages Only Sync on Tab Refresh
**Why**: localStorage events might not trigger cross-window  
**Solution**: Current implementation monitors localStorage changes  
**Verify**: Check browser console for storage events in F12

### Issue 3: Each Device Has Separate Message History
**Why**: Messages stored locally, no backend sync  
**Solution**: Expected behavior for local-first app  
**Use Case**: Works great for local demos, same-device testing, privacy

### Issue 4: Too Many Users Slow Down App
**Why**: Rendering all messages and contacts in JavaScript  
**Scale**: Should handle 50+ users fine (not a real-time backend)  
**Limit**: ~10,000 messages before performance degrades significantly

---

## ✨ Tips for Multi-User Testing

1. **Use Private Windows**: Each user in separate incognito window
2. **Open DevTools**: F12 to monitor localStorage and console
3. **Check Contact List**: Make sure users appear in sidebar
4. **Refresh Pages**: Test persistence across refresh
5. **Stagger User Joins**: Test sequential and concurrent joining
6. **Try Empty Names**: Test auto-generated username feature
7. **Test Quick Join**: Try guest accounts
8. **Monitor Messages**: Verify messages sync between windows

---

## 📝 Test Results Template

```
MULTI-USER TEST RESULTS
=======================

Test Environment:
- Server: http://localhost:5173/ ✅
- Browser: [Your Browser]
- Windows: 3+ Private/Incognito windows

Users Created:
- [ ] Alice - UUID: ____________
- [ ] Bob - UUID: ____________
- [ ] Charlie - UUID: ____________

Link Sharing:
- [ ] Alice's link copied successfully
- [ ] Bob opened Alice's link
- [ ] Charlie opened Alice's link

Profiles Visible:
- [ ] Alice sees own profile
- [ ] Bob sees own profile
- [ ] Charlie sees own profile

Contacts Registered:
- [ ] Bob sees Alice in contacts
- [ ] Charlie sees Alice in contacts
- [ ] Alice sees Bob (after opening his link)
- [ ] Alice sees Charlie (after opening his link)

Message Testing:
- [ ] Bob sends to Alice: ___________________
- [ ] Alice receives Bob's message: ___________
- [ ] Alice replies to Bob: ___________________
- [ ] Bob receives Alice's message: ___________
- [ ] Charlie sends to Alice: ________________
- [ ] Alice receives Charlie's message: ________
- [ ] All messages sync to relevant windows: [ ]

localStorage Verification:
- [ ] Contains multiple users
- [ ] Contains multiple message conversations
- [ ] Messages preserved after refresh

Overall Result: ✅ PASS / ❌ FAIL

Notes:
_____________________________________
_____________________________________
```

---

## 🎓 What This Tests

| Aspect | What's Verified |
|--------|-----------------|
| **User Isolation** | Each user has independent profile & storage |
| **Multi-Contact** | One user can have multiple contacts |
| **Parallel Chats** | Multiple conversations don't interfere |
| **Link System** | Links work for any user with any other user |
| **Registry** | Contact registry scales with users |
| **Consistency** | Chat IDs same regardless of who initiates |
| **Scalability** | App handles 3+ users without breaking |
| **Persistence** | Data survives page refresh with multiple users |
| **Sidebars** | Contact lists update correctly for all users |

