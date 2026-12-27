/* הגדרות מרכזיות לדמו מד ספא ואסתטיקה - Digital Breakpoint
   להפעלה מול מור דן (GoHighLevel): עדכנו WEBHOOK_URL ו-SERVICE_MENU_URL בלבד.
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
    CLINIC_TAGLINE: 'רפואה אסתטית, לייזר וטיפולי עור מתקדמים',
    POWERED_BY: 'Digital Breakpoint',
    WHATSAPP_NUMBER: '972552507652',
    WHATSAPP_DISPLAY: '055-250-7652',
    WEBHOOK_URL: '',
    SERVICE_MENU_URL: '',
    DEMO_SOURCE: 'clinics-demo-lp',
    SERVICES: [
      {
        id: 'injections',
        category: 'הזרקות ובוטוקס',
        title: 'ייעוץ והתאמת הזרקות / בוטוקס',
        duration: '30 דק׳',
        room: 'חדר רופא 1',
        device: 'ציוד הזרקות סטרילי',
        note: 'כולל אבחון פרופורציות פנים ותכנית טיפול אישית',
        slots: ['10:00', '11:30', '16:00', '18:30']
      },
      {
        id: 'laser',
        category: 'הסרת שיער בלייזר',
        title: 'אבחון והתאמת סדרת לייזר רפואי',
        duration: '45 דק׳',
        room: 'חדר לייזר 2',
        device: 'מכשיר לייזר דיודה 4 אורכי גל',
        note: 'שיוך אוטומטי למכשיר הפנוי למניעת כפילויות ביומן',
        slots: ['09:30', '12:00', '15:30', '19:00']
      },
      {
        id: 'facial',
        category: 'טיפולי פנים ומזותרפיה',
        title: 'אבחון עור וטיפול פנים רפואי',
        duration: '60 דק׳',
        room: 'חדר טיפולים 3',
        device: 'מכשיר מזותרפיה והידרדרמברזיה',
        note: 'התאמת פרוטוקול עור, זוהר ושיקום מרקם',
        slots: ['10:30', '13:00', '17:00', '19:30']
      }
    ]
  };

  var waOverride = cleanWa(q.get('wa'));
  var CONFIG = {
    CLINIC_NAME: cleanText(q.get('clinic'), 48) || DEFAULTS.CLINIC_NAME,
    CLINIC_SHORT: cleanText(q.get('clinic'), 32) || DEFAULTS.CLINIC_SHORT,
    CLINIC_TAGLINE: DEFAULTS.CLINIC_TAGLINE,
    POWERED_BY: DEFAULTS.POWERED_BY,
    WHATSAPP_NUMBER: waOverride || DEFAULTS.WHATSAPP_NUMBER,
    WHATSAPP_DISPLAY: waOverride ? formatPhoneDisplay(waOverride) : DEFAULTS.WHATSAPP_DISPLAY,
    WEBHOOK_URL: httpsUrl(q.get('webhook')) || DEFAULTS.WEBHOOK_URL,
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

  function formatPhoneDisplay(num) {
    var d = String(num || '').replace(/[^\d]/g, '');
    if (/^9725\d{8}$/.test(d)) return '0' + d.slice(3, 5) + '-' + d.slice(5, 8) + '-' + d.slice(8);
    if (/^05\d{8}$/.test(d)) return d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
    return num || CONFIG.WHATSAPP_DISPLAY;
  }

  function buildWaLink(text) {
    return 'https://wa.me/' + CONFIG.WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text || '');
  }

  function fireWebhook(payload) {
    var url = CONFIG.WEBHOOK_URL;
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
    keepQueryParams: keepQueryParams
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyBrand);
  } else {
    applyBrand();
  }
})();
