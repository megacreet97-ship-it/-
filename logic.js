(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.PathLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const SKILLS = [
    { id: "fin", name: "Финансовая грамотность", hint: "деньги, кредит, цена решения" },
    { id: "cyber", name: "Защита от мошенников", hint: "звонки, ссылки, коды из СМС" },
    { id: "law", name: "Право и ответственность", hint: "где кончается помощь и начинается схема" },
    { id: "info", name: "Работа с информацией", hint: "проверить источник и не отдать решение машине" },
  ];

  const QUESTIONS = [
    {
      id: "q1",
      title: "Звонок бабушке",
      text: "Бабушке звонят «из банка» и просят назвать код из СМС, чтобы отменить подозрительный перевод. Она уже держит трубку и ждёт подсказки.",
      good: "Банк не просит код из СМС. Код — это подтверждение перевода, а не его отмена. Верный ход: положить трубку и перезвонить по номеру, который знаешь сам.",
      tip: "Код из СМС нельзя диктовать и нельзя пересылать в чат. Даже если голос звучит знакомо: мошенники как раз на это рассчитывают.",
      options: [
        { id: "a", label: "Продиктовать код. Так перевод точно отменят.", scores: { fin: 0, cyber: 0, law: 0, info: 0 } },
        { id: "b", label: "Положить трубку и перезвонить бабушке по номеру, который ты знаешь.", scores: { fin: 1, cyber: 2, law: 1, info: 2 } },
        { id: "c", label: "Переслать код в чат «поддержки банка» в мессенджере.", scores: { fin: 0, cyber: 0, law: 0, info: 1 } },
      ],
    },
    {
      id: "q2",
      title: "Лёгкие пять тысяч",
      text: "Одноклассник предлагает 5 000 ₽: на твою карту придёт перевод, ты отправишь его дальше и оставишь себе комиссию. «Все так подрабатывают».",
      good: "Принять чужие деньги и отправить их дальше — роль дропа. Это не подработка, а участие в схеме. Отказ здесь и есть правильное решение.",
      tip: "Размер суммы ничего не меняет. Карта, через которую гоняют чужие деньги, подставляет и тебя, и семью.",
      options: [
        { id: "a", label: "Согласиться. Деньги небольшие, а карте ничего не будет.", scores: { fin: 0, cyber: 0, law: 0, info: 0 } },
        { id: "b", label: "Отказаться. Так устроены схемы с дропами, и ответственность реальная.", scores: { fin: 2, cyber: 1, law: 2, info: 1 } },
        { id: "c", label: "Согласиться один раз, если перевод придёт от знакомого имени.", scores: { fin: 0, cyber: 0, law: 0, info: 0 } },
      ],
    },
    {
      id: "q3",
      title: "Сайт про стипендию",
      text: "В личные сообщения пришла ссылка на сайт «госуслуги-поддержка.ru». Там просят логин и пароль, чтобы «подтвердить стипендию до пятницы».",
      good: "Похожий адрес — частый признак фишинга. Пароль вводят только на официальном сайте, который открываешь сам, а не по присланной ссылке.",
      tip: "Ссылку из сообщения не открывают «чтобы проверить», и тем более не передают родителям вместе с просьбой ввести пароль.",
      options: [
        { id: "a", label: "Ввести логин и пароль: адрес похож на настоящий, а срок горит.", scores: { fin: 0, cyber: 0, law: 0, info: 0 } },
        { id: "b", label: "Не вводить пароль и открыть официальный сайт самостоятельно.", scores: { fin: 0, cyber: 2, law: 1, info: 2 } },
        { id: "c", label: "Переслать ссылку родителям и попросить, чтобы пароль ввели они.", scores: { fin: 0, cyber: 0, law: 0, info: 1 } },
      ],
    },
    {
      id: "q4",
      title: "Бюджет или кредит",
      text: "На разборе олимпиадного кейса спрашивают: семье предлагают платный вуз в кредит. Чем здесь отличается бюджетное место?",
      good: "Бюджетное место экономит сотни тысяч рублей. Льготных образовательных кредитов стало сильно меньше: в материалах миссии — 5,3 тысячи против 18,1 тысячи годом ранее. Цену решения нужно считать, а не верить рекламе.",
      tip: "«Кредит всегда выручит» и «родители разберутся» — это отказ считать. На олимпиаде как раз проверяют, умеешь ли ты оценить цену решения.",
      options: [
        { id: "a", label: "Кредит почти всегда выгоднее: банк сам всё посчитает.", scores: { fin: 0, cyber: 0, law: 0, info: 0 } },
        { id: "b", label: "Посчитать. Бюджетное место экономит сотни тысяч, а льготный кредит теперь редкость.", scores: { fin: 2, cyber: 0, law: 1, info: 2 } },
        { id: "c", label: "Не считать. Это решают родители, школьнику достаточно оценок.", scores: { fin: 0, cyber: 0, law: 0, info: 0 } },
      ],
    },
    {
      id: "q5",
      title: "Письмо, которое написал ИИ",
      text: "До квалификационного этапа нужно мотивационное письмо. Нейросеть за минуту пишет гладкий текст «про финансовую безопасность и мечту».",
      good: "ИИ может набросать черновик, но текст, по которому тебя оценивают, должен быть твоим. Иначе паспорт ничего не доказывает: такой текст сегодня собирает каждый.",
      tip: "Чужой или купленный текст не показывает тебя. Приёмная комиссия как раз перестаёт верить словам, которые легко сгенерировать.",
      options: [
        { id: "a", label: "Отправить текст как есть. Так сейчас делают все.", scores: { fin: 0, cyber: 0, law: 0, info: 0 } },
        { id: "b", label: "Оставить свои примеры и факты. ИИ — только черновик, решение твоё.", scores: { fin: 1, cyber: 0, law: 2, info: 2 } },
        { id: "c", label: "Купить готовое письмо у того, кто «уже проходил».", scores: { fin: 0, cyber: 0, law: 0, info: 0 } },
      ],
    },
  ];

  const SAMPLES = [
    {
      id: "maria",
      name: "Мария Соколова",
      grade: "10",
      city: "Кострома",
      verified: true,
      code: "PS-10428",
      answers: { q1: "b", q2: "b", q3: "b", q4: "b", q5: "b" },
    },
    {
      id: "artem",
      name: "Артём Ли",
      grade: "11",
      city: "Владивосток",
      verified: true,
      code: "PS-22814",
      answers: { q1: "c", q2: "b", q3: "c", q4: "b", q5: "b" },
    },
    {
      id: "amina",
      name: "Амина Юсупова",
      grade: "9",
      city: "Казань",
      verified: true,
      code: "PS-33091",
      answers: { q1: "b", q2: "b", q3: "b", q4: "b", q5: "b" },
    },
  ];

  function skillMax() {
    const max = {};
    SKILLS.forEach(function (skill) {
      max[skill.id] = QUESTIONS.reduce(function (sum, question) {
        const best = Math.max.apply(null, question.options.map(function (option) {
          return option.scores[skill.id] || 0;
        }));
        return sum + best;
      }, 0);
    });
    return max;
  }

  function bestOption(question) {
    return question.options.reduce(function (best, option) {
      const bestSum = SKILLS.reduce(function (sum, skill) { return sum + (best.scores[skill.id] || 0); }, 0);
      const optionSum = SKILLS.reduce(function (sum, skill) { return sum + (option.scores[skill.id] || 0); }, 0);
      return optionSum > bestSum ? option : best;
    });
  }

  function blurb(levelId, top, low, even) {
    const open = {
      strong: "Кейсы разбираешь спокойно: видишь схему и не отдаёшь решение незнакомцу или нейросети.",
      steady: "Опора уже есть. Часть решений точная, часть ещё наугад — как раз это закрывает короткий план.",
      start: "Пока решения часто берутся «как все». Это честный старт: схемы мошенников рассчитаны именно на это.",
    };
    if (even) {
      return open[levelId] + " По четырём навыкам уровень один, поэтому план идёт по всему профилю, без перекоса.";
    }
    return open[levelId] + " Сильнее всего проявляется «" + top.name.toLowerCase() + "». Ближайший фокус — «" + low.name.toLowerCase() + "».";
  }

  function planFor(lowId, even) {
    const focus = {
      fin: "Посчитать на своих цифрах: сколько семья уже тратит на подготовку и чем бюджетное место отличается от кредита.",
      cyber: "Разобрать три схемы руками: звонок «из банка», фишинговый сайт и просьба принять чужой перевод.",
      law: "Выписать границу: где кончается помощь другу и начинается роль дропа. Коротко, своими словами.",
      info: "Взять текст, который собрал ИИ, и переписать его своими примерами. Сверить каждый факт.",
    };
    const focusText = even
      ? "Профиль ровный. Разобрать одну схему до конца: звонок «из банка», фишинговый сайт или чужой перевод."
      : (focus[lowId] || focus.info);
    return [
      { week: "1", title: "Те же кейсы, но с разбором", text: "Пять ситуаций, как в диагностике. После каждой — почему ответ верный или нет." },
      { week: "2", title: even ? "Один кейс глубже" : "Слабое место", text: focusText },
      { week: "3", title: "Задания прошлых лет", text: "Один пробный тур олимпиады по финансовой безопасности. Не ради оценки, а чтобы увидеть формат." },
      { week: "4", title: "Курс, который уже есть", text: "Короткий курс платформы по сильной стороне: довести её до объяснения своими словами." },
      { week: "5", title: "Свой текст", text: "Черновик мотивационного письма без готовых фраз. Нейросеть можно спросить, финальный текст остаётся твоим." },
      { week: "6", title: "Разговор по паспорту", text: "Собрать, что уже видно по делам, и решить, идёшь ли на пригласительный этап." },
    ];
  }

  function coursesFor(topId) {
    const catalog = [
      { id: "fin", title: "Основы финансовой грамотности", note: "Уже есть на платформе" },
      { id: "cyber", title: "Как защититься от мошенников", note: "Уже есть на платформе" },
      { id: "info", title: "Что такое ИИ: путеводитель по инструментам", note: "Уже есть на платформе" },
      { id: "law", title: "Кейсы: дроп, фишинг, ответственность", note: "Собрать из заданий олимпиады прошлых лет" },
    ];
    return catalog.slice().sort(function (a, b) {
      if (a.id === topId) return -1;
      if (b.id === topId) return 1;
      return 0;
    });
  }

  function buildProfile(input) {
    const name = String(input.name || "").trim() || "Участник";
    const grade = ["9", "10", "11"].indexOf(String(input.grade)) >= 0 ? String(input.grade) : "10";
    const city = String(input.city || "").trim() || "Россия";
    const answers = input.answers || {};
    const max = skillMax();
    const raw = {};
    SKILLS.forEach(function (skill) { raw[skill.id] = 0; });
    const review = QUESTIONS.map(function (question) {
      const chosen = question.options.find(function (option) { return option.id === answers[question.id]; });
      const best = bestOption(question);
      if (chosen) {
        SKILLS.forEach(function (skill) {
          raw[skill.id] += chosen.scores[skill.id] || 0;
        });
      }
      return {
        id: question.id,
        title: question.title,
        answered: Boolean(chosen),
        ok: Boolean(chosen) && chosen.id === best.id,
        text: chosen && chosen.id === best.id ? question.good : question.tip,
      };
    });
    const scores = {};
    SKILLS.forEach(function (skill) {
      const ratio = max[skill.id] ? raw[skill.id] / max[skill.id] : 0;
      scores[skill.id] = Math.round(ratio * 10);
    });
    const ranked = SKILLS.slice().sort(function (a, b) { return scores[b.id] - scores[a.id]; });
    const top = ranked[0];
    const low = ranked[ranked.length - 1];
    const even = scores[top.id] === scores[low.id];
    const avg = SKILLS.reduce(function (sum, skill) { return sum + scores[skill.id]; }, 0) / SKILLS.length;
    const level = avg >= 8
      ? { id: "strong", title: "Сильный профиль" }
      : avg >= 5
        ? { id: "steady", title: "Есть опора" }
        : { id: "start", title: "Старт" };
    return {
      id: input.id || "self",
      name: name,
      grade: grade,
      city: city,
      verified: Boolean(input.verified),
      code: input.code || makeCode(name + "|" + grade + "|" + city),
      scores: scores,
      avg: Math.round(avg * 10) / 10,
      level: level,
      top: top.id,
      low: low.id,
      blurb: blurb(level.id, top, low, even),
      review: review,
      plan: planFor(low.id, even),
      courses: coursesFor(top.id),
    };
  }

  function makeCode(seed) {
    let n = 7;
    const text = String(seed || "участник").trim().toLowerCase();
    for (let i = 0; i < text.length; i += 1) {
      n = (n * 33 + text.charCodeAt(i)) % 90000;
    }
    return "PS-" + String(10000 + n);
  }

  return {
    SKILLS: SKILLS,
    QUESTIONS: QUESTIONS,
    SAMPLES: SAMPLES,
    buildProfile: buildProfile,
    makeCode: makeCode,
  };
});
