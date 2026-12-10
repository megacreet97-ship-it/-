(function () {
  const L = window.PathLogic;
  const app = document.getElementById("app");
  const modalRoot = document.getElementById("modal");
  const header = document.querySelector(".header");
  const menuBtn = document.querySelector(".menu-btn");
  const samples = L.SAMPLES.map(L.buildProfile);

  const state = {
    view: "home",
    menu: false,
    modal: null,
    phase: "intro",
    index: 0,
    answers: {},
    draft: { name: "", grade: "10", city: "" },
    error: "",
    person: null,
    role: "university",
    selected: "maria",
    invites: {},
    copied: false,
  };

  let timer = 0;

  function load() {
    try {
      const saved = JSON.parse(sessionStorage.getItem("path-proto") || "null");
      if (!saved) return;
      state.draft = saved.draft || state.draft;
      state.answers = saved.answers || {};
      state.person = saved.person || null;
      state.invites = saved.invites || {};
      state.role = saved.role || "university";
      state.selected = saved.selected || "maria";
      state.phase = saved.phase || "intro";
      state.index = saved.index || 0;
    } catch (err) {
      sessionStorage.removeItem("path-proto");
    }
  }

  function save() {
    sessionStorage.setItem("path-proto", JSON.stringify({
      draft: state.draft,
      answers: state.answers,
      person: state.person,
      invites: state.invites,
      role: state.role,
      selected: state.selected,
      phase: state.phase,
      index: state.index,
    }));
  }

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initials(name) {
    const parts = String(name).trim().split(/\s+/);
    return ((parts[0] || "").charAt(0) + (parts[1] || "").charAt(0)).toUpperCase();
  }

  function skillName(id) {
    const skill = L.SKILLS.find(function (item) { return item.id === id; });
    return skill ? skill.name : id;
  }

  function roster() {
    const list = samples.slice();
    if (state.person) list.unshift(state.person);
    return list;
  }

  function findProfile(id) {
    return roster().find(function (item) { return item.id === id; }) || samples[0];
  }

  function go(view, scroll) {
    if (location.hash === "#" + view) {
      state.view = view === "sample" ? "passport" : view;
      render();
    } else {
      location.hash = view;
    }
    if (scroll !== false) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function route() {
    const raw = (location.hash || "#home").replace("#", "");
    const known = ["home", "quiz", "passport", "path", "partner", "sample"];
    state.view = known.indexOf(raw) >= 0 ? raw : "home";
    state.menu = false;
    render();
  }

  function start() {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
    state.phase = "intro";
    state.index = 0;
    state.answers = {};
    state.error = "";
    save();
    go("quiz");
  }

  function begin(form) {
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const city = String(data.get("city") || "").trim();
    if (name.length < 2) {
      state.error = "Напиши имя — так паспорт будет твоим, а не безличным.";
      render();
      return;
    }
    state.draft = { name: name.slice(0, 40), grade: state.draft.grade, city: city.slice(0, 40) };
    state.phase = "ask";
    state.index = 0;
    state.answers = {};
    state.error = "";
    save();
    render();
  }

  function choose(questionId, optionId) {
    if (timer) return;
    const question = L.QUESTIONS[state.index];
    if (!question || question.id !== questionId) return;
    state.answers[questionId] = optionId;
    render();
    timer = window.setTimeout(function () {
      timer = 0;
      if (state.phase !== "ask") return;
      if (state.index < L.QUESTIONS.length - 1) {
        state.index += 1;
        save();
        render();
        return;
      }
      state.person = L.buildProfile({
        id: "self",
        name: state.draft.name,
        grade: state.draft.grade,
        city: state.draft.city,
        verified: false,
        answers: state.answers,
      });
      state.phase = "intro";
      state.selected = "self";
      save();
      go("passport");
    }, 220);
  }

  function invite(id) {
    const profile = findProfile(id);
    if (!profile.verified) return;
    state.invites[state.role + ":" + id] = true;
    save();
    render();
  }

  function copyCode(code) {
    const done = function () {
      state.copied = true;
      render();
      window.setTimeout(function () {
        state.copied = false;
        render();
      }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(done).catch(done);
    } else {
      done();
    }
  }

  function bars(profile) {
    return L.SKILLS.map(function (skill) {
      const score = profile.scores[skill.id];
      const top = skill.id === profile.top ? " is-top" : "";
      return (
        '<div class="skill"><div class="skill-top"><span>' + esc(skill.name) +
        '</span><b>' + score + ' из 10</b></div><div class="track"><i class="' + top.trim() +
        '" style="width:' + (score * 10) + '%"></i></div></div>'
      );
    }).join("");
  }

  function badgeFor(profile) {
    const levelClass = profile.level.id === "strong" ? "badge-coral" : profile.level.id === "steady" ? "badge-ice" : "badge-mist";
    const check = profile.verified
      ? '<span class="badge badge-ink">Под наблюдением</span>'
      : '<span class="badge badge-mist">Самопроверка</span>';
    return '<span class="badge ' + levelClass + '">' + esc(profile.level.title) + '</span>' + check;
  }

  function renderHome() {
    const maria = samples[0];
    return (
      '<section class="hero">' +
        '<div>' +
          '<p class="kicker">Путь способностей</p>' +
          '<h1>От первой задачи до первого курса</h1>' +
          '<p class="lead">Пять кейсов показывают, где ты силён. Дальше — план на шесть недель, курс платформы и паспорт, который вуз может сверить. Решение о зачислении остаётся за человеком.</p>' +
          '<div class="hero-actions">' +
            '<button class="btn" type="button" data-action="start">Пройти диагностику</button>' +
            '<a class="btn btn-line" href="#sample">Пример паспорта</a>' +
          '</div>' +
        '</div>' +
        '<a class="preview-card" href="#sample">' +
          '<div class="identity"><div class="avatar" aria-hidden="true">' + esc(initials(maria.name)) + '</div><div>' +
            '<h2>' + esc(maria.name) + '</h2>' +
            '<p class="who">' + esc(maria.grade) + ' класс · ' + esc(maria.city) + '</p>' +
            '<div class="badges">' + badgeFor(maria) + '</div>' +
          '</div></div>' +
          '<div class="skills" style="margin-top:18px">' + bars(maria) + '</div>' +
          '<p class="note">Открыть пример, как его видит вуз</p>' +
        '</a>' +
        '<span class="blob blob-a" aria-hidden="true"></span>' +
        '<span class="blob blob-b" aria-hidden="true"></span>' +
      '</section>' +
      '<section class="stats">' +
        '<div class="stat"><b>450 000+</b><span>пользователей платформы</span></div>' +
        '<div class="stat"><b>70</b><span>вузов дают льготу победителям олимпиады</span></div>' +
        '<div class="stat"><b>5</b><span>кейсов до первого паспорта</span></div>' +
        '<div class="stat"><b>6</b><span>недель коротким планом</span></div>' +
      '</section>' +
      '<section class="section">' +
        '<h2>Из чего состоит путь</h2>' +
        '<p class="section-lead">Не ещё один курс рядом с репетитором. Сначала видно, куда вкладываться, и только потом — подготовка.</p>' +
        '<div class="grid-3">' +
          '<article class="card card-ice"><h3>Паспорт способностей</h3><p>Не сочинение и не резюме. Короткая картина по делам: что уже получается и что пока нет.</p></article>' +
          '<article class="card card-cream"><h3>Проверка под наблюдением</h3><p>Когда текст легко собирает нейросеть, вузу нужен результат, который получен не втихую.</p></article>' +
          '<article class="card card-sand"><h3>Три плательщика</h3><p>Семья, банк или вуз. Если семье незачем платить за этот курс, путь не обрывается.</p></article>' +
        '</div>' +
      '</section>' +
      '<section class="section">' +
        '<h2>Как это проходит</h2>' +
        '<div class="steps">' +
          '<article class="step"><div class="num">1</div><h3>Диагностика</h3><p>Пять ситуаций из финансовой безопасности. Занимает несколько минут.</p></article>' +
          '<article class="step"><div class="num">2</div><h3>План</h3><p>Шесть недель от слабого места, а не «пройди всё подряд».</p></article>' +
          '<article class="step"><div class="num">3</div><h3>Курс</h3><p>Материалы, которые на платформе уже работают, плюс задания прошлых лет.</p></article>' +
          '<article class="step"><div class="num">4</div><h3>Олимпиада</h3><p>Пригласительный этап. Победители получают льготу в 70 вузах.</p></article>' +
          '<article class="step"><div class="num">5</div><h3>Паспорт для вуза</h3><p>Код профиля. Человек в приёмной комиссии решает сам.</p></article>' +
        '</div>' +
      '</section>' +
      '<section class="section">' +
        '<h2>Кому это нужно</h2>' +
        '<div class="grid-4">' +
          '<article class="card"><h3>Школьнику</h3><p>Понять, куда класть силы, пока семья ещё не потратила год на не того репетитора.</p></article>' +
          '<article class="card"><h3>Семье</h3><p>Видеть, за что платятся деньги: за слабое место, а не за обещание «сто баллов».</p></article>' +
          '<article class="card"><h3>Вузу</h3><p>Заметить сильного человека раньше, чем портфолио превратится в текст нейросети.</p></article>' +
          '<article class="card"><h3>Банку</h3><p>Прийти к семье с подготовкой, а не с рекламой карты. Карта — следствие, не повод.</p></article>' +
        '</div>' +
      '</section>' +
      '<section class="band">' +
        '<div><h2>Пять вопросов. Свой профиль.</h2><p>Самопроверка ничего не обещает вузу. Она показывает, с чего начать разговор.</p></div>' +
        '<button class="btn" type="button" data-action="start">Начать</button>' +
      '</section>'
    );
  }

  function renderQuiz() {
    if (state.phase !== "ask") {
      const again = state.person ? '<p class="note">Прошлый паспорт сохранён. Новый проход его заменит.</p>' : "";
      return (
        '<div class="page-head"><p class="kicker">Диагностика</p><h1>Пять ситуаций, без оценки в журнал</h1>' +
        '<p>Это самопроверка. Она не является результатом олимпиады и не заменяет испытание под наблюдением.</p></div>' +
        '<form class="form" data-form="begin">' +
          '<label>Имя<input type="text" name="name" maxlength="40" autocomplete="name" value="' + esc(state.draft.name) + '" placeholder="Например, Мария"></label>' +
          '<div><span style="color:var(--muted);font-size:14px">Класс</span><div class="grades" style="margin-top:6px">' +
            ["9", "10", "11"].map(function (grade) {
              return '<button type="button" class="grade' + (state.draft.grade === grade ? " is-on" : "") + '" data-action="grade" data-grade="' + grade + '">' + grade + '</button>';
            }).join("") +
          '</div></div>' +
          '<label>Город<input type="text" name="city" maxlength="40" value="' + esc(state.draft.city) + '" placeholder="Необязательно"></label>' +
          (state.error ? '<p class="form-error">' + esc(state.error) + '</p>' : "") +
          '<button class="btn" type="submit">Дальше</button>' +
          again +
        '</form>'
      );
    }
    const question = L.QUESTIONS[state.index];
    const chosen = state.answers[question.id];
    const width = Math.round((state.index / L.QUESTIONS.length) * 100);
    return (
      '<div class="quiz-layout">' +
        '<aside class="side-card"><p class="kicker">Вопрос ' + (state.index + 1) + ' из ' + L.QUESTIONS.length + '</p>' +
          '<div class="progress" aria-hidden="true"><span style="width:' + width + '%"></span></div>' +
          '<p>Нет баллов «в дневник». Есть профиль: что уже держится и что закрыть планом.</p>' +
          (state.index > 0 ? '<button class="text-btn" type="button" data-action="back" style="margin-top:16px">К предыдущему</button>' : "") +
        '</aside>' +
        '<section class="question">' +
          '<div class="q-index">' + (state.index + 1) + '</div>' +
          '<h2>' + esc(question.title) + '</h2>' +
          '<p class="ask">' + esc(question.text) + '</p>' +
          '<div class="options">' +
            question.options.map(function (option) {
              const on = chosen === option.id ? " is-on" : "";
              return '<button type="button" class="option' + on + '" data-action="answer" data-qid="' + question.id + '" data-oid="' + option.id + '">' + esc(option.label) + '</button>';
            }).join("") +
          '</div>' +
        '</section>' +
      '</div>'
    );
  }

  function renderPassport() {
    const sampleMode = state.view === "sample";
    const profile = sampleMode ? samples[0] : state.person;
    if (!profile) {
      return (
        '<div class="page-head"><p class="kicker">Паспорт</p><h1>Здесь появится твой профиль</h1></div>' +
        '<div class="empty"><h2>Паспорта пока нет</h2><p>Пройди пять кейсов или открой пример Марии — так паспорт выглядит для вуза.</p>' +
          '<div class="actions"><button class="btn" type="button" data-action="start">Пройти диагностику</button><a class="btn btn-ghost" href="#sample">Пример Марии</a></div></div>'
      );
    }
    const review = profile.review.map(function (item) {
      return '<article><h3><span class="mark' + (item.ok ? " ok" : "") + '">' + (item.ok ? "✓" : "!") + '</span>' + esc(item.title) +
        '</h3><p>' + esc(item.text) + '</p></article>';
    }).join("");
    const caution = profile.verified
      ? "Демонстрационный результат «под наблюдением». В пилоте так помечается испытание с прокторингом, а не самопроверка."
      : "Это самопроверка. Для драфта и льготы нужен результат под наблюдением. Решение о зачислении принимает человек.";
    return (
      '<div class="page-head"><p class="kicker">Паспорт способностей</p><h1>' + esc(profile.level.title) + '</h1>' +
        '<p>' + esc(profile.blurb) + '</p></div>' +
      '<div class="grid-2">' +
        '<section class="panel">' +
          '<div class="identity"><div class="avatar" aria-hidden="true">' + esc(initials(profile.name)) + '</div><div>' +
            '<h2 style="font-size:28px;letter-spacing:-0.03em">' + esc(profile.name) + '</h2>' +
            '<p class="who">' + esc(profile.grade) + ' класс · ' + esc(profile.city) + '</p>' +
            '<div class="badges">' + badgeFor(profile) + '</div>' +
          '</div></div>' +
          '<div class="code"><b>' + esc(profile.code) + '</b>' +
            '<button class="text-btn" type="button" data-action="copy" data-code="' + esc(profile.code) + '">' +
            (state.copied ? "Скопировано" : "Скопировать") + '</button></div>' +
          '<p class="note">' + esc(caution) + '</p>' +
          '<div class="skills" style="margin-top:22px">' + bars(profile) + '</div>' +
          '<div class="actions">' +
            '<a class="btn" href="#path">Смотреть траекторию</a>' +
            '<button class="btn btn-ghost" type="button" data-action="to-partner" data-id="' + esc(profile.id) + '">Как это видит вуз</button>' +
          '</div>' +
        '</section>' +
        '<section>' +
          '<h2 style="font-size:24px;letter-spacing:-0.03em">Разбор ответов</h2>' +
          '<div class="review">' + review + '</div>' +
        '</section>' +
      '</div>'
    );
  }

  function renderPath() {
    const profile = state.person || samples[0];
    const personal = Boolean(state.person);
    const weeks = profile.plan.map(function (item) {
      return '<article class="week"><div class="num">' + esc(item.week) + '</div><div><h3>' + esc(item.title) + '</h3><p>' + esc(item.text) + '</p></div></article>';
    }).join("");
    const courses = profile.courses.map(function (course) {
      return '<article class="card"><h3>' + esc(course.title) + '</h3><p>' + esc(course.note) + '</p></article>';
    }).join("");
    return (
      '<div class="page-head"><p class="kicker">Траектория</p><h1>' + (personal ? "План для " + esc(profile.name.split(" ")[0]) : "Как устроены шесть недель") + '</h1>' +
        '<p>' + (function () {
          const even = profile.scores[profile.top] === profile.scores[profile.low];
          if (!personal) return "Это пример на паспорте Марии. После своей диагностики план соберётся под тебя.";
          if (even) return "Навыки ровные, поэтому шесть недель идут по всему профилю.";
          return "Фокус плана — «" + esc(skillName(profile.low).toLowerCase()) + "». Сильная сторона — «" + esc(skillName(profile.top).toLowerCase()) + "».";
        })() +
        '</p></div>' +
      '<div class="weeks">' + weeks + '</div>' +
      '<section class="section"><h2>Что уже можно открыть</h2><div class="grid-2 grid-courses">' + courses + '</div></section>' +
      '<div class="actions"><a class="btn" href="#passport">К паспорту</a>' +
        (personal ? "" : '<button class="btn btn-ghost" type="button" data-action="start">Собрать свой план</button>') +
      '</div>'
    );
  }

  function renderPartner() {
    const people = roster();
    const current = findProfile(state.selected);
    const key = state.role + ":" + current.id;
    const sent = Boolean(state.invites[key]);
    const university = state.role === "university";
    const list = people.map(function (person) {
      const on = person.id === current.id ? " is-on" : "";
      return '<button type="button" class="person' + on + '" data-action="select" data-id="' + esc(person.id) + '">' +
        '<span class="avatar" aria-hidden="true">' + esc(initials(person.name)) + '</span>' +
        '<span><b>' + esc(person.name) + (person.id === "self" ? " · вы" : "") + '</b><small>' + esc(person.grade) + ' класс · ' + esc(person.city) + ' · ' +
        (person.verified ? "под наблюдением" : "самопроверка") + '</small></span></button>';
    }).join("");
    const action = !current.verified
      ? '<button class="btn" type="button" disabled>Для драфта нужен результат под наблюдением</button>'
      : sent
        ? '<button class="btn" type="button" disabled>' + (university ? "Приглашение в драфт отправлено" : "Когорта отмечена") + '</button>'
        : '<button class="btn" type="button" data-action="invite" data-id="' + esc(current.id) + '">' +
          (university ? "Пригласить в драфт талантов" : "Оплатить подготовку когорте") + '</button>';
    const story = university
      ? "Вуз видит не сочинение, а профиль. Победители олимпиады по финансовой безопасности получают льготу в 70 вузах. Зачисление всё равно решает человек."
      : "Банк оплачивает подготовку сильных школьников и получает семью как клиента. Ориентир из материалов миссии: 1 117 ₽ за молодёжную карту и 670 ₽ за детскую. Карта — следствие пользы, не баннер.";
    return (
      '<div class="page-head"><p class="kicker">Кабинет партнёра</p><h1>' + (university ? "Драфт для вуза" : "Когорта для банка") + '</h1>' +
        '<p>' + story + '</p>' +
        '<div class="roles">' +
          '<button type="button" class="grade' + (university ? " is-on" : "") + '" data-action="role" data-role="university">Вуз</button>' +
          '<button type="button" class="grade' + (!university ? " is-on" : "") + '" data-action="role" data-role="bank">Банк</button>' +
        '</div></div>' +
      '<div class="partner">' +
        '<div class="list">' + list + '</div>' +
        '<article class="detail">' +
          '<div class="identity"><div class="avatar">' + esc(initials(current.name)) + '</div><div>' +
            '<h2>' + esc(current.name) + '</h2>' +
            '<p class="who">' + esc(current.grade) + ' класс · ' + esc(current.city) + ' · ' + esc(current.code) + '</p>' +
            '<div class="badges">' + badgeFor(current) + '</div>' +
          '</div></div>' +
          '<p style="margin-top:16px">' + esc(current.blurb) + '</p>' +
          '<div class="skills" style="margin-top:18px">' + bars(current) + '</div>' +
          '<div class="actions">' + action + '</div>' +
          (sent ? '<p class="note">' + (university
            ? "Приглашение ушло участнику. Это не зачисление: комиссия смотрит профиль и решает сама."
            : "Семье этот участок пути бесплатный. Банк платит за когорту, а не за обещание «привести клиента».") + '</p>' : '') +
        '</article>' +
      '</div>'
    );
  }

  function renderModal() {
    if (state.modal === "login") {
      return (
        '<div class="modal-back" data-action="close"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="login-title">' +
          '<h2 id="login-title">Вход здесь не нужен</h2>' +
          '<p>Прототип не подключён к аккаунту платформы. Диагностика открывается сразу, ответы остаются только в этом браузере.</p>' +
          '<div class="modal-actions"><button class="btn" type="button" data-action="start">К диагностике</button>' +
          '<button class="btn btn-ghost" type="button" data-action="close">Закрыть</button></div></div></div>'
      );
    }
    if (state.modal === "notes") {
      return (
        '<div class="modal-back" data-action="close"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="notes-title">' +
          '<h2 id="notes-title">Заметки для команды</h2>' +
          '<p>Для разговора на сессии. Цифры со знаком «допущение» не из карточки.</p>' +
          '<dl>' +
            '<dt>Почему не только курс олимпиады</dt><dd>Спрос семей на подготовку именно к олимпиаде по финансовой безопасности материалами не подтверждён. Диагностика и проверка под наблюдением этого риска не несут.</dd>' +
            '<dt>Кто платит</dt><dd>Семья — за диагностику и курс (ориентир курса из карточки 18,6–39,8 тыс. ₽). Банк — за когорту. Вуз — за поток проверенных абитуриентов.</dd>' +
            '<dt>Выручка к 2030</dt><dd>Допущение команды: около 400 млн ₽, это примерно 6–13% достижимого объёма миссии 3,1–6,6 млрд ₽.</dd>' +
            '<dt>На что опираться</dt><dd>Уже работают конструктор олимпиад, обучение, вебинары и личный кабинет. Прокторинг и диагностика навыков — план 2027 года, в прототипе они показаны как следующий шаг.</dd>' +
            '<dt>Ограничение</dt><dd>Данные несовершеннолетних, согласие родителей, ИИ только рекомендует. Зачисление решает человек.</dd>' +
          '</dl>' +
          '<div class="modal-actions"><button class="btn" type="button" data-action="close">Понятно</button></div>' +
        '</div></div>'
      );
    }
    return "";
  }

  function render() {
    const view = state.view === "sample" ? renderPassport
      : state.view === "quiz" ? renderQuiz
      : state.view === "passport" ? renderPassport
      : state.view === "path" ? renderPath
      : state.view === "partner" ? renderPartner
      : renderHome;
    app.innerHTML = view();
    modalRoot.innerHTML = renderModal();
    header.classList.toggle("is-open", state.menu);
    menuBtn.setAttribute("aria-expanded", state.menu ? "true" : "false");
    const current = state.view === "sample" ? "passport" : state.view;
    document.querySelectorAll(".nav a").forEach(function (link) {
      const on = link.getAttribute("data-view") === current;
      link.classList.toggle("is-on", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  document.body.addEventListener("click", function (event) {
    const link = event.target.closest("a[href]");
    if (link) {
      const raw = link.getAttribute("href") || "";
      const view = raw.charAt(0) === "#" ? raw.slice(1) : (link.getAttribute("data-view") || "");
      if (view) {
        event.preventDefault();
        state.menu = false;
        if (location.hash === "#" + view) route();
        else location.hash = view;
        return;
      }
    }
    if (event.target.classList && event.target.classList.contains("modal-back")) {
      state.modal = null;
      render();
      return;
    }
    const node = event.target.closest("[data-action]");
    if (!node) return;
    const action = node.getAttribute("data-action");
    if (action === "menu") {
      state.menu = !state.menu;
      header.classList.toggle("is-open", state.menu);
      menuBtn.setAttribute("aria-expanded", state.menu ? "true" : "false");
      return;
    }
    if (action === "login") {
      state.modal = "login";
      render();
      return;
    }
    if (action === "notes") {
      state.modal = "notes";
      render();
      return;
    }
    if (action === "close") {
      state.modal = null;
      render();
      return;
    }
    if (action === "start") {
      state.modal = null;
      state.menu = false;
      start();
      return;
    }
    if (action === "grade") {
      state.draft.grade = node.getAttribute("data-grade");
      document.querySelectorAll("[data-action='grade']").forEach(function (btn) {
        btn.classList.toggle("is-on", btn.getAttribute("data-grade") === state.draft.grade);
      });
      return;
    }
    if (action === "answer") {
      choose(node.getAttribute("data-qid"), node.getAttribute("data-oid"));
      return;
    }
    if (action === "back") {
      if (timer) {
        clearTimeout(timer);
        timer = 0;
      }
      if (state.index > 0) state.index -= 1;
      save();
      render();
      return;
    }
    if (action === "copy") {
      copyCode(node.getAttribute("data-code"));
      return;
    }
    if (action === "to-partner") {
      state.selected = node.getAttribute("data-id") || "maria";
      state.role = "university";
      save();
      go("partner");
      return;
    }
    if (action === "select") {
      state.selected = node.getAttribute("data-id");
      save();
      render();
      return;
    }
    if (action === "role") {
      state.role = node.getAttribute("data-role");
      save();
      render();
      return;
    }
    if (action === "invite") {
      invite(node.getAttribute("data-id"));
    }
  });

  document.body.addEventListener("submit", function (event) {
    const form = event.target.closest("[data-form='begin']");
    if (!form) return;
    event.preventDefault();
    begin(form);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && state.modal) {
      state.modal = null;
      render();
    }
  });

  window.addEventListener("hashchange", function () {
    state.menu = false;
    route();
    window.scrollTo({ top: 0, behavior: "auto" });
  });

  load();
  if (!location.hash) location.hash = "home";
  else route();
})();
