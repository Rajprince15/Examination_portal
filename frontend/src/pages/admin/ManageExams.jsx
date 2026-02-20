import React, { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader } from '@/components/common/Loader';
import { ExamCard } from '@/components/admin/ExamCard';
import { ExamForm } from '@/components/admin/ExamForm';
import { ExamDetailsDialog } from '@/components/admin/ExamDetailsDialog';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { examService } from '@/services/examService';
import { Plus, Search, Filter } from 'lucide-react';
import { toast } from 'sonner';

export const ManageExams = () => {
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  
  const [showForm, setShowForm] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [viewingExam, setViewingExam] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  
  const [deleteDialog, setDeleteDialog] = useState({ open: false, examId: null });

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    filterExams();
  }, [exams, searchTerm, statusFilter, subjectFilter]);

  const loadExams = async () => {
    setLoading(true);
    try {
      const data = await examService.getAllExams();
      setExams(data);
    } catch (error) {
      console.error('Error loading exams:', error);
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const filterExams = () => {
    let filtered = [...exams];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (exam) =>
          exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          exam.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((exam) => exam.status === statusFilter);
    }

    // Subject filter
    if (subjectFilter !== 'all') {
      filtered = filtered.filter((exam) => exam.subject === subjectFilter);
    }

    setFilteredExams(filtered);
  };

  const handleCreateExam = () => {
    setEditingExam(null);
    setShowForm(true);
  };

  const handleEditExam = (exam) => {
    setEditingExam(exam);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData) => {
    setFormLoading(true);
    try {
      if (editingExam) {
        await examService.updateExam(editingExam.id, formData);
        toast.success('Exam updated successfully');
        
        // Update local state
        setExams(prev => prev.map(exam => 
          exam.id === editingExam.id ? { ...exam, ...formData } : exam
        ));
      } else {
        const newExam = await examService.createExam(formData);
        toast.success('Exam created successfully');
        
        // Add to local state
        setExams(prev => [newExam, ...prev]);
      }
      setShowForm(false);
      setEditingExam(null);
    } catch (error) {
      console.error('Error saving exam:', error);
      toast.error(error.message || 'Failed to save exam');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteExam = async () => {
    try {
      await examService.deleteExam(deleteDialog.examId);
      toast.success('Exam deleted successfully');
      
      // Remove from local state
      setExams(prev => prev.filter(exam => exam.id !== deleteDialog.examId));
      setDeleteDialog({ open: false, examId: null });
    } catch (error) {
      console.error('Error deleting exam:', error);
      toast.error('Failed to delete exam');
    }
  };

  const handlePublishExam = async (examId) => {
    try {
      await examService.publishExam(examId);
      toast.success('Exam published successfully');
      
      // Update local state
      setExams(prev => prev.map(exam => 
        exam.id === examId ? { ...exam, status: 'published' } : exam
      ));
    } catch (error) {
      console.error('Error publishing exam:', error);
      toast.error('Failed to publish exam');
    }
  };

  const handleCloseExam = async (examId) => {
    try {
      await examService.closeExam(examId);
      toast.success('Exam closed successfully');
      
      // Update local state
      setExams(prev => prev.map(exam => 
        exam.id === examId ? { ...exam, status: 'closed' } : exam
      ));
    } catch (error) {
      console.error('Error closing exam:', error);
      toast.error('Failed to close exam');
    }
  };

  const subjects = ['all', ...new Set(exams.map(e => e.subject))];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold" data-testid="manage-exams-title">
              Manage Exams
            </h1>
            <p className="text-muted-foreground mt-1">
              Create and manage examination papers
            </p>
          </div>
          <Button onClick={handleCreateExam} data-testid="create-exam-btn">
            <Plus className="h-4 w-4 mr-2" />
            Create New Exam
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search exams..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="search-exams-input"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-40" data-testid="status-filter">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger className="w-full md:w-40" data-testid="subject-filter">
              <SelectValue placeholder="Subject" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map(subject => (
                <SelectItem key={subject} value={subject}>
                  {subject === 'all' ? 'All Subjects' : subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Exam List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader />
          </div>
        ) : filteredExams.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground" data-testid="no-exams-message">
              {searchTerm || statusFilter !== 'all' || subjectFilter !== 'all'
                ? 'No exams found matching your filters'
                : 'No exams yet. Create your first exam!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="exams-grid">
            {filteredExams.map((exam) => (
              <ExamCard
                key={exam.id}
                exam={exam}
                onEdit={handleEditExam}
                onDelete={(id) => setDeleteDialog({ open: true, examId: id })}
                onPublish={handlePublishExam}
                onClose={handleCloseExam}
                onView={(exam) => setViewingExam(exam)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="exam-form-title">
              {editingExam ? 'Edit Exam' : 'Create New Exam'}
            </DialogTitle>
          </DialogHeader>
          <ExamForm
            exam={editingExam}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingExam(null);
            }}
            isLoading={formLoading}
          />
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      {viewingExam && (
        <ExamDetailsDialog
          exam={viewingExam}
          open={!!viewingExam}
          onClose={() => setViewingExam(null)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, examId: null })}
        onConfirm={handleDeleteExam}
        title="Delete Exam"
        description="Are you sure you want to delete this exam? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
      />
    </Layout>
  );
};
