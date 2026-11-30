// Minimal service worker — satisfies PWA installability requirement
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', () => self.clients.claim())
