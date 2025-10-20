/**
 * Utility functions to randomize quiz options in React
 */

/**
 * Shuffles an array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} - Shuffled array
 */
export const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Randomizes options for a single question
 * @param {Object} question - Question object with options array
 * @returns {Object} - Question with randomized options
 */
export const randomizeQuestionOptions = (question) => {
  if (!question.options || question.options.length < 2) {
    return question;
  }

  const shuffledOptions = shuffleArray(question.options);
  
  return {
    ...question,
    options: shuffledOptions
  };
};

/**
 * Randomizes options for all questions in a quiz
 * @param {Array} questions - Array of question objects
 * @returns {Array} - Array of questions with randomized options
 */
export const randomizeAllQuestions = (questions) => {
  return questions.map(question => randomizeQuestionOptions(question));
};

/**
 * Randomizes options for questions with a specific seed for reproducible results
 * @param {Array} questions - Array of question objects
 * @param {number} seed - Random seed for reproducible shuffling
 * @returns {Array} - Array of questions with randomized options
 */
export const randomizeWithSeed = (questions, seed = 42) => {
  let seedValue = seed;
  const seededRandom = () => {
    seedValue = (seedValue * 9301 + 49297) % 233280;
    return seedValue / 233280;
  };

  const shuffleWithSeed = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(seededRandom() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  return questions.map(question => {
    if (!question.options || question.options.length < 2) {
      return question;
    }

    return {
      ...question,
      options: shuffleWithSeed(question.options)
    };
  });
};
