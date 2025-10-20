import React from 'react';
import { useRandomizedQuiz } from '../hooks/useRandomizedQuiz';

/**
 * RandomizedQuiz Component
 * Displays quiz questions with randomized options
 */
const RandomizedQuiz = ({ 
  questions = [], 
  onAnswerSelect, 
  selectedAnswers = {},
  showControls = true 
}) => {
  const {
    questions: displayQuestions,
    isRandomized,
    randomizeQuestions,
    resetToOriginal,
    toggleRandomization
  } = useRandomizedQuiz(questions, {
    enableRandomization: true,
    autoRandomizeOnMount: true
  });

  const handleOptionClick = (questionId, optionIndex, option) => {
    if (onAnswerSelect) {
      onAnswerSelect(questionId, optionIndex, option);
    }
  };

  return (
    <div className="randomized-quiz">
      {/* Control Panel */}
      {showControls && (
        <div className="quiz-controls" style={{ 
          marginBottom: '20px', 
          padding: '15px', 
          backgroundColor: '#f5f5f5', 
          borderRadius: '8px',
          display: 'flex',
          gap: '10px',
          alignItems: 'center'
        }}>
          <button 
            onClick={randomizeQuestions}
            style={{
              padding: '8px 16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🎲 Randomizar Opciones
          </button>
          
          <button 
            onClick={resetToOriginal}
            style={{
              padding: '8px 16px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            🔄 Orden Original
          </button>
          
          <span style={{ 
            fontSize: '14px', 
            color: isRandomized ? '#28a745' : '#6c757d',
            fontWeight: 'bold'
          }}>
            {isRandomized ? '✅ Opciones Randomizadas' : '📋 Orden Original'}
          </span>
        </div>
      )}

      {/* Questions */}
      <div className="questions-container">
        {displayQuestions.map((question, questionIndex) => (
          <div 
            key={question.id || questionIndex} 
            className="question-block"
            style={{
              marginBottom: '30px',
              padding: '20px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              backgroundColor: 'white'
            }}
          >
            {/* Question Title */}
            <div className="question-title" style={{
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: '15px',
              color: '#333'
            }}>
              <strong>{question.number}. {question.title}</strong>
            </div>

            {/* Question Image (if exists) */}
            {question.image && (
              <div className="question-image" style={{ marginBottom: '15px' }}>
                <img 
                  src={question.image} 
                  alt={`Pregunta ${question.number}`}
                  style={{ maxWidth: '100%', height: 'auto' }}
                />
              </div>
            )}

            {/* Options */}
            <ul className="question-options" style={{
              listStyle: 'none',
              padding: 0,
              margin: 0
            }}>
              {question.options?.map((option, optionIndex) => {
                const isSelected = selectedAnswers[question.id] === optionIndex;
                const isCorrect = option.isCorrect || option.className?.includes('correct_answer');
                
                return (
                  <li 
                    key={optionIndex}
                    className={`option ${isCorrect ? 'correct_answer' : ''} ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleOptionClick(question.id, optionIndex, option)}
                    style={{
                      padding: '12px 16px',
                      margin: '8px 0',
                      border: '2px solid #e9ecef',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#e3f2fd' : 'white',
                      borderColor: isSelected ? '#2196f3' : '#e9ecef',
                      transition: 'all 0.2s ease',
                      ':hover': {
                        backgroundColor: '#f8f9fa',
                        borderColor: '#adb5bd'
                      }
                    }}
                  >
                    {option.text || option}
                  </li>
                );
              })}
            </ul>

            {/* Explanation (if exists) */}
            {question.explanation && (
              <div className="question-explanation" style={{
                marginTop: '15px',
                padding: '15px',
                backgroundColor: '#d4edda',
                border: '1px solid #c3e6cb',
                borderRadius: '6px',
                fontSize: '14px'
              }}>
                <strong>Explique: </strong>{question.explanation}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default RandomizedQuiz;
