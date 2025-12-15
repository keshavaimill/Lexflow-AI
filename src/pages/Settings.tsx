import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { User, Building2, Bell, Shield, Save, Loader2, Upload, Camera, Eye, EyeOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const STORAGE_KEYS = {
  PROFILE: 'lexflow_settings_profile',
  FIRM: 'lexflow_settings_firm',
  NOTIFICATIONS: 'lexflow_settings_notifications',
  SECURITY: 'lexflow_settings_security',
};

const defaultProfile = {
  name: 'John Doe',
  email: 'john.doe@lexflow.ai',
  phone: '+91 98765 43210',
  designation: 'Senior Associate',
  avatar: '',
  bio: '',
};

const defaultFirm = {
  name: 'LexFlow & Associates',
  address: '123 Legal Street, Mumbai 400001',
  gst: '27AABCF1234D1ZC',
  pan: 'AABCF1234D',
  email: 'contact@lexflow.ai',
  phone: '+91 22 1234 5678',
  website: 'www.lexflow.ai',
  registrationNo: 'MH/2020/12345',
};

const defaultNotifications = {
  emailAlerts: true,
  whatsappAlerts: true,
  smsAlerts: false,
  pushNotifications: true,
  deadlineReminders: true,
  lawUpdates: true,
  clientMessages: true,
  systemUpdates: true,
  reminderDays: '3',
  digestFrequency: 'daily',
};

const defaultSecurity = {
  twoFactor: false,
  sessionTimeout: '30',
  loginAlerts: true,
  deviceManagement: true,
};

const Settings = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'profile';
  
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  const [profile, setProfile] = useState(defaultProfile);
  const [firm, setFirm] = useState(defaultFirm);
  const [notifications, setNotifications] = useState(defaultNotifications);
  const [security, setSecurity] = useState(defaultSecurity);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  // Load saved settings on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
    const savedFirm = localStorage.getItem(STORAGE_KEYS.FIRM);
    const savedNotifications = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const savedSecurity = localStorage.getItem(STORAGE_KEYS.SECURITY);

    if (savedProfile) setProfile({ ...defaultProfile, ...JSON.parse(savedProfile) });
    if (savedFirm) setFirm({ ...defaultFirm, ...JSON.parse(savedFirm) });
    if (savedNotifications) setNotifications({ ...defaultNotifications, ...JSON.parse(savedNotifications) });
    if (savedSecurity) setSecurity({ ...defaultSecurity, ...JSON.parse(savedSecurity) });
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    toast.success("Profile settings saved successfully");
    setSaving(false);
  };

  const handleSaveFirm = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    localStorage.setItem(STORAGE_KEYS.FIRM, JSON.stringify(firm));
    toast.success("Firm settings saved successfully");
    setSaving(false);
  };

  const handleSaveNotifications = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    toast.success("Notification preferences saved");
    setSaving(false);
  };

  const handleSaveSecurity = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    localStorage.setItem(STORAGE_KEYS.SECURITY, JSON.stringify(security));
    toast.success("Security settings updated");
    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (!passwords.current) {
      toast.error("Please enter your current password");
      return;
    }
    if (passwords.new.length < 8) {
      toast.error("New password must be at least 8 characters");
      return;
    }
    if (passwords.new !== passwords.confirm) {
      toast.error("New passwords do not match");
      return;
    }
    
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setPasswords({ current: '', new: '', confirm: '' });
    toast.success("Password changed successfully");
    setSaving(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile({ ...profile, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account, firm details, and preferences
        </p>
      </div>

      <Tabs defaultValue={initialTab} className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="profile">
            <User className="h-4 w-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="firm">
            <Building2 className="h-4 w-4 mr-2" />
            Firm
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>Manage your personal information and preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar Section */}
              <div className="flex items-center gap-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={profile.avatar} alt={profile.name} />
                  <AvatarFallback className="text-2xl bg-accent text-accent-foreground">
                    {profile.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Label htmlFor="avatar" className="cursor-pointer">
                    <div className="flex items-center gap-2 text-sm text-accent hover:underline">
                      <Camera className="h-4 w-4" />
                      Change photo
                    </div>
                  </Label>
                  <input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                  <p className="text-xs text-muted-foreground">JPG, PNG or GIF. Max 2MB.</p>
                </div>
              </div>

              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="designation">Designation</Label>
                  <Input
                    id="designation"
                    value={profile.designation}
                    onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    placeholder="Write a short bio about yourself..."
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
              
              <Separator />
              
              <Button 
                onClick={handleSaveProfile}
                disabled={saving}
                className="bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="firm">
          <Card>
            <CardHeader>
              <CardTitle>Firm Settings</CardTitle>
              <CardDescription>Configure your firm details and branding</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="firmName">Firm Name</Label>
                  <Input
                    id="firmName"
                    value={firm.name}
                    onChange={(e) => setFirm({ ...firm, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={firm.address}
                    onChange={(e) => setFirm({ ...firm, address: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="firmEmail">Firm Email</Label>
                  <Input
                    id="firmEmail"
                    type="email"
                    value={firm.email}
                    onChange={(e) => setFirm({ ...firm, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="firmPhone">Firm Phone</Label>
                  <Input
                    id="firmPhone"
                    value={firm.phone}
                    onChange={(e) => setFirm({ ...firm, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={firm.website}
                    onChange={(e) => setFirm({ ...firm, website: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationNo">Registration Number</Label>
                  <Input
                    id="registrationNo"
                    value={firm.registrationNo}
                    onChange={(e) => setFirm({ ...firm, registrationNo: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="firmGst">GSTIN</Label>
                  <Input
                    id="firmGst"
                    value={firm.gst}
                    onChange={(e) => setFirm({ ...firm, gst: e.target.value.toUpperCase() })}
                    maxLength={15}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="firmPan">PAN</Label>
                  <Input
                    id="firmPan"
                    value={firm.pan}
                    onChange={(e) => setFirm({ ...firm, pan: e.target.value.toUpperCase() })}
                    maxLength={10}
                  />
                </div>
              </div>
              
              <Separator />
              
              <Button 
                onClick={handleSaveFirm}
                disabled={saving}
                className="bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose how and when you want to be notified</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-sm font-semibold">Notification Channels</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="emailAlerts" className="flex flex-col gap-1">
                      <span>Email Alerts</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Receive notifications via email
                      </span>
                    </Label>
                    <Switch
                      id="emailAlerts"
                      checked={notifications.emailAlerts}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, emailAlerts: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="whatsappAlerts" className="flex flex-col gap-1">
                      <span>WhatsApp Alerts</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Receive notifications via WhatsApp
                      </span>
                    </Label>
                    <Switch
                      id="whatsappAlerts"
                      checked={notifications.whatsappAlerts}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, whatsappAlerts: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="smsAlerts" className="flex flex-col gap-1">
                      <span>SMS Alerts</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Receive notifications via SMS
                      </span>
                    </Label>
                    <Switch
                      id="smsAlerts"
                      checked={notifications.smsAlerts}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, smsAlerts: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="pushNotifications" className="flex flex-col gap-1">
                      <span>Push Notifications</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Receive browser push notifications
                      </span>
                    </Label>
                    <Switch
                      id="pushNotifications"
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, pushNotifications: checked })}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="text-sm font-semibold">Notification Types</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="deadlineReminders">Deadline Reminders</Label>
                    <Switch
                      id="deadlineReminders"
                      checked={notifications.deadlineReminders}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, deadlineReminders: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="lawUpdates">Law & Circular Updates</Label>
                    <Switch
                      id="lawUpdates"
                      checked={notifications.lawUpdates}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, lawUpdates: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="clientMessages">Client Messages</Label>
                    <Switch
                      id="clientMessages"
                      checked={notifications.clientMessages}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, clientMessages: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="systemUpdates">System Updates</Label>
                    <Switch
                      id="systemUpdates"
                      checked={notifications.systemUpdates}
                      onCheckedChange={(checked) => setNotifications({ ...notifications, systemUpdates: checked })}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="reminderDays">Remind me before deadline</Label>
                  <Select 
                    value={notifications.reminderDays} 
                    onValueChange={(value) => setNotifications({ ...notifications, reminderDays: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 day before</SelectItem>
                      <SelectItem value="3">3 days before</SelectItem>
                      <SelectItem value="5">5 days before</SelectItem>
                      <SelectItem value="7">7 days before</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="digestFrequency">Email Digest Frequency</Label>
                  <Select 
                    value={notifications.digestFrequency} 
                    onValueChange={(value) => setNotifications({ ...notifications, digestFrequency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">Real-time</SelectItem>
                      <SelectItem value="daily">Daily digest</SelectItem>
                      <SelectItem value="weekly">Weekly digest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <Separator />
              
              <Button 
                onClick={handleSaveNotifications}
                disabled={saving}
                className="bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Preferences
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Update your account password</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <div className="relative">
                      <Input 
                        id="currentPassword" 
                        type={showPassword ? "text" : "password"}
                        value={passwords.current}
                        onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                        placeholder="••••••••" 
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <div className="relative">
                      <Input 
                        id="newPassword" 
                        type={showNewPassword ? "text" : "password"}
                        value={passwords.new}
                        onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                        placeholder="••••••••" 
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input 
                      id="confirmPassword" 
                      type="password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                      placeholder="••••••••" 
                    />
                  </div>
                </div>
                
                <Button 
                  onClick={handleChangePassword}
                  disabled={saving}
                  variant="outline"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Changing...
                    </>
                  ) : (
                    "Change Password"
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Options</CardTitle>
                <CardDescription>Manage your account security preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="twoFactor" className="flex flex-col gap-1">
                      <span>Two-Factor Authentication</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Add an extra layer of security to your account
                      </span>
                    </Label>
                    <Switch
                      id="twoFactor"
                      checked={security.twoFactor}
                      onCheckedChange={(checked) => setSecurity({ ...security, twoFactor: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="loginAlerts" className="flex flex-col gap-1">
                      <span>Login Alerts</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Get notified of new login attempts
                      </span>
                    </Label>
                    <Switch
                      id="loginAlerts"
                      checked={security.loginAlerts}
                      onCheckedChange={(checked) => setSecurity({ ...security, loginAlerts: checked })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="deviceManagement" className="flex flex-col gap-1">
                      <span>Device Management</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        Track and manage devices logged into your account
                      </span>
                    </Label>
                    <Switch
                      id="deviceManagement"
                      checked={security.deviceManagement}
                      onCheckedChange={(checked) => setSecurity({ ...security, deviceManagement: checked })}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="sessionTimeout">Session Timeout</Label>
                  <Select 
                    value={security.sessionTimeout} 
                    onValueChange={(value) => setSecurity({ ...security, sessionTimeout: value })}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Separator />
                
                <Button 
                  onClick={handleSaveSecurity}
                  disabled={saving}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Security Settings
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
