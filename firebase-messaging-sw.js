/* Service Worker لإشعارات السواقين — لازم يتحط في نفس فولدر driver.html على GitHub */
importScripts("push-config.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

if (self.PUSH_CONFIG && self.PUSH_CONFIG.apiKey) {
  firebase.initializeApp(self.PUSH_CONFIG);
  const messaging = firebase.messaging();
  /* الرسالة data فقط، فإحنا اللي بنعرض الإشعار: عنوان مختصر + اهتزاز + يفضل ظاهر لحد ما السواق يلمسه */
  messaging.onBackgroundMessage(payload => {
    const d = payload.data || {};
    return self.registration.showNotification(d.title || "🛺 طلب جديد", {
      body: d.body || "",
      tag: d.orderId || "order",
      renotify: true,
      requireInteraction: true,
      vibrate: [400, 150, 400, 150, 400, 150, 400],
      dir: "rtl",
      lang: "ar",
      data: { url: d.url || "driver.html" }
    });
  });
}

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "driver.html";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
      for (const c of list) { if ("focus" in c) return c.focus(); }
      return clients.openWindow(url);
    })
  );
});
