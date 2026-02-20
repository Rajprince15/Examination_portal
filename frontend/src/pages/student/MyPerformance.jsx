import React, { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader } from '@/components/common/Loader';
import { PerformanceChart } from '@/components/student/PerformanceChart';
import { analyticsService } from '@/services/analyticsService';
import { Award, TrendingUp, Target, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

export const MyPerformance = () => {
  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPerformance();
  }, []);

  const loadPerformance = async () => {
    setLoading(true);
    try {
      const data = await analyticsService.getMyPerformance();
      setPerformance(data);
    } catch (error) {
      console.error('Error loading performance:', error);
      toast.error('Failed to load performance data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-12">
          <Loader />
        </div>
      </Layout>
    );
  }

  if (!performance || performance.total_exams_attempted === 0) {
    return (
      <Layout>
        <div className="text-center py-12">
          <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground" data-testid="no-performance-message">
            No performance data yet. Attempt some exams to see your statistics!
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold" data-testid="my-performance-title">
            My Performance
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your progress and performance analytics
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Exams
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                <span className="text-3xl font-bold" data-testid="total-exams">
                  {performance.total_exams_attempted}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <span className="text-3xl font-bold" data-testid="average-score">
                  {performance.average_score.toFixed(1)}%
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Highest Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-500" />
                <span className="text-3xl font-bold" data-testid="highest-score">
                  {performance.highest_score}%
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pass Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-purple-500" />
                <span className="text-3xl font-bold" data-testid="pass-rate">
                  {performance.pass_rate.toFixed(0)}%
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Subject-wise Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <PerformanceChart data={performance.subject_wise_performance} />
          </CardContent>
        </Card>

        {/* Recent Attempts */}
        {performance.recent_attempts && performance.recent_attempts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Attempts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {performance.recent_attempts.map((attempt, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">Exam #{index + 1}</p>
                      <p className="text-sm text-muted-foreground">Score: {attempt.marks_obtained}/{attempt.total_marks}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">{attempt.percentage}%</p>
                      <p className="text-sm text-muted-foreground">Grade: {attempt.grade}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};
