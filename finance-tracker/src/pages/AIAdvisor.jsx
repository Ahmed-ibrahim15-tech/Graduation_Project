import { useEffect, useState } from 'react';
import { Sparkles, Lightbulb, RefreshCw, TrendingUp, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useAI } from '@/hooks/useAI';
import { formatDate } from '@/utils/format';

function renderSuggestions(suggestions) {
  if (!Array.isArray(suggestions)) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {suggestions.map((item, index) => {
        const title = typeof item === 'string' ? null : item.title;
        const text = typeof item === 'string' ? item : item.description || item.message || JSON.stringify(item);
        return (
          <div key={index} className="flex gap-3 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Lightbulb className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              {title && <p className="text-sm font-semibold">{title}</p>}
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function InsightContent({ insight }) {
  if (!insight) return null;

  if (typeof insight === 'string') {
    return <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{insight}</p>;
  }

  const { summary, suggestions, recommendations, healthScore, score, generatedAt, createdAt, riskLevel, ...rest } = insight;
  const tips = suggestions || recommendations;
  const ratingValue = healthScore ?? score;
  const otherEntries = Object.entries(rest).filter(([, v]) => typeof v === 'string' && v.trim());

  return (
    <div className="space-y-5">
      {(ratingValue !== undefined || riskLevel) && (
        <div className="flex flex-wrap items-center gap-2">
          {ratingValue !== undefined && (
            <Badge variant="success" className="text-sm">
              Financial health: {ratingValue}
              {typeof ratingValue === 'number' && ratingValue <= 100 ? '/100' : ''}
            </Badge>
          )}
          {riskLevel && <Badge variant="warning" className="capitalize text-sm">{riskLevel} risk</Badge>}
          {(generatedAt || createdAt) && (
            <span className="text-xs text-muted-foreground">Generated {formatDate(generatedAt || createdAt)}</span>
          )}
        </div>
      )}

      {summary && <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{summary}</p>}

      {otherEntries.map(([key, value]) => (
        <div key={key} className="space-y-1">
          <p className="text-sm font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
          <p className="whitespace-pre-line text-sm text-muted-foreground">{value}</p>
        </div>
      ))}

      {tips && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Suggestions</p>
          {renderSuggestions(tips)}
        </div>
      )}
    </div>
  );
}

export default function AIAdvisor() {
  const { insight, loading, error, fetchInsight, generateInsight } = useAI();
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    (async () => {
      await fetchInsight();
      setInitialLoad(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async () => {
    try {
      await generateInsight();
      toast.success('Your financial insights are ready.');
    } catch {
      toast.error('Unable to generate insights right now.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="AI Advisor" description="Get a personalized snapshot of your finances and suggestions to improve them." />

      <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Your financial snapshot</CardTitle>
              <CardDescription>Powered by analysis of your accounts, transactions, budgets and goals.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {initialLoad ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : insight ? (
            <InsightContent insight={insight} />
          ) : (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              {error ? (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-warning/10 text-warning">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">AI Advisor unavailable</p>
                    <p className="max-w-sm text-sm text-muted-foreground">{error}</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">No insights yet</p>
                    <p className="max-w-sm text-sm text-muted-foreground">
                      Generate a report to get a summary of your spending habits and tailored suggestions.
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          <Button onClick={handleGenerate} loading={loading} className="w-full sm:w-auto">
            <RefreshCw className="h-4 w-4" />
            {insight ? 'Regenerate insights' : 'Generate insights'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
