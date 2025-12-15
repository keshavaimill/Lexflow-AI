import { useState } from "react";
import { Search, BookOpen, Filter, Loader2, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { researchApi } from "@/api/mockApi";
import { ResearchDetailModal } from "@/components/modals/ResearchDetailModal";
import { FilterModal } from "@/components/modals/FilterModal";
import { useNavigate } from "react-router-dom";

const Research = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<any>(null);
  const [filters, setFilters] = useState<any>(null);
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const handleSearch = async (query?: string) => {
    const searchTerm = query || searchQuery;
    if (!searchTerm.trim()) {
      toast.error("Please enter a search query");
      return;
    }

    try {
      setLoading(true);
      const data = await researchApi.search(searchTerm, filters);
      setResults(data);
    } catch (error) {
      toast.error("Failed to search");
    } finally {
      setLoading(false);
    }
  };

  const handleExampleQuery = (query: string) => {
    setSearchQuery(query);
    handleSearch(query);
  };

  const handleViewDetails = (result: any) => {
    setSelectedResult(result);
    setDetailModalOpen(true);
  };

  const handleAddToDraft = (content: string) => {
    // Store in session storage for draft creation
    sessionStorage.setItem('addToDraftContent', content);
    toast.success("Content added. Opening draft editor...");
    navigate('/drafting/new');
  };

  const handleApplyFilters = (newFilters: any) => {
    setFilters(newFilters);
    if (searchQuery) {
      handleSearch();
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Research & Case Law AI</h1>
        <p className="text-muted-foreground">
          Find relevant judgments, circulars, and legal precedents powered by AI
        </p>
      </div>

      {/* Large Search Section */}
      <Card className="border-accent/20">
        <CardContent className="p-8">
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Ask a legal question or search for case laws..."
                className="pl-14 h-14 text-lg bg-background border-border shadow-soft"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button
                size="lg"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-accent hover:bg-accent/90 text-accent-foreground"
                onClick={() => handleSearch()}
                disabled={loading}
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Search'}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 justify-center">
              <span className="text-sm text-muted-foreground">Try:</span>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 text-xs"
                onClick={() => handleExampleQuery("ITC eligibility on construction services")}
              >
                ITC eligibility on construction services
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 text-xs"
                onClick={() => handleExampleQuery("Section 67 GST Act interpretation")}
              >
                Section 67 GST Act interpretation
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 text-xs"
                onClick={() => handleExampleQuery("Recent e-commerce GST judgments")}
              >
                Recent e-commerce GST judgments
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results or Empty State */}
      {results ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">
              {results.totalResults} results for "{results.query}"
            </h3>
            <Button variant="outline" size="sm" onClick={() => setFilterModalOpen(true)}>
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>

          <div className="grid gap-4">
            {results.results.map((result: any) => (
              <Card key={result.id} className="hover:shadow-elevated transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle 
                        className="text-lg mb-2 cursor-pointer hover:text-accent transition-colors"
                        onClick={() => handleViewDetails(result)}
                      >
                        {result.title}
                      </CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Badge variant="outline">{result.citation}</Badge>
                        <span>•</span>
                        <span>{result.court}</span>
                        <span>•</span>
                        <span>{result.year}</span>
                      </div>
                      <CardDescription className="text-sm">{result.summary}</CardDescription>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className="bg-accent/20 text-accent-foreground">
                        {result.relevance}% Match
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {result.keywords.map((keyword: string, idx: number) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleViewDetails(result)}
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      View Full Judgment
                    </Button>
                    <Button 
                      size="sm" 
                      className="bg-accent hover:bg-accent/90 text-accent-foreground"
                      onClick={() => {
                        const content = `**${result.title}**\n*${result.citation} | ${result.court} | ${result.year}*\n\n${result.summary}`;
                        handleAddToDraft(content);
                      }}
                    >
                      Add to Draft
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 space-y-4">
          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto">
            <BookOpen className="h-10 w-10 text-muted-foreground" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Start your legal research
            </h3>
            <p className="text-sm text-muted-foreground">
              Enter your legal query above to get AI-powered research results with relevant case laws, 
              statutory provisions, and expert analysis.
            </p>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <ResearchDetailModal
        open={detailModalOpen}
        onClose={() => {
          setDetailModalOpen(false);
          setSelectedResult(null);
        }}
        result={selectedResult}
        onAddToDraft={handleAddToDraft}
      />

      {/* Filter Modal */}
      <FilterModal
        open={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        onApply={handleApplyFilters}
        currentFilters={filters}
      />
    </div>
  );
};

export default Research;
