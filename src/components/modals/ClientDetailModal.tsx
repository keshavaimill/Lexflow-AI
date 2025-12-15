import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, FileText, Calendar, MessageSquare, Clock, Edit, Trash2 } from "lucide-react";
import { knowledgeApi, draftingApi } from "@/api/mockApi";
import { CommunicationPanel } from "@/components/client/CommunicationPanel";

interface ClientDetailModalProps {
  open: boolean;
  onClose: () => void;
  client: any;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function ClientDetailModal({ open, onClose, client, onEdit, onDelete }: ClientDetailModalProps) {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<any[]>([]);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && client) {
      loadClientData();
    }
  }, [open, client]);

  const loadClientData = async () => {
    setLoading(true);
    try {
      const [docs, allDrafts] = await Promise.all([
        knowledgeApi.getDocuments({ clientId: client.id }),
        draftingApi.getDraft(''),
      ]);
      setDocuments(docs);
      // Filter drafts for this client
      const clientDrafts = (await import('@/api/mockApi')).draftingApi;
      const draftsData = JSON.parse(localStorage.getItem('lexflow_drafts') || '[]');
      setDrafts(draftsData.filter((d: any) => d.clientId === client.id));
    } catch (error) {
      console.error('Failed to load client data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!client) return null;

  const upcomingDeadlines = [
    { date: '2025-12-20', title: 'GSTR-3B Filing', type: 'GST' },
    { date: '2025-12-31', title: 'TDS Return Q3', type: 'TDS' },
    { date: '2026-01-15', title: 'Advance Tax', type: 'Income Tax' },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between pr-12">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-lg bg-muted flex items-center justify-center">
                <Building2 className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <DialogTitle className="text-2xl">{client.name}</DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="secondary">{client.type}</Badge>
                  <Badge variant={client.status === 'active' ? 'default' : 'secondary'}>
                    {client.status}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 my-4">
          {client.gstin && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="text-xs text-muted-foreground">GSTIN</div>
              <div className="font-mono font-medium">{client.gstin}</div>
            </div>
          )}
          {client.pan && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="text-xs text-muted-foreground">PAN</div>
              <div className="font-mono font-medium">{client.pan}</div>
            </div>
          )}
        </div>

        <Tabs defaultValue="matters" className="mt-4">
          <TabsList className="bg-muted">
            <TabsTrigger value="matters">
              <FileText className="h-4 w-4 mr-2" />
              Matters & Drafts
            </TabsTrigger>
            <TabsTrigger value="documents">
              <FileText className="h-4 w-4 mr-2" />
              Documents
            </TabsTrigger>
            <TabsTrigger value="deadlines">
              <Calendar className="h-4 w-4 mr-2" />
              Deadlines
            </TabsTrigger>
            <TabsTrigger value="communications">
              <MessageSquare className="h-4 w-4 mr-2" />
              Communications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="matters" className="space-y-4 mt-4">
            {drafts.length > 0 ? (
              drafts.map((draft) => (
                <Card key={draft.id}>
                  <CardContent className="p-4">
                    <div 
                      className="flex items-start justify-between cursor-pointer"
                      onClick={() => {
                        onClose();
                        navigate(`/drafting/${draft.id}`);
                      }}
                    >
                      <div>
                        <h4 className="font-medium">{draft.title}</h4>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>Last edited: {new Date(draft.lastEdited).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Badge 
                        variant={
                          draft.status === 'ai-generated' ? 'secondary' :
                          draft.status === 'human-reviewed' ? 'default' : 'outline'
                        }
                        className={
                          draft.status === 'ai-generated' ? 'bg-warning/20 text-warning-foreground border-warning' :
                          draft.status === 'human-reviewed' ? 'bg-success text-success-foreground border-success font-medium' :
                          ''
                        }
                      >
                        {draft.status === 'ai-generated' ? '🤖 AI-Generated' :
                         draft.status === 'human-reviewed' ? '✅ Reviewed' : '📝 In Progress'}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No drafts or matters for this client yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="documents" className="space-y-4 mt-4">
            {documents.length > 0 ? (
              documents.map((doc) => (
                <Card key={doc.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium">{doc.name}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{doc.summary}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline">{doc.type}</Badge>
                          <Badge variant="outline">{doc.domain}</Badge>
                          <span className="text-xs text-muted-foreground">{doc.date}</span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">View</Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No documents uploaded for this client</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="deadlines" className="space-y-4 mt-4">
            {upcomingDeadlines.map((deadline, idx) => (
              <Card key={idx}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-warning/10">
                        <Calendar className="h-5 w-5 text-warning" />
                      </div>
                      <div>
                        <h4 className="font-medium">{deadline.title}</h4>
                        <p className="text-sm text-muted-foreground">Due: {deadline.date}</p>
                      </div>
                    </div>
                    <Badge variant="outline">{deadline.type}</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="communications" className="mt-4">
            <CommunicationPanel clientId={client.id} clientName={client.name} />
          </TabsContent>
        </Tabs>

        {(onEdit || onDelete) && (
          <div className="mt-6 flex justify-end gap-2 border-t pt-4">
            {onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
            {onDelete && (
              <Button variant="destructive" size="sm" onClick={onDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
