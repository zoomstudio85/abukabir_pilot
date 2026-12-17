/* Service Worker لإشعارات السواقين — يتحط باسم firebase-messaging-sw.js في نفس فولدر driver.html على GitHub */
importScripts("push-config.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

const DEFAULT_DRIVER_PAGE = "driver.html";

if (self.PUSH_CONFIG && self.PUSH_CONFIG.apiKey) {
  firebase.initializeApp(self.PUSH_CONFIG);
  const messaging = firebase.messaging();

  /* الرسالة data فقط، فإحنا اللي بنعرض الإشعار: عنوان مختصر + اهتزاز + يفضل ظاهر لحد ما السواق يلمسه */
  messaging.onBackgroundMessage((payload) => {
    const d = payload.data || {};
    const targetUrl = d.url || DEFAULT_DRIVER_PAGE;
    return self.registration.showNotification(d.title || "🛺 طلب جديد", {
      body: d.body || "",
      tag: d.orderId || "order",
      renotify: true,
      requireInteraction: true,
      vibrate: [400, 150, 400, 150, 400, 150, 400],
      dir: "rtl",
      lang: "ar",
      data: { url: targetUrl, orderId: d.orderId || "" }
    });
  });
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const targetUrl = notifData.url || DEFAULT_DRIVER_PAGE;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url && client.url.indexOf(DEFAULT_DRIVER_PAGE) !== -1 && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return null;
    })
  );
});