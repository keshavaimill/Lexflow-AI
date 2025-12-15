import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, FileText, Loader2, X } from "lucide-react";
import { draftingApi } from "@/api/mockApi";
import { toast } from "sonner";

interface ImportTemplateModalProps {
  open: boolean;
  onClose: () => void;
  onImportSuccess: (template: any) => void;
}

export function ImportTemplateModal({ open, onClose, onImportSuccess }: ImportTemplateModalProps) {
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [templateName, setTemplateName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setTemplateName(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const validTypes = ['.docx', '.doc', '.txt', '.pdf', '.rtf'];
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (validTypes.includes(ext)) {
        setSelectedFile(file);
        setTemplateName(file.name.replace(/\.[^/.]+$/, ''));
      } else {
        toast.error("Invalid file type. Please upload .docx, .doc, .txt, .pdf, or .rtf files.");
      }
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;
    
    setLoading(true);
    try {
      // Import template via API
      const result = await draftingApi.importCustomTemplate(selectedFile);
      const template = {
        ...result.template,
        name: templateName || result.template.name,
      };
      
      // Save to custom templates
      await draftingApi.saveCustomTemplate(template);
      
      toast.success("Template imported successfully!");
      onImportSuccess(template);
      handleClose();
    } catch (error) {
      console.error('Error importing template:', error);
      toast.error("Failed to import template");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setTemplateName("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import Custom Template</DialogTitle>
          <DialogDescription>
            Upload your own document template to use in the Drafting Studio
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* File Upload Zone */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
              selectedFile 
                ? 'border-accent bg-accent/5' 
                : 'border-border hover:border-accent/50 hover:bg-muted/50'
            }`}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".docx,.doc,.txt,.pdf,.rtf"
              className="hidden"
            />
            
            {selectedFile ? (
              <div className="flex items-center justify-center gap-3">
                <FileText className="h-8 w-8 text-accent" />
                <div className="text-left">
                  <p className="font-medium text-foreground">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                    setTemplateName("");
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm font-medium text-foreground">
                  Drop your template here or click to browse
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Supports .docx, .doc, .txt, .pdf, .rtf
                </p>
              </>
            )}
          </div>

          {/* Template Name */}
          {selectedFile && (
            <div className="space-y-2">
              <Label htmlFor="templateName">Template Name</Label>
              <Input
                id="templateName"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="Enter template name"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button 
              onClick={handleImport} 
              disabled={!selectedFile || loading}
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Import Template
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
