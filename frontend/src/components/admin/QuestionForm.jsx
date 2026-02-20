import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { questionService } from '@/services/questionService';
import { toast } from 'sonner';

export const QuestionForm = ({ open, onClose, question = null, onSuccess }) => {
  const isEdit = !!question;
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    question_text: '',
    question_type: 'mcq',
    subject: '',
    difficulty: 'easy',
    options: ['', '', '', ''],
    correct_answer: '',
    marks: 2,
    negative_marks: 0,
    tags: []
  });
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (question) {
      setFormData({
        question_text: question.question_text || '',
        question_type: question.question_type || 'mcq',
        subject: question.subject || '',
        difficulty: question.difficulty || 'easy',
        options: question.options || ['', '', '', ''],
        correct_answer: question.correct_answer || '',
        marks: question.marks || 2,
        negative_marks: question.negative_marks || 0,
        tags: question.tags || []
      });
    } else {
      // Reset form for new question
      setFormData({
        question_text: '',
        question_type: 'mcq',
        subject: '',
        difficulty: 'easy',
        options: ['', '', '', ''],
        correct_answer: '',
        marks: 2,
        negative_marks: 0,
        tags: []
      });
    }
  }, [question, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.question_text.trim()) {
      toast.error('Please enter question text');
      return;
    }
    if (!formData.subject.trim()) {
      toast.error('Please enter subject');
      return;
    }
    if (formData.question_type === 'mcq') {
      const filledOptions = formData.options.filter(opt => opt.trim());
      if (filledOptions.length < 2) {
        toast.error('Please enter at least 2 options for MCQ');
        return;
      }
      if (!formData.correct_answer.trim()) {
        toast.error('Please select correct answer');
        return;
      }
    }

    try {
      setLoading(true);
      
      const questionData = {
        ...formData,
        options: formData.question_type === 'mcq' ? formData.options.filter(opt => opt.trim()) : null,
        correct_answer: formData.question_type === 'mcq' ? formData.correct_answer : null,
      };

      if (isEdit) {
        await questionService.updateQuestion(question.id, questionData);
        toast.success('Question updated successfully');
      } else {
        await questionService.createQuestion(questionData);
        toast.success('Question created successfully');
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving question:', error);
      toast.error(error.message || 'Failed to save question');
    } finally {
      setLoading(false);
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData({ ...formData, tags: formData.tags.filter(tag => tag !== tagToRemove) });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="question-form-dialog">
        <DialogHeader>
          <DialogTitle data-testid="form-title">
            {isEdit ? 'Edit Question' : 'Add New Question'}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update question details below' : 'Create a new question for the question bank'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Question Text */}
          <div className="space-y-2">
            <Label htmlFor="question_text">Question Text *</Label>
            <Textarea
              id="question_text"
              data-testid="question-text-input"
              value={formData.question_text}
              onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
              placeholder="Enter your question..."
              rows={4}
              required
            />
          </div>

          {/* Question Type and Subject */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="question_type">Question Type *</Label>
              <Select
                value={formData.question_type}
                onValueChange={(value) => setFormData({ ...formData, question_type: value })}
              >
                <SelectTrigger id="question_type" data-testid="question-type-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mcq">Multiple Choice (MCQ)</SelectItem>
                  <SelectItem value="descriptive">Descriptive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                data-testid="subject-input"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="e.g., React, JavaScript"
                required
              />
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <Label htmlFor="difficulty">Difficulty Level *</Label>
            <Select
              value={formData.difficulty}
              onValueChange={(value) => setFormData({ ...formData, difficulty: value })}
            >
              <SelectTrigger id="difficulty" data-testid="difficulty-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* MCQ Options */}
          {formData.question_type === 'mcq' && (
            <div className="space-y-4">
              <Label>Options * (at least 2)</Label>
              {formData.options.map((option, index) => (
                <Input
                  key={index}
                  data-testid={`option-input-${index}`}
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                />
              ))}

              <div className="space-y-2">
                <Label>Correct Answer *</Label>
                <RadioGroup
                  value={formData.correct_answer}
                  onValueChange={(value) => setFormData({ ...formData, correct_answer: value })}
                  data-testid="correct-answer-group"
                >
                  {formData.options.map((option, index) => (
                    option.trim() && (
                      <div key={index} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={`correct-${index}`} />
                        <Label htmlFor={`correct-${index}`} className="font-normal cursor-pointer">
                          {option}
                        </Label>
                      </div>
                    )
                  ))}
                </RadioGroup>
              </div>
            </div>
          )}

          {/* Marks */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="marks">Marks *</Label>
              <Input
                id="marks"
                type="number"
                data-testid="marks-input"
                value={formData.marks}
                onChange={(e) => setFormData({ ...formData, marks: parseInt(e.target.value) || 0 })}
                min="1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="negative_marks">Negative Marks</Label>
              <Input
                id="negative_marks"
                type="number"
                data-testid="negative-marks-input"
                value={formData.negative_marks}
                onChange={(e) => setFormData({ ...formData, negative_marks: parseFloat(e.target.value) || 0 })}
                min="0"
                step="0.25"
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <div className="flex gap-2">
              <Input
                id="tags"
                data-testid="tag-input"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add tags..."
              />
              <Button type="button" onClick={addTag} variant="outline" size="icon">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    {tag}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => removeTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} data-testid="submit-question-btn">
              {loading ? 'Saving...' : isEdit ? 'Update Question' : 'Create Question'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
