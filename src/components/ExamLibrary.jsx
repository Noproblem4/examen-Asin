import { useState, useEffect } from 'react';
import { parseQuestionsFromHtml } from '../utils/parseHtml.js';

export default function ExamLibrary({ onStartQuiz, mode, setMode, examTime, setExamTime }) {
  const [savedExams, setSavedExams] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const storedExams = JSON.parse(localStorage.getItem('savedExams')) || {};
      setSavedExams(storedExams);
    } catch {
      setSavedExams({});
    }
  }, []);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        if (ext === 'html') {
          const parsed = parseQuestionsFromHtml(e.target.result) || [];
          const valid = parsed.filter(q => q && q.question && Array.isArray(q.options));
          if (valid.length === 0) { setError('El archivo HTML no contiene preguntas válidas.'); return; }
          const minimized = valid.map(q => ({
            question: String(q.question).trim(),
            options: q.options.map(o => ({ text: String(o.text || '').trim(), correct: !!o.correct })),
            ...(q.multi && Number(q.multi) > 1 ? { multi: Number(q.multi) } : {}),
            ...(Array.isArray(q.images) && q.images.length > 0 ? {
              images: q.images.slice(0, 3).map(img => ({
                src: String(img.src || '').trim(),
                ...(img.alt ? { alt: String(img.alt).trim() } : {})
              }))
            } : {})
          }));
          const examName = file.name.replace(/\.(html|htm)$/i, '');
          const newExams = { ...savedExams, [examName]: minimized };
          try {
            localStorage.setItem('savedExams', JSON.stringify(newExams));
            setSavedExams(newExams);
            setError('');
          } catch (err) {
            if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
              setError('El examen es demasiado grande para guardarse en el navegador. Divide el archivo o reduce el contenido.');
            } else {
              setError('No se pudo guardar el examen.');
            }
          }
        } else {
          const json = JSON.parse(e.target.result);
          if (Array.isArray(json) && json.every(q => q.question && Array.isArray(q.options))) {
            const minimized = json.map(q => ({
              question: String(q.question).trim(),
              options: q.options.map(o => ({ text: String(o.text || '').trim(), correct: !!o.correct })),
              ...(q.multi && Number(q.multi) > 1 ? { multi: Number(q.multi) } : {}),
              ...(Array.isArray(q.images) && q.images.length > 0 ? {
                images: q.images.slice(0, 3).map(img => ({
                  src: String(img.src || '').trim(),
                  ...(img.alt ? { alt: String(img.alt).trim() } : {})
                }))
              } : {})
            }));
            const examName = file.name.replace(/\.json$/i, '');
            const newExams = { ...savedExams, [examName]: minimized };
            try {
              localStorage.setItem('savedExams', JSON.stringify(newExams));
              setSavedExams(newExams);
              setError('');
            } catch (err) {
              if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
                setError('El examen es demasiado grande para guardarse en el navegador. Divide el archivo o reduce el contenido.');
              } else {
                setError('No se pudo guardar el examen.');
              }
            }
          } else {
            setError('El archivo JSON no tiene el formato de preguntas esperado.');
          }
        }
      } catch (err) {
        setError('Error al procesar el archivo JSON.');
      }
    };
    reader.onerror = () => setError('No se pudo leer el archivo.');
    reader.readAsText(file);
    event.target.value = null; // Permite subir el mismo archivo de nuevo
  };

  const deleteExam = (examName) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el examen "${examName}"?`)) {
      const newExams = { ...savedExams };
      delete newExams[examName];
      localStorage.setItem('savedExams', JSON.stringify(newExams));
      setSavedExams(newExams);
    }
  };

  return (
    <div className="space-y-8">
      <div className="p-6 bg-white shadow-md rounded-lg">
        <h2 className="text-xl font-bold mb-4">1. Elige un Examen</h2>
        {Object.keys(savedExams).length === 0 ? (
          <p className="text-gray-500">No hay exámenes guardados. ¡Sube uno para empezar!</p>
        ) : (
          <ul className="space-y-3">
            {Object.keys(savedExams).map(name => (
              <li key={name} className="flex items-center justify-between p-3 bg-gray-50 rounded-md hover:bg-gray-100">
                <span className="font-medium text-gray-800">{name}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => onStartQuiz(savedExams[name], name)} className="px-4 py-1.5 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700">
                    Iniciar
                  </button>
                  <button onClick={() => deleteExam(name)} className="px-3 py-1.5 text-sm font-semibold text-red-600 rounded-md hover:bg-red-100">
                    Borrar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="p-6 bg-white shadow-md rounded-lg">
        <h2 className="text-xl font-bold mb-2">2. Sube un Nuevo Examen</h2>
        <label htmlFor="json-upload" className="block text-sm text-gray-600 mb-2">
          Elige un archivo JSON o HTML para añadirlo a tu biblioteca.
        </label>
        <input id="json-upload" type="file" accept=".json,.html" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"/>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      <div className="p-6 bg-white shadow-md rounded-lg">
        <h2 className="text-xl font-bold mb-4">3. Configura la Partida</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Modo de Juego</label>
            <div className="flex gap-2">
              <button onClick={() => setMode('practice')} className={`px-4 py-2 rounded-md border text-sm ${mode === 'practice' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-800'}`}>Práctica</button>
              <button onClick={() => setMode('exam')} className={`px-4 py-2 rounded-md border text-sm ${mode === 'exam' ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-gray-800'}`}>Examen</button>
            </div>
          </div>
          {mode === 'exam' && (
            <div>
              <label htmlFor="exam-time" className="block text-sm font-medium text-gray-700 mb-1">Duración (minutos)</label>
              <input id="exam-time" type="number" value={examTime} onChange={(e) => setExamTime(Number(e.target.value))} min="1" className="w-24 border border-gray-300 rounded-md px-2 py-1.5"/>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}