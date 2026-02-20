import React, { useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader } from '@/components/common/Loader';
import { OverallStats } from '@/components/admin/OverallStats';
import { ExamAnalytics } from '@/components/admin/ExamAnalytics';
import { analyticsService } from '@/services/analyticsService';
import { BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

export const Analytics = () => {
  const [overallData, setOverallData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOverallAnalytics();
  }, []);

  const loadOverallAnalytics = async () => {
    setLoading(true);
    try {
      const data = await analyticsService.getOverallAnalytics();
      setOverallData(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <BarChart3 className="h-8 w-8" />
          <div>
            <h1 className="text-3xl font-bold" data-testid="analytics-title">
              Analytics Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Monitor platform performance and student progress
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader />
          </div>
        ) : (
          <Tabs defaultValue="overall" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overall" data-testid="overall-tab">
                Overall Statistics
              </TabsTrigger>
              <TabsTrigger value="exams" data-testid="exams-tab">
                Exam Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overall" className="space-y-6">
              <OverallStats data={overallData} />
            </TabsContent>

            <TabsContent value="exams" className="space-y-6">
              <ExamAnalytics />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </Layout>
  );
};
