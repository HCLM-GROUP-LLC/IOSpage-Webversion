import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { 
  HelpCircle, 
  MessageCircle, 
  BookOpen, 
  Video, 
  Send,
  ExternalLink,
  Phone,
  Mail,
  ArrowLeft,
  Info,
  Settings,
  Download,
  CheckCircle,
  AlertTriangle,
  Smartphone,
  Monitor,
  Cpu,
  HardDrive,
  Wifi,
  Battery
} from 'lucide-react';

interface SupportForm {
  name: string;
  email: string;
  issueDescription: string;
}

interface SystemInfoSupportContentProps {
  onPageChange?: (page: string) => void;
}

export function SystemInfoSupportContent({ onPageChange }: SystemInfoSupportContentProps) {
  const [supportForm, setSupportForm] = useState<SupportForm>({
    name: '',
    email: '',
    issueDescription: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingUpdates, setCheckingUpdates] = useState(false);

  const handleBack = () => {
    if (onPageChange) {
      onPageChange('more');
    }
  };

  const handleFormChange = (field: keyof SupportForm, value: string) => {
    setSupportForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmitSupport = async () => {
    if (!supportForm.name || !supportForm.email || !supportForm.issueDescription) {
      toast('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    toast('Submitting support request...');
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      toast('Support request submitted successfully! We\'ll get back to you within 24 hours.');
      setSupportForm({ name: '', email: '', issueDescription: '' });
    }, 2000);
  };

  const handleLiveChat = () => {
    toast('Opening live chat...');
    // This would typically open a chat widget
  };

  const handleCheckUpdates = () => {
    setCheckingUpdates(true);
    toast('Checking for updates...');
    
    setTimeout(() => {
      setCheckingUpdates(false);
      toast('System is up to date!');
    }, 2000);
  };

  const faqData = [
    {
      id: 'payment-issues',
      question: 'How do I troubleshoot payment processing issues?',
      answer: 'First, check your internet connection and ensure your payment terminal is properly connected. If the issue persists, try restarting the payment terminal and check if your merchant account is active. Contact your payment processor if problems continue.'
    },
    {
      id: 'receipt-printing',
      question: 'Why is my receipt printer not working?',
      answer: 'Check that the printer is powered on and properly connected via USB or network. Ensure there is paper in the printer and that it\'s not jammed. You can test the printer connection in Hardware Setup under the More menu.'
    },
    {
      id: 'staff-management',
      question: 'How do I add new staff members to the system?',
      answer: 'Navigate to Staff CICO under the More menu. Click "Add New Staff Member" and fill in their details including name, role, and PIN. Staff members can then clock in using their assigned PIN.'
    },
    {
      id: 'menu-updates',
      question: 'How do I update menu items and prices?',
      answer: 'Go to the Menu section from the main navigation. You can add new items, edit existing ones, or update prices. Changes are saved automatically and will be reflected immediately in the ordering system.'
    },
    {
      id: 'backup-restore',
      question: 'How do I backup and restore my data?',
      answer: 'Visit System Settings under Advanced Options in the More menu. You can create manual backups or set up automatic backups. All data is also synced to the cloud if enabled. To restore data, contact support with your backup file.'
    },
    {
      id: 'system-performance',
      question: 'What should I do if the system is running slowly?',
      answer: 'Restart the application first. Check your internet connection speed and ensure you have sufficient storage space. Close any unnecessary apps running in the background. If issues persist, contact technical support.'
    }
  ];

  const resourceLinks = [
    {
      title: 'User Manual',
      description: 'Complete guide to using the POS system',
      icon: BookOpen,
      url: '#'
    },
    {
      title: 'Video Tutorials',
      description: 'Step-by-step video guides',
      icon: Video,
      url: '#'
    },
    {
      title: 'Getting Started',
      description: 'Quick setup guide for new users',
      icon: HelpCircle,
      url: '#'
    }
  ];

  // System information data
  const systemInfo = {
    version: '2.4.1',
    buildNumber: '20241201.2',
    lastUpdated: 'December 1, 2024',
    platform: 'iPad POS',
    deviceModel: 'iPad Pro 12.9" (6th generation)',
    osVersion: 'iPadOS 17.2',
    appSize: '156 MB',
    dataSize: '89 MB',
    uptime: '7 days, 14 hours'
  };

  const systemMetrics = [
    { label: 'Device', value: systemInfo.deviceModel, icon: Smartphone },
    { label: 'Operating System', value: systemInfo.osVersion, icon: Monitor },
    { label: 'Memory Usage', value: '2.1 GB / 8 GB', icon: Cpu },
    { label: 'Storage Used', value: '245 MB / 256 GB', icon: HardDrive },
    { label: 'Network Status', value: 'Connected (WiFi)', icon: Wifi },
    { label: 'Battery Level', value: '87%', icon: Battery }
  ];

  return (
    <div className="flex h-full bg-background">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header with Back button */}
        <div className="border-b border-border bg-card">
          <div className="flex items-center gap-3 p-6">
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <HelpCircle className="h-7 w-7" />
            <div>
              <h1 className="text-2xl font-semibold text-foreground">System Info & Support</h1>
              <p className="text-sm text-muted-foreground mt-1">
                System information, updates, and customer support
              </p>
            </div>
          </div>
        </div>

        {/* Content with Tabs */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <Tabs defaultValue="support" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="support" className="gap-2">
                  <HelpCircle className="h-4 w-4" />
                  Support & Help
                </TabsTrigger>
                <TabsTrigger value="system" className="gap-2">
                  <Info className="h-4 w-4" />
                  System Info
                </TabsTrigger>
                <TabsTrigger value="updates" className="gap-2">
                  <Download className="h-4 w-4" />
                  Updates
                </TabsTrigger>
              </TabsList>

              {/* Support & Help Tab */}
              <TabsContent value="support" className="space-y-6">
                {/* Quick Contact Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleLiveChat}>
                    <CardContent className="flex items-center gap-3 p-4">
                      <MessageCircle className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="font-medium">Live Chat</h3>
                        <p className="text-sm text-muted-foreground">Chat with support</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="flex items-center gap-3 p-4">
                      <Phone className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="font-medium">Call Support</h3>
                        <p className="text-sm text-muted-foreground">1-800-555-0123</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="flex items-center gap-3 p-4">
                      <Mail className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="font-medium">Email Support</h3>
                        <p className="text-sm text-muted-foreground">support@pos.com</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* FAQ Section */}
                <Card>
                  <CardHeader>
                    <CardTitle>Frequently Asked Questions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      {faqData.map((faq) => (
                        <AccordionItem key={faq.id} value={faq.id}>
                          <AccordionTrigger className="text-left">
                            {faq.question}
                          </AccordionTrigger>
                          <AccordionContent className="text-muted-foreground">
                            {faq.answer}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>

                {/* Contact Support Form */}
                <Card>
                  <CardHeader>
                    <CardTitle>Contact Support</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="support-name">Name *</Label>
                        <Input
                          id="support-name"
                          value={supportForm.name}
                          onChange={(e) => handleFormChange('name', e.target.value)}
                          placeholder="Your full name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="support-email">Email *</Label>
                        <Input
                          id="support-email"
                          type="email"
                          value={supportForm.email}
                          onChange={(e) => handleFormChange('email', e.target.value)}
                          placeholder="your.email@example.com"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="support-issue">Issue Description *</Label>
                      <Textarea
                        id="support-issue"
                        value={supportForm.issueDescription}
                        onChange={(e) => handleFormChange('issueDescription', e.target.value)}
                        placeholder="Please describe the issue you're experiencing in detail..."
                        rows={5}
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button 
                        onClick={handleSubmitSupport}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <MessageCircle className="h-4 w-4 mr-2 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Submit Request
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Resources Section */}
                <Card>
                  <CardHeader>
                    <CardTitle>Resources</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      {resourceLinks.map((resource, index) => (
                        <div 
                          key={index}
                          className="flex items-center gap-3 p-4 border border-border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                        >
                          <resource.icon className="h-6 w-6 text-primary" />
                          <div className="flex-1">
                            <h4 className="font-medium">{resource.title}</h4>
                            <p className="text-sm text-muted-foreground">{resource.description}</p>
                          </div>
                          <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* System Info Tab */}
              <TabsContent value="system" className="space-y-6">
                {/* System Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Info className="h-5 w-5" />
                      System Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-medium">Application Version</Label>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-lg font-semibold">{systemInfo.version}</span>
                            <Badge variant="secondary">Latest</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">Build {systemInfo.buildNumber}</p>
                        </div>

                        <div>
                          <Label className="text-sm font-medium">Platform</Label>
                          <p className="mt-1">{systemInfo.platform}</p>
                        </div>

                        <div>
                          <Label className="text-sm font-medium">Last Updated</Label>
                          <p className="mt-1">{systemInfo.lastUpdated}</p>
                        </div>

                        <div>
                          <Label className="text-sm font-medium">System Uptime</Label>
                          <p className="mt-1">{systemInfo.uptime}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm font-medium">Storage Usage</Label>
                          <div className="mt-2 space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Application</span>
                              <span>{systemInfo.appSize}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>Data</span>
                              <span>{systemInfo.dataSize}</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full">
                              <div className="h-2 bg-primary rounded-full w-1/12"></div>
                            </div>
                            <p className="text-xs text-muted-foreground">245 MB of 256 GB used</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Device Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Device & Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {systemMetrics.map((metric, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 border border-border rounded-lg">
                          <metric.icon className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{metric.label}</p>
                            <p className="text-sm text-muted-foreground">{metric.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Advanced System Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Advanced Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Button 
                        variant="outline" 
                        className="h-auto p-4 flex flex-col items-start"
                        onClick={() => onPageChange?.('system-backup')}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <HardDrive className="h-5 w-5" />
                          <span className="font-medium">Backup & Sync</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Data backup and synchronization settings
                        </p>
                      </Button>

                      <Button 
                        variant="outline" 
                        className="h-auto p-4 flex flex-col items-start"
                        onClick={() => toast('Diagnostics feature coming soon')}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <AlertTriangle className="h-5 w-5" />
                          <span className="font-medium">System Diagnostics</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          Run system health checks and diagnostics
                        </p>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Updates Tab */}
              <TabsContent value="updates" className="space-y-6">
                {/* Update Status */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Download className="h-5 w-5" />
                      Software Updates
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                        <div>
                          <h3 className="font-medium">System Up to Date</h3>
                          <p className="text-sm text-muted-foreground">
                            Version {systemInfo.version} - Last checked today
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        onClick={handleCheckUpdates}
                        disabled={checkingUpdates}
                      >
                        {checkingUpdates ? 'Checking...' : 'Check for Updates'}
                      </Button>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium">Update Settings</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Automatic Updates</Label>
                            <p className="text-sm text-muted-foreground">
                              Automatically download and install updates
                            </p>
                          </div>
                          <Button variant="outline" size="sm">
                            Configure
                          </Button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Update Notifications</Label>
                            <p className="text-sm text-muted-foreground">
                              Notify when updates are available
                            </p>
                          </div>
                          <Button variant="outline" size="sm">
                            Configure
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Update History */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Updates</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4 p-4 border border-border rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">Version 2.4.1</h4>
                            <Badge variant="default">Current</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            December 1, 2024 • Enhanced payment processing and bug fixes
                          </p>
                          <ul className="text-sm text-muted-foreground mt-2 ml-4 list-disc">
                            <li>Improved card reader connectivity</li>
                            <li>Fixed receipt printing issues</li>
                            <li>Performance optimizations</li>
                          </ul>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 p-4 border border-border rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-medium">Version 2.4.0</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            November 15, 2024 • New features and improvements
                          </p>
                          <ul className="text-sm text-muted-foreground mt-2 ml-4 list-disc">
                            <li>Added tip adjustment management</li>
                            <li>Enhanced table management</li>
                            <li>New reporting features</li>
                          </ul>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 p-4 border border-border rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-medium">Version 2.3.2</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            October 28, 2024 • Security updates and stability improvements
                          </p>
                          <ul className="text-sm text-muted-foreground mt-2 ml-4 list-disc">
                            <li>Security enhancements</li>
                            <li>Bug fixes and stability improvements</li>
                            <li>Updated dependencies</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Fixed Bottom Live Chat Button (only on support tab) */}
        <div className="border-t border-border bg-card p-4">
          <div className="max-w-4xl mx-auto flex justify-center">
            <Button 
              size="lg" 
              onClick={handleLiveChat}
              className="min-w-48 gap-2"
            >
              <MessageCircle className="h-5 w-5" />
              Start Live Chat
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}