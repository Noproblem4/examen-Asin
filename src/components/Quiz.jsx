import { useMemo, useState, useEffect } from "react";
import Timer from './Timer';

function Option({ name, idx, text, multi, checked, onChange, showFeedback, isCorrect, disabled }) {
  const inputType = multi ? "checkbox" : "radio";
  const base = "flex items-start gap-3 p-3 rounded-lg border-2";
  const color = showFeedback 
    ? (isCorrect ? "bg-green-50 border-green-400" : (checked ? "bg-red-50 border-red-400" : "border-gray-200"))
    : "border-gray-200 hover:bg-gray-50";
  
  return (
    <label className={`${base} ${color} ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
      <input type={inputType} name={name} value={idx} className="mt-1 h-5 w-5" checked={checked} onChange={() => onChange(idx)} disabled={disabled} />
      <span className="text-gray-800 select-none">{text}</span>
    </label>
  );
}

export default function Quiz({ questions, mode, examName, examTime, onFinish }) {
  const [answers, setAnswers] = useState(() => questions.map(() => []));
  const [graded, setGraded] = useState(false);
  const [current, setCurrent] = useState(0);
  const [seen, setSeen] = useState(() => questions.map(() => false));

  const score = useMemo(() => answers.reduce((acc, picked, i) => {
    const correctOptions = new Set(questions[i].options.map((o, idx) => o.correct ? idx : -1).filter(idx => idx !== -1));
    const pickedOptions = new Set(picked);
    return acc + (correctOptions.size === pickedOptions.size && [...correctOptions].every(o => pickedOptions.has(o)) ? 1 : 0);
  }, 0), [answers, questions]);

  const percent = useMemo(() => questions.length > 0 ? Math.round((score / questions.length) * 100) : 0, [score, questions.length]);
  
  const handleGrade = () => {
    if (graded) return;
    setGraded(true);
    const result = { name: examName, score, total: questions.length, percentage: percent, date: new Date().toISOString() };
    if (onFinish) onFinish(result);
  };

  const handlePick = (optionIndex) => {
    if (graded || (mode === 'practice' && seen[current])) return;

    setAnswers(prev => {
      const newAnswers = [...prev];
      const q = questions[current];
      const currentPicks = [...newAnswers[current]];
      
      if ((q.multi || 1) > 1) {
        newAnswers[current] = currentPicks.includes(optionIndex) ? currentPicks.filter(v => v !== optionIndex) : [...currentPicks, optionIndex];
      } else {
        newAnswers[current] = [optionIndex];
      }
      return newAnswers;
    });
  };

  const next = () => {
    if (mode === "practice" && !seen[current]) {
      setSeen(prev => { const arr = [...prev]; arr[current] = true; return arr; });
      return;
    }
    if (current < questions.length - 1) {
      setCurrent(i => i + 1);
    } else {
      handleGrade();
    }
  };

  const prev = () => setCurrent(i => Math.max(i - 1, 0));

  const q = questions[current];
  const showFeedback = graded || (mode === 'practice' && seen[current]);
  
  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">{examName}</h1>
          <p className="mt-1 text-gray-500">Pregunta {current + 1} de {questions.length}</p>
        </div>
        {mode === 'exam' && !graded && <Timer duration={examTime * 60} onTimeUp={handleGrade} />}
      </div>
      
      {graded && (
          <div className={`mb-6 p-4 rounded-lg text-center border-2 ${percent >= 70 ? 'bg-green-50 text-green-800 border-green-300' : 'bg-red-50 text-red-800 border-red-300'}`}>
              <h2 className="font-bold text-xl">Examen Finalizado</h2>
              <p className="text-lg mt-1">Tu puntuación: <span className="font-bold">{score} de {questions.length}</span> ({percent}%)</p>
          </div>
      )}

      <div className="space-y-6">
        <fieldset className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <legend className="font-semibold text-gray-900 text-xl leading-relaxed mb-4">{q.question}</legend>
          {q.images && q.images.length > 0 && (
            <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {q.images.map((img, idx) => <img key={idx} src={img.src} alt={img.alt || ""} className="max-w-full h-auto mx-auto rounded-md border border-gray-200" />)}
            </div>
          )}
          <div className="space-y-3">
            {q.options.map((opt, oi) => (
              <Option key={oi} name={`q${current}`} idx={oi} text={opt.text} multi={(q.multi || 1) > 1} checked={answers[current].includes(oi)} onChange={() => handlePick(oi)} showFeedback={showFeedback} isCorrect={opt.correct} disabled={showFeedback} />
            ))}
          </div>
        </fieldset>
        
        <div className="flex items-center justify-between">
          <button onClick={prev} disabled={current === 0} className="px-5 py-2 rounded-md font-semibold border bg-white disabled:opacity-50 disabled:cursor-not-allowed">Anterior</button>
          <button onClick={next} disabled={graded && current === questions.length - 1} className="px-5 py-2 rounded-md font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed">
            {mode === 'practice' && !seen[current] ? 'Revisar' : (current === questions.length - 1 ? 'Finalizar y Calificar' : 'Siguiente')}
          </button>
        </div>
      </div>
    </div>
  );
}