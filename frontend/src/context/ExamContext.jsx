import React, { createContext, useContext, useState } from 'react';

const ExamContext = createContext(null);

export const useExam = () => {
  const context = useContext(ExamContext);
  if (!context) {
    throw new Error('useExam must be used within ExamProvider');
  }
  return context;
};

export const ExamProvider = ({ children }) => {
  const [currentAttempt, setCurrentAttempt] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(null);

  const startExam = (attemptData) => {
    setCurrentAttempt(attemptData);
    setAnswers({});
    setTimeRemaining(attemptData.time_remaining_seconds);
  };

  const saveAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const clearExam = () => {
    setCurrentAttempt(null);
    setAnswers({});
    setTimeRemaining(null);
  };

  const value = {
    currentAttempt,
    answers,
    timeRemaining,
    setTimeRemaining,
    startExam,
    saveAnswer,
    clearExam
  };

  return <ExamContext.Provider value={value}>{children}</ExamContext.Provider>;
};
