import { useState, useEffect } from "react";
import { FileText, Search, Sparkles, Loader2, Upload, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { draftingApi, clientsApi, knowledgeApi } from "@/api/mockApi";
import { CreateDraftModal } from "@/components/modals/CreateDraftModal";
import { ImportTemplateModal } from "@/components/drafting/ImportTemplateModal";
import { UploadDocumentModal } from "@/components/modals/UploadDocumentModal";

const templateCategories = [
  {
    category: "GST & Indirect Tax",
    templates: [
      { id: 1, name: "Reply to GST Show Cause Notice", description: "Standard format for SCN replies", popular: true },
      { id: 2, name: "GST Refund Application", description: "Format for claiming GST refunds" },
      { id: 3, name: "Appeal to Commissioner (Appeals)", description: "First appeal format" },
      { id: 4, name: "Writ Petition - GST Matter", description: "High Court writ petition template" },
    ],
  },
  {
    category: "Income Tax",
    templates: [
      { id: 5, name: "Reply to Income Tax Notice", description: "Response to Section 143(2) notice", popular: true },
      { id: 6, name: "Tax Audit Report Cover Letter", description: "Submission of audit reports" },
      { id: 7, name: "Rectification Application", description: "Section 154 rectification request" },
      { id: 8, name: "Appeal to CIT(A)", description: "First appellate authority appeal" },
    ],
  },
  {
    category: "Corporate & ROC",
    templates: [
      { id: 9, name: "Board Resolution - General", description: "Multi-purpose board resolution", popular: true },
      { id: 10, name: "Shareholders Resolution", description: "Ordinary and special resolutions" },
      { id: 11, name: "Director Appointment Letter", description: "Official appointment documentation" },
      { id: 12, name: "MoA Amendment Draft", description: "Memorandum of Association changes" },
    ],
  },
  {
    category: "Compliance & Legal",
    templates: [
      { id: 13, name: "Legal Opinion Format", description: "Standard legal opinion structure" },
      { id: 14, name: "Power of Attorney", description: "General and specific PoA formats" },
      { id: 15, name: "Indemnity Bond", description: "Indemnity undertaking template" },
      { id: 16, name: "Affidavit Format", description: "Court-ready affidavit template" },
    ],
  },
];

const DraftingStudio = () => {
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<any[]>([]);
  const [customTemplates, setCustomTemplates] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [uploadDocModalOpen, setUploadDocModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [templatesData, clientsData, customTemplatesData] = await Promise.all([
        draftingApi.getTemplates(),
        clientsApi.getClients(),
        draftingApi.getCustomTemplates(),
      ]);
      setTemplates(templatesData);
      setClients(clientsData);
      setCustomTemplates(customTemplatesData);
    } catch (error) {
      toast.error("Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCustomTemplate = async (templateId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await draftingApi.deleteCustomTemplate(templateId);
      setCustomTemplates(prev => prev.filter(t => t.id !== templateId));
      toast.success("Custom template deleted");
    } catch (error) {
      toast.error("Failed to delete template");
    }
  };

  const handleImportSuccess = (template: any) => {
    setCustomTemplates(prev => [...prev, template]);
  };

  const handleDocumentUpload = async (file: File, metadata: any) => {
    try {
      await knowledgeApi.uploadDocument(file, metadata);
      toast.success("Document uploaded to Knowledge Vault");
    } catch (error) {
      toast.error("Failed to upload document");
    }
  };

  const handleCreateDraft = async (data: any) => {
    try {
      await draftingApi.createDraft(data);
      toast.success("Draft created successfully!");
    } catch (error) {
      toast.error("Failed to create draft");
    }
  };

  const handleTemplateClick = (template: any) => {
    setSelectedTemplate(template);
    setModalOpen(true);
  };

  const filteredTemplates = templates.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedTemplates = filteredTemplates.reduce((acc, template) => {
    if (!acc[template.category]) {
      acc[template.category] = [];
    }
    acc[template.category].push(template);
    return acc;
  }, {} as Record<string, any[]>);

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
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Drafting Studio</h1>
        <p className="text-muted-foreground">
          Choose a template to start drafting with AI assistance
        </p>
      </div>

      {/* Search Bar and Import Button */}
      <div className="flex gap-3 max-w-3xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none z-10" />
          <Input
            type="search"
            placeholder="Search templates by name, type, or keyword..."
            className="pl-12 h-12 bg-card border-border shadow-soft"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button
          onClick={() => setImportModalOpen(true)}
          className="h-12 bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          <Upload className="h-4 w-4 mr-2" />
          Import Template
        </Button>
        <Button
          variant="outline"
          onClick={() => setUploadDocModalOpen(true)}
          className="h-12"
        >
          <Upload className="h-4 w-4 mr-2" />
          Upload Document
        </Button>
      </div>

      {/* AI Suggestion Card */}
      <Card className="border-accent/30 bg-accent/5">
        <CardContent className="p-4 flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground mb-1">AI Suggestion</p>
            <p className="text-sm text-muted-foreground">
              Based on your recent work, you might need: "Reply to GST Show Cause Notice" for ABC Pvt Ltd
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Custom Templates Section */}
      {customTemplates.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <Upload className="h-5 w-5 text-accent" />
            Custom Templates
            <Badge variant="secondary" className="ml-2">{customTemplates.length}</Badge>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {customTemplates
              .filter(t => 
                t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.description?.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((template) => (
              <Card
                key={template.id}
                className="hover:shadow-elevated transition-all cursor-pointer group hover:border-accent/50 relative"
                onClick={() => handleTemplateClick(template)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base group-hover:text-accent transition-colors">
                      {template.name}
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => handleDeleteCustomTemplate(template.id, e)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  <CardDescription className="text-sm">
                    {template.description || 'Custom imported template'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline" className="text-xs">Custom</Badge>
                    <span>Imported template</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Template Categories */}
      <div className="space-y-8">
        {Object.entries(groupedTemplates).map(([category, categoryTemplates]) => (
          <div key={category}>
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-accent" />
              {category}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(categoryTemplates as any[]).map((template: any) => (
                <Card
                  key={template.id}
                  className="hover:shadow-elevated transition-all cursor-pointer group hover:border-accent/50"
                  onClick={() => handleTemplateClick(template)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base group-hover:text-accent transition-colors">
                        {template.name}
                      </CardTitle>
                      {template.popular && (
                        <Badge variant="secondary" className="bg-accent text-accent-foreground font-medium border-accent">
                          Popular
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="text-sm">
                      {template.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Sparkles className="h-3 w-3" />
                      <span>AI-powered generation</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>

      <CreateDraftModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedTemplate(null);
        }}
        onSubmit={handleCreateDraft}
        templateId={selectedTemplate?.id}
        templateName={selectedTemplate?.name}
        clients={clients}
      />

      <ImportTemplateModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImportSuccess={handleImportSuccess}
      />

      <UploadDocumentModal
        open={uploadDocModalOpen}
        onClose={() => setUploadDocModalOpen(false)}
        onSubmit={handleDocumentUpload}
        clients={clients}
      />

      {/* Empty State Actions */}
      <Card className="border-dashed">
        <CardContent className="p-8 text-center">
          <div className="max-w-md mx-auto space-y-3">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto">
              <FileText className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Need a custom template?</h3>
            <p className="text-sm text-muted-foreground">
              Import your own document templates or contact support for custom template creation.
            </p>
            <Button
              variant="outline"
              onClick={() => setImportModalOpen(true)}
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Your Template
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DraftingStudio;
