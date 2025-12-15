import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { draftingApi } from "@/api/mockApi";
import { toast } from "sonner";

interface CreateDraftModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit?: (data: any) => Promise<void>;
  templateId?: string;
  templateName?: string;
  clients: any[];
}

export function CreateDraftModal({ open, onClose, onSubmit, templateId, templateName, clients }: CreateDraftModalProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: templateName || '',
    clientId: '',
    clientName: '',
    matterDetails: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const selectedClient = clients.find(c => c.id === formData.clientId);
      const draftData = {
        ...formData,
        clientName: selectedClient?.name || '',
        templateId,
        templateName,
      };
      
      // Create draft and navigate to editor
      const newDraft = await draftingApi.createDraft(draftData);
      toast.success("Draft created! Opening editor...");
      onClose();
      setFormData({ title: '', clientId: '', clientName: '', matterDetails: '' });
      
      // Navigate to the draft editor
      navigate(`/drafting/${newDraft.id}`);
    } catch (error) {
      console.error('Error creating draft:', error);
      toast.error("Failed to create draft");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card">
        <DialogHeader>
          <DialogTitle>Create New Draft</DialogTitle>
          <DialogDescription>
            {templateName ? `Using template: ${templateName}` : 'Fill in the details to create a new draft'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Draft Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., GST Reply - ABC Ltd"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client">Select Client</Label>
            <Select value={formData.clientId} onValueChange={(value) => setFormData({ ...formData, clientId: value })} required>
              <SelectTrigger>
                <SelectValue placeholder="Choose a client" />
              </SelectTrigger>
              <SelectContent className="bg-card">
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="matterDetails">Matter Details (Optional)</Label>
            <Textarea
              id="matterDetails"
              value={formData.matterDetails}
              onChange={(e) => setFormData({ ...formData, matterDetails: e.target.value })}
              placeholder="Enter notice number, case reference, key facts, arguments, specific instructions, or any other relevant details for this draft...

You can add multiple points:
• Party names and addresses
• Key dates and events
• Specific claims or allegations
• Reference documents
• Any special instructions for AI"
              className="min-h-[150px] resize-y"
              rows={6}
            />
            <p className="text-xs text-muted-foreground">
              The more details you provide, the better the AI-generated draft will be.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                'Create Draft'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
