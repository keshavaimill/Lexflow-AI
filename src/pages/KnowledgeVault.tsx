import { useState, useEffect } from "react";
import { Search, Upload, FileText, Folder, Loader2, Trash2, Eye, Download, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { knowledgeApi, clientsApi } from "@/api/mockApi";
import { UploadDocumentModal } from "@/components/modals/UploadDocumentModal";

const KnowledgeVault = () => {
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [filters, setFilters] = useState({ type: '', domain: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docs, clientsData] = await Promise.all([knowledgeApi.getDocuments(), clientsApi.getClients()]);
      setDocuments(docs);
      setClients(clientsData);
    } catch { toast.error("Failed to load documents"); }
    finally { setLoading(false); }
  };

  const handleUpload = async (file: File, metadata: any) => {
    await knowledgeApi.uploadDocument(file, metadata);
    await loadData();
    toast.success("Document uploaded!");
  };

  const handleDelete = async (id: string) => {
    await knowledgeApi.deleteDocument(id);
    setDocuments(docs => docs.filter(d => d.id !== id));
    toast.success("Document deleted");
  };

  const getClientName = (clientId: string) => clients.find(c => c.id === clientId)?.name || 'Unknown';

  if (loading) return <div className="container mx-auto p-6 flex items-center justify-center min-h-[400px]"><Loader2 className="h-8 w-8 animate-spin text-accent" /></div>;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Knowledge Vault</h1>
          <p className="text-muted-foreground">Store and search all your legal documents with AI insights</p>
        </div>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground" onClick={() => setModalOpen(true)}>
          <Upload className="h-5 w-5 mr-2" />Upload Documents
        </Button>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Search documents..." className="pl-10 h-12" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
      </div>

      {documents.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documents.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase())).map((doc) => (
            <Card key={doc.id} className="hover:shadow-elevated transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent/10 rounded-lg"><FileText className="h-5 w-5 text-accent" /></div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-sm truncate">{doc.name}</CardTitle>
                    <CardDescription className="text-xs">{getClientName(doc.clientId)}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{doc.summary}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  <Badge variant="outline" className="text-xs">{doc.type}</Badge>
                  <Badge variant="secondary" className="text-xs">{doc.domain}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                  <span>{doc.date}</span><span>{doc.size}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => { setSelectedDoc(doc); setViewModalOpen(true); }}>
                    <Eye className="h-3 w-3 mr-1" />View
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(doc.id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center">
            <Folder className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No documents found</h3>
            <Button className="bg-accent hover:bg-accent/90 text-accent-foreground" onClick={() => setModalOpen(true)}>
              <Upload className="h-5 w-5 mr-2" />Upload Documents
            </Button>
          </CardContent>
        </Card>
      )}

      <UploadDocumentModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleUpload} clients={clients} />

      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="bg-card max-w-2xl">
          <DialogHeader><DialogTitle>{selectedDoc?.name}</DialogTitle></DialogHeader>
          {selectedDoc && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-muted rounded-lg"><div className="text-xs text-muted-foreground">Client</div><div className="font-medium">{getClientName(selectedDoc.clientId)}</div></div>
                <div className="p-3 bg-muted rounded-lg"><div className="text-xs text-muted-foreground">Type</div><div className="font-medium">{selectedDoc.type}</div></div>
              </div>
              <div><h4 className="text-sm font-semibold mb-2">AI Summary</h4><p className="text-sm bg-muted p-4 rounded-lg">{selectedDoc.summary}</p></div>
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" onClick={() => toast.success("Download started")}>
                <Download className="h-4 w-4 mr-2" />Download Document
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default KnowledgeVault;
