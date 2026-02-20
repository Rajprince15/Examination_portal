import React, { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/common/Loader';
import { ResultDetailsDialog } from '@/components/student/ResultDetailsDialog';
import { resultService } from '@/services/resultService';
import { Award, Calendar, Clock, TrendingUp, TrendingDown, Eye, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export const MyResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewingResult, setViewingResult] = useState(null);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    setLoading(true);
    try {
      const data = await resultService.getMyResults();
      setResults(data);
    } catch (error) {
      console.error('Error loading results:', error);
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade) => {
    const gradeColors = {
      'A+': 'bg-green-500/10 text-green-500 border-green-500/20',
      'A': 'bg-green-500/10 text-green-500 border-green-500/20',
      'B+': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      'B': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      'C': 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
      'D': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
      'F': 'bg-red-500/10 text-red-500 border-red-500/20'
    };
    return gradeColors[grade] || 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold" data-testid="my-results-title">
            My Results
          </h1>
          <p className="text-muted-foreground mt-1">
            View your examination results and performance
          </p>
        </div>

        {/* Results List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader />
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground" data-testid="no-results-message">
              No results yet. Attempt an exam to see your results here!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4" data-testid="results-list">
            {results.map((result) => (
              <Card
                key={result.id}
                className="hover:shadow-md transition-shadow"
                data-testid={`result-card-${result.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl" data-testid={`result-title-${result.id}`}>
                        {result.exam_title}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary">{result.exam_subject}</Badge>
                        <Badge
                          variant="outline"
                          className={result.pass_status === 'pass' ? 'border-green-500 text-green-500' : 'border-red-500 text-red-500'}
                        >
                          {result.pass_status === 'pass' ? (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          ) : (
                            <XCircle className="h-3 w-3 mr-1" />
                          )}
                          {result.pass_status === 'pass' ? 'Passed' : 'Failed'}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewingResult(result)}
                      data-testid={`view-result-${result.id}`}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Score</p>
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-muted-foreground" />
                        <span className="text-lg font-bold">
                          {result.marks_obtained}/{result.total_marks}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Percentage</p>
                      <div className="flex items-center gap-2">
                        {result.percentage >= 75 ? (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        ) : result.percentage >= 50 ? (
                          <TrendingUp className="h-4 w-4 text-yellow-500" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-500" />
                        )}
                        <span className="text-lg font-bold">{result.percentage}%</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Grade</p>
                      <Badge variant="outline" className={getGradeColor(result.grade)}>
                        {result.grade}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Evaluated At</p>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{formatDate(result.evaluated_at)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Result Details Dialog */}
      {viewingResult && (
        <ResultDetailsDialog
          attemptId={viewingResult.attempt_id}
          open={!!viewingResult}
          onClose={() => setViewingResult(null)}
        />
      )}
    </Layout>
  );
};
