/* הגדרות מרכזיות לדמו מד ספא ואסתטיקה - Digital Breakpoint
   תומך גם בהתאמה חיה בכתובת: ?clinic=&wa=&webhook=&menu= */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);

  function cleanText(s, max) {
    if (!s) return '';
    return String(s).replace(/[\u0000-\u001F\u007F<>{}"`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  }
  function httpsUrl(s) {
    if (!s || s.length > 700) return '';
    try {
      var u = new URL(s);
      return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
    } catch (e) {
      return '';
    }
  }
  function cleanWa(s) {
    var d = String(s || '').replace(/[^\d]/g, '');
    if (/^05\d{8}$/.test(d)) return '972' + d.slice(1);
    if (/^9725\d{8}$/.test(d)) return d;
    return '';
  }

  var DEFAULTS = {
    CLINIC_NAME: 'קליניקת אורורה אסתטיקה (דמו)',
    CLINIC_SHORT: 'אורורה אסתטיקה',
    CLINIC_TAGLINE: 'רפואה אסתטית, לייזר רפואי וטיפולי עור מתקדמים',
    POWERED_BY: 'Digital Breakpoint',
    WHATSAPP_NUMBER: '972552507652',
    WHATSAPP_DISPLAY: '055-250-7652',
    WEBHOOK_URL: 'https://services.leadconnectorhq.com/hooks/0uyXH0Y2zl8uD8Boz1GW/webhook-trigger/a3e155cc-cdba-58d4-95e4-b2c4630fe9c8',
    MEDICAL_WEBHOOK_URL: 'https://services.leadconnectorhq.com/hooks/0uyXH0Y2zl8uD8Boz1GW/webhook-trigger/ae91cecc-6583-4517-ad0d-d604fc4020e8',
    SERVICE_MENU_URL: 'https://link.morethan.co.il/widget/group/W3AlGz7Ha4ATFzGswNOV',
    DEMO_SOURCE: 'clinics-demo-lp',
    SERVICES: [
      {
        id: 'injections',
        category: 'הזרקות ובוטוקס',
        title: 'ייעוץ והזרקות (בוטוקס / מילוי)',
        duration: '30 דק׳',
        room: 'חדר טיפולים 1',
        device: 'פרוטוקול הזרקות רפואי',
        note: 'אבחון פרופורציות פנים, רענון טבעי ותכנית טיפול אישית עם רופא.'
      },
      {
        id: 'laser',
        category: 'הסרת שיער בלייזר',
        title: 'אבחון והתאמת סדרת לייזר רפואי',
        duration: '45 דק׳',
        room: 'חדר לייזר ייעודי',
        device: 'מכשיר לייזר משויך אוטומטית',
        note: 'המערכת משריינת במקביל את המטפלת ואת מכשיר הלייזר למניעת כפילויות.'
      },
      {
        id: 'facial',
        category: 'טיפולי פנים ומזותרפיה',
        title: 'טיפול פנים רפואי ומזותרפיה',
        duration: '60 דק׳',
        room: 'חדר טיפולים 1',
        device: 'פרוטוקול שיקום וזוהר עור',
        note: 'אבחון עומק לעור, חידוש מרקם והתאמת שגרת תחזוקה אישית.'
      }
    ]
  };

  function formatPhoneDisplay(num) {
    var d = String(num || '').replace(/[^\d]/g, '');
    if (/^9725\d{8}$/.test(d)) return '0' + d.slice(3, 5) + '-' + d.slice(5, 8) + '-' + d.slice(8);
    if (/^05\d{8}$/.test(d)) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    return num || DEFAULTS.WHATSAPP_DISPLAY;
  }

  var waOverride = cleanWa(q.get('wa'));
  var CONFIG = {
    CLINIC_NAME: cleanText(q.get('clinic'), 48) || DEFAULTS.CLINIC_NAME,
    CLINIC_SHORT: cleanText(q.get('clinic'), 32) || DEFAULTS.CLINIC_SHORT,
    CLINIC_TAGLINE: DEFAULTS.CLINIC_TAGLINE,
    POWERED_BY: DEFAULTS.POWERED_BY,
    WHATSAPP_NUMBER: waOverride || DEFAULTS.WHATSAPP_NUMBER,
    WHATSAPP_DISPLAY: waOverride ? formatPhoneDisplay(waOverride) : DEFAULTS.WHATSAPP_DISPLAY,
    WEBHOOK_URL: httpsUrl(q.get('webhook')) || DEFAULTS.WEBHOOK_URL,
    MEDICAL_WEBHOOK_URL: httpsUrl(q.get('med_webhook')) || DEFAULTS.MEDICAL_WEBHOOK_URL,
    SERVICE_MENU_URL: httpsUrl(q.get('menu')) || DEFAULTS.SERVICE_MENU_URL,
    DEMO_SOURCE: DEFAULTS.DEMO_SOURCE,
    SERVICES: DEFAULTS.SERVICES
  };

  function normalizePhone(raw) {
    var s = String(raw || '').trim();
    var digits = s.replace(/[^\d+]/g, '');
    if (/^05\d{8}$/.test(digits)) return '+972' + digits.slice(1);
    if (/^0[23489]\d{7}$/.test(digits)) return '+972' + digits.slice(1);
    if (/^5\d{8}$/.test(digits)) return '+972' + digits;
    if (/^972\d{8,9}$/.test(digits)) return '+' + digits;
    if (/^\+972\d{8,9}$/.test(digits)) return digits;
    return digits || s;
  }

  function isValidIsraeliPhone(raw) {
    var norm = normalizePhone(raw);
    return /^\+972(5\d{8}|[23489]\d{7})$/.test(norm);
  }

  function buildWaLink(text) {
    return 'https://wa.me/' + CONFIG.WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text || '');
  }

  function fireWebhook(payload, urlOverride) {
    var url = urlOverride || CONFIG.WEBHOOK_URL;
    if (!url || !/^https:\/\//.test(url)) {
      return Promise.resolve({ ok: true, mode: 'demo' });
    }
    try {
      return fetch(url, {
        method: 'POST',
        mode: 'cors',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return { ok: r.ok, mode: 'live', status: r.status };
      }).catch(function () {
        return { ok: false, mode: 'live-fallback' };
      });
    } catch (e) {
      return Promise.resolve({ ok: false, mode: 'error-fallback' });
    }
  }

  function keepQueryParams() {
    var out = new URLSearchParams();
    ['clinic', 'wa', 'webhook', 'menu'].forEach(function (k) {
      if (q.get(k)) out.set(k, q.get(k));
    });
    return out.toString();
  }

  function applyBrand() {
    document.querySelectorAll('[data-clinic-name]').forEach(function (el) {
      el.textContent = CONFIG.CLINIC_NAME;
    });
    document.querySelectorAll('[data-clinic-short]').forEach(function (el) {
      el.textContent = CONFIG.CLINIC_SHORT;
    });
    document.querySelectorAll('[data-wa-display]').forEach(function (el) {
      el.textContent = CONFIG.WHATSAPP_DISPLAY;
    });
    var keep = keepQueryParams();
    if (keep) {
      document.querySelectorAll('a[data-keep]').forEach(function (a) {
        var href = a.getAttribute('href') || '';
        if (!href || href.indexOf('http') === 0 || href.indexOf('#') === 0) return;
        var base = href.split('?')[0];
        a.setAttribute('href', base + '?' + keep);
      });
    }
  }

  window.MEDSPA_CONFIG = CONFIG;
  window.MEDSPA_UTILS = {
    normalizePhone: normalizePhone,
    isValidIsraeliPhone: isValidIsraeliPhone,
    formatPhoneDisplay: formatPhoneDisplay,
    buildWaLink: buildWaLink,
    fireWebhook: fireWebhook,
    fireMedicalWebhook: function (payload) { return fireWebhook(payload, CONFIG.MEDICAL_WEBHOOK_URL); },
    keepQueryParams: keepQueryParams
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyBrand);
  } else {
    applyBrand();
  }
})();
