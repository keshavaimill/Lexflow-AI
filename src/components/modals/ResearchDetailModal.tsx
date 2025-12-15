import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Copy, Download, BookOpen, Loader2, Scale, Bookmark } from "lucide-react";
import { researchApi } from "@/api/mockApi";
import { toast } from "sonner";

interface ResearchDetailModalProps {
  open: boolean;
  onClose: () => void;
  result: any;
  onAddToDraft?: (content: string) => void;
}

export function ResearchDetailModal({ open, onClose, result, onAddToDraft }: ResearchDetailModalProps) {
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<any>(null);

  useEffect(() => {
    if (open && result) {
      loadDetails();
    }
  }, [open, result]);

  const loadDetails = async () => {
    setLoading(true);
    try {
      const data = await researchApi.getDocument(result.id);
      setDetails(data);
    } catch (error) {
      toast.error("Failed to load judgment details");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRatio = () => {
    if (details?.ratio) {
      navigator.clipboard.writeText(details.ratio);
      toast.success("Ratio copied to clipboard");
    }
  };

  const handleAddToDraft = () => {
    if (onAddToDraft && details) {
      const content = `
**${result.title}**
*${result.citation} | ${result.court} | ${result.year}*

**Ratio Decidendi:**
${details.ratio}

**Key Paragraphs:**
${details.keyParagraphs?.map((p: any) => `Para ${p.number}: ${p.text}`).join('\n\n')}

**Relevant Sections:** ${details.relevantSections?.join(', ')}
      `;
      onAddToDraft(content);
      toast.success("Added to draft");
      onClose();
    }
  };

  if (!result) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-lg bg-accent/10">
              <Scale className="h-6 w-6 text-accent" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl mb-2">{result.title}</DialogTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{result.citation}</Badge>
                <Badge variant="secondary">{result.court}</Badge>
                <Badge variant="secondary">{result.year}</Badge>
                <Badge className="bg-accent/20 text-accent-foreground">
                  {result.relevance}% Match
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
          </div>
        ) : details ? (
          <div className="space-y-6 mt-4">
            {/* Summary */}
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-2">SUMMARY</h3>
              <p className="text-foreground">{result.summary}</p>
            </div>

            <Separator />

            {/* Ratio Decidendi */}
            <Card className="border-accent/20 bg-accent/5">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Ratio Decidendi
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={handleCopyRatio}>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-foreground">{details.ratio}</p>
              </CardContent>
            </Card>

            {/* Key Paragraphs */}
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3">KEY PARAGRAPHS</h3>
              <div className="space-y-3">
                {details.keyParagraphs?.map((para: any) => (
                  <Card key={para.number}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Badge variant="outline" className="shrink-0">Para {para.number}</Badge>
                        <p className="text-sm text-foreground">{para.text}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Relevant Sections */}
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3">RELEVANT SECTIONS</h3>
              <div className="flex flex-wrap gap-2">
                {details.relevantSections?.map((section: string, idx: number) => (
                  <Badge key={idx} variant="secondary">{section}</Badge>
                ))}
              </div>
            </div>

            {/* Keywords */}
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3">KEYWORDS</h3>
              <div className="flex flex-wrap gap-2">
                {result.keywords?.map((keyword: string, idx: number) => (
                  <Badge key={idx} variant="outline">{keyword}</Badge>
                ))}
              </div>
            </div>

            <Separator />

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Button variant="outline" className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
              <Button variant="outline" className="flex-1">
                <Bookmark className="h-4 w-4 mr-2" />
                Save to Library
              </Button>
              <Button 
                className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"
                onClick={handleAddToDraft}
              >
                <FileText className="h-4 w-4 mr-2" />
                Add to Draft
              </Button>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
