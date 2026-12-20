(() => {
  const letters = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳'];
  const byId = id => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const scrollToNode = (node, block = 'start') => node.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block
  });
  const chapters = window.ARAKHIN_SUMMARY;

  // תחנה 2: הערך לפי גיל ומין (ויקרא כז, ג-ז)
  const ages = [['פחות מחודש', null, null], ['מחודש עד חמש', 5, 3], ['מחמש עד עשרים', 20, 10], ['מעשרים עד שישים', 50, 30], ['מעל שישים', 15, 10]];
  const sexes = ['זכר', 'נקבה'];
  const valueBody = byId('value-table').tBodies[0];
  for (const [label, ...values] of ages) {
    const row = el('tr');
    const head = el('th', '', label);
    head.scope = 'row';
    row.append(head, ...values.map(value => el('td', '', value === null ? 'אין ערך' : value)));
    valueBody.append(row);
  }
  const chosen = name => Number(document.querySelector(`[name="${name}"]:checked`).value);
  function showValue() {
    const sex = chosen('value-sex');
    const age = chosen('value-age');
    const amount = ages[age][sex + 1];
    byId('value-who').textContent = `${sexes[sex]}, ${ages[age][0]}`;
    byId('value-amount').textContent = amount ?? 'אין';
    byId('value-unit').textContent = amount === null ? 'ערך' : 'שקלים';
    valueBody.querySelectorAll('td').forEach((cell, index) => cell.classList.toggle('is-active', index === age * 2 + sex));
  }
  const addOptions = (target, name, options, checked) => options.forEach((option, index) => {
    const label = el('label');
    const input = el('input');
    input.type = 'radio';
    input.name = name;
    input.value = index;
    input.checked = index === checked;
    input.addEventListener('change', showValue);
    label.append(input, el('span', '', option));
    target.append(label);
  });
  addOptions(byId('value-sex'), 'value-sex', sexes, 0);
  addOptions(byId('value-age'), 'value-age', ages.map(([label]) => label), 3);
  showValue();

  window.ARAKHIN_VERSES.forEach((group, index) => {
    const section = el('section', 'verse-group');
    const heading = el('div', 'verse-group-heading');
    const title = el('h3', '', group.title);
    title.id = `verses-${index}`;
    section.setAttribute('aria-labelledby', title.id);
    heading.append(title, el('p', '', group.subtitle));
    const list = el('div', 'passage-list');
    for (const passage of group.passages) {
      const details = el('details', 'passage');
      const summary = el('summary');
      summary.append(el('strong', '', passage.label), el('span', '', 'לקריאת הפסוקים'));
      const content = el('div', 'passage-body');
      passage.parts.forEach((part, partIndex) => {
        if (partIndex) content.append(el('hr', 'verse-gap'));
        for (const verse of part) {
          const line = el('p', 'verse');
          line.append(el('span', 'verse-number', verse.number), verse.text);
          content.append(line);
        }
      });
      const link = el('a', 'verse-source-link', 'לפרק המלא בספריא');
      link.href = passage.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      content.append(link);
      details.append(summary, content);
      list.append(details);
    }
    section.append(heading, list);
    byId('verse-groups').append(section);
  });

  // תחנה 4: מבנה הפרקים ולימוד המשניות
  const groups = [
    { key: 'person', title: 'ערך האדם', range: 'פרקים א׳–ו׳', chapters: [1, 2, 3, 4, 5, 6] },
    { key: 'field', title: 'הקדש השדה', range: 'פרקים ז׳–ח׳ (חלק ראשון)', chapters: [7, 8] },
    { key: 'herem', title: 'חרמים', range: 'פרק ח׳ (חלק שני)', chapters: [8] },
    { key: 'sale', title: 'מכירה וגאולה', range: 'פרק ט׳', chapters: [9] }
  ];
  const chapterButtons = [];
  groups.forEach((group, index) => {
    const item = el('li', `structure-group ar-group--${group.key}`);
    const list = el('div', 'structure-chapters');
    for (const number of group.chapters) {
      const button = el('button', 'structure-chapter');
      button.type = 'button';
      button.dataset.chapter = number;
      button.append(el('span', '', letters[number - 1]), el('small', '', chapters[number - 1].title));
      if (number === 8) button.append(el('em', '', group.key === 'field' ? 'חלק ראשון' : 'חלק שני'));
      button.addEventListener('click', () => { selectChapter(number); scrollToNode(byId('structure-study')); });
      chapterButtons.push(button);
      list.append(button);
    }
    item.append(el('span', 'structure-group-index', `נושא ${index + 1}`), el('h3', '', group.title), el('p', 'structure-range', group.range), list);
    byId('structure-groups').append(item);
  });
  chapters.forEach(chapter => {
    const row = el('button', 'structure-row');
    row.type = 'button';
    row.dataset.chapter = chapter.number;
    const copy = el('span', 'structure-row-copy');
    copy.append(el('strong', '', chapter.title), el('small', '', `פרק ${letters[chapter.number - 1]} · ${chapter.subtitle}`));
    const arrow = el('span', 'structure-row-arrow', '←');
    arrow.setAttribute('aria-hidden', 'true');
    row.append(copy, arrow);
    row.addEventListener('click', () => {
      selectChapter(chapter.number);
      if (matchMedia('(max-width: 900px)').matches) scrollToNode(document.querySelector('.structure-study-panel'));
    });
    chapterButtons.push(row);
    byId('structure-rows').append(row);
  });
  function selectChapter(number) {
    const chapter = chapters[number - 1];
    const mishnayot = window.ARAKHIN_MISHNAH[number - 1];
    for (const button of chapterButtons) {
      const active = Number(button.dataset.chapter) === number;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    byId('structure-detail-location').textContent = `פרק ${letters[number - 1]} · ${chapter.subtitle}`;
    byId('structure-detail-title').textContent = chapter.title;
    byId('structure-detail-copy').textContent = chapter.intro;
    byId('structure-mishnah-title').textContent = `לימוד משניות פרק ${letters[number - 1]}`;
    byId('structure-mishnah-count').textContent = `${mishnayot.length} משניות`;
    byId('structure-mishnah-list').replaceChildren(...mishnayot.map((text, index) => {
      const unit = el('article', 'structure-mishnah-unit');
      unit.append(el('h4', '', `משנה ${letters[index]}`), el('p', '', text));
      return unit;
    }));
  }
  selectChapter(1);

  // תחנה 6: הגבולות שבמשנה ערכין ב, א-ו
  for (const [topic, least, most] of [
    ['תשלום ערכין', 'סלע אחד', '50 סלעים'],
    ['פתח לאישה שטעתה במניינה', '7 ימים', '17 ימים'],
    ['הסגר נגעים', 'שבוע', '3 שבועות'],
    ['חודשים מעוברים בשנה', '4', '8'],
    ['אכילת שתי הלחם', '2 ימים', '3 ימים'],
    ['אכילת לחם הפנים', '9 ימים', '11 יום'],
    ['מילת קטן', '8 ימים', '12 יום'],
    ['תקיעות במקדש ביום', '21', '48'],
    ['נבלים', '2', '6'],
    ['חלילים', '2', '12'],
    ['לוויים על הדוכן', '12', 'עד לעולם']
  ]) {
    const row = el('tr');
    const head = el('th', '', topic);
    head.scope = 'row';
    row.append(head, el('td', '', least), el('td', '', most));
    byId('limits-body').append(row);
  }

  // תחנה 7: רצף הסוגיות בפרק ג, סוגיות 13-29
  const path = [
    ['כוחה של הלשון', [
      ['על מה נחתם גזר הדין במדבר?', 'אם כך במי שהוציא דיבה על עצים ואבנים, מה במי שמוציא שם רע על חברו?', 'טו, א'],
      ['עשרה ניסיונות במדבר', 'היכן ניסו ישראל את הקדוש ברוך הוא?', 'טו, א'],
      ['חומרת לשון הרע', 'הלשון מוקפת שתי חומות, אחת של עצם ואחת של בשר.', 'טו, ב'],
      ['האם יש תקנה?', 'מה יעשה מי שכבר סיפר, ומה יעשה אדם כדי שלא יגיע לכך?', 'טו, ב'],
      ['כנגד שלוש עבירות', 'לשון הרע פוגעת בשלושה: במספר, במקבל ובמי שנאמרה עליו.', 'טו, ב'],
      ['״מות וחיים ביד לשון״', 'במה דומה הלשון ליד, ובמה לחץ?', 'טו, ב']]],
    ['היכן עובר הגבול?', [
      ['מה נחשב לשון הרע?', 'אותן מילים יכולות להיות מידע תמים או לשון הרע.', 'טו, ב'],
      ['גם שבח עלול להזיק', 'אורח שמשבח את מארחו ברחוב עלול להביא עליו צרה.', 'טז, א']]],
    ['הנגעים', [
      ['על שבעה דברים נגעים באים', 'ובהם לשון הרע, גסות הרוח וצרות העין.', 'טז, א'],
      ['מדוע המצורע יושב לבדו?', 'הוא הבדיל בין איש לרעהו, ולכן הוא יושב בדד.', 'טז, ב']]],
    ['איך מדברים נכון?', [
      ['מצוות תוכחה', 'חייבים להוכיח, אבל לא לבייש.', 'טז, ב'],
      ['תוכחה או ענווה?', 'האם לפעמים עדיף לשתוק?', 'טז, ב'],
      ['עד היכן תוכחה?', 'עד הכאה, עד קללה או עד נזיפה.', 'טז, ב']]],
    ['עוד שאלות של דרך ארץ', [
      ['החלפת אכסניה', 'עד היכן לא יחליף אדם את מקום אירוחו?', 'טז, ב'],
      ['החלפת אומנות', 'מניין שלא ישנה אדם מאומנותו ומאומנות אבותיו?', 'טז, ב'],
      ['עד היכן תכלית ייסורים?', 'אפילו מי שהושיט יד לכיסו ליטול שלוש מטבעות, ועלו בידו שתיים.', 'טז, ב'],
      ['דור ומנהיגו', 'הדור לפי הפרנס, או הפרנס לפי הדור?', 'יז, א']]]
  ];
  // אגדה בפרקים האחרים: סוגיות 16, 17, 23, 24, 26, 35 בפרק ב; 8, 29, 30 בפרק ט
  const otherChapters = [
    ['פרק ב׳: המקדש, השירה והחורבן', [
      ['ספרי חיים וספרי מתים פתוחים', 'מלאכי השרת שואלים: מפני מה אין ישראל אומרים שירה בראש השנה וביום הכיפורים?', 'י, ב'],
      ['הקול הערב שאבד וחזר', 'ציפו את האבוב שבמקדש בזהב, וקולו לא היה ערב. הסירו את הציפוי, והקול חזר כשהיה.', 'י, ב'],
      ['עבודה שבשמחה ובטוב לבב', 'איזו היא? זו שירה.', 'יא, א'],
      ['מגלגלין זכות ליום זכאי', 'הלוויים עמדו על דוכנם ושרו, ולא הספיקו לסיים את הפסוק עד שנכבש הבית.', 'יא, ב'],
      ['שבע נימין, שמונה ועשר', 'הכינור של המקדש, של ימות המשיח ושל העולם הבא.', 'יג, ב']]],
    ['פרק ט׳: הארץ, הגלות והשיבה', [
      ['״כמה קשה אבקה של שביעית״', 'אדם סוחר בפירות שביעית ומידרדר צעד אחר צעד: מוכר את מיטלטליו, את שדותיו ואת ביתו, ולבסוף את עצמו.', 'ל, ב'],
      ['ביטול יצר עבודה זרה', 'בימי עזרא ביקשו רחמים וביטלו אותו. ומדוע נקרא כאן יהושע בשם ״ישוע״?', 'לב, ב'],
      ['ירמיהו החזיר את השבטים', 'ויאשיהו מלך עליהם.', 'לג, א']]]
  ];
  const addSteps = (target, steps) => steps.forEach(([title, items]) => {
    const step = el('li');
    const cards = el('div', 'speech-cards');
    for (const [name, copy, daf] of items) {
      const card = el('article');
      card.append(el('h5', '', name), el('p', '', copy), el('span', '', daf));
      cards.append(card);
    }
    step.append(el('h4', '', title), cards);
    target.append(step);
  });
  addSteps(byId('speech-path'), path);
  addSteps(byId('other-aggadah'), otherChapters);

  // תחנה 8: ההלכות שאושרו כמקור עיקרי בכל פרק
  const books = [
    ['ספר הפלאה', [['values', 'הלכות ערכים וחרמים, פרקים א׳–ח׳', 'עיקר פרקים א׳–ח׳ במסכת']]],
    ['ספר זרעים', [['jubilee', 'הלכות שמיטה ויובל, פרקים י״א–י״ג', 'פרק ט׳ במסכת: שדות, בתי ערי חומה וערי הלוויים'], ['count', 'הלכות שמיטה ויובל, פרק י׳', 'חלק מפרק ב׳ במסכת: מניין השמיטות והיובלות']]],
    ['ספר עבודה', [['vessels', 'הלכות כלי המקדש והעובדין בו, פרקים ג׳ ו־ז׳', 'חלק מפרק ב׳ במסכת'], ['daily', 'הלכות תמידין ומוספין, פרקים ה׳, ו׳ ו־ח׳', 'חלק מפרק ב׳ במסכת']]],
    ['ספר מדע', [['traits', 'הלכות דעות, פרקים ו׳–ז׳', 'חלק מפרק ג׳ במסכת']]],
    ['ספר משפטים', [['debts', 'הלכות מלווה ולווה, פרקים י״א–י״ב', 'חלק מפרק ו׳ במסכת']]]
  ];
  const links = {
    1: ['values'], 2: ['values', 'count', 'vessels', 'daily'], 3: ['values', 'traits'], 4: ['values'], 5: ['values'],
    6: ['values', 'debts'], 7: ['values'], 8: ['values'], 9: ['jubilee']
  };
  const partial = new Set(['count', 'vessels', 'daily', 'traits', 'debts']);
  const grid = byId('rambam-grid');
  const svg = byId('rambam-lines');
  const targets = {};
  const names = {};
  for (const [book, laws] of books) {
    byId('rambam-laws').append(el('div', 'temple-map-book-label', book));
    for (const [key, title, note] of laws) {
      const target = el('div', `temple-map-target${partial.has(key) ? ' temple-map-target--partial' : ''}`);
      target.append(el('strong', '', title), el('small', '', note));
      targets[key] = target;
      names[key] = `${title} (${book})`;
      byId('rambam-laws').append(target);
    }
  }
  let active = null;
  const sources = chapters.map(chapter => {
    const button = el('button', 'temple-chapter');
    button.type = 'button';
    const copy = el('span');
    copy.append(el('strong', '', chapter.title), el('small', '', chapter.subtitle));
    button.append(el('b', '', letters[chapter.number - 1]), copy);
    button.addEventListener('click', () => {
      active = active === chapter.number ? null : chapter.number;
      mark();
      if (active && innerWidth <= 800) scrollToNode(targets[links[active][0]], 'center');
    });
    byId('rambam-chapters').append(button);
    return button;
  });
  function mark() {
    sources.forEach((button, index) => {
      button.classList.toggle('is-active', index + 1 === active);
      button.setAttribute('aria-pressed', String(index + 1 === active));
    });
    for (const key of Object.keys(targets)) targets[key].classList.toggle('is-active', Boolean(active) && links[active].includes(key));
    svg.querySelectorAll('path').forEach(line => line.classList.toggle('is-active', Number(line.dataset.chapter) === active));
    byId('rambam-explanation').textContent = active
      ? `פרק ${letters[active - 1]} · ${chapters[active - 1].title} ← ${links[active].map(key => names[key]).join(' · ')}`
      : 'בחרו פרק כדי להאיר את הקשר בינו לבין ההלכות ברמב״ם.';
  }
  function draw() {
    svg.replaceChildren();
    if (innerWidth > 800) {
      const box = grid.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      sources.forEach((button, index) => links[index + 1].forEach(key => {
        const from = button.getBoundingClientRect();
        const to = targets[key].getBoundingClientRect();
        const x1 = from.left - box.left;
        const y1 = from.top - box.top + from.height / 2;
        const x2 = to.right - box.left;
        const y2 = to.top - box.top + to.height / 2;
        const middle = (x1 + x2) / 2;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`);
        line.setAttribute('class', `temple-connection${partial.has(key) ? ' temple-connection--partial' : ''}`);
        line.dataset.chapter = index + 1;
        svg.append(line);
      }));
    }
    mark();
  }
  new ResizeObserver(draw).observe(grid);
})();
