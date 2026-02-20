import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  Clock, 
  Award, 
  TrendingUp,
  Calendar,
  Target,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { examService } from '@/services/examService';
import { resultService } from '@/services/resultService';
import { analyticsService } from '@/services/analyticsService';
import { Loader } from '@/components/common/Loader';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { useAuth } from '@/context/AuthContext';

export const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [availableExams, setAvailableExams] = useState([]);
  const [recentResults, setRecentResults] = useState([]);
  const [performance, setPerformance] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all data in parallel
      const [exams, results, perfData] = await Promise.all([
        examService.getAvailableExams(),
        resultService.getMyResults(),
        analyticsService.getMyPerformance()
      ]);

      setAvailableExams(exams || []);
      setRecentResults(results?.slice(-5).reverse() || []);
      setPerformance(perfData);

    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getPassStatusColor = (status) => {
    return status === 'pass' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  };

  const getGradeColor = (grade) => {
    if (grade === 'A' || grade === 'A+') return 'bg-green-500';
    if (grade === 'B' || grade === 'B+') return 'bg-blue-500';
    if (grade === 'C' || grade === 'C+') return 'bg-yellow-500';
    return 'bg-red-500';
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
      <div className="space-y-6" data-testid="student-dashboard">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="dashboard-title">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-muted-foreground">
            Track your progress and attempt new exams
          </p>
        </div>

        {/* Performance Statistics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card data-testid="stat-total-attempts">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Attempts
              </CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance?.total_exams_attempted || 0}</div>
              <p className="text-xs text-muted-foreground">
                exams attempted
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stat-average-score">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Average Score
              </CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {performance?.average_score ? performance.average_score.toFixed(1) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                across all exams
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stat-highest-score">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Highest Score
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {performance?.highest_score || 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                best performance
              </p>
            </CardContent>
          </Card>

          <Card data-testid="stat-pass-rate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pass Rate
              </CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{performance?.pass_rate || 0}%</div>
              <p className="text-xs text-muted-foreground">
                success rate
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Available Exams */}
        <Card data-testid="available-exams-section">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Available Exams</CardTitle>
                <CardDescription>Exams you can attempt now</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate('/student/exams')}
                data-testid="view-all-exams-btn"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {availableExams.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No exams available at the moment</p>
                <p className="text-sm mt-1">Check back later for new exams</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {availableExams.slice(0, 4).map((exam) => (
                  <Card 
                    key={exam.id} 
                    className="hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => navigate(`/student/exam/${exam.id}`)}
                    data-testid={`exam-card-${exam.id}`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{exam.title}</CardTitle>
                          <CardDescription className="mt-1">
                            {exam.subject}
                          </CardDescription>
                        </div>
                        <Badge variant="secondary">
                          {exam.attempts_left} left
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {exam.duration_minutes} minutes
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Award className="h-4 w-4" />
                          {exam.total_marks} marks • Passing: {exam.passing_marks}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <BookOpen className="h-4 w-4" />
                          {exam.question_ids?.length || 0} questions
                        </div>
                        {exam.negative_marking_enabled && (
                          <div className="flex items-center gap-2 text-sm text-orange-600 dark:text-orange-400">
                            <AlertCircle className="h-4 w-4" />
                            Negative marking enabled
                          </div>
                        )}
                      </div>
                      <Button 
                        className="w-full mt-4"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/student/exam/${exam.id}`);
                        }}
                        data-testid={`start-exam-btn-${exam.id}`}
                      >
                        Start Exam
                      </Button>
                    </CardContent>
                  </Card>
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
                <CardDescription>Your latest exam performances</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate('/student/results')}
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
                <p>No results yet</p>
                <p className="text-sm mt-1">Complete an exam to see your results</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentResults.map((result) => (
                  <div 
                    key={result.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
                    onClick={() => navigate('/student/results')}
                    data-testid={`result-item-${result.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{result.exam_title}</h4>
                        <Badge className={`${getGradeColor(result.grade)} text-white`}>
                          {result.grade}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {result.exam_subject}
                      </p>
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                          <span>Score</span>
                          <span>{result.percentage}%</span>
                        </div>
                        <Progress value={result.percentage} className="h-2" />
                      </div>
                    </div>
                    <div className="ml-4 text-right">
                      <div className="font-semibold">
                        {result.marks_obtained}/{result.total_marks}
                      </div>
                      <div className={`text-sm font-medium ${getPassStatusColor(result.pass_status)}`}>
                        {result.pass_status.toUpperCase()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance Overview */}
        {performance && performance.total_exams_attempted > 0 && (
          <Card data-testid="performance-overview-section">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Subject-wise Performance</CardTitle>
                  <CardDescription>Your performance across different subjects</CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigate('/student/performance')}
                  data-testid="view-performance-btn"
                >
                  View Details
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(performance.subject_wise_performance || {}).map(([subject, score]) => (
                  <div key={subject}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium">{subject}</span>
                      <span className="text-muted-foreground">{score}%</span>
                    </div>
                    <Progress value={score} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card data-testid="quick-actions-section">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Navigate to different sections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/student/exams')}
                data-testid="browse-exams-btn"
              >
                <BookOpen className="h-6 w-6" />
                Browse Exams
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/student/results')}
                data-testid="my-results-btn"
              >
                <Award className="h-6 w-6" />
                My Results
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/student/performance')}
                data-testid="my-performance-btn"
              >
                <TrendingUp className="h-6 w-6" />
                My Performance
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};
