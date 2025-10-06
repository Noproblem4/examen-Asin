import { useMemo, useState, useEffect } from "react";

function Option({
  name,
  idx,
  text,
  multi,
  checked,
  onChange,
  showFeedback,
  isCorrect,
}) {
  const inputType = multi ? "checkbox" : "radio";
  const base = "flex items-start gap-2 p-2 rounded border";
  const color = showFeedback
    ? isCorrect
      ? "bg-green-50 border-green-200"
      : checked
      ? "bg-red-50 border-red-200"
      : "border-gray-200"
    : "border-gray-200 hover:bg-gray-50";
  return (
    <label className={`${base} ${color} cursor-pointer`}>
      <input
        type={inputType}
        name={name}
        value={idx}
        className="mt-1"
        checked={checked}
        onChange={() => onChange(idx)}
      />
      <span className="text-gray-800">{text}</span>
    </label>
  );
}

export default function Quiz({ questions, mode = "practice" }) {
  const [answers, setAnswers] = useState(() =>
    questions.map((q) =>
      q.type === "match"
        ? { assignments: (q.categories || []).map(() => []) }
        : []
    )
  );
  const [graded, setGraded] = useState(false);
  const [current, setCurrent] = useState(0);
  // "seen" marca preguntas que ya se calificaron al pasar a la siguiente
  const [seen, setSeen] = useState(() => questions.map(() => false));

  const correctMap = useMemo(
    () =>
      questions.map((q) =>
        q.type === "match"
          ? null
          : q.options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0)
      ),
    [questions]
  );

  const score = useMemo(
    () =>
      answers.reduce((acc, picked, i) => {
        const q = questions[i];
        if (q.type === "match") {
          const expected = q.categories.map((c) => new Set(c.items));
          const got = picked.assignments.map((arr) => new Set(arr));
          const ok =
            expected.length === got.length &&
            expected.every(
              (setExp, idx) =>
                setExp.size === got[idx].size &&
                [...setExp].every((x) => got[idx].has(x))
            );
          return acc + (ok ? 1 : 0);
        } else {
          const correctIdx = correctMap[i];
          const ok =
            picked.length === correctIdx.length &&
            picked.every((v) => correctIdx.includes(v));
          return acc + (ok ? 1 : 0);
        }

        // DnD helpers for match questions
        const onDragStartItem = (e, item) => {
          e.dataTransfer.setData("text/plain", item);
          e.dataTransfer.effectAllowed = "move";
        };
        const onDropToPool = (e, qi) => {
          const item = e.dataTransfer.getData("text/plain");
          if (!item) return;
          // remove from any category to return to pool
          setAnswers((prev) => {
            const copy = prev.map((a) =>
              Array.isArray(a)
                ? [...a]
                : { assignments: a.assignments.map((x) => [...x]) }
            );
            copy[qi].assignments = copy[qi].assignments.map((arr) =>
              arr.filter((x) => x !== item)
            );
            return copy;
          });
        };
        const onDropToCategory = (e, qi, ci) => {
          const item = e.dataTransfer.getData("text/plain");
          if (!item) return;
          assignToCategory(qi, ci, item);
        };
      }, 0),
    [answers, correctMap, questions]
  );
  const percent = useMemo(
    () => Math.round((score / questions.length) * 100),
    [score, questions.length]
  );
  const allSeen = useMemo(() => seen.every(Boolean), [seen]);

  const handlePick = (qi, idx) => {
    setAnswers((prev) => {
      const copy = prev.map((a) =>
        Array.isArray(a)
          ? [...a]
          : { assignments: a.assignments.map((x) => [...x]) }
      );
      const q = questions[qi];
      if (q.type === "match") {
        const multi = true;
        // For match, idx is not used. We won't call this for match.
        return copy;
      } else {
        const multi = (q.multi || 1) > 1;
        if (multi) {
          const has = copy[qi].includes(idx);
          copy[qi] = has
            ? copy[qi].filter((v) => v !== idx)
            : [...copy[qi], idx];
        } else {
          copy[qi] = [idx];
        }
      }
      return copy;
    });
  };

  const assignToCategory = (qi, catIdx, item) => {
    setAnswers((prev) => {
      const copy = prev.map((a) =>
        Array.isArray(a)
          ? [...a]
          : { assignments: a.assignments.map((x) => [...x]) }
      );
      const q = questions[qi];
      if (q.type !== "match") return copy;
      // Remove from any other category first
      copy[qi].assignments = copy[qi].assignments.map((arr) =>
        arr.filter((x) => x !== item)
      );
      // Add to target if not already present
      if (!copy[qi].assignments[catIdx].includes(item))
        copy[qi].assignments[catIdx].push(item);
      return copy;
    });
  };

  const removeFromCategory = (qi, catIdx, item) => {
    setAnswers((prev) => {
      const copy = prev.map((a) =>
        Array.isArray(a)
          ? [...a]
          : { assignments: a.assignments.map((x) => [...x]) }
      );
      if (!copy[qi]?.assignments?.[catIdx]) return copy;
      copy[qi].assignments[catIdx] = copy[qi].assignments[catIdx].filter(
        (x) => x !== item
      );
      return copy;
    });
  };

  const next = () => {
    if (mode === "practice") {
      // Primer click: muestra corrección; segundo click: avanzar
      const alreadySeen = seen[current];
      if (!alreadySeen) {
        setSeen((prev) => {
          if (prev[current]) return prev;
          const arr = [...prev];
          arr[current] = true;
          return arr;
        });
        return;
      }
    }
    setCurrent((i) => Math.min(i + 1, questions.length - 1));
  };

  const prev = () => setCurrent((i) => Math.max(i - 1, 0));

  const reset = () => {
    setAnswers(
      questions.map((q) =>
        q.type === "match"
          ? { assignments: (q.categories || []).map(() => []) }
          : []
      )
    );
    setGraded(false);
    setCurrent(0);
    setSeen(questions.map(() => false));
  };

  // Keyboard navigation: ArrowLeft/ArrowRight
  // Avoid interfering when typing in inputs or editable regions
  useEffect(() => {
    const handler = (e) => {
      const ae = document.activeElement;
      const isFormEl =
        ae &&
        (ae.tagName === "INPUT" ||
          ae.tagName === "TEXTAREA" ||
          ae.tagName === "SELECT" ||
          ae.isContentEditable);
      if (isFormEl) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [next, prev, current, mode, seen]);

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Quiz interactivo{" "}
              {graded && (
                <span className="text-base font-normal text-gray-600">
                  — Puntuación: {score}/{questions.length}
                </span>
              )}
            </h1>
            <div className="mt-2 text-sm text-gray-600">
              Pregunta {current + 1} de {questions.length}
            </div>
            {mode === "exam" && graded && (
              <div
                className={`mt-3 px-3 py-2 rounded text-sm border ${
                  percent >= 90
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {percent >= 90
                  ? "Felicidades, sobreviviste a Asin 🎉"
                  : "Nos vemos en Redes 1. Sigue practicando 💪"}{" "}
                ( {percent}% )
              </div>
            )}
            {mode === "practice" && allSeen && !graded && (
              <div className="mt-3 px-3 py-2 rounded text-sm border bg-blue-50 text-blue-800 border-blue-200">
                Has terminado la práctica. ¿Estás listo para el examen?
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setGraded(true)}
              className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
            >
              Calificar todo
            </button>
            <button
              onClick={reset}
              className="px-4 py-2 rounded-md bg-gray-200 text-gray-800 hover:bg-gray-300"
            >
              Reiniciar
            </button>
          </div>
        </div>

        {(() => {
          const qi = current;
          const q = questions[qi];
          const isMatch = q.type === "match";
          const isMulti = !isMatch && (q.multi || 1) > 1;
          const correctIdx = isMatch ? null : correctMap[qi];
          const picked = answers[qi];
          const correctText = isMatch
            ? ""
            : correctIdx
                .map((i) => q.options[i]?.text)
                .filter(Boolean)
                .join("; ");
          const showFeedback = graded || (mode === "practice" && seen[qi]);
          const isCorrect = isMatch
            ? (() => {
                const expected = q.categories.map((c) => new Set(c.items));
                const got = picked.assignments.map((arr) => new Set(arr));
                return (
                  expected.length === got.length &&
                  expected.every(
                    (setExp, idx) =>
                      setExp.size === got[idx].size &&
                      [...setExp].every((x) => got[idx].has(x))
                  )
                );
              })()
            : picked.length === correctIdx.length &&
              picked.every((v) => correctIdx.includes(v));
          return (
            <div className="space-y-4">
              <fieldset className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
                <legend className="font-medium text-gray-800">
                  {q.question}{" "}
                  {isMulti ? (
                    <span className="text-sm text-gray-500">
                      (selecciona {q.multi})
                    </span>
                  ) : null}
                </legend>
                {q.images && q.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img.src}
                        alt={img.alt || ""}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="max-h-64 w-full object-contain rounded border border-gray-200 bg-white"
                      />
                    ))}
                  </div>
                )}
                {!isMatch && (
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, oi) => (
                      <Option
                        key={oi}
                        name={`q${qi}`}
                        idx={oi}
                        text={opt.text}
                        multi={isMulti}
                        checked={answers[qi].includes(oi)}
                        onChange={(i) => handlePick(qi, i)}
                        showFeedback={showFeedback}
                        isCorrect={opt.correct}
                      />
                    ))}
                  </div>
                )}

                {isMatch && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Pool */}
                    <div className="md:col-span-3">
                      <div className="text-sm font-medium text-gray-700 mb-2">
                        Opciones (arrastra y suelta)
                      </div>
                      <div
                        className="flex flex-wrap gap-2 min-h-12 p-2 rounded border border-dashed border-gray-300"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => onDropToPool(e, qi)}
                      >
                        {q.categories &&
                          (() => {
                            const all = q.categories.flatMap((c) => c.items);
                            const assigned = new Set(picked.assignments.flat());
                            const pool = all.filter((x) => !assigned.has(x));
                            return pool.map((item, idx) => (
                              <div
                                key={idx}
                                draggable
                                onDragStart={(e) => onDragStartItem(e, item)}
                                className="cursor-move select-none flex items-center gap-2 border border-gray-300 rounded px-2 py-1 bg-white shadow-sm"
                                title="Arrastra a una categoría"
                              >
                                <span className="text-sm text-gray-800">
                                  {item}
                                </span>
                                <div className="hidden md:flex gap-1">
                                  {q.categories.map((c, ci) => (
                                    <button
                                      key={ci}
                                      onClick={() =>
                                        assignToCategory(qi, ci, item)
                                      }
                                      className="text-xs px-2 py-0.5 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                                    >
                                      {c.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ));
                          })()}
                      </div>
                    </div>
                    {/* Categories */}
                    {q.categories?.map((c, ci) => (
                      <div
                        key={ci}
                        className="border border-gray-200 rounded p-3 bg-gray-50"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => onDropToCategory(e, qi, ci)}
                      >
                        <div className="font-medium text-gray-800 mb-2">
                          {c.name}
                        </div>
                        <div className="space-y-2 min-h-10">
                          {picked.assignments[ci].length === 0 && (
                            <div className="text-xs text-gray-500">
                              Suelta aquí
                            </div>
                          )}
                          {picked.assignments[ci].map((item, ii) => (
                            <div
                              key={ii}
                              draggable
                              onDragStart={(e) => onDragStartItem(e, item)}
                              className="cursor-move flex items-center justify-between rounded border border-gray-300 bg-white px-2 py-1"
                              title="Arrastra de regreso a Opciones para quitar"
                            >
                              <span className="text-sm text-gray-800">
                                {item}
                              </span>
                              <button
                                onClick={() => removeFromCategory(qi, ci, item)}
                                className="text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
                              >
                                Quitar
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {showFeedback && !isMatch && (
                  <div
                    className={`mt-3 px-3 py-2 rounded text-sm ${
                      isCorrect
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {isCorrect
                      ? "Correcto"
                      : `Incorrecto (respuestas correctas: ${correctText})`}
                  </div>
                )}

                {showFeedback && isMatch && (
                  <div
                    className={`mt-3 px-3 py-2 rounded text-sm ${
                      isCorrect
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {isCorrect
                      ? "Correcto"
                      : "Incorrecto. Revisa las coincidencias esperadas."}
                  </div>
                )}

                {q.explanation && (
                  <div className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">
                    {q.explanation}
                  </div>
                )}
              </fieldset>

              <div className="flex items-center justify-between">
                <button
                  onClick={prev}
                  disabled={current === 0}
                  className={`px-4 py-2 rounded-md border ${
                    current === 0
                      ? "text-gray-400 border-gray-200 cursor-not-allowed"
                      : "text-gray-800 border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  Anterior
                </button>
                <button
                  onClick={next}
                  disabled={current === questions.length - 1}
                  className={`px-4 py-2 rounded-md ${
                    current === questions.length - 1
                      ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  {mode === "practice" && !seen[current]
                    ? "Mostrar corrección"
                    : current === questions.length - 1
                    ? "Última"
                    : "Siguiente"}
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
