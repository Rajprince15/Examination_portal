import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Clock,
  FileText,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Calendar,
  Users,
  Award
} from 'lucide-react';
import { format } from 'date-fns';

export const ExamCard = ({ exam, onEdit, onDelete, onPublish, onClose, onView }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'draft':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'closed':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`exam-card-${exam.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg" data-testid={`exam-title-${exam.id}`}>
                {exam.title}
              </CardTitle>
            </div>
            <CardDescription className="line-clamp-2">
              {exam.description}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" data-testid={`exam-menu-${exam.id}`}>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView?.(exam)} data-testid={`exam-view-${exam.id}`}>
                <Eye className="h-4 w-4 mr-2" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(exam)} data-testid={`exam-edit-${exam.id}`}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              {exam.status === 'draft' && (
                <DropdownMenuItem onClick={() => onPublish(exam.id)} data-testid={`exam-publish-${exam.id}`}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Publish
                </DropdownMenuItem>
              )}
              {exam.status === 'published' && (
                <DropdownMenuItem onClick={() => onClose(exam.id)} data-testid={`exam-close-${exam.id}`}>
                  <XCircle className="h-4 w-4 mr-2" />
                  Close
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(exam.id)}
                className="text-destructive"
                data-testid={`exam-delete-${exam.id}`}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className={getStatusColor(exam.status)}>
            {exam.status}
          </Badge>
          <Badge variant="secondary">
            {exam.subject}
          </Badge>
        </div>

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
            <span>{exam.max_attempts} attempts</span>
          </div>
        </div>

        {(exam.start_date || exam.end_date) && (
          <div className="pt-2 border-t text-xs text-muted-foreground space-y-1">
            {exam.start_date && (
              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3" />
                <span>Starts: {formatDate(exam.start_date)}</span>
              </div>
            )}
            {exam.end_date && (
              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3" />
                <span>Ends: {formatDate(exam.end_date)}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t text-xs">
          {exam.negative_marking_enabled && (
            <Badge variant="outline" className="text-xs">
              Negative Marking
            </Badge>
          )}
          {exam.randomize_questions && (
            <Badge variant="outline" className="text-xs">
              Randomized
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
