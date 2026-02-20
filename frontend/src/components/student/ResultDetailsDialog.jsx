import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Loader } from '@/components/common/Loader';
import { resultService } from '@/services/resultService';
import { CheckCircle, XCircle, Award, Clock, TrendingUp } from 'lucide-react';

export const ResultDetailsDialog = ({ attemptId, open, onClose }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && attemptId) {
      loadResult();
    }
  }, [open, attemptId]);

  const loadResult = async () => {
    setLoading(true);
    try {
      const data = await resultService.getResultByAttemptId(attemptId);
      setResult(data);
    } catch (error) {
      console.error('Error loading result:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getAnswerStatus = (answer) => {
    if (answer.is_correct === true) return 'correct';
    if (answer.is_correct === false) return 'incorrect';
    return 'pending'; // For descriptive questions
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Exam Result Details</DialogTitle>
        </DialogHeader>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader />
          </div>
        ) : !result ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Failed to load result details</p>
          </div>
        ) : (
          <ScrollArea className="max-h-[calc(90vh-8rem)] pr-4">
            <div className="space-y-6">
              {/* Exam Info */}
              <div>
                <h3 className="text-lg font-semibold mb-2">{result.exam_title}</h3>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{result.exam_subject}</Badge>
                  <Badge
                    variant="outline"
                    className={result.pass_status === 'pass' ? 'border-green-500 text-green-500' : 'border-red-500 text-red-500'}
                  >
                    {result.pass_status === 'pass' ? 'Passed' : 'Failed'}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* Score Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Score</p>
                    </div>
                    <p className="text-2xl font-bold">
                      {result.marks_obtained}/{result.total_marks}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Percentage</p>
                    </div>
                    <p className="text-2xl font-bold">{result.percentage}%</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Grade</p>
                    </div>
                    <p className="text-2xl font-bold">{result.grade}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">Time Taken</p>
                    </div>
                    <p className="text-xl font-bold">{formatTime(result.time_taken_seconds)}</p>
                  </CardContent>
                </Card>
              </div>

              <Separator />

              {/* Answers Review */}
              <div>
                <h3 className="font-semibold text-lg mb-4">Answer Review</h3>
                <div className="space-y-4">
                  {result.answers?.map((answer, index) => {
                    const status = getAnswerStatus(answer);
                    return (
                      <Card key={answer.question_id} className={
                        status === 'correct' ? 'border-green-500/20 bg-green-500/5' :
                        status === 'incorrect' ? 'border-red-500/20 bg-red-500/5' : ''
                      }>
                        <CardContent className="pt-4">
                          <div className="space-y-3">
                            {/* Question Header */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="font-medium">Question {index + 1}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {answer.question_type}
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">
                                    {answer.marks} marks
                                  </span>
                                </div>
                                <p className="text-sm">{answer.question_text}</p>
                              </div>
                              <div className="flex flex-col items-end gap-1">
                                {status === 'correct' && (
                                  <CheckCircle className="h-5 w-5 text-green-500" />
                                )}
                                {status === 'incorrect' && (
                                  <XCircle className="h-5 w-5 text-red-500" />
                                )}
                                <span className={`text-sm font-medium ${
                                  status === 'correct' ? 'text-green-500' :
                                  status === 'incorrect' ? 'text-red-500' :
                                  'text-yellow-500'
                                }`}>
                                  {answer.marks_obtained !== null ? `${answer.marks_obtained}/${answer.marks}` : 'Pending'}
                                </span>
                              </div>
                            </div>

                            {/* MCQ Options */}
                            {answer.question_type === 'mcq' && answer.options && (
                              <div className="space-y-2 pl-4">
                                {answer.options.map((option, optIndex) => {
                                  const isCorrect = option === answer.correct_answer;
                                  const isSelected = option === answer.student_answer;
                                  return (
                                    <div
                                      key={optIndex}
                                      className={`p-2 rounded border ${
                                        isCorrect ? 'border-green-500 bg-green-500/10' :
                                        isSelected && !isCorrect ? 'border-red-500 bg-red-500/10' :
                                        'border-transparent'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        {isCorrect && <CheckCircle className="h-4 w-4 text-green-500" />}
                                        {isSelected && !isCorrect && <XCircle className="h-4 w-4 text-red-500" />}
                                        <span className={`text-sm ${isSelected ? 'font-medium' : ''}`}>
                                          {option}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Your Answer */}
                            <div className="pl-4 space-y-1">
                              <p className="text-sm text-muted-foreground">Your Answer:</p>
                              <p className="text-sm font-medium">
                                {answer.student_answer || <span className="text-muted-foreground">Not answered</span>}
                              </p>
                            </div>

                            {/* Correct Answer for MCQ */}
                            {answer.question_type === 'mcq' && answer.correct_answer && (
                              <div className="pl-4 space-y-1">
                                <p className="text-sm text-muted-foreground">Correct Answer:</p>
                                <p className="text-sm font-medium text-green-600">
                                  {answer.correct_answer}
                                </p>
                              </div>
                            )}

                            {/* Pending Evaluation Notice */}
                            {status === 'pending' && (
                              <div className="pl-4">
                                <Badge variant="outline" className="text-yellow-500 border-yellow-500">
                                  Pending Manual Evaluation
                                </Badge>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};
