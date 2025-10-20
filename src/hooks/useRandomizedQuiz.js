import { useState, useEffect, useMemo } from 'react';
import { randomizeAllQuestions, randomizeWithSeed } from '../utils/randomizeOptions';

/**
 * Custom hook for managing randomized quiz questions
 * @param {Array} originalQuestions - Original questions array
 * @param {Object} options - Configuration options
 * @returns {Object} - Quiz state and controls
 */
export const useRandomizedQuiz = (originalQuestions, options = {}) => {
  const {
    enableRandomization = true,
    useSeed = false,
    seed = 42,
    autoRandomizeOnMount = true
  } = options;

  const [questions, setQuestions] = useState(originalQuestions);
  const [isRandomized, setIsRandomized] = useState(false);
  const [randomizationCount, setRandomizationCount] = useState(0);

  // Memoized randomized questions
  const randomizedQuestions = useMemo(() => {
    if (!enableRandomization || !originalQuestions?.length) {
      return originalQuestions;
    }

    if (useSeed) {
      return randomizeWithSeed(originalQuestions, seed);
    } else {
      return randomizeAllQuestions(originalQuestions);
    }
  }, [originalQuestions, enableRandomization, useSeed, seed, randomizationCount]);

  // Auto-randomize on mount if enabled
  useEffect(() => {
    if (autoRandomizeOnMount && enableRandomization && originalQuestions?.length) {
      randomizeQuestions();
    }
  }, [originalQuestions, autoRandomizeOnMount, enableRandomization]);

  /**
   * Manually trigger randomization
   */
  const randomizeQuestions = () => {
    if (!enableRandomization) return;
    
    setQuestions(randomizedQuestions);
    setIsRandomized(true);
    setRandomizationCount(prev => prev + 1);
  };

  /**
   * Reset to original question order
   */
  const resetToOriginal = () => {
    setQuestions(originalQuestions);
    setIsRandomized(false);
  };

  /**
   * Toggle randomization on/off
   */
  const toggleRandomization = () => {
    if (isRandomized) {
      resetToOriginal();
    } else {
      randomizeQuestions();
    }
  };

  return {
    questions: questions || originalQuestions,
    isRandomized,
    randomizeQuestions,
    resetToOriginal,
    toggleRandomization,
    randomizationCount
  };
};
