(() => {
  const attemptKey = (id, kind) => id === "3.1" ? kind : `${id}-${kind}`;
  const isPractice = (id) => id.startsWith("P");
  const exams = Object.fromEntries(Object.entries(EXAMENES).flatMap(([id, blocks]) =>
    Object.entries(blocks).map(([kind, block]) => [
      attemptKey(id, kind),
      { ...block, isExtra: kind === "extra", label: `${isPractice(id) ? "Práctica" : kind === "extra" ? "Ejercicio" : "Examen"} ${id}` },
    ])
  ));
  const groups = {
    single: { label: "Respuesta única", help: "Marca una opción y pulsa Confirmar." },
    multi: { label: "Respuesta múltiple", help: "Marca todas las opciones correctas. Para acertar, deben coincidir todas tus selecciones." },
    fill: { label: "Rellenar términos", help: "Escribe el término o los términos en el orden de los huecos." },
    short: { label: "Teoría corta", help: "Responde con tus palabras. Incluye la justificación que pide el enunciado." },
  };
  const grades = {
    1: { label: "Bien", points: "1 punto", tone: "good" },
    0.5: { label: "Meh", points: "0,5 puntos", tone: "partial" },
    0: { label: "Mal", points: "0 puntos", tone: "bad" },
  };
  const multipleVerdicts = {
    correct: { icon: "✓", label: "Acertada" },
    incorrect: { icon: "✕", label: "Marcada por error" },
    omitted: { icon: "!", label: "Correcta que te faltó" },
    discarded: { icon: "—", label: "Descartada correctamente" },
  };
  const app = document.querySelector("#app");
  const backHome = document.querySelector("#back-home");
  const storageKey = "giac-examen-31-v1";
  const attempts = readAttempts();
  const formatter = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
  const listFormatter = new Intl.ListFormat("es");
  const letters = "ABCD";
  let mode = null;
  let screen = "home";
  let reviewIndex = 0;
  let caseOpen = false;

  function readAttempts() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return Object.fromEntries(Object.entries(exams).flatMap(([key, exam]) => {
        const entry = saved?.[key];
        const valid = entry?.answers?.length === exam.questions.length
          && Number.isInteger(entry.index) && entry.index >= 0 && entry.index < exam.questions.length;
        return valid ? [[key, entry]] : [];
      }));
    } catch {
      return {};
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(attempts));
    } catch {
      // The current attempt stays available in memory when Edge blocks storage.
    }
  }

  function shuffle(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
    return shuffled;
  }

  function newAttempt(exam) {
    const letterOrder = shuffle([0, 1, 2, 3]);
    const singleCount = exam.questions.filter(({ type }) => type === "single").length;
    const targets = Array.from({ length: singleCount }, (_, index) => letterOrder[index % 4]);
    let positions;
    do {
      positions = shuffle(targets);
    } while (positions.some((position, index) => position === positions[index + 1] && position === positions[index + 2]));
    const answers = exam.questions.map((question) => {
      let order = [];
      if (question.type === "single") {
        const correct = question.options.findIndex((option) => option.correct);
        const position = positions.shift();
        order = shuffle([0, 1, 2, 3].filter((index) => index !== correct));
        order.splice(position, 0, correct);
      } else if (question.type === "multi") {
        order = shuffle([0, 1, 2, 3]);
      }
      return { order, selected: [], text: "", confirmed: false, score: null };
    });
    return { index: 0, answers };
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);
  }

  function formatted(value) {
    return escapeHtml(value).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function questionSources(question) {
    const shortNames = {
      "Ej.3.2.pdf": "Ejercicio 3.2",
      "Ej3.1.pdf": "Ejercicio 3.1",
      "Ej3.3.docx": "Ejercicio 3.3",
      "Ej4.2.pdf": "Ejercicio 4.2",
      "guia_nacional_notificacion_gestion_ciberincidentes.pdf": "Guía nacional",
    };
    const title = shortNames[question.source.title] ?? question.source.title.replace(/\.pdf$/i, "");
    const entries = [question.page].flat();
    const label = entries.every(Number.isInteger)
      ? `${entries.length === 1 ? "pág." : "págs."} ${listFormatter.format(entries.map(String))}`
      : entries.join(" · ");
    return `<span class="source-reference">${escapeHtml(title)} · ${escapeHtml(label)}</span>`;
  }

  function status(answer) {
    return answer.score === null ? (answer.confirmed ? "Por valorar" : "Pendiente") : grades[answer.score].label;
  }

  function scoreStats(answers) {
    const stats = { done: 0, correct: 0, partial: 0, wrong: 0, points: 0 };
    for (const { score } of answers) {
      if (score === null) continue;
      stats.done++;
      stats.points += score;
      if (score === 1) stats.correct++;
      else if (score === 0.5) stats.partial++;
      else stats.wrong++;
    }
    return stats;
  }

  function show(next, focus = "#screen-title") {
    screen = next;
    backHome.hidden = next === "home";
    switch (next) {
      case "home": renderHome(); break;
      case "exam": renderExam(); break;
      case "results": renderResults(); break;
      case "review": renderReview(); break;
    }
    if (focus) {
      document.querySelector(focus)?.focus({ preventScroll: true });
      if (focus === "#screen-title") window.scrollTo(0, 0);
      else document.querySelector(focus)?.scrollIntoView({ block: "nearest" });
    }
  }

  function entryButton(key) {
    const exam = exams[key];
    const progress = attempts[key] && scoreStats(attempts[key].answers).done;
    const label = progress === exam.questions.length ? "Ver resultado"
      : attempts[key]?.answers.some((entry) => entry.confirmed || entry.text || entry.selected.length)
        ? exam.isExtra ? "Continuar ejercicio" : "Continuar examen"
        : exam.isExtra ? "Empezar ejercicio" : "Empezar examen";
    return `<button class="button ${exam.isExtra ? "secondary" : "primary"}" type="button" data-action="open" data-mode="${key}">${label}</button>`;
  }

  function practiceRows() {
    return Object.entries(EXAMENES).filter(([id]) => isPractice(id)).map(([id, { main }]) => `<li class="catalog-row" aria-label="Práctica ${id}">
      <span class="doc-id">${id}</span>
      <h3 class="catalog-description">${escapeHtml(main.title)}</h3>
      ${entryButton(attemptKey(id, "main"))}
    </li>`).join("");
  }

  function topicCards() {
    return Object.entries(EXAMENES).filter(([id]) => !isPractice(id)).map(([id, { main, extra }]) => {
      const singleCount = extra?.questions.filter((question) => question.type === "single").length;
      const multiCount = extra?.questions.filter((question) => question.type === "multi").length;
      return `<article class="featured" aria-label="Tema ${id}">
        <div class="featured-top">
          <span class="doc-id">${id}</span>
          <div class="featured-title"><h3>${escapeHtml(main.title)}</h3></div>
        </div>
        <div class="featured-actions">
          <div class="launch">
            <h4>Examen principal</h4>
            <p>${main.questions.length} preguntas de test, términos y teoría corta.</p>
            ${entryButton(attemptKey(id, "main"))}
          </div>
          ${extra ? `<div class="launch">
            <h4>${escapeHtml(extra.title)}</h4>
            <p>Ejercicio de ${extra.questions.length} preguntas · ${singleCount} de respuesta única y ${multiCount} de respuesta múltiple. Nota propia.</p>
            ${entryButton(attemptKey(id, "extra"))}
          </div>` : ""}
        </div>
      </article>`;
    }).join("");
  }

  function renderHome() {
    app.innerHTML = `
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">Gestión Inteligente de Anomalías y Ciberincidentes</p>
          <h1 id="screen-title" tabindex="-1">Exámenes de repaso</h1>
          <p>Practica por tema y repasa la explicación y la referencia de cada respuesta.</p>
        </div>
        <nav class="hero-nav" aria-label="Catálogo de exámenes">
          <a href="#temario">Temario <span>3.1 a 4.3</span></a>
          <a href="#practicas">Prácticas <span>P4 a P7</span></a>
        </nav>
      </section>
      <section class="catalog-section" id="temario">
        <h2>Temario</h2>
        <p class="catalog-intro">Cada examen principal tiene 10 preguntas de respuesta única, 10 de respuesta múltiple, 10 de rellenar términos y 10 de teoría corta.</p>
        ${topicCards()}
      </section>
      <section class="catalog-section" id="practicas">
        <h2>Prácticas</h2>
        <p class="catalog-intro">Cada práctica tiene 20 preguntas de respuesta única y 20 de respuesta múltiple.</p>
        <ul class="catalog-list">${practiceRows()}</ul>
      </section>`;
  }

  function casePanel() {
    return `<details class="case-panel" ${caseOpen ? "open" : ""}>
      <summary>Consultar los datos del ejercicio</summary>
      <div class="case-content">
        <p>SRV-APP-02 (10.20.3.15) es un servidor de producción en la DMZ que trata datos personales. El inventario indica que 198.51.100.23 pertenece a la organización.</p>
        <dl>
          <div><dt>A · Windows</dt><dd><code>4625</code>, <code>10:25:33.118420Z</code>, <code>TargetUserName=a.molina</code>, <code>Computer=SRV-APP-02.ejemplo.local</code>, <code>IpAddress=203.0.113.47</code>, <code>IpPort=51344</code>, <code>WorkstationName=-</code>.</dd></div>
          <div><dt>B · Linux</dt><dd><code>audit(1793787930.412:88214)</code>, <code>acct=a.molina</code>, <code>hostname=?</code>, <code>addr=203.0.113.47</code>, <code>exe=/usr/sbin/sshd</code>, <code>res=failed</code>.</dd></div>
          <div><dt>C · Cortafuegos</dt><dd><code>11:32:30 fw-perim-01</code>, <code>rt=1793788350000</code>, <code>src=203.0.113.47</code>, <code>spt=51344</code>, <code>dst=10.20.3.15</code>, <code>dpt=445</code>, <code>act=accept</code>, <code>cat=traffic:forward</code>.</dd></div>
          <div><dt>D · IdP</dt><dd><code>11:31:12.884+01:00</code>, <code>user.session.start</code>, <code>outcome.result=SUCCESS</code>, <code>actor.alternateId=a.molina@ejemplo.es</code>, <code>client.ipAddress=198.51.100.23</code>.</dd></div>
        </dl>
      </div>
    </details>`;
  }

  function exercisePanel(exam) {
    return exam.isExtra && mode === "extra" ? casePanel() : "";
  }

  function multipleTone(correct, selected) {
    if (correct) return selected ? "correct" : "omitted";
    return selected ? "incorrect" : "discarded";
  }

  function testOptions(question, answer, choices) {
    const multiple = question.type === "multi";
    const type = multiple ? "checkbox" : "radio";
    const showMultipleVerdict = multiple && answer.confirmed;
    return `<ol class="options">${choices.map(({ option, optionIndex, letter, selected }) => {
      const letterBadge = `<span class="option-letter" ${showMultipleVerdict ? "" : 'aria-hidden="true"'}>${letter}</span>`;
      const optionText = `<span class="option-text">${formatted(option.text)}</span>`;
      if (!answer.confirmed) {
        return `<li><label class="option">${letterBadge}<span class="option-body">${optionText}</span>
          <input type="${type}" name="choice" value="${optionIndex}" ${selected ? "checked" : ""}>
        </label></li>`;
      }
      if (showMultipleVerdict) {
        const outcome = multipleTone(option.correct, selected);
        const { icon, label } = multipleVerdicts[outcome];
        return `<li class="option multiple-option ${outcome}">
          ${letterBadge}
          <div class="option-body">
            <div class="option-marks">
              <span class="option-selection ${selected ? "is-selected" : ""}">${selected ? "Marcada" : "Sin marcar"}</span>
              <span class="option-verdict"><span aria-hidden="true">${icon}</span> ${label}</span>
            </div>
            ${optionText}
            <p class="option-reason">${formatted(option.reason)}</p>
          </div>
        </li>`;
      }
      const tone = option.correct ? "correct" : selected ? "incorrect" : "";
      const label = `${selected ? "Tu selección · " : ""}${option.correct ? "Correcta" : "Incorrecta"}`;
      return `<li class="option ${tone}">${letterBadge}<span class="option-body">${optionText}
        <span class="option-state">${label}</span></span><p class="option-reason">${formatted(option.reason)}</p></li>`;
    }).join("")}</ol>`;
  }

  function multipleFeedback(question, answer, choices) {
    const marked = [];
    const correct = [];
    const hit = [];
    const missed = [];
    const extra = [];
    for (const { option, letter, selected } of choices) {
      if (selected) marked.push(letter);
      if (option.correct) correct.push(letter);
      if (option.correct && selected) hit.push(letter);
      if (option.correct && !selected) missed.push(letter);
      if (!option.correct && selected) extra.push(letter);
    }

    const phrases = [
      hit.length && `acertaste ${listFormatter.format(hit)}`,
      missed.length && `te ${missed.length === 1 ? "faltó" : "faltaron"} ${listFormatter.format(missed)}`,
      extra.length && `marcaste ${listFormatter.format(extra)} de más`,
    ].filter(Boolean);
    const breakdown = listFormatter.format(phrases);
    const summary = answer.score === 1
      ? "Marcaste todas las opciones correctas."
      : `${breakdown.charAt(0).toUpperCase()}${breakdown.slice(1)}.`;

    return `<div class="feedback-status multiple-feedback ${grades[answer.score].tone}" id="feedback" tabindex="-1">
      <div class="multiple-feedback-heading">
        <strong>${answer.score} de 1 punto</strong>
        ${questionSources(question)}
      </div>
      <p class="multiple-summary">${summary}</p>
      <dl class="multiple-comparison">
        <div><dt>Marcaste</dt><dd>${listFormatter.format(marked)}</dd></div>
        <div><dt>Correctas</dt><dd>${listFormatter.format(correct)}</dd></div>
      </dl>
    </div>`;
  }

  function writtenFeedback(question, answer) {
    return `<div class="written-feedback">
      <div class="written-response"><h3>Tu respuesta</h3><div>${answer.text.trim() ? escapeHtml(answer.text) : "Sin respuesta"}</div></div>
      <div class="written-model" id="feedback" tabindex="-1"><h3>Respuesta de referencia</h3><p>${formatted(question.answer)}</p>
        <p class="partial-hint">${formatted(question.partial)}</p>
        <p>${questionSources(question)}</p>
      </div>
    </div>`;
  }

  function feedbackStatus(question, answer) {
    if (answer.score === null) return "";
    const grade = grades[answer.score];
    return `<div class="feedback-status ${grade.tone}" ${question.options ? 'id="feedback" tabindex="-1"' : ""}>
      <span>${grade.label} <small>· ${grade.points}</small></span>
      ${question.options ? questionSources(question) : ""}
    </div>`;
  }

  function questionBody(question, answer, review = false) {
    if (question.options) {
      const choices = answer.order.map((optionIndex, position) => ({
        option: question.options[optionIndex],
        letter: letters[position],
        optionIndex,
        selected: answer.selected.includes(optionIndex),
      }));
      const feedback = question.type === "multi" && answer.confirmed
        ? multipleFeedback(question, answer, choices)
        : feedbackStatus(question, answer);
      return feedback + testOptions(question, answer, choices);
    }
    if (!answer.confirmed) {
      return `<label class="answer-label" for="written-answer">Tu respuesta</label>
        <textarea id="written-answer" rows="${question.type === "fill" ? 2 : 5}" placeholder="${question.type === "fill" ? "Escribe el término o los términos" : "Escribe tu respuesta"}" spellcheck="true">${escapeHtml(answer.text)}</textarea>`;
    }
    const gradeButtons = review ? "" : `<div class="grade-controls" role="group" aria-label="Puntúa tu respuesta">
      <p>${answer.score === null ? "Valora tu respuesta para continuar." : "Tu valoración"}</p>
      <div class="button-row">${[1, 0.5, 0].map((score) => {
        const grade = grades[score];
        return `<button type="button" class="button grade ${grade.tone}" data-action="grade" data-score="${score}" aria-pressed="${answer.score === score}">${grade.label} <small>${grade.points}</small></button>`;
      }).join("")}</div></div>`;
    return writtenFeedback(question, answer) + feedbackStatus(question, answer) + gradeButtons;
  }

  function navigator(exam, attempt, stats) {
    const sections = Object.entries(groups).map(([type, group]) => {
      const buttons = exam.questions.map((question, index) => {
        if (question.type !== type) return "";
        const answer = attempt.answers[index];
        const tone = answer.score === null ? (answer.confirmed ? "partial" : "") : grades[answer.score].tone;
        return `<button type="button" class="number ${tone}" data-action="jump" data-index="${index}" aria-label="Pregunta ${index + 1}, ${status(answer)}" ${index === attempt.index ? 'aria-current="step"' : ""}>${index + 1}</button>`;
      }).join("");
      return buttons ? `<div class="number-group"><h3>${group.label}</h3><div class="number-grid">${buttons}</div></div>` : "";
    }).join("");
    const total = exam.questions.length;
    return `<aside class="navigator" aria-label="Navegación del examen">
      <div class="navigator-head"><h2>Progreso</h2><strong>${stats.done} de ${total}</strong></div>
      <progress value="${stats.done}" max="${total}" aria-label="Preguntas corregidas"></progress>
      ${sections}
      ${stats.done === total ? '<button type="button" class="button primary wide" data-action="results">Ver resultado</button>' : ""}
    </aside>`;
  }

  function renderExam() {
    const exam = exams[mode];
    const attempt = attempts[mode];
    const { index } = attempt;
    const question = exam.questions[index];
    const answer = attempt.answers[index];
    const stats = scoreStats(attempt.answers);
    const complete = stats.done === exam.questions.length;
    const canConfirm = !question.options || answer.selected.length > 0;
    app.innerHTML = `
      <div class="page-heading">
        <p class="eyebrow">${exam.label}</p>
        <h1 id="screen-title" tabindex="-1">${exam.title}</h1>
        ${exercisePanel(exam)}
      </div>
      <div class="exam-layout">
        <section class="question-card" aria-labelledby="question-title">
          <div class="question-meta"><span class="pill type">${groups[question.type].label}</span><span>Pregunta ${index + 1} de ${exam.questions.length}</span></div>
          <h2 id="question-title" tabindex="-1">${formatted(question.prompt)}</h2>
          <form id="question-form">
            ${answer.confirmed ? "" : `<p class="question-help">${groups[question.type].help}</p>`}
            ${questionBody(question, answer)}
            <div class="question-actions">
              <button type="button" class="button subtle" data-action="previous" ${index === 0 ? "disabled" : ""}>Anterior</button>
              ${!answer.confirmed ? `<button type="submit" class="button primary" id="confirm" ${canConfirm ? "" : "disabled"}>Confirmar</button>`
                : complete ? '<button type="button" class="button primary" data-action="results">Ver resultado</button>'
                : `<button type="button" class="button primary" data-action="next" ${answer.score === null ? "disabled" : ""}>${index === exam.questions.length - 1 ? "Ir a una pendiente" : "Siguiente pregunta"}</button>`}
            </div>
          </form>
        </section>
        ${navigator(exam, attempt, stats)}
      </div>`;
  }

  function renderResults() {
    const exam = exams[mode];
    const { answers } = attempts[mode];
    const total = answers.length;
    const stats = scoreStats(answers);
    const missed = stats.partial + stats.wrong;
    const rows = Object.entries(groups).map(([type, group]) => {
      const subset = answers.filter((_, index) => exam.questions[index].type === type);
      if (!subset.length) return "";
      const result = scoreStats(subset);
      return `<tr><th scope="row">${group.label}</th><td>${result.correct}</td><td>${result.partial}</td><td>${result.wrong}</td><td>${formatter.format(result.points)} / ${subset.length}</td></tr>`;
    }).join("");
    app.innerHTML = `
      <div class="page-heading">
        <p class="eyebrow">${exam.label} · ${exam.title}</p>
        <h1 id="screen-title" tabindex="-1">Resultado del intento</h1>
      </div>
      <section class="result-card">
        <div class="score-overview">
          <div class="score"><strong>${formatter.format(stats.points * 10 / total)}</strong><span> / 10</span><p>${formatter.format(stats.points)} de ${total} puntos</p></div>
          <dl class="score-counts">
            <div class="good"><dt>Bien</dt><dd>${stats.correct}</dd></div>
            <div class="partial"><dt>Meh</dt><dd>${stats.partial}</dd></div>
            <div class="bad"><dt>Mal</dt><dd>${stats.wrong}</dd></div>
          </dl>
        </div>
        <div class="table-wrap">
          <table><caption>Resultado por tipo de pregunta</caption><thead><tr><th scope="col">Tipo</th><th scope="col">Bien</th><th scope="col">Meh</th><th scope="col">Mal</th><th scope="col">Puntos</th></tr></thead><tbody>${rows}</tbody></table>
        </div>
        <div class="result-actions button-row">
          ${missed ? `<button class="button primary" type="button" data-action="review">Revisar fallos (${missed})</button>` : "<p>Has acertado todas las preguntas.</p>"}
          <button class="button secondary" type="button" data-action="restart">${exam.isExtra ? "Rehacer ejercicio" : "Rehacer examen"}</button>
        </div>
      </section>`;
  }

  function missedQuestions() {
    return attempts[mode].answers.flatMap(({ score }, index) => score < 1 ? [index] : []);
  }

  function renderReview() {
    const missed = missedQuestions();
    const index = missed[reviewIndex];
    const exam = exams[mode];
    const question = exam.questions[index];
    const answer = attempts[mode].answers[index];
    app.innerHTML = `
      <div class="page-heading">
        <p class="eyebrow">${exam.label} · ${exam.title}</p>
        <h1 id="screen-title" tabindex="-1">Revisar fallos</h1>
        ${exercisePanel(exam)}
      </div>
      <section class="question-card review-card" aria-labelledby="review-title">
        <div class="question-meta"><span class="pill type">${groups[question.type].label}</span><span>Fallo ${reviewIndex + 1} de ${missed.length} · Pregunta ${index + 1}</span></div>
        <h2 id="review-title" tabindex="-1">${formatted(question.prompt)}</h2>
        ${questionBody(question, answer, true)}
        <div class="question-actions button-row">
          <button class="button subtle" type="button" data-action="review-move" data-delta="-1" ${reviewIndex === 0 ? "disabled" : ""}>Fallo anterior</button>
          <button class="button secondary" type="button" data-action="results">Volver al resultado</button>
          <button class="button primary" type="button" data-action="review-move" data-delta="1" ${reviewIndex === missed.length - 1 ? "disabled" : ""}>Siguiente fallo</button>
        </div>
      </section>`;
  }

  function goTo(index) {
    attempts[mode].index = index;
    save();
    show("exam", "#question-title");
  }

  document.addEventListener("click", (event) => {
    const control = event.target.closest("[data-action]");
    if (!control || control.disabled) return;
    const { action } = control.dataset;
    if (action === "home") {
      event.preventDefault();
      show("home");
      return;
    }
    if (action === "open") {
      mode = control.dataset.mode;
      caseOpen = false;
      const exam = exams[mode];
      attempts[mode] ??= newAttempt(exam);
      save();
      show(attempts[mode].answers.every(({ score }) => score !== null) ? "results" : "exam");
      return;
    }
    const attempt = attempts[mode];
    switch (action) {
      case "jump": goTo(Number(control.dataset.index)); break;
      case "previous": goTo(attempt.index - 1); break;
      case "next":
        goTo(attempt.index < attempt.answers.length - 1 ? attempt.index + 1 : attempt.answers.findIndex(({ score }) => score === null));
        break;
      case "grade":
        attempt.answers[attempt.index].score = Number(control.dataset.score);
        save();
        show("exam", `[data-score="${control.dataset.score}"]`);
        break;
      case "results": show("results"); break;
      case "review":
        reviewIndex = 0;
        show("review");
        break;
      case "review-move":
        reviewIndex += Number(control.dataset.delta);
        show("review", "#review-title");
        break;
      case "restart":
        attempts[mode] = newAttempt(exams[mode]);
        caseOpen = false;
        save();
        show("exam");
        break;
    }
  });

  app.addEventListener("change", (event) => {
    if (screen !== "exam" || event.target.name !== "choice") return;
    const attempt = attempts[mode];
    const selected = [...app.querySelectorAll('input[name="choice"]:checked')].map((input) => Number(input.value));
    attempt.answers[attempt.index].selected = selected;
    document.querySelector("#confirm").disabled = selected.length === 0;
    save();
  });

  app.addEventListener("input", (event) => {
    if (screen !== "exam" || event.target.id !== "written-answer") return;
    const attempt = attempts[mode];
    attempt.answers[attempt.index].text = event.target.value;
    save();
  });

  app.addEventListener("toggle", (event) => {
    if (event.target.matches(".case-panel")) caseOpen = event.target.open;
  }, true);

  app.addEventListener("submit", (event) => {
    if (event.target.id !== "question-form") return;
    event.preventDefault();
    const exam = exams[mode];
    const attempt = attempts[mode];
    const question = exam.questions[attempt.index];
    const answer = attempt.answers[attempt.index];
    if (answer.confirmed || (question.options && !answer.selected.length)) return;
    answer.confirmed = true;
    if (question.options) {
      answer.score = Number(question.options.every((option, index) => option.correct === answer.selected.includes(index)));
    }
    save();
    show("exam", "#feedback");
  });

  show("home", null);
})();
