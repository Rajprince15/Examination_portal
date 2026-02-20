import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader } from '@/components/common/Loader';
import { Badge } from '@/components/ui/badge';
import { examService } from '@/services/examService';
import { analyticsService } from '@/services/analyticsService';
import { Users, TrendingUp, Award, Target } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';

export const ExamAnalytics = () => {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    if (selectedExam) {
      loadExamAnalytics();
    }
  }, [selectedExam]);

  const loadExams = async () => {
    try {
      const data = await examService.getAllExams();
      setExams(data.filter(e => e.status === 'published'));
      if (data.length > 0) {
        setSelectedExam(data[0].id);
      }
    } catch (error) {
      console.error('Error loading exams:', error);
      toast.error('Failed to load exams');
    }
  };

  const loadExamAnalytics = async () => {
    setLoading(true);
    try {
      const [analyticsData, leaderboardData] = await Promise.all([
        analyticsService.getExamAnalytics(selectedExam),
        analyticsService.getLeaderboard(selectedExam)
      ]);
      setAnalytics(analyticsData);
      setLeaderboard(leaderboardData);
    } catch (error) {
      console.error('Error loading exam analytics:', error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const scoreDistributionData = analytics?.score_distribution ? [
    { range: '0-25%', count: analytics.score_distribution['0-25'], fill: '#ef4444' },
    { range: '25-50%', count: analytics.score_distribution['25-50'], fill: '#f97316' },
    { range: '50-75%', count: analytics.score_distribution['50-75'], fill: '#eab308' },
    { range: '75-100%', count: analytics.score_distribution['75-100'], fill: '#22c55e' }
  ] : [];

  return (
    <div className="space-y-6">
      {/* Exam Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Select Exam</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedExam} onValueChange={setSelectedExam}>
            <SelectTrigger data-testid="exam-selector">
              <SelectValue placeholder="Select an exam" />
            </SelectTrigger>
            <SelectContent>
              {exams.map(exam => (
                <SelectItem key={exam.id} value={exam.id}>
                  {exam.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader />
        </div>
      ) : !analytics ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Select an exam to view analytics</p>
        </div>
      ) : analytics.total_attempts === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No attempts yet for this exam</p>
        </div>
      ) : (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Attempts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-500" />
                    <span className="text-3xl font-bold">{analytics.total_attempts}</span>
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
                    <span className="text-3xl font-bold">{analytics.average_score.toFixed(1)}%</span>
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
                    <Award className="h-5 w-5 text-purple-500" />
                    <span className="text-3xl font-bold">{analytics.highest_score}%</span>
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
                    <Target className="h-5 w-5 text-orange-500" />
                    <span className="text-3xl font-bold">{analytics.pass_percentage.toFixed(1)}%</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Score Distribution Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Score Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={scoreDistributionData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="range" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="count" name="Number of Students" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leaderboard" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
              </CardHeader>
              <CardContent>
                {leaderboard.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No data available</p>
                ) : (
                  <div className="space-y-3">
                    {leaderboard.map((entry, index) => (
                      <div
                        key={entry.student_id}
                        className={`flex items-center justify-between p-4 border rounded-lg ${
                          index < 3 ? 'bg-primary/5 border-primary/20' : ''
                        }`}
                        data-testid={`leaderboard-entry-${index}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                            index === 0 ? 'bg-yellow-500 text-white' :
                            index === 1 ? 'bg-gray-400 text-white' :
                            index === 2 ? 'bg-orange-600 text-white' :
                            'bg-muted'
                          }`}>
                            <span className="font-bold">{entry.rank}</span>
                          </div>
                          <div>
                            <p className="font-medium">{entry.student_name}</p>
                            <p className="text-sm text-muted-foreground">
                              Time: {Math.floor(entry.time_taken / 60)}m {entry.time_taken % 60}s
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold">{entry.percentage}%</p>
                          <Badge variant="outline">{entry.grade}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};
