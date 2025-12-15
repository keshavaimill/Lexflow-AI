import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Check, Wand2, FileText, Scale } from "lucide-react";
import { draftingApi } from "@/api/mockApi";
import { toast } from "sonner";

interface RewriteSuggestion {
  id: string;
  title: string;
  preview: string;
  description: string;
  type: 'concise' | 'persuasive' | 'formal';
}

interface RewriteSuggestionsPanelProps {
  content: string;
  onApplySuggestion: (newContent: string) => void;
}

export function RewriteSuggestionsPanel({ content, onApplySuggestion }: RewriteSuggestionsPanelProps) {
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<RewriteSuggestion[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);

  const handleGenerateSuggestions = async () => {
    if (!content.trim()) {
      toast.error("Please add some content first");
      return;
    }

    setLoading(true);
    try {
      // API Endpoint: POST /api/drafting/rewrite-suggestions
      const result = await draftingApi.getRewriteSuggestions(content);
      setSuggestions(result.suggestions);
      setHasGenerated(true);
      toast.success("AI suggestions generated!");
    } catch (error) {
      toast.error("Failed to generate suggestions");
    } finally {
      setLoading(false);
    }
  };

  const handleApplySuggestion = async (suggestion: RewriteSuggestion) => {
    setApplying(suggestion.id);
    try {
      // API Endpoint: POST /api/drafting/apply-rewrite
      const result = await draftingApi.applyRewriteSuggestion(suggestion.id, content);
      onApplySuggestion(result.rewrittenContent);
      toast.success(`Applied "${suggestion.title}" style`);
    } catch (error) {
      toast.error("Failed to apply suggestion");
    } finally {
      setApplying(null);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'concise': return <FileText className="h-4 w-4" />;
      case 'persuasive': return <Scale className="h-4 w-4" />;
      case 'formal': return <Wand2 className="h-4 w-4" />;
      default: return <Sparkles className="h-4 w-4" />;
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'concise': return 'bg-blue-500/10 text-blue-600';
      case 'persuasive': return 'bg-orange-500/10 text-orange-600';
      case 'formal': return 'bg-purple-500/10 text-purple-600';
      default: return 'bg-accent/10 text-accent';
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3 px-4 pt-4">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2 min-w-0">
            <Sparkles className="h-4 w-4 text-accent flex-shrink-0" />
            <span className="truncate">AI Rewrite Suggestions</span>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerateSuggestions}
            disabled={loading || !content.trim()}
            className="h-8 text-xs flex-shrink-0 font-medium"
          >
            {loading ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <>
                <Wand2 className="h-3 w-3 mr-1.5" />
                {hasGenerated ? 'Regenerate' : 'Generate'}
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 px-4 pb-4">
        {!hasGenerated ? (
          <div className="text-center py-6">
            <Sparkles className="h-8 w-8 mx-auto mb-3 text-accent/60" />
            <p className="text-sm text-foreground font-medium mb-1">Click "Generate" to get AI-powered</p>
            <p className="text-sm text-foreground font-medium">rewrite suggestions for your draft</p>
          </div>
        ) : suggestions.length === 0 ? (
          <div className="text-center py-4 text-sm text-foreground">
            No suggestions available
          </div>
        ) : (
          suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className="p-4 bg-muted/50 rounded-lg border border-border/50 hover:border-accent/40 transition-all hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <Badge variant="secondary" className={`text-xs font-medium ${getTypeBadgeColor(suggestion.type)}`}>
                  {getTypeIcon(suggestion.type)}
                  <span className="ml-1.5">{suggestion.title}</span>
                </Badge>
              </div>
              
              <p className="text-xs text-foreground/80 mb-3 leading-relaxed">
                {suggestion.description}
              </p>
              
              <div className="bg-background/70 rounded-md p-3 mb-3 border border-border/30">
                <p className="text-xs text-foreground/90 italic line-clamp-3 leading-relaxed">
                  "{suggestion.preview}"
                </p>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                className="w-full h-8 text-xs font-medium"
                onClick={() => handleApplySuggestion(suggestion)}
                disabled={applying === suggestion.id}
              >
                {applying === suggestion.id ? (
                  <>
                    <Loader2 className="h-3 w-3 mr-1.5 animate-spin" />
                    Applying...
                  </>
                ) : (
                  <>
                    <Check className="h-3 w-3 mr-1.5" />
                    Apply This Style
                  </>
                )}
              </Button>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
