import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Timer } from '@/components/student/Timer';
import { Loader } from '@/components/common/Loader';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { attemptService } from '@/services/attemptService';
import { Clock, AlertCircle, ChevronLeft, ChevronRight, CheckCircle, Send } from 'lucide-react';
import { toast } from 'sonner';

export const AttemptExam = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    startExamAttempt();
  }, [examId]);

  const startExamAttempt = async () => {
    setLoading(true);
    try {
      const attemptData = await attemptService.startAttempt(examId);
      setAttempt(attemptData);
      setTimeRemaining(attemptData.time_remaining_seconds);
      
      // Initialize answers object
      const initialAnswers = {};
      attemptData.questions.forEach(q => {
        initialAnswers[q.id] = null;
      });
      setAnswers(initialAnswers);
      
      toast.success('Exam started! Good luck!');
    } catch (error) {
      console.error('Error starting exam:', error);
      toast.error('Failed to start exam');
      navigate('/student/exams');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
    
    // Auto-save answer
    attemptService.saveAnswer(attempt.id, questionId, answer).catch(err => {
      console.error('Error saving answer:', err);
    });
  };

  const handleTimeUp = () => {
    toast.warning('Time is up! Submitting exam...');
    handleSubmitExam(true);
  };

  const handleSubmitExam = async (autoSubmit = false) => {
    setSubmitting(true);
    try {
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({
        question_id: questionId,
        student_answer: answer
      }));
      
      const result = await attemptService.submitAttempt(attempt.id, answerArray);
      
      if (autoSubmit) {
        toast.success('Exam auto-submitted successfully!');
      } else {
        toast.success('Exam submitted successfully!');
      }
      
      // Navigate to results
      setTimeout(() => {
        navigate(`/student/results`);
      }, 1000);
    } catch (error) {
      console.error('Error submitting exam:', error);
      toast.error('Failed to submit exam');
      setSubmitting(false);
    }
  };

  const goToQuestion = (index) => {
    setCurrentQuestionIndex(index);
  };

  const goToPrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const goToNext = () => {
    if (currentQuestionIndex < attempt.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <Loader />
        </div>
      </Layout>
    );
  }

  if (!attempt) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Failed to load exam</p>
        </div>
      </Layout>
    );
  }

  const currentQuestion = attempt.questions[currentQuestionIndex];
  const answeredCount = Object.values(answers).filter(a => a !== null && a !== '').length;
  const progress = (answeredCount / attempt.questions.length) * 100;

  return (
    <Layout>
      <div className="space-y-6" data-testid="exam-attempt-page">
        {/* Header */}
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-1" data-testid="exam-title">
                  {attempt.exam_title}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {attempt.exam_description}
                </p>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Questions</p>
                  <p className="text-2xl font-bold">
                    {answeredCount}/{attempt.questions.length}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Time Left</p>
                  <Timer
                    initialSeconds={timeRemaining}
                    onTimeUp={handleTimeUp}
                    data-testid="exam-timer"
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" data-testid="exam-progress" />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Panel */}
          <div className="lg:col-span-3 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Question {currentQuestionIndex + 1} of {attempt.questions.length}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {currentQuestion.question_type}
                    </Badge>
                    <Badge variant="outline">
                      {currentQuestion.marks} marks
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Question Text */}
                <div className="text-lg" data-testid={`question-${currentQuestion.id}`}>
                  {currentQuestion.question_text}
                </div>

                {/* Answer Options */}
                {currentQuestion.question_type === 'mcq' ? (
                  <RadioGroup
                    value={answers[currentQuestion.id] || ''}
                    onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
                    data-testid="mcq-options"
                  >
                    <div className="space-y-3">
                      {currentQuestion.options?.map((option, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                        >
                          <RadioGroupItem
                            value={option}
                            id={`option-${index}`}
                            data-testid={`option-${index}`}
                          />
                          <Label
                            htmlFor={`option-${index}`}
                            className="flex-1 cursor-pointer"
                          >
                            {option}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                ) : (
                  <Textarea
                    placeholder="Type your answer here..."
                    value={answers[currentQuestion.id] || ''}
                    onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                    rows={8}
                    data-testid="descriptive-answer"
                  />
                )}

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={goToPrevious}
                    disabled={currentQuestionIndex === 0}
                    data-testid="previous-question-btn"
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                  
                  {currentQuestionIndex === attempt.questions.length - 1 ? (
                    <Button
                      onClick={() => setShowSubmitDialog(true)}
                      disabled={submitting}
                      data-testid="submit-exam-btn"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Submit Exam
                    </Button>
                  ) : (
                    <Button
                      onClick={goToNext}
                      data-testid="next-question-btn"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Warning Box */}
            {attempt.negative_marking_enabled && (
              <Card className="border-yellow-500/20 bg-yellow-500/5">
                <CardContent className="pt-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Negative Marking Enabled</p>
                      <p className="text-sm text-muted-foreground">
                        Wrong answers will result in negative marks. Answer carefully!
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Question Navigator */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-base">Question Navigator</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-2">
                  {attempt.questions.map((q, index) => {
                    const isAnswered = answers[q.id] !== null && answers[q.id] !== '';
                    const isCurrent = index === currentQuestionIndex;
                    
                    return (
                      <Button
                        key={q.id}
                        variant={isCurrent ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => goToQuestion(index)}
                        className={`h-10 ${isAnswered && !isCurrent ? 'border-green-500 bg-green-500/10' : ''}`}
                        data-testid={`nav-question-${index + 1}`}
                      >
                        {isAnswered && <CheckCircle className="h-3 w-3 mr-1" />}
                        {index + 1}
                      </Button>
                    );
                  })}
                </div>
                
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-green-500 bg-green-500/10 rounded"></div>
                    <span className="text-muted-foreground">Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 rounded"></div>
                    <span className="text-muted-foreground">Not Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-primary rounded"></div>
                    <span className="text-muted-foreground">Current</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      <ConfirmDialog
        open={showSubmitDialog}
        onClose={() => setShowSubmitDialog(false)}
        onConfirm={() => handleSubmitExam(false)}
        title="Submit Exam?"
        description={`You have answered ${answeredCount} out of ${attempt.questions.length} questions. Are you sure you want to submit?`}
        confirmText="Submit"
      />
    </Layout>
  );
};
