import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader } from '@/components/common/Loader';
import { questionService } from '@/services/questionService';
import { X } from 'lucide-react';
import { toast } from 'sonner';

export const ExamForm = ({ exam, onSubmit, onCancel, isLoading }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    duration_minutes: 60,
    total_marks: 0,
    passing_marks: 0,
    negative_marking_enabled: false,
    max_attempts: 1,
    randomize_questions: false,
    question_ids: [],
    start_date: '',
    end_date: ''
  });

  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('');

  useEffect(() => {
    if (exam) {
      setFormData({
        title: exam.title || '',
        description: exam.description || '',
        subject: exam.subject || '',
        duration_minutes: exam.duration_minutes || 60,
        total_marks: exam.total_marks || 0,
        passing_marks: exam.passing_marks || 0,
        negative_marking_enabled: exam.negative_marking_enabled || false,
        max_attempts: exam.max_attempts || 1,
        randomize_questions: exam.randomize_questions || false,
        question_ids: exam.question_ids || [],
        start_date: exam.start_date ? exam.start_date.split('T')[0] : '',
        end_date: exam.end_date ? exam.end_date.split('T')[0] : ''
      });
      setSelectedSubject(exam.subject || '');
    }
  }, [exam]);

  useEffect(() => {
    if (selectedSubject) {
      loadQuestions(selectedSubject);
    }
  }, [selectedSubject]);

  const loadQuestions = async (subject) => {
    setLoadingQuestions(true);
    try {
      const data = await questionService.getAllQuestions({ subject });
      setQuestions(data);
      
      // Calculate total marks
      const selectedQuestions = data.filter(q => formData.question_ids.includes(q.id));
      const total = selectedQuestions.reduce((sum, q) => sum + q.marks, 0);
      setFormData(prev => ({ ...prev, total_marks: total }));
    } catch (error) {
      console.error('Error loading questions:', error);
      toast.error('Failed to load questions');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubjectChange = (value) => {
    setSelectedSubject(value);
    setFormData(prev => ({ ...prev, subject: value, question_ids: [] }));
  };

  const toggleQuestion = (questionId) => {
    setFormData(prev => {
      const newQuestionIds = prev.question_ids.includes(questionId)
        ? prev.question_ids.filter(id => id !== questionId)
        : [...prev.question_ids, questionId];
      
      // Recalculate total marks
      const selectedQuestions = questions.filter(q => newQuestionIds.includes(q.id));
      const total = selectedQuestions.reduce((sum, q) => sum + q.marks, 0);
      
      return {
        ...prev,
        question_ids: newQuestionIds,
        total_marks: total
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toast.error('Please enter exam title');
      return;
    }
    if (!formData.subject) {
      toast.error('Please select a subject');
      return;
    }
    if (formData.question_ids.length === 0) {
      toast.error('Please select at least one question');
      return;
    }
    if (formData.passing_marks > formData.total_marks) {
      toast.error('Passing marks cannot be greater than total marks');
      return;
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Enter the basic details of the exam</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Exam Title *</Label>
            <Input
              id="title"
              data-testid="exam-title-input"
              placeholder="e.g., React Fundamentals Test"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              data-testid="exam-description-input"
              placeholder="Describe what this exam covers..."
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Select value={formData.subject} onValueChange={handleSubjectChange}>
                <SelectTrigger id="subject" data-testid="exam-subject-select">
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="React">React</SelectItem>
                  <SelectItem value="JavaScript">JavaScript</SelectItem>
                  <SelectItem value="CSS">CSS</SelectItem>
                  <SelectItem value="Full Stack">Full Stack</SelectItem>
                  <SelectItem value="Web Development">Web Development</SelectItem>
                  <SelectItem value="Python">Python</SelectItem>
                  <SelectItem value="Database">Database</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes) *</Label>
              <Input
                id="duration"
                data-testid="exam-duration-input"
                type="number"
                min="1"
                value={formData.duration_minutes}
                onChange={(e) => handleChange('duration_minutes', parseInt(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="total_marks">Total Marks</Label>
              <Input
                id="total_marks"
                data-testid="exam-total-marks-input"
                type="number"
                value={formData.total_marks}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">Auto-calculated from questions</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="passing_marks">Passing Marks *</Label>
              <Input
                id="passing_marks"
                data-testid="exam-passing-marks-input"
                type="number"
                min="0"
                max={formData.total_marks}
                value={formData.passing_marks}
                onChange={(e) => handleChange('passing_marks', parseInt(e.target.value))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_attempts">Max Attempts *</Label>
              <Input
                id="max_attempts"
                data-testid="exam-max-attempts-input"
                type="number"
                min="1"
                value={formData.max_attempts}
                onChange={(e) => handleChange('max_attempts', parseInt(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start_date">Start Date (Optional)</Label>
              <Input
                id="start_date"
                data-testid="exam-start-date-input"
                type="date"
                value={formData.start_date}
                onChange={(e) => handleChange('start_date', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_date">End Date (Optional)</Label>
              <Input
                id="end_date"
                data-testid="exam-end-date-input"
                type="date"
                value={formData.end_date}
                onChange={(e) => handleChange('end_date', e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="negative_marking">Negative Marking</Label>
                <p className="text-sm text-muted-foreground">
                  Deduct marks for wrong answers
                </p>
              </div>
              <Switch
                id="negative_marking"
                data-testid="exam-negative-marking-switch"
                checked={formData.negative_marking_enabled}
                onCheckedChange={(checked) => handleChange('negative_marking_enabled', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="randomize">Randomize Questions</Label>
                <p className="text-sm text-muted-foreground">
                  Show questions in random order
                </p>
              </div>
              <Switch
                id="randomize"
                data-testid="exam-randomize-switch"
                checked={formData.randomize_questions}
                onCheckedChange={(checked) => handleChange('randomize_questions', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Select Questions ({formData.question_ids.length} selected)</CardTitle>
          <CardDescription>
            Choose questions for this exam. Total marks will be calculated automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!selectedSubject ? (
            <p className="text-muted-foreground text-center py-8">
              Please select a subject first to see available questions
            </p>
          ) : loadingQuestions ? (
            <div className="flex justify-center py-8">
              <Loader />
            </div>
          ) : questions.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No questions available for {selectedSubject}
            </p>
          ) : (
            <ScrollArea className="h-96 pr-4">
              <div className="space-y-3">
                {questions.map((question) => (
                  <div
                    key={question.id}
                    className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <Checkbox
                      id={question.id}
                      data-testid={`question-checkbox-${question.id}`}
                      checked={formData.question_ids.includes(question.id)}
                      onCheckedChange={() => toggleQuestion(question.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-1">
                      <Label
                        htmlFor={question.id}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {question.question_text}
                      </Label>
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
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          data-testid="exam-form-cancel-btn"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          data-testid="exam-form-submit-btn"
        >
          {isLoading ? 'Saving...' : exam ? 'Update Exam' : 'Create Exam'}
        </Button>
      </div>
    </form>
  );
};
