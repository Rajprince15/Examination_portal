import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  FileQuestion, 
  Users, 
  BarChart3,
  Plus,
  TrendingUp,
  ClipboardList,
  Award
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { questionService } from '@/services/questionService';
import { examService } from '@/services/examService';
import { resultService } from '@/services/resultService';
import { analyticsService } from '@/services/analyticsService';
import { Loader } from '@/components/common/Loader';
import { ErrorMessage } from '@/components/common/ErrorMessage';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalQuestions: 0,
    totalExams: 0,
    totalAttempts: 0,
    averagePassRate: 0
  });
  const [recentExams, setRecentExams] = useState([]);
  const [recentResults, setRecentResults] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all data in parallel
      const [questions, exams, results, analytics] = await Promise.all([
        questionService.getAllQuestions(),
        examService.getAllExams(),
        resultService.getAllResults(),
        analyticsService.getOverallAnalytics()
      ]);

      // Calculate statistics
      setStats({
        totalQuestions: questions?.length || 0,
        totalExams: exams?.length || 0,
        totalAttempts: results?.length || 0,
        averagePassRate: analytics?.average_pass_rate || 0
      });

      // Get recent exams (last 5)
      setRecentExams(exams?.slice(-5).reverse() || []);

      // Get recent results (last 5)
      setRecentResults(results?.slice(-5).reverse() || []);

    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'bg-green-500';
      case 'draft':
        return 'bg-yellow-500';
      case 'closed':
        return 'bg-gray-500';
      default:
        return 'bg-blue-500';
    }
  };

  const getPassStatusColor = (status) => {
    return status === 'pass' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  };

  if (loading) {
    return (
      <Layout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-64" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <ErrorMessage message={error} onRetry={loadDashboardData} />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6" data-testid="admin-dashboard">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight" data-testid="dashboard-title">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">
              Overview of your examination portal
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => navigate('/admin/questions')} 
              className="gap-2"
              data-testid="create-question-btn"
            >
              <Plus className="h-4 w-4" />
              New Question
            </Button>
            <Button 
              onClick={() => navigate('/admin/exams')} 
              className="gap-2"
              data-testid="create-exam-btn"
            >
              <Plus className="h-4 w-4" />
              New Exam
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card data-testid="stat-questions">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Questions
              </CardTitle>
              <FileQuestion className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalQuestions}</div>
              <p className="text-xs text-muted-foreground">
                in question bank
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stat-exams">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Exams
              </CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalExams}</div>
              <p className="text-xs text-muted-foreground">
                created exams
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stat-attempts">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Attempts
              </CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAttempts}</div>
              <p className="text-xs text-muted-foreground">
                exam submissions
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stat-pass-rate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Average Pass Rate
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averagePassRate}%</div>
              <p className="text-xs text-muted-foreground">
                overall performance
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Exams */}
        <Card data-testid="recent-exams-section">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Exams</CardTitle>
                <CardDescription>Latest created examinations</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate('/admin/exams')}
                data-testid="view-all-exams-btn"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentExams.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No exams created yet</p>
                <Button 
                  variant="link" 
                  onClick={() => navigate('/admin/exams')}
                  className="mt-2"
                >
                  Create your first exam
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentExams.map((exam) => (
                  <div 
                    key={exam.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                    onClick={() => navigate('/admin/exams')}
                    data-testid={`exam-item-${exam.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{exam.title}</h4>
                        <Badge 
                          variant="secondary" 
                          className={`${getStatusColor(exam.status)} text-white`}
                        >
                          {exam.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {exam.subject} • {exam.duration_minutes} mins • {exam.total_marks} marks
                      </p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {exam.question_ids?.length || 0} questions
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Results */}
        <Card data-testid="recent-results-section">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Results</CardTitle>
                <CardDescription>Latest student submissions</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate('/admin/results')}
                data-testid="view-all-results-btn"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentResults.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Award className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No results available yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentResults.map((result) => (
                  <div 
                    key={result.id} 
                    className="flex items-center justify-between p-4 border rounded-lg"
                    data-testid={`result-item-${result.id}`}
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold">{result.student_name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {result.exam_title}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {result.marks_obtained}/{result.total_marks}
                      </div>
                      <div className={`text-sm ${getPassStatusColor(result.pass_status)}`}>
                        {result.percentage}% • {result.grade}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card data-testid="quick-actions-section">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/admin/questions')}
                data-testid="manage-questions-btn"
              >
                <FileQuestion className="h-6 w-6" />
                Manage Questions
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/admin/exams')}
                data-testid="manage-exams-btn"
              >
                <BookOpen className="h-6 w-6" />
                Manage Exams
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/admin/results')}
                data-testid="view-results-btn"
              >
                <Award className="h-6 w-6" />
                View Results
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/admin/analytics')}
                data-testid="view-analytics-btn"
              >
                <BarChart3 className="h-6 w-6" />
                Analytics
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};
