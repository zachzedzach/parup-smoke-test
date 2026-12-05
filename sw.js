const appIcon = new URL('assets/the-fourth-club-icon-192.png?v=4-clubs-plum-9', self.registration.scope).href;
const inboxUrl = new URL('./?homescreen=1&open=messages', self.registration.scope).href;

self.addEventListener('push', event => {
  let message = {};
  try { message = event.data ? event.data.json() : {}; } catch { message = {}; }
  event.waitUntil(self.registration.showNotification(message.title || 'The Fourth Club', {
    body: message.body || 'You have a new message. Open Messages to reply.',
    icon: appIcon,
    badge: appIcon,
    tag: message.tag || 'fourth-club-message',
    data: { url: message.url || inboxUrl },
    renotify: true
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || inboxUrl, self.registration.scope);
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (new URL(client.url).origin !== target.origin) continue;
      await client.focus();
      client.postMessage({ type: 'THE_FOURTH_OPEN_MESSAGES' });
      return;
    }
    await self.clients.openWindow(target.href);
  })());
});
