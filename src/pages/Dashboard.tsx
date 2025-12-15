import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, FileText, AlertCircle, Sparkles, TrendingUp, Loader2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { dashboardApi } from "@/api/mockApi";

const getItemIcon = (type: string) => {
  if (type.includes('GST')) return Calendar;
  if (type.includes('TDS')) return FileText;
  if (type.includes('Notice')) return AlertCircle;
  return FileText;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [criticalItems, setCriticalItems] = useState<any>(null);
  const [smartAlerts, setSmartAlerts] = useState<any[]>([]);
  const [activeDrafts, setActiveDrafts] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [items, alerts, drafts] = await Promise.all([
        dashboardApi.getCriticalItems(),
        dashboardApi.getSmartAlerts(),
        dashboardApi.getActiveDrafts(),
      ]);
      setCriticalItems(items);
      setSmartAlerts(alerts);
      setActiveDrafts(drafts);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAlertRead = async (id: string) => {
    try {
      await dashboardApi.markNotificationRead(id);
      setSmartAlerts(alerts => alerts.map(a => a.id === id ? { ...a, read: true } : a));
      toast.success("Alert marked as read");
    } catch (error) {
      toast.error("Failed to update alert");
    }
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
      {/* Disclaimer Banner */}
      <div className="bg-warning/10 border border-warning/20 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm text-foreground">
            <strong>Legal Disclaimer:</strong> AI outputs are assistance tools only. Final legal responsibility and professional judgment remain with you.
          </p>
        </div>
      </div>

      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Welcome back, John</h1>
        <p className="text-muted-foreground">Here's what needs your attention today</p>
      </div>

      {/* Critical Items Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-foreground">Critical Items</h2>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate('/compliance')}
          >
            View All
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card 
            className="hover:shadow-elevated transition-shadow cursor-pointer"
            onClick={() => navigate('/compliance?tab=gst')}
          >
            <CardContent className="p-6">
              <div className="text-center">
                <Calendar className="h-8 w-8 text-destructive mx-auto mb-2" />
                <div className="text-3xl font-bold text-foreground">{criticalItems?.gstDue || 0}</div>
                <div className="text-sm text-muted-foreground">GST Returns Due</div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-elevated transition-shadow cursor-pointer"
            onClick={() => navigate('/compliance?tab=income-tax')}
          >
            <CardContent className="p-6">
              <div className="text-center">
                <FileText className="h-8 w-8 text-warning mx-auto mb-2" />
                <div className="text-3xl font-bold text-foreground">{criticalItems?.tdsDue || 0}</div>
                <div className="text-sm text-muted-foreground">TDS Returns Due</div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-elevated transition-shadow cursor-pointer"
            onClick={() => navigate('/clients')}
          >
            <CardContent className="p-6">
              <div className="text-center">
                <AlertCircle className="h-8 w-8 text-warning mx-auto mb-2" />
                <div className="text-3xl font-bold text-foreground">{criticalItems?.notices || 0}</div>
                <div className="text-sm text-muted-foreground">Notices Pending</div>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="hover:shadow-elevated transition-shadow cursor-pointer"
            onClick={() => navigate('/compliance?tab=calendar')}
          >
            <CardContent className="p-6">
              <div className="text-center">
                <Calendar className="h-8 w-8 text-info mx-auto mb-2" />
                <div className="text-3xl font-bold text-foreground">{criticalItems?.hearings || 0}</div>
                <div className="text-sm text-muted-foreground">Hearings Today</div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {criticalItems?.items?.map((item: any) => (
            <Card 
              key={item.id} 
              className="hover:shadow-elevated transition-shadow cursor-pointer"
              onClick={() => {
                if (item.clientId) navigate(`/clients`);
                else if (item.type.includes('GST')) navigate('/compliance?tab=gst');
                else if (item.type.includes('TDS')) navigate('/compliance?tab=income-tax');
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {(() => {
                      const ItemIcon = getItemIcon(item.type);
                      return (
                        <div className={`p-2 rounded-lg ${
                          item.status === 'urgent' ? 'bg-destructive/10' :
                          item.status === 'action-required' ? 'bg-warning/10' :
                          'bg-info/10'
                        }`}>
                          <ItemIcon className={`h-5 w-5 ${
                            item.status === 'urgent' ? 'text-destructive' :
                            item.status === 'action-required' ? 'text-warning' :
                            'text-info'
                          }`} />
                        </div>
                      );
                    })()}
                  </div>
                  <Badge variant={item.status === 'urgent' ? 'destructive' : 'secondary'}>
                    {item.type}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-semibold mb-2 text-foreground">{item.title}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Due: {new Date(item.deadline).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Smart Alerts Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              Smart Alerts
            </h2>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/research')}
            >
              View All
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              {smartAlerts.filter(a => !a.read).length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No new alerts</p>
                </div>
              ) : (
                smartAlerts.filter(a => !a.read).slice(0, 5).map((alert, index) => (
                  <div key={alert.id}>
                    <div className="p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-foreground mb-1">{alert.title}</h3>
                          <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {new Date(alert.date).toLocaleDateString()}
                            </Badge>
                            {alert.type === 'law-update' && (
                              <Badge variant="secondary" className="text-xs">
                                Law Update
                              </Badge>
                            )}
                            {alert.type === 'deadline' && (
                              <Badge variant="destructive" className="text-xs">
                                Deadline
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAlertRead(alert.id)}
                        >
                          Mark Read
                        </Button>
                      </div>
                    </div>
                    {index < smartAlerts.filter(a => !a.read).slice(0, 5).length - 1 && <Separator />}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Active Drafts Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Active Drafts</h2>
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/drafting')}
              >
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
              <Button 
                size="sm" 
                className="bg-accent hover:bg-accent/90 text-accent-foreground"
                onClick={() => navigate('/drafting')}
              >
                New Draft
              </Button>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {activeDrafts.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No active drafts</p>
                  <Button 
                    variant="link" 
                    className="mt-2"
                    onClick={() => navigate('/drafting')}
                  >
                    Create your first draft
                  </Button>
                </div>
              ) : (
                activeDrafts.slice(0, 5).map((draft, index) => (
                  <div key={draft.id}>
                    <div 
                      className="p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/drafting/${draft.id}`)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-foreground mb-1">{draft.title}</h3>
                          <p className="text-sm text-muted-foreground mb-2">{draft.clientName}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>Last edited {new Date(draft.lastEdited).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <Badge
                          variant={
                            draft.status === 'ai-generated' ? 'secondary' :
                            draft.status === 'human-reviewed' ? 'default' :
                            'outline'
                          }
                          className={
                            draft.status === 'ai-generated' ? 'bg-warning/20 text-warning-foreground border-warning' :
                            draft.status === 'human-reviewed' ? 'bg-success text-success-foreground border-success font-medium' :
                            ''
                          }
                        >
                          {draft.status === 'ai-generated' ? '🤖 AI-Generated' :
                           draft.status === 'human-reviewed' ? '✅ Reviewed' :
                           '📝 In Progress'}
                        </Badge>
                      </div>
                    </div>
                    {index < activeDrafts.slice(0, 5).length - 1 && <Separator />}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-accent" />
            This Week's Activity
          </CardTitle>
          <CardDescription>Your productivity overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div 
              className="text-center p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
              onClick={() => navigate('/drafting')}
            >
              <div className="text-2xl font-bold text-foreground">{activeDrafts.length}</div>
              <div className="text-sm text-muted-foreground">Drafts Created</div>
            </div>
            <div 
              className="text-center p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
              onClick={() => navigate('/research')}
            >
              <div className="text-2xl font-bold text-foreground">8</div>
              <div className="text-sm text-muted-foreground">Research Queries</div>
            </div>
            <div 
              className="text-center p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
              onClick={() => navigate('/compliance')}
            >
              <div className="text-2xl font-bold text-foreground">5</div>
              <div className="text-sm text-muted-foreground">Compliance Checks</div>
            </div>
            <div 
              className="text-center p-4 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
              onClick={() => navigate('/knowledge-vault')}
            >
              <div className="text-2xl font-bold text-foreground">24</div>
              <div className="text-sm text-muted-foreground">Documents Processed</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
