import { useState, useEffect, useRef } from "react";
import { CheckSquare, Upload, Calendar, Loader2, FileText, AlertTriangle, CheckCircle, Clock, X, CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { complianceApi } from "@/api/mockApi";
import { CalendarView } from "@/components/compliance/CalendarView";

const Compliance = () => {
  const [loading, setLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [reconciliationResult, setReconciliationResult] = useState<any>(null);
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [allDeadlines, setAllDeadlines] = useState<any[]>([]);
  const [reminders, setReminders] = useState({ whatsapp: true, email: true, sms: false });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadDeadlines();
    loadAllDeadlines();
  }, []);

  const loadDeadlines = async () => {
    try {
      const data = await complianceApi.getDeadlines('2025-12');
      setDeadlines(data);
    } catch (error) {
      console.error('Failed to load deadlines:', error);
    }
  };

  const loadAllDeadlines = async () => {
    // Load deadlines for calendar view (multiple months)
    const calendarDeadlines = [
      { date: '2025-12-11', title: 'GSTR-1', description: 'Monthly return for Nov 2025', type: 'GST', clients: 12 },
      { date: '2025-12-20', title: 'GSTR-3B', description: 'Summary return for Nov 2025', type: 'GST', clients: 15 },
      { date: '2025-12-31', title: 'TDS Return', description: 'Form 24Q for Q3', type: 'TDS', clients: 8 },
      { date: '2025-12-15', title: 'Advance Tax', description: 'Q3 Instalment', type: 'Income Tax', clients: 5 },
      { date: '2025-12-30', title: 'MGT-7', description: 'Annual Return Filing', type: 'ROC', clients: 3 },
      { date: '2026-01-11', title: 'GSTR-1', description: 'Monthly return for Dec 2025', type: 'GST', clients: 12 },
      { date: '2026-01-20', title: 'GSTR-3B', description: 'Summary return for Dec 2025', type: 'GST', clients: 15 },
      { date: '2026-01-31', title: 'TDS Return', description: 'Form 24Q for Q3', type: 'TDS', clients: 8 },
    ];
    setAllDeadlines(calendarDeadlines);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setReconciliationResult(null);
      toast.success(`File "${file.name}" selected`);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setUploadedFile(file);
      setReconciliationResult(null);
      toast.success(`File "${file.name}" selected`);
    }
  };

  const handleUploadAndReconcile = async () => {
    if (!uploadedFile) {
      toast.error("Please select a file first");
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Upload file
      const uploadResult = await complianceApi.uploadFile(uploadedFile, 'GSTR-2B');
      setUploadProgress(100);
      clearInterval(progressInterval);

      toast.success("File uploaded successfully! Starting reconciliation...");

      // Run reconciliation
      const reconcileResult = await complianceApi.reconcile(uploadResult.fileId);
      setReconciliationResult(reconcileResult);
      toast.success("Reconciliation complete!");
    } catch (error) {
      toast.error("Failed to process file");
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handleClearFile = () => {
    setUploadedFile(null);
    setReconciliationResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSetReminders = () => {
    toast.success("Reminder preferences saved!");
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Compliance Engine</h1>
        <p className="text-muted-foreground">
          Automate GST reconciliation, track deadlines, and ensure compliance
        </p>
      </div>

      <Tabs defaultValue="gst" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="gst">GST</TabsTrigger>
          <TabsTrigger value="income-tax">Income Tax</TabsTrigger>
          <TabsTrigger value="roc">ROC/MCA</TabsTrigger>
          <TabsTrigger value="calendar">
            <CalendarDays className="h-4 w-4 mr-2" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="other">Other</TabsTrigger>
        </TabsList>

        <TabsContent value="gst" className="space-y-6">
          {/* Upload Section */}
          <Card>
            <CardContent className="p-6">
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Upload GSTR-2B or Purchase Register
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Drag and drop your files or click to browse. Supported formats: Excel, CSV, JSON
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,.json"
                  className="hidden"
                  onChange={handleFileSelect}
                />

                {!uploadedFile ? (
                  <div 
                    className="border-2 border-dashed border-border rounded-lg p-12 hover:border-accent transition-colors cursor-pointer text-center"
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                  >
                    <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">
                      Drop files here or click to upload
                    </p>
                  </div>
                ) : (
                  <div className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-accent/10 rounded-lg">
                          <FileText className="h-6 w-6 text-accent" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{uploadedFile.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" onClick={handleClearFile}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    {loading && uploadProgress > 0 && (
                      <div className="mt-3">
                        <Progress value={uploadProgress} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1">
                          {uploadProgress < 100 ? 'Uploading...' : 'Processing...'}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-center gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                  >
                    Select Files
                  </Button>
                  <Button 
                    className="bg-accent hover:bg-accent/90 text-accent-foreground"
                    onClick={handleUploadAndReconcile}
                    disabled={!uploadedFile || loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Upload & Reconcile'
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reconciliation Results */}
          {reconciliationResult && (
            <Card className="border-accent/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-success" />
                  Reconciliation Summary
                </CardTitle>
                <CardDescription>
                  Analysis of {uploadedFile?.name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Summary Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-foreground">
                      {reconciliationResult.summary.totalInvoices.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Invoices</div>
                  </div>
                  <div className="text-center p-4 bg-success/10 rounded-lg">
                    <div className="text-2xl font-bold text-success">
                      {reconciliationResult.summary.matchedInvoices.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Matched</div>
                  </div>
                  <div className="text-center p-4 bg-destructive/10 rounded-lg">
                    <div className="text-2xl font-bold text-destructive">
                      {reconciliationResult.summary.mismatches}
                    </div>
                    <div className="text-sm text-muted-foreground">Mismatches</div>
                  </div>
                  <div className="text-center p-4 bg-warning/10 rounded-lg">
                    <div className="text-2xl font-bold text-warning">
                      ₹{(reconciliationResult.summary.mismatchValue / 100000).toFixed(1)}L
                    </div>
                    <div className="text-sm text-muted-foreground">Mismatch Value</div>
                  </div>
                </div>

                {/* Mismatches Table */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    Mismatch Details
                  </h4>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-muted">
                        <tr>
                          <th className="text-left p-3 text-sm font-medium">Invoice No</th>
                          <th className="text-left p-3 text-sm font-medium">GSTIN</th>
                          <th className="text-right p-3 text-sm font-medium">Amount</th>
                          <th className="text-left p-3 text-sm font-medium">Issue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reconciliationResult.mismatches.map((mismatch: any, idx: number) => (
                          <tr key={idx} className="border-t">
                            <td className="p-3 font-mono text-sm">{mismatch.invoiceNo}</td>
                            <td className="p-3 font-mono text-sm">{mismatch.gstin}</td>
                            <td className="p-3 text-right">₹{mismatch.amount.toLocaleString()}</td>
                            <td className="p-3">
                              <Badge variant="destructive" className="text-xs">
                                {mismatch.issue}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1">
                    Export Report
                  </Button>
                  <Button className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground">
                    Generate Explanation Letter
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Calendar Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-accent" />
                    Upcoming GST Deadlines
                  </CardTitle>
                  <CardDescription>December 2025</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {deadlines.length > 0 ? (
                <>
                  {deadlines.map((deadline, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded-lg bg-warning/10">
                          <Clock className="h-5 w-5 text-warning" />
                        </div>
                        <div>
                          <h4 className="font-medium">{deadline.title}</h4>
                          <p className="text-sm text-muted-foreground">{deadline.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{deadline.date}</div>
                        <Badge variant="secondary">{deadline.clients} clients</Badge>
                      </div>
                    </div>
                  ))}

                  {/* Reminder Settings */}
                  <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-4">Reminder Preferences</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="whatsapp" className="flex items-center gap-2">
                          WhatsApp Reminders
                        </Label>
                        <Switch
                          id="whatsapp"
                          checked={reminders.whatsapp}
                          onCheckedChange={(checked) => setReminders({ ...reminders, whatsapp: checked })}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="email" className="flex items-center gap-2">
                          Email Reminders
                        </Label>
                        <Switch
                          id="email"
                          checked={reminders.email}
                          onCheckedChange={(checked) => setReminders({ ...reminders, email: checked })}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="sms" className="flex items-center gap-2">
                          SMS Reminders
                        </Label>
                        <Switch
                          id="sms"
                          checked={reminders.sms}
                          onCheckedChange={(checked) => setReminders({ ...reminders, sms: checked })}
                        />
                      </div>
                    </div>
                    <Button 
                      className="mt-4 bg-accent hover:bg-accent/90 text-accent-foreground"
                      onClick={handleSetReminders}
                    >
                      Save Preferences
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No upcoming deadlines for this period</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="income-tax">
          <Card>
            <CardHeader>
              <CardTitle>Income Tax Compliance</CardTitle>
              <CardDescription>Track TDS returns, advance tax payments, and filing deadlines</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-warning/20">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-warning">3</div>
                    <div className="text-sm text-muted-foreground">TDS Returns Due</div>
                  </CardContent>
                </Card>
                <Card className="border-info/20">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-info">5</div>
                    <div className="text-sm text-muted-foreground">Advance Tax Clients</div>
                  </CardContent>
                </Card>
                <Card className="border-success/20">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-success">12</div>
                    <div className="text-sm text-muted-foreground">Completed This Month</div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="pt-4">
                <h4 className="font-semibold mb-3">Upcoming Deadlines</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Form 24Q - Q3</p>
                      <p className="text-sm text-muted-foreground">TDS on Salary</p>
                    </div>
                    <Badge variant="destructive">Dec 31, 2025</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Form 26Q - Q3</p>
                      <p className="text-sm text-muted-foreground">TDS other than Salary</p>
                    </div>
                    <Badge variant="destructive">Dec 31, 2025</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Advance Tax - Q3</p>
                      <p className="text-sm text-muted-foreground">Third Installment</p>
                    </div>
                    <Badge variant="secondary" className="bg-warning/20 text-warning-foreground border-warning">Dec 15, 2025</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roc">
          <Card>
            <CardHeader>
              <CardTitle>ROC/MCA Compliance</CardTitle>
              <CardDescription>Monitor annual filings, event-based forms, and director KYC requirements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-warning/20">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-warning">2</div>
                    <div className="text-sm text-muted-foreground">AOC-4 Pending</div>
                  </CardContent>
                </Card>
                <Card className="border-info/20">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-info">4</div>
                    <div className="text-sm text-muted-foreground">MGT-7 Pending</div>
                  </CardContent>
                </Card>
                <Card className="border-destructive/20">
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-destructive">1</div>
                    <div className="text-sm text-muted-foreground">DIR-3 KYC Due</div>
                  </CardContent>
                </Card>
              </div>

              <div className="pt-4">
                <h4 className="font-semibold mb-3">Companies Requiring Action</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">ABC Pvt Ltd</p>
                      <p className="text-sm text-muted-foreground">AOC-4 + MGT-7</p>
                    </div>
                    <Button size="sm" variant="outline">View Details</Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">XYZ Industries</p>
                      <p className="text-sm text-muted-foreground">MGT-7 Annual Filing</p>
                    </div>
                    <Button size="sm" variant="outline">View Details</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar">
          <CalendarView deadlines={allDeadlines} />
        </TabsContent>

        <TabsContent value="other">
          <Card>
            <CardHeader>
              <CardTitle>Other Compliance</CardTitle>
              <CardDescription>Manage other statutory and regulatory compliance requirements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <CheckSquare className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No pending compliance items</h3>
                <p className="text-sm text-muted-foreground">
                  All other statutory compliance is up to date
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Compliance;
