import { MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { formatCurrency, toTitleCase, calcProgress } from '@/utils/format';

function getIndicatorClass(pct) {
  if (pct >= 100) return 'bg-destructive';
  if (pct >= 80) return 'bg-warning';
  return 'bg-primary';
}

function getBadgeVariant(pct) {
  if (pct >= 100) return 'destructive';
  if (pct >= 80) return 'warning';
  return 'success';
}

export function BudgetCard({ budget, onEdit, onDelete }) {
  const pct = calcProgress(budget.spent, budget.amount);
  const categoryName = typeof budget.categoryId === 'object' ? budget.categoryId?.categoryName : 'Category';
  const remaining = Math.max((budget.amount || 0) - (budget.spent || 0), 0);

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold leading-tight">{categoryName}</p>
            <p className="text-xs text-muted-foreground">{toTitleCase(budget.interval)} budget</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={getBadgeVariant(pct)}>{Math.round(pct)}%</Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit?.(budget)}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete?.(budget)} className="text-destructive focus:text-destructive">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <Progress value={pct} indicatorClassName={getIndicatorClass(pct)} />

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Spent <span className="font-semibold text-foreground">{formatCurrency(budget.spent)}</span>
          </span>
          <span className="text-muted-foreground">
            of <span className="font-semibold text-foreground">{formatCurrency(budget.amount)}</span>
          </span>
        </div>
        <p className="text-xs text-muted-foreground">{formatCurrency(remaining)} remaining this {budget.interval?.replace('ly', '')}</p>
      </CardContent>
    </Card>
  );
}
