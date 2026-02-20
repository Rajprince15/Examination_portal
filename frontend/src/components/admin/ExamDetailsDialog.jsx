import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Loader } from '@/components/common/Loader';
import { questionService } from '@/services/questionService';
import { Clock, Award, FileText, Users, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';

export const ExamDetailsDialog = ({ exam, open, onClose }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && exam) {
      loadQuestions();
    }
  }, [open, exam]);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const allQuestions = await questionService.getAllQuestions({ subject: exam.subject });
      const examQuestions = allQuestions.filter(q => exam.question_ids.includes(q.id));
      setQuestions(examQuestions);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
    } catch {
      return 'Invalid date';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'draft':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'closed':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">{exam.title}</DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[calc(90vh-8rem)] pr-4">
          <div className="space-y-6">
            {/* Status and Subject */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className={getStatusColor(exam.status)}>
                {exam.status}
              </Badge>
              <Badge variant="secondary">{exam.subject}</Badge>
            </div>

            {/* Description */}
            {exam.description && (
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground">{exam.description}</p>
              </div>
            )}

            <Separator />

            {/* Exam Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">{exam.duration_minutes} minutes</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Total Marks</p>
                    <p className="font-medium">{exam.total_marks}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Passing Marks</p>
                    <p className="font-medium">{exam.passing_marks}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Questions</p>
                    <p className="font-medium">{exam.question_ids?.length || 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Max Attempts</p>
                    <p className="font-medium">{exam.max_attempts}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Negative Marking</p>
                    <p className="font-medium">{exam.negative_marking_enabled ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Dates */}
            <div>
              <h3 className="font-semibold mb-3">Schedule</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Start Date:</span>
                  <span className="text-sm font-medium">{formatDate(exam.start_date)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">End Date:</span>
                  <span className="text-sm font-medium">{formatDate(exam.end_date)}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Settings */}
            <div>
              <h3 className="font-semibold mb-3">Settings</h3>
              <div className="flex gap-2 flex-wrap">
                {exam.randomize_questions && (
                  <Badge variant="outline">Randomized Questions</Badge>
                )}
                {exam.negative_marking_enabled && (
                  <Badge variant="outline">Negative Marking</Badge>
                )}
              </div>
            </div>

            <Separator />

            {/* Questions */}
            <div>
              <h3 className="font-semibold mb-3">Questions ({questions.length})</h3>
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader />
                </div>
              ) : questions.length === 0 ? (
                <p className="text-muted-foreground">No questions found</p>
              ) : (
                <div className="space-y-3">
                  {questions.map((question, index) => (
                    <Card key={question.id}>
                      <CardContent className="pt-4">
                        <div className="flex items-start gap-3">
                          <span className="text-sm font-medium text-muted-foreground">Q{index + 1}.</span>
                          <div className="flex-1 space-y-2">
                            <p className="text-sm">{question.question_text}</p>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="outline" className="text-xs">
                                {question.question_type}
                              </Badge>
                              <Badge variant="secondary" className="text-xs">
                                {question.difficulty}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {question.marks} marks
                              </span>
                              {question.negative_marks > 0 && (
                                <span className="text-xs text-destructive">
                                  -{question.negative_marks} for wrong
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
