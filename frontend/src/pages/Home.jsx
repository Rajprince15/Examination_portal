import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  BookOpen, 
  Clock, 
  Award, 
  BarChart3, 
  CheckCircle, 
  Users,
  ArrowRight
} from 'lucide-react';

export const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      const redirectTo = user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      navigate(redirectTo);
    } else {
      navigate('/login');
    }
  };

  const features = [
    {
      icon: BookOpen,
      title: 'Comprehensive Question Bank',
      description: 'Create and manage questions with multiple types and difficulty levels'
    },
    {
      icon: Clock,
      title: 'Timed Exams',
      description: 'Conduct time-bound exams with automatic submission on timeout'
    },
    {
      icon: CheckCircle,
      title: 'Auto Evaluation',
      description: 'Automatic evaluation for MCQs with detailed result analysis'
    },
    {
      icon: BarChart3,
      title: 'Analytics Dashboard',
      description: 'Track performance with detailed analytics and reports'
    },
    {
      icon: Award,
      title: 'Leaderboards',
      description: 'Competitive leaderboards to motivate students'
    },
    {
      icon: Users,
      title: 'Role-Based Access',
      description: 'Separate interfaces for admins and students'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 pt-20 pb-16">
        <div className="text-center max-w-4xl mx-auto">
          <div className="flex items-center justify-center mb-6">
            <div className="flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white">
              <BookOpen className="h-10 w-10" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Advanced Online Examination Portal
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            A comprehensive platform for creating, managing, and taking exams online. 
            Perfect for educational institutions and training centers.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={handleGetStarted} className="gap-2">
              Get Started
              <ArrowRight className="h-5 w-5" />
            </Button>
            {!isAuthenticated && (
              <Button size="lg" variant="outline" onClick={() => navigate('/register')}>
                Create Account
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white shrink-0">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground text-sm">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-none">
          <CardContent className="py-12 px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
            <p className="text-lg mb-6 opacity-90">
              Join thousands of educators and students already using our platform
            </p>
            <Button size="lg" variant="secondary" onClick={handleGetStarted}>
              Start Now
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
