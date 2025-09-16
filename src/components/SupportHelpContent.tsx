import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Separator } from './ui/separator';
import { toast } from 'sonner@2.0.3';
import { 
  HelpCircle, 
  MessageCircle, 
  BookOpen, 
  Video, 
  Send,
  ExternalLink,
  Phone,
  Mail
} from 'lucide-react';

interface SupportForm {
  name: string;
  email: string;
  issueDescription: string;
}

export function SupportHelpContent() {
  const [supportForm, setSupportForm] = useState<SupportForm>({
    name: '',
    email: '',
    issueDescription: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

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
      answer: 'Visit Backup & Sync under the More menu. You can create manual backups or set up automatic backups. All data is also synced to the cloud if enabled. To restore data, contact support with your backup file.'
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

  return (
    <div className="flex h-full bg-background">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card">
          <div className="flex items-center gap-3 p-6">
            <HelpCircle className="h-7 w-7" />
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Support & Help</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Get help and support for your POS system
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            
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

                <Separator className="my-6" />

                <div className="text-center space-y-2">
                  <h4 className="font-medium">Need More Help?</h4>
                  <p className="text-sm text-muted-foreground">
                    Our technical support team is available 24/7 to assist you with any issues.
                  </p>
                  <div className="flex justify-center gap-4 mt-4">
                    <Button variant="outline" size="sm">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Browse Documentation
                    </Button>
                    <Button variant="outline" size="sm">
                      <Video className="h-4 w-4 mr-2" />
                      Watch Tutorials
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Fixed Bottom Live Chat Button */}
        <div className="border-t border-border bg-card p-4">
          <div className="max-w-4xl mx-auto flex justify-center">
            <Button 
              size="lg" 
              onClick={handleLiveChat}
              className="min-w-48"
            >
              <MessageCircle className="h-5 w-5 mr-2" />
              Start Live Chat
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}