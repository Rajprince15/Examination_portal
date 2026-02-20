import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader } from '@/components/common/Loader';
import { examService } from '@/services/examService';
import { Clock, Award, FileText, Users, Search, Filter, PlayCircle } from 'lucide-react';
import { toast } from 'sonner';

export const AvailableExams = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [filteredExams, setFilteredExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    filterExams();
  }, [exams, searchTerm, subjectFilter]);

  const loadExams = async () => {
    setLoading(true);
    try {
      const data = await examService.getAvailableExams();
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

    if (searchTerm) {
      filtered = filtered.filter(
        (exam) =>
          exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          exam.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (subjectFilter !== 'all') {
      filtered = filtered.filter((exam) => exam.subject === subjectFilter);
    }

    setFilteredExams(filtered);
  };

  const handleStartExam = (examId) => {
    navigate(`/student/exam/${examId}`);
  };

  const subjects = ['all', ...new Set(exams.map(e => e.subject))];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold" data-testid="available-exams-title">
            Available Exams
          </h1>
          <p className="text-muted-foreground mt-1">
            Browse and attempt available examinations
          </p>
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
          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
            <SelectTrigger className="w-full md:w-40" data-testid="subject-filter">
              <Filter className="h-4 w-4 mr-2" />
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
              {searchTerm || subjectFilter !== 'all'
                ? 'No exams found matching your filters'
                : 'No exams available at the moment'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="exams-grid">
            {filteredExams.map((exam) => (
              <Card
                key={exam.id}
                className="hover:shadow-md transition-shadow"
                data-testid={`exam-card-${exam.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-lg" data-testid={`exam-title-${exam.id}`}>
                        {exam.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 mt-1">
                        {exam.description}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <Badge variant="secondary">{exam.subject}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{exam.duration_minutes} mins</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Award className="h-4 w-4" />
                      <span>{exam.total_marks} marks</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      <span>{exam.question_ids?.length || 0} questions</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span>{exam.attempts_left || exam.max_attempts} left</span>
                    </div>
                  </div>

                  {exam.negative_marking_enabled && (
                    <div className="pt-2 border-t">
                      <Badge variant="outline" className="text-xs">
                        Negative Marking
                      </Badge>
                    </div>
                  )}

                  <Button
                    onClick={() => handleStartExam(exam.id)}
                    className="w-full"
                    data-testid={`start-exam-${exam.id}`}
                    disabled={exam.attempts_left === 0}
                  >
                    <PlayCircle className="h-4 w-4 mr-2" />
                    {exam.attempts_left === 0 ? 'No Attempts Left' : 'Start Exam'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
