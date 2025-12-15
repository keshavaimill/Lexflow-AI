import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, Save, Download, Mail, FileText, Sparkles, 
  RefreshCw, Scale, CheckCircle, Clock, Loader2, 
  AlignLeft, AlignCenter, AlignRight, Bold, Italic, List
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import { draftingApi } from "@/api/mockApi";
import { RewriteSuggestionsPanel } from "@/components/drafting/RewriteSuggestionsPanel";

const CLAUSE_LIBRARY = [
  { id: 1, name: "Indemnity Clause", content: "\n\nINDEMNITY\n\nThe Party shall indemnify and hold harmless the other Party against all claims, damages, losses, and expenses arising from breach of this agreement or negligence.\n" },
  { id: 2, name: "Limitation of Liability", content: "\n\nLIMITATION OF LIABILITY\n\nIn no event shall either Party be liable for any indirect, incidental, consequential, special, or exemplary damages. The total liability shall not exceed the fees paid under this agreement.\n" },
  { id: 3, name: "Termination Clause", content: "\n\nTERMINATION\n\nEither Party may terminate this agreement with 30 days written notice. Upon termination, all obligations shall cease except those which by their nature survive termination.\n" },
  { id: 4, name: "Dispute Resolution", content: "\n\nDISPUTE RESOLUTION\n\nAny dispute arising from this agreement shall first be resolved through good faith negotiation. If unresolved within 30 days, disputes shall be referred to arbitration under the Arbitration and Conciliation Act, 1996.\n" },
  { id: 5, name: "Force Majeure", content: "\n\nFORCE MAJEURE\n\nNeither Party shall be liable for failure to perform due to circumstances beyond reasonable control, including but not limited to natural disasters, war, pandemic, or government actions.\n" },
  { id: 6, name: "Confidentiality", content: "\n\nCONFIDENTIALITY\n\nBoth Parties agree to maintain strict confidentiality of all proprietary information disclosed during the term of this agreement and for a period of 3 years thereafter.\n" },
];

const DraftEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [draft, setDraft] = useState<any>(null);
  const [content, setContent] = useState("");
  const [isReviewed, setIsReviewed] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [caseLawSuggestions, setCaseLawSuggestions] = useState<any[]>([]);
  const [showCaseLaws, setShowCaseLaws] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    loadDraft();
  }, [id]);

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (draft && content !== draft.content) {
        handleAutoSave();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [draft, content]);

  const loadDraft = async () => {
    try {
      setLoading(true);
      
      // Check for content from Research "Add to Draft"
      const researchContent = sessionStorage.getItem('addToDraftContent');
      
      if (id && id !== 'new') {
        const draftData = await draftingApi.getDraft(id);
        if (draftData) {
          setDraft(draftData);
          setContent(draftData.content || "");
          setIsReviewed(draftData.status === 'human-reviewed');
        } else {
          toast.error("Draft not found");
          navigate('/drafting');
        }
      } else if (researchContent) {
        // Create new draft with research content
        const newDraft = await draftingApi.createDraft({
          title: 'Draft from Research',
          clientName: 'General',
          content: researchContent,
        });
        setDraft(newDraft);
        setContent(researchContent);
        sessionStorage.removeItem('addToDraftContent');
        navigate(`/drafting/${newDraft.id}`, { replace: true });
      } else {
        // New blank draft
        const newDraft = await draftingApi.createDraft({
          title: 'New Draft',
          clientName: 'General',
          content: '',
        });
        setDraft(newDraft);
        setContent('');
        navigate(`/drafting/${newDraft.id}`, { replace: true });
      }
    } catch (error) {
      toast.error("Failed to load draft");
    } finally {
      setLoading(false);
    }
  };

  const handleAutoSave = async () => {
    if (!draft) return;
    try {
      await draftingApi.updateDraft(draft.id, { content });
      setLastSaved(new Date());
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  };

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await draftingApi.updateDraft(draft.id, { 
        content,
        status: isReviewed ? 'human-reviewed' : 'ai-generated'
      });
      setLastSaved(new Date());
      toast.success("Draft saved successfully");
    } catch (error) {
      toast.error("Failed to save draft");
    } finally {
      setSaving(false);
    }
  };

  const handleRewrite = async (style: string) => {
    setAiProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      let rewrittenContent = content;
      
      switch (style) {
        case 'shorter':
          rewrittenContent = content.split('\n').filter((_, i) => i % 2 === 0).join('\n');
          toast.success("Content shortened by AI");
          break;
        case 'stronger':
          rewrittenContent = content.replace(/may/gi, 'shall').replace(/should/gi, 'must').replace(/could/gi, 'will');
          toast.success("Language strengthened by AI");
          break;
        case 'polite':
          rewrittenContent = "With due respect,\n\n" + content + "\n\nWe remain at your disposal for any clarification.";
          toast.success("Tone made more polite by AI");
          break;
        case 'formal':
          rewrittenContent = content.replace(/don't/gi, "do not").replace(/won't/gi, "will not").replace(/can't/gi, "cannot");
          toast.success("Language formalized by AI");
          break;
      }
      
      setContent(rewrittenContent);
      setIsReviewed(false);
    } catch (error) {
      toast.error("AI rewrite failed");
    } finally {
      setAiProcessing(false);
    }
  };

  const handleInsertClause = (clause: any) => {
    setContent(prev => prev + clause.content);
    toast.success(`"${clause.name}" inserted`);
  };

  const getSelection = () => {
    const textarea = textareaRef.current;
    if (!textarea) return { start: 0, end: 0, text: '' };
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = content.substring(start, end);
    
    return { start, end, text };
  };

  const insertText = (before: string, after: string = '', replaceSelection: boolean = true) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    const { start, end, text } = getSelection();
    const selectedText = replaceSelection && text ? text : '';
    const newText = before + selectedText + after;
    
    const newContent = 
      content.substring(0, start) + 
      newText + 
      content.substring(end);
    
    setContent(newContent);
    
    // Restore cursor position
    setTimeout(() => {
      textarea.focus();
      const newPosition = start + before.length + selectedText.length;
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
  };

  const handleBold = () => {
    insertText('**', '**');
    toast.success("Bold formatting applied");
  };

  const handleItalic = () => {
    insertText('*', '*');
    toast.success("Italic formatting applied");
  };

  const handleList = () => {
    const { start, end, text } = getSelection();
    if (text) {
      // Convert selected text to list
      const lines = text.split('\n').filter(line => line.trim());
      const listItems = lines.map(line => `- ${line.trim()}`).join('\n');
      const newContent = 
        content.substring(0, start) + 
        listItems + 
        content.substring(end);
      setContent(newContent);
      toast.success("List formatting applied");
    } else {
      // Insert a new list item at cursor
      insertText('- ', '');
      toast.success("List item inserted");
    }
  };

  const handleAlign = (alignment: 'left' | 'center' | 'right') => {
    const { start, end, text } = getSelection();
    if (text) {
      const lines = text.split('\n');
      let alignedText = '';
      
      switch (alignment) {
        case 'center':
          alignedText = lines.map(line => {
            const trimmed = line.trim();
            return trimmed ? `  ${trimmed}` : line;
          }).join('\n');
          break;
        case 'right':
          alignedText = lines.map(line => {
            const trimmed = line.trim();
            return trimmed ? `    ${trimmed}` : line;
          }).join('\n');
          break;
        default: // left
          alignedText = lines.map(line => line.trimStart()).join('\n');
      }
      
      const newContent = 
        content.substring(0, start) + 
        alignedText + 
        content.substring(end);
      setContent(newContent);
      toast.success(`Text aligned ${alignment}`);
    } else {
      toast.info("Select text to align");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault();
      handleBold();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
      e.preventDefault();
      handleItalic();
    }
  };

  const handleSuggestCaseLaws = async () => {
    setAiProcessing(true);
    setShowCaseLaws(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setCaseLawSuggestions([
        { id: 1, citation: '[2024] GSTAT 1234', title: 'Commissioner vs ABC Industries', relevance: 92 },
        { id: 2, citation: '[2023] ITR 5678', title: 'XYZ Corp vs ITO', relevance: 88 },
        { id: 3, citation: '[2024] HC 9012', title: 'Union of India vs DEF Traders', relevance: 75 },
      ]);
    } finally {
      setAiProcessing(false);
    }
  };

  const handleExport = (format: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft?.title || 'draft'}.${format === 'pdf' ? 'txt' : format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported as ${format.toUpperCase()}`);
  };

  const handleSendEmail = () => {
    const subject = encodeURIComponent(draft?.title || 'Legal Draft');
    const body = encodeURIComponent(content);
    window.open(`mailto:?subject=${subject}&body=${body}`);
    toast.success("Email client opened");
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <Button variant="ghost" size="icon" onClick={() => navigate('/drafting')} className="flex-shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-foreground truncate">{draft?.title || 'Draft Editor'}</h1>
            <div className="flex items-center gap-2 text-sm text-foreground mt-1">
              <span className="font-medium">{draft?.clientName}</span>
              {lastSaved && (
                <>
                  <span className="text-muted-foreground">•</span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Saved {lastSaved.toLocaleTimeString()}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3 flex-shrink-0">
          <Badge 
            variant={isReviewed ? 'default' : 'secondary'} 
            className={`gap-1 ${isReviewed ? 'bg-success text-success-foreground' : ''}`}
          >
            {isReviewed ? (
              <><CheckCircle className="h-3 w-3" /> Human Reviewed</>
            ) : (
              <><Sparkles className="h-3 w-3" /> AI Generated</>
            )}
          </Badge>
          
          <div className="flex items-center gap-2">
            <Label htmlFor="reviewed" className="text-sm font-medium text-foreground">Mark Reviewed</Label>
            <Switch
              id="reviewed"
              checked={isReviewed}
              onCheckedChange={setIsReviewed}
            />
          </div>
        </div>
      </div>

      {/* Disclaimer Banner */}
      <Card className="border-warning/30 bg-warning/10">
        <CardContent className="p-4 flex items-center gap-3 text-sm">
          <Scale className="h-5 w-5 text-warning flex-shrink-0" />
          <span className="text-foreground font-medium">
            ⚖️ AI outputs are assistance only. Final legal responsibility stays with you.
          </span>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Editor */}
        <div className="lg:col-span-3 space-y-4">
          {/* Toolbar */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-4">
                {/* Top Row - Formatting & AI Tools */}
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Text formatting */}
                  <div className="flex items-center gap-1 border-r border-border pr-3">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 hover:bg-muted"
                      onClick={handleBold}
                      title="Bold (Ctrl+B)"
                    >
                      <Bold className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 hover:bg-muted"
                      onClick={handleItalic}
                      title="Italic (Ctrl+I)"
                    >
                      <Italic className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 hover:bg-muted"
                      onClick={handleList}
                      title="Bullet List"
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Alignment */}
                  <div className="flex items-center gap-1 border-r border-border pr-3">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 hover:bg-muted"
                      onClick={() => handleAlign('left')}
                      title="Align Left"
                    >
                      <AlignLeft className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 hover:bg-muted"
                      onClick={() => handleAlign('center')}
                      title="Align Center"
                    >
                      <AlignCenter className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 hover:bg-muted"
                      onClick={() => handleAlign('right')}
                      title="Align Right"
                    >
                      <AlignRight className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* AI Tools */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" disabled={aiProcessing} className="h-9">
                          {aiProcessing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                          Rewrite
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-card">
                        <DropdownMenuItem onClick={() => handleRewrite('shorter')}>Make Shorter</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRewrite('stronger')}>Make Stronger</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRewrite('polite')}>More Polite</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRewrite('formal')}>More Formal</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="h-9">
                          <FileText className="h-4 w-4 mr-2" />
                          Insert Clause
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56 bg-card">
                        {CLAUSE_LIBRARY.map(clause => (
                          <DropdownMenuItem key={clause.id} onClick={() => handleInsertClause(clause)}>
                            {clause.name}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Button variant="outline" size="sm" onClick={handleSuggestCaseLaws} disabled={aiProcessing} className="h-9">
                      <Scale className="h-4 w-4 mr-2" />
                      Suggest Case Laws
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Bottom Row - Actions */}
                <div className="flex items-center justify-end gap-2 flex-wrap">
                  <Button variant="outline" size="sm" onClick={handleSave} disabled={saving} className="h-9">
                    {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                    Save
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-9">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-card">
                      <DropdownMenuItem onClick={() => handleExport('docx')}>Word (.docx)</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('pdf')}>PDF</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('txt')}>Plain Text</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button variant="outline" size="sm" onClick={handleSendEmail} className="h-9">
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Editor Area */}
          <Card className="flex-1">
            <CardContent className="p-6">
              <Textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Start drafting your document here..."
                className="min-h-[600px] w-full resize-none border-0 focus-visible:ring-0 text-base leading-relaxed font-serif bg-transparent"
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          {/* AI Rewrite Suggestions Panel */}
          <RewriteSuggestionsPanel
            content={content}
            onApplySuggestion={(newContent) => {
              setContent(newContent);
              setIsReviewed(false);
            }}
          />

          {/* Case Law Suggestions */}
          {showCaseLaws && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Scale className="h-4 w-4 text-accent" />
                  Suggested Case Laws
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {caseLawSuggestions.map(law => (
                  <div key={law.id} className="p-3 bg-muted rounded-lg border border-border/50">
                    <div className="font-semibold text-sm text-foreground">{law.title}</div>
                    <div className="text-xs text-foreground/70 mt-1 font-mono">{law.citation}</div>
                    <div className="flex items-center justify-between mt-3">
                      <Badge variant="secondary" className="text-xs font-medium">{law.relevance}% relevant</Badge>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-7 text-xs"
                        onClick={() => {
                          setContent(prev => prev + `\n\nAs held in ${law.title} ${law.citation}, ...`);
                          toast.success("Case law reference added");
                        }}
                      >
                        Add to Draft
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Clause Library Quick Access */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4 text-accent" />
                Quick Clauses
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {CLAUSE_LIBRARY.slice(0, 4).map(clause => (
                <Button
                  key={clause.id}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs h-9 font-medium"
                  onClick={() => handleInsertClause(clause)}
                >
                  {clause.name}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Draft Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Draft Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-foreground font-medium">Client</span>
                <span className="text-foreground font-semibold">{draft?.clientName}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-foreground font-medium">Status</span>
                <Badge 
                  variant={isReviewed ? 'default' : 'secondary'} 
                  className={`text-xs font-medium ${isReviewed ? 'bg-success text-success-foreground' : ''}`}
                >
                  {isReviewed ? 'Reviewed' : 'Draft'}
                </Badge>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-foreground font-medium">Words</span>
                <span className="text-foreground font-semibold">{content.split(/\s+/).filter(Boolean).length}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-foreground font-medium">Characters</span>
                <span className="text-foreground font-semibold">{content.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DraftEditor;
