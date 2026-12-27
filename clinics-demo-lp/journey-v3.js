/* Interactive logic for clinics-demo-lp/journey.html (v3) */
(function () {
  'use strict';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Scroll Reveal ---------- */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    var rvObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          rvObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    rvs.forEach(function (el) { rvObs.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Sticky Rail Active Station ---------- */
  var railLinks = $$('.rail a');
  var stations = $$('section[data-i]');
  if ('IntersectionObserver' in window && stations.length) {
    var railObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var idx = entry.target.getAttribute('data-i');
          railLinks.forEach(function (a) {
            a.classList.toggle('on', a.getAttribute('data-i') === idx);
          });
        }
      });
    }, { rootMargin: '-32% 0px -54% 0px', threshold: 0.05 });
    stations.forEach(function (sec) { railObs.observe(sec); });
  }

  /* ---------- Station 2: Live Diagnostic Quiz + CRM Sync (Station 3) ---------- */
  var state = {
    goal: {
      key: 'laser',
      label: 'לייזר רפואי',
      pts: 36,
      protocol: 'אבחון והתאמת סדרת לייזר רפואי · 45 דק׳',
      room: 'ממתין לשריון חדר 2 + מכשיר לייזר',
      source: 'Instagram | לייזר רפואי',
      tag: 'לייזר רפואי'
    },
    timing: {
      key: 'week',
      label: 'השבוע הקרוב',
      pts: 36,
      urgency: 'דחיפות גבוהה (השבוע)'
    },
    exp: {
      key: 'upgrade',
      label: 'עשיתי בעבר ומחפשת שדרוג',
      pts: 22
    }
  };

  var GOALS = {
    laser: {
      label: 'לייזר רפואי',
      pts: 36,
      protocol: 'אבחון והתאמת סדרת לייזר רפואי · 45 דק׳',
      room: 'ממתין לשריון חדר 2 + מכשיר לייזר',
      source: 'Instagram | לייזר רפואי',
      tag: 'לייזר רפואי'
    },
    injections: {
      label: 'הזרקות ובוטוקס',
      pts: 40,
      protocol: 'ייעוץ רופא והזרקות אסתטיות · 30 דק׳',
      room: 'ממתין לשריון חדר 1 + רופא אסתטיקה',
      source: 'Instagram | הזרקות ובוטוקס',
      tag: 'הזרקות ובוטוקס'
    },
    skin: {
      label: 'שיקום וזוהר עור',
      pts: 28,
      protocol: 'טיפול פנים רפואי ומזותרפיה · 60 דק׳',
      room: 'ממתין לשריון חדר 1 + קוסמטיקאית רפואית',
      source: 'Instagram | שיקום עור',
      tag: 'שיקום עור'
    }
  };

  var TIMINGS = {
    week: { label: 'השבוע הקרוב', pts: 36, urgency: 'דחיפות גבוהה (השבוע)' },
    month: { label: 'במהלך החודש', pts: 24, urgency: 'דחיפות בינונית (החודש)' },
    browse: { label: 'רק מבררת כרגע', pts: 10, urgency: 'שלב בירור ראשוני' }
  };

  var EXPS = {
    upgrade: { label: 'עשיתי בעבר ומחפשת שדרוג', pts: 22 },
    first: { label: 'פעם ראשונה שלי', pts: 16 },
    consult: { label: 'צריכה קודם ייעוץ מקיף', pts: 12 }
  };

  function getGrade(score) {
    if (score >= 78) {
      return {
        label: 'ליד חם',
        cls: '',
        route: 'שליחת וואטסאפ אישי תוך 18 שניות + קישור ישיר לשריון תור ביומן.'
      };
    }
    if (score >= 56) {
      return {
        label: 'ליד מדורג',
        cls: 'mid',
        route: 'סדרת וואטסאפ מחממת עם תוצאות אמיתיות והזמנה לאבחון קצר.'
      };
    }
    return {
      label: 'בירור ראשוני',
      cls: 'low',
      route: 'שליחת מדריך טיפול אוטומטי והמשך מעקב רך בלי להעמיס על הקבלה.'
    };
  }

  function renderDiagnostic() {
    var score = Math.min(100, state.goal.pts + state.timing.pts + state.exp.pts);
    var g = getGrade(score);

    var numEl = $('#liveScoreNum');
    var barEl = $('#liveScoreBar');
    var chipEl = $('#liveGradeChip');
    var protoTitle = $('#liveProtoTitle');
    var protoSub = $('#liveProtoSub');
    var routeEl = $('#liveRouteText');

    if (numEl) numEl.innerHTML = score + '<small>/100</small>';
    if (barEl) barEl.style.width = score + '%';
    if (chipEl) {
      chipEl.textContent = g.label;
      chipEl.className = 'grade-chip' + (g.cls ? ' ' + g.cls : '');
    }
    if (protoTitle) protoTitle.textContent = state.goal.protocol;
    if (protoSub) protoSub.textContent = state.goal.room + ' · ניסיון: ' + state.exp.label;
    if (routeEl) routeEl.textContent = g.route;

    /* Sync Station 3 CRM card live */
    var crmRing = $('#crmRing');
    var crmScore = $('#crmScoreVal');
    var crmGrade = $('#crmGradeLbl');
    var crmSrc = $('#crmSource');
    var crmGoal = $('#crmGoal');
    var crmUrg = $('#crmUrgency');
    var crmProto = $('#crmProto');
    var crmStat = $('#crmStatus');
    var crmTagGoal = $('#crmTagGoal');
    var crmTagGrade = $('#crmTagGrade');

    if (crmRing) crmRing.style.setProperty('--p', String(score));
    if (crmScore) crmScore.textContent = String(score);
    if (crmGrade) crmGrade.textContent = g.label;
    if (crmSrc) crmSrc.textContent = state.goal.source;
    if (crmGoal) crmGoal.textContent = state.goal.label;
    if (crmUrg) crmUrg.textContent = state.timing.urgency;
    if (crmProto) crmProto.textContent = state.goal.protocol;
    if (crmStat) crmStat.textContent = state.goal.room;
    if (crmTagGoal) crmTagGoal.textContent = state.goal.tag;
    if (crmTagGrade) crmTagGrade.textContent = g.label + ' · ' + score;
  }

  $$('.q-opt').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var group = btn.getAttribute('data-q');
      var val = btn.getAttribute('data-v');
      $$('.q-opt[data-q="' + group + '"]').forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      if (group === 'goal' && GOALS[val]) state.goal = Object.assign({ key: val }, GOALS[val]);
      if (group === 'timing' && TIMINGS[val]) state.timing = Object.assign({ key: val }, TIMINGS[val]);
      if (group === 'exp' && EXPS[val]) state.exp = Object.assign({ key: val }, EXPS[val]);
      renderDiagnostic();
    });
  });

  var resetBtn = $('#quizReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      var defaults = { goal: 'laser', timing: 'week', exp: 'upgrade' };
      Object.keys(defaults).forEach(function (g) {
        var target = $('.q-opt[data-q="' + g + '"][data-v="' + defaults[g] + '"]');
        if (target) target.click();
      });
    });
  }

  /* ---------- Station 4: Interactive WhatsApp Tabs ---------- */
  var WA_SCENARIOS = {
    fast: {
      day: 'היום · 22:34',
      caption: '<b>למה זה עובד:</b> מטופלת שמשאירה פרטים ב-22:30 בלילה מקבלת מענה אישי ומכבד תוך 18 שניות לפני שהיא עוברת לקליניקה הבאה.',
      msgs: [
        { dir: 'in', html: 'היי נועה, איזה כיף שפנית לאורורה אסתטיקה. קיבלנו את האבחון שלך לגבי <b>סדרת לייזר רפואי</b>.', time: '22:34' },
        { dir: 'in', html: 'הכנו לך כבר התאמה ראשונית לחדר 2 עם המכשיר הרפואי שלנו. רוצה לבחור שעה נוחה לייעוץ והתאמה ישירות מהיומן?<span class="wm-btn">לבחירת שעה ביומן החי</span>', time: '22:34' },
        { dir: 'out', html: 'וואו איזה מהירים! כן, אשמח למחר בצהריים.', time: '22:35' }
      ]
    },
    menu: {
      day: 'היום · 22:36',
      caption: '<b>שקיפות שבונה אמון:</b> במקום לשלוח טקסט ארוך ומעייף, המטופלת מקבלת תפריט טיפולים מסודר עם משך הטיפול, הצוות הרפואי וכפתור שריון.',
      msgs: [
        { dir: 'in', html: 'בשמחה נועה. הנה תפריט הטיפולים הפתוח שלנו להשבוע:<ul><li><b>ייעוץ והזרקות</b> · 30 דק׳ (רופא אסתטיקה)</li><li><b>סדרת לייזר רפואי</b> · 45 דק׳ (חדר 2 + מכשיר)</li><li><b>טיפול פנים ומזותרפיה</b> · 60 דק׳</li></ul><span class="wm-btn">לפתיחת תפריט הטיפולים</span>', time: '22:36' },
        { dir: 'out', html: 'מעולה, שריינתי לי למחר ב-13:15.', time: '22:38' }
      ]
    },
    remind: {
      day: 'יום לפני הטיפול · 18:00',
      caption: '<b>אפס הברזות:</b> 24 שעות לפני התור יוצאת תזכורת חכמה עם הצהרת בריאות דיגיטלית ואפשרות לאשר הגעה בלחיצה.',
      msgs: [
        { dir: 'in', html: 'היי נועה, תזכורת נעימה: מחר בשעה <b>13:15</b> מחכים לך בחדר 2 באורורה אסתטיקה לאבחון והתאמת לייזר רפואי.', time: '18:00' },
        { dir: 'in', html: 'כדי שנתחיל בזמן בלי ניירת בקבלה, אפשר למלא כאן הצהרת בריאות קצרה (דקה אחת):<span class="wm-btn">מילוי הצהרת בריאות ואישור הגעה</span>', time: '18:00' },
        { dir: 'out', html: 'מילאתי ואישרתי, נתראה מחר!', time: '18:07' }
      ]
    }
  };

  function renderWa(key) {
    var sc = WA_SCENARIOS[key] || WA_SCENARIOS.fast;
    var body = $('#waBody');
    var cap = $('#waCaption');
    if (cap) cap.innerHTML = sc.caption;
    if (!body) return;
    body.innerHTML = '<div class="wa-day">' + sc.day + '</div>' + sc.msgs.map(function (m) {
      return '<div class="wm ' + m.dir + '">' + m.html + '<span class="tm">' + m.time + '</span></div>';
    }).join('');
  }

  $$('.wa-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-wa');
      $$('.wa-tab').forEach(function (t) {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });
      renderWa(key);
    });
  });

  /* ---------- Station 5: Interactive Treatment & Room+Device Sync ---------- */
  var CAL_SERVICES = {
    injections: {
      title: 'ייעוץ והזרקות · 30 דק׳',
      room: 'חדר טיפולים 1',
      device: 'רופא אסתטיקה + ערכת הזרקה',
      note: 'חדר 1 והרופא שוריינו במקביל'
    },
    laser: {
      title: 'סדרת לייזר רפואי · 45 דק׳',
      room: 'חדר לייזר ייעודי 2',
      device: 'מכשיר לייזר Candela משויך אוטומטית',
      note: 'חדר 2 ומכשיר הלייזר ננעלו יחד · אפס כפילויות'
    },
    facial: {
      title: 'טיפול פנים ומזותרפיה · 60 דק׳',
      room: 'חדר טיפולים 1',
      device: 'קוסמטיקאית רפואית + ערכת מזותרפיה',
      note: 'חדר 1 והמטפלת שוריינו במקביל'
    }
  };

  var calState = { svc: 'laser', slot: 'מחר · 13:15' };

  function renderCal() {
    var s = CAL_SERVICES[calState.svc] || CAL_SERVICES.laser;
    var tEl = $('#resTitle');
    var slotEl = $('#resSlot');
    var roomEl = $('#resRoom');
    var devEl = $('#resDevice');
    if (tEl) tEl.textContent = s.title;
    if (slotEl) slotEl.textContent = calState.slot;
    if (roomEl) roomEl.textContent = s.room;
    if (devEl) devEl.textContent = s.device;
  }

  $$('.svc-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      calState.svc = btn.getAttribute('data-svc');
      $$('.svc-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      renderCal();
    });
  });

  $$('.slot-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      calState.slot = btn.getAttribute('data-slot');
      $$('.slot-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      renderCal();
    });
  });

  /* ---------- Station 6: Interactive Closed-Loop Stepper ---------- */
  var loopSteps = $$('.loop-step');
  var loopIdx = 0;

  function setLoop(idx) {
    loopIdx = idx % loopSteps.length;
    loopSteps.forEach(function (el, i) {
      el.classList.toggle('active', i === loopIdx);
      el.setAttribute('aria-pressed', i === loopIdx ? 'true' : 'false');
    });
  }

  loopSteps.forEach(function (el, i) {
    el.addEventListener('click', function () { setLoop(i); });
  });

  var loopNext = $('#loopNext');
  if (loopNext) {
    loopNext.addEventListener('click', function () { setLoop(loopIdx + 1); });
  }

  /* Init */
  renderDiagnostic();
  renderWa('fast');
  renderCal();
  setLoop(0);
})();
