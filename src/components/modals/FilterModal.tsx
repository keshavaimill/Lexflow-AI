import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";

interface FilterModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
  currentFilters?: any;
}

export function FilterModal({ open, onClose, onApply, currentFilters }: FilterModalProps) {
  const [filters, setFilters] = useState({
    domains: currentFilters?.domains || ['GST', 'Income Tax', 'Corporate'],
    courts: currentFilters?.courts || ['Supreme Court', 'High Court', 'Tribunal', 'AAR'],
    yearRange: currentFilters?.yearRange || [2015, 2025],
    docTypes: currentFilters?.docTypes || ['Judgment', 'Circular', 'Notification'],
  });

  const domainOptions = ['GST', 'Income Tax', 'Corporate', 'Companies Act', 'ROC/MCA'];
  const courtOptions = ['Supreme Court', 'High Court', 'ITAT', 'GSTAT', 'AAR', 'NCLT', 'Tribunal'];
  const docTypeOptions = ['Judgment', 'Circular', 'Notification', 'Rule', 'Amendment'];

  const toggleArrayItem = (array: string[], item: string) => {
    return array.includes(item)
      ? array.filter(i => i !== item)
      : [...array, item];
  };

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleReset = () => {
    setFilters({
      domains: domainOptions,
      courts: courtOptions,
      yearRange: [2010, 2025],
      docTypes: docTypeOptions,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card max-w-md">
        <DialogHeader>
          <DialogTitle>Filter Results</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Domain */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">Domain</Label>
            <div className="grid grid-cols-2 gap-2">
              {domainOptions.map((domain) => (
                <div key={domain} className="flex items-center space-x-2">
                  <Checkbox
                    id={`domain-${domain}`}
                    checked={filters.domains.includes(domain)}
                    onCheckedChange={() =>
                      setFilters({ ...filters, domains: toggleArrayItem(filters.domains, domain) })
                    }
                  />
                  <label htmlFor={`domain-${domain}`} className="text-sm">
                    {domain}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Court/Forum */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">Court / Forum</Label>
            <div className="grid grid-cols-2 gap-2">
              {courtOptions.map((court) => (
                <div key={court} className="flex items-center space-x-2">
                  <Checkbox
                    id={`court-${court}`}
                    checked={filters.courts.includes(court)}
                    onCheckedChange={() =>
                      setFilters({ ...filters, courts: toggleArrayItem(filters.courts, court) })
                    }
                  />
                  <label htmlFor={`court-${court}`} className="text-sm">
                    {court}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Year Range */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">
              Year Range: {filters.yearRange[0]} - {filters.yearRange[1]}
            </Label>
            <Slider
              value={filters.yearRange}
              onValueChange={(value) => setFilters({ ...filters, yearRange: value })}
              min={2000}
              max={2025}
              step={1}
              className="mt-2"
            />
          </div>

          {/* Document Type */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">Document Type</Label>
            <div className="grid grid-cols-2 gap-2">
              {docTypeOptions.map((docType) => (
                <div key={docType} className="flex items-center space-x-2">
                  <Checkbox
                    id={`doc-${docType}`}
                    checked={filters.docTypes.includes(docType)}
                    onCheckedChange={() =>
                      setFilters({ ...filters, docTypes: toggleArrayItem(filters.docTypes, docType) })
                    }
                  />
                  <label htmlFor={`doc-${docType}`} className="text-sm">
                    {docType}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleApply} className="bg-accent hover:bg-accent/90 text-accent-foreground">
            Apply Filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
