import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { questionService } from '@/services/questionService';
import { toast } from 'sonner';

export const BulkUpload = ({ open, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState([]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toast.error('Please upload a CSV file');
        return;
      }
      setFile(selectedFile);
      parseCSV(selectedFile);
    }
  };

  const parseCSV = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        toast.error('CSV file is empty or invalid');
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim());
      const questions = [];

      for (let i = 1; i < Math.min(lines.length, 6); i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const question = {};
        headers.forEach((header, index) => {
          question[header] = values[index] || '';
        });
        questions.push(question);
      }

      setPreview(questions);
    };
    reader.readAsText(file);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    try {
      setLoading(true);
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        const text = e.target.result;
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          toast.error('CSV file is empty or invalid');
          return;
        }

        const headers = lines[0].split(',').map(h => h.trim());
        const questions = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',').map(v => v.trim());
          const question = {};
          headers.forEach((header, index) => {
            question[header] = values[index] || '';
          });
          
          // Convert options string to array
          if (question.options) {
            question.options = question.options.split('|').map(o => o.trim());
          }
          // Convert tags string to array
          if (question.tags) {
            question.tags = question.tags.split('|').map(t => t.trim());
          }
          // Convert marks to number
          if (question.marks) {
            question.marks = parseInt(question.marks) || 2;
          }
          // Convert negative_marks to number
          if (question.negative_marks) {
            question.negative_marks = parseFloat(question.negative_marks) || 0;
          }
          
          questions.push(question);
        }

        await questionService.bulkUpload(questions);
        toast.success(`Successfully uploaded ${questions.length} questions`);
        onSuccess();
        onClose();
        setFile(null);
        setPreview([]);
      };

      reader.readAsText(file);
    } catch (error) {
      console.error('Error uploading questions:', error);
      toast.error(error.message || 'Failed to upload questions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="bulk-upload-dialog">
        <DialogHeader>
          <DialogTitle>Bulk Upload Questions</DialogTitle>
          <DialogDescription>
            Upload multiple questions at once using a CSV file
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Instructions */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>CSV Format:</strong> Your CSV file should have headers:
              question_text, question_type, subject, difficulty, options, correct_answer, marks, negative_marks, tags
              <br />
              <strong>Note:</strong> For MCQ, separate options with | (pipe). Example: Option A|Option B|Option C|Option D
            </AlertDescription>
          </Alert>

          {/* File Upload */}
          <div className="space-y-4">
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
                id="csv-upload"
                data-testid="csv-file-input"
              />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm font-medium mb-1">
                  {file ? file.name : 'Click to upload CSV file'}
                </p>
                <p className="text-xs text-muted-foreground">
                  or drag and drop
                </p>
              </label>
            </div>

            {/* Preview */}
            {preview.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  Preview (first 5 questions)
                </div>
                <div className="border rounded-lg p-4 space-y-3 max-h-64 overflow-y-auto">
                  {preview.map((q, index) => (
                    <div key={index} className="border-b pb-2 last:border-b-0">
                      <p className="font-medium text-sm">{index + 1}. {q.question_text}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Type: {q.question_type} | Subject: {q.subject} | Difficulty: {q.difficulty} | Marks: {q.marks}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sample CSV Download */}
          <div className="border rounded-lg p-4 bg-muted/50">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4" />
              <span className="text-sm font-medium">Sample CSV Format</span>
            </div>
            <pre className="text-xs bg-background p-2 rounded overflow-x-auto">
              question_text,question_type,subject,difficulty,options,correct_answer,marks,negative_marks,tags
              What is React?,mcq,React,easy,A Library|A Framework|A Language|An IDE,A Library,2,0.5,react|basics
              Explain JSX in React.,descriptive,React,medium,,,,5,0,react|jsx
            </pre>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onClose();
                setFile(null);
                setPreview([]);
              }}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!file || loading}
              data-testid="upload-btn"
            >
              {loading ? 'Uploading...' : 'Upload Questions'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
