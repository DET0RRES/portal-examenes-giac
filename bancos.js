const EXAMENES = { "3.1": EXAMEN_31 };

function registrarTema(id, title, principal, ejercicio) {
  const apuntes = { title: `${id}.pdf` };
  const fuente = (reference) => reference
    ? { title: reference.split("/").at(-1) }
    : apuntes;

  function preguntas(bloque) {
    return Object.entries(bloque).flatMap(([type, rows]) => rows.map(([ref, prompt, solution, detail, ...otherOptions]) => {
      const { document, page } = ref && typeof ref === "object" && !Array.isArray(ref) ? ref : { page: ref };
      const question = { type, page, prompt, source: fuente(document) };
      if (type === "single" || type === "multi") {
        question.options = [detail, ...otherOptions].map(([text, reason], index) => ({
          text, reason, correct: solution.includes("ABCD"[index]),
        }));
      } else {
        question.answer = solution;
        question.partial = detail;
      }
      return question;
    }));
  }

  EXAMENES[id] = { main: { title, source: apuntes, questions: preguntas(principal) } };
  if (ejercicio) {
    EXAMENES[id].extra = {
      title: ejercicio.title,
      source: apuntes,
      questions: preguntas(ejercicio.questions),
    };
  }
}
