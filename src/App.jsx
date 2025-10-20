import { useState, useEffect } from 'react';
import Quiz from './components/Quiz';
import ExamLibrary from './components/ExamLibrary';
import Results from './components/Results';
import './index.css';

export default function App() {
  const [questions, setQuestions] = useState(null);
  const [examName, setExamName] = useState('');
  const [mode, setMode] = useState('practice');
  const [examTime, setExamTime] = useState(30); // Tiempo en minutos
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('quizHistory')) || []);
  const [view, setView] = useState('library'); // Vistas: 'library', 'quiz', 'results'

  const handleStartQuiz = (selectedQuestions, selectedName) => {
    setQuestions(selectedQuestions);
    setExamName(selectedName);
    setView('quiz');
  };

  const handleFinishQuiz = (result) => {
    const newHistory = [...history, result];
    setHistory(newHistory);
    localStorage.setItem('quizHistory', JSON.stringify(newHistory));
    // Se mantiene en la vista del quiz para que el usuario pueda revisar.
    // El usuario puede navegar a 'results' desde la barra de navegación.
  };

  const navigateToLibrary = () => {
    setQuestions(null);
    setExamName('');
    setView('library');
  };

  return (
    <div>
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">QuizApp Pro</h1>
          <div className="flex items-center gap-2">
            {view !== 'library' && (
              <button onClick={navigateToLibrary} className="px-3 py-1.5 rounded border text-sm bg-gray-100 text-gray-700 hover:bg-gray-200">
                ‹ Volver a Exámenes
              </button>
            )}
            {history.length > 0 && (
              <button onClick={() => setView(view === 'results' ? (questions ? 'quiz' : 'library') : 'results')} className={`px-3 py-1.5 rounded border text-sm ${view === 'results' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-800'}`}>
                {view === 'results' ? 'Ocultar Resultados' : 'Ver Resultados'}
              </button>
            )}
          </div>
        </div>
      </header>
      
      <main className="max-w-5xl mx-auto px-4 py-8">
        {view === 'library' && (
          <ExamLibrary 
            onStartQuiz={handleStartQuiz} 
            mode={mode}
            setMode={setMode}
            examTime={examTime}
            setExamTime={setExamTime}
          />
        )}
        {view === 'quiz' && questions && (
          <Quiz 
            key={`${examName}-${mode}`} 
            questions={questions} 
            mode={mode} 
            examName={examName} 
            examTime={examTime}
            onFinish={handleFinishQuiz} 
          />
        )}
        {view === 'results' && <Results history={history} />}
      </main>
    </div>
  );
}