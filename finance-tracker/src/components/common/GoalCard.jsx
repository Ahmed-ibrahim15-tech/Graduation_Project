import { MoreVertical, Pencil, Trash2, PlusCircle, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatCurrency, formatDate, calcProgress } from '@/utils/format';
import { PRIORITY_COLORS } from '@/utils/constants';
import { cn } from '@/lib/utils';

export function GoalCard({ goal, onAddFunds, onEdit, onDelete }) {
  const pct = calcProgress(goal.currentAmount, goal.targetAmount);
  const completed = goal.isCompleted || pct >= 100;

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold leading-tight">{goal.goalName}</p>
            {goal.targetDate && <p className="text-xs text-muted-foreground">Target: {formatDate(goal.targetDate)}</p>}
          </div>
          <div className="flex items-center gap-2">
            <Badge className={cn('capitalize', PRIORITY_COLORS[goal.priority] || PRIORITY_COLORS.optional)}>
              {goal.priority || 'optional'}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit?.(goal)}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete?.(goal)} className="text-destructive focus:text-destructive">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <Progress value={pct} indicatorClassName={completed ? 'bg-success' : 'bg-primary'} />

        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">{formatCurrency(goal.currentAmount)}</span>
          <span className="text-muted-foreground">of {formatCurrency(goal.targetAmount)}</span>
        </div>

        {completed ? (
          <div className="flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm font-medium text-success">
            <CheckCircle2 className="h-4 w-4" />
            Goal reached!
          </div>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => onAddFunds?.(goal)}>
            <PlusCircle className="h-4 w-4" />
            Add funds
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
