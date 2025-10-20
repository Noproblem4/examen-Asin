import React from 'react';
import { useRandomizedQuiz } from '../hooks/useRandomizedQuiz';

/**
 * Example component showing how to use the randomization functionality
 */
const QuizExample = () => {
  const sampleQuestions = [
    {
      id: 1,
      number: 1,
      title: "¿Cuál es la característica principal de IPv6?",
      options: [
        { text: "Direcciones de 32 bits", isCorrect: false },
        { text: "Direcciones de 128 bits", isCorrect: true },
        { text: "Direcciones de 64 bits", isCorrect: false },
        { text: "Direcciones de 16 bits", isCorrect: false }
      ]
    },
    {
      id: 2,
      number: 2,
      title: "¿Qué protocolo se usa para resolución de direcciones?",
      options: [
        { text: "HTTP", isCorrect: false },
        { text: "FTP", isCorrect: false },
        { text: "ARP", isCorrect: true },
        { text: "SMTP", isCorrect: false }
      ]
    }
  ];

  const {
    questions: displayQuestions,
    isRandomized,
    randomizeQuestions,
    resetToOriginal,
    toggleRandomization,
    randomizationCount
  } = useRandomizedQuiz(sampleQuestions, {
    enableRandomization: true,
    autoRandomizeOnMount: false
  });

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Ejemplo de Quiz con Opciones Randomizadas</h1>
      
      {/* Control Panel */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
        <h2 className="text-lg font-semibold mb-3">Controles de Randomización</h2>
        <div className="flex flex-wrap gap-3 items-center">
          <button 
            onClick={randomizeQuestions}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            🎲 Randomizar Opciones
          </button>
          
          <button 
            onClick={resetToOriginal}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
          >
            🔄 Orden Original
          </button>
          
          <button 
            onClick={toggleRandomization}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            🔀 Toggle
          </button>
          
          <div className="flex flex-col text-sm">
            <span className={`font-medium ${isRandomized ? 'text-green-600' : 'text-gray-600'}`}>
              Estado: {isRandomized ? '✅ Randomizado' : '📋 Original'}
            </span>
            <span className="text-gray-500">
              Randomizaciones: {randomizationCount}
            </span>
          </div>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {displayQuestions.map((question, questionIndex) => (
          <div 
            key={question.id} 
            className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm"
          >
            <h3 className="text-lg font-semibold mb-4">
              {question.number}. {question.title}
            </h3>
            
            <div className="space-y-2">
              {question.options.map((option, optionIndex) => (
                <div 
                  key={optionIndex}
                  className={`p-3 border rounded-md cursor-pointer transition-colors ${
                    option.isCorrect 
                      ? 'bg-green-50 border-green-200 text-green-800' 
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <span className="font-medium mr-2">
                    {String.fromCharCode(65 + optionIndex)}.
                  </span>
                  {option.text}
                  {option.isCorrect && <span className="ml-2 text-green-600">✓</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-800 mb-2">Instrucciones:</h3>
        <ul className="text-blue-700 text-sm space-y-1">
          <li>• <strong>Randomizar Opciones:</strong> Mezcla el orden de las opciones de respuesta</li>
          <li>• <strong>Orden Original:</strong> Restaura el orden original de las opciones</li>
          <li>• <strong>Toggle:</strong> Alterna entre randomizado y original</li>
          <li>• Las opciones correctas están marcadas en verde para demostración</li>
        </ul>
      </div>
    </div>
  );
};

export default QuizExample;
