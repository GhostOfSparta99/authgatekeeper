

# ClawGatekeeper — Modern Frontend Rebuild

## Overview
Rebuild the ClawGatekeeper file access control frontend with a modern, polished design that connects to your existing Supabase backend. The C++ service on your PC syncs file metadata to Supabase, and this frontend lets you browse, lock/unlock, and monitor files in real-time — from both web and Android (via Capacitor).

---

## Page 1: Dashboard / Home
- **System Status Ring** — visual indicator showing if the C++ service is online, with last heartbeat time
- **Quick Stats Cards** — total files, locked items, folders count, accessible items (from `file_statistics` view)
- **Recent Activity Feed** — shows last permission changes (lock/unlock/created/deleted) from the audit log
- **Scope Quick Links** — cards for Documents, Downloads, Desktop, Pictures, Videos to jump directly into each folder

## Page 2: File Explorer (Main Feature)
- **Sidebar Navigation** — scope selector (Documents, Downloads, Desktop, Pictures, Videos) with icons
- **Breadcrumb Navigation** — clickable path showing current folder depth
- **File/Folder Grid or List View** — toggle between grid and list layouts
  - Folders shown with expand/collapse, item count badges
  - Files shown with extension icons, size, last modified date
  - Lock/Unlock toggle on each item with visual feedback (locked = red, unlocked = green)
- **Bulk Operations** — select multiple files/folders to lock/unlock at once
- **Search Bar** — instant search across all files with results highlighting
- **Real-time Updates** — files appear/disappear automatically as the C++ service adds or removes them via Supabase Realtime subscriptions

## Page 3: Activity Log
- **Full audit history** — scrollable list of all permission changes
- **Filter by action type** (locked, unlocked, created, deleted)
- **Visual timeline** with timestamps

## Design & UX
- **Dark "stealth" theme** as default with a light mode toggle — matching the existing aesthetic but more polished
- **Smooth animations** — folder expand/collapse, lock toggle transitions, real-time file appearance/removal
- **Mobile-responsive layout** — sidebar collapses to bottom nav on mobile, touch-friendly file interactions
- **Modern glass/blur aesthetic** with subtle gradients

## Real-time Sync
- Subscribe to Supabase Realtime on `file_permissions` and `system_status` tables
- When the C++ service inserts/updates/deletes file records, the UI instantly reflects the change without page refresh
- Service online/offline status updates in real-time via heartbeat monitoring

## Android (Capacitor)
- Configure Capacitor to wrap the React app as a native Android APK
- Optimized touch interactions and mobile layout
- Same real-time features work on mobile

## Backend Connection
- Connect to your existing Supabase project where the C++ service is writing data
- Use the existing RPC functions (`get_root_items`, `get_folder_contents`, `search_files`, `toggle_folder_tree`, etc.)
- Supabase URL and anon key will be stored securely

