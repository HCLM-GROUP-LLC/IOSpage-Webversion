import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { 
  Database, 
  Cloud, 
  Download, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Clock,
  HardDrive,
  Wifi,
  ArrowLeft,
  Save
} from 'lucide-react';

interface BackupSettings {
  autoBackupEnabled: boolean;
  backupInterval: 'hourly' | 'daily' | 'weekly';
  cloudSyncEnabled: boolean;
}

interface BackupRecord {
  id: string;
  date: string;
  size: string;
  status: 'completed' | 'failed' | 'in-progress';
  type: 'manual' | 'automatic';
}

interface BackupSyncContentProps {
  onPageChange?: (page: string) => void;
}

export function BackupSyncContent({ onPageChange }: BackupSyncContentProps) {
  const [settings, setSettings] = useState<BackupSettings>({
    autoBackupEnabled: true,
    backupInterval: 'daily',
    cloudSyncEnabled: true
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const backupHistory: BackupRecord[] = [
    { id: '1', date: '2024-01-12 14:30', size: '245 MB', status: 'completed', type: 'automatic' },
    { id: '2', date: '2024-01-11 14:30', size: '243 MB', status: 'completed', type: 'automatic' },
    { id: '3', date: '2024-01-11 09:15', size: '241 MB', status: 'completed', type: 'manual' },
    { id: '4', date: '2024-01-10 14:30', size: '239 MB', status: 'completed', type: 'automatic' },
    { id: '5', date: '2024-01-09 14:30', size: '237 MB', status: 'failed', type: 'automatic' },
  ];

  const handleSettingChange = (key: keyof BackupSettings, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    setHasChanges(true);
  };

  const handleManualBackup = async () => {
    setIsBackingUp(true);
    toast('Starting manual backup...');
    
    // Simulate backup process
    setTimeout(() => {
      setIsBackingUp(false);
      toast('Manual backup completed successfully!');
    }, 3000);
  };

  const handleSyncNow = async () => {
    setIsSyncing(true);
    toast('Starting cloud synchronization...');
    
    // Simulate sync process
    setTimeout(() => {
      setIsSyncing(false);
      toast('Cloud sync completed successfully!');
    }, 2500);
  };

  const handleSaveSettings = () => {
    toast('Backup and sync settings saved successfully!');
    setHasChanges(false);
  };

  const handleBack = () => {
    if (onPageChange) {
      onPageChange('system-info-support');
    }
  };

  const handleCancel = () => {
    // Reset to previous state
    setSettings({
      autoBackupEnabled: true,
      backupInterval: 'daily',
      cloudSyncEnabled: true
    });
    setHasChanges(false);
    toast('Changes cancelled');
  };

  const getStatusBadge = (status: BackupRecord['status']) => {
    switch (status) {
      case 'completed':
        return (
          <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        );
      case 'in-progress':
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            In Progress
          </Badge>
        );
    }
  };

  return (
    <div className="flex h-full bg-background">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header with Back and Save buttons */}
        <div className="border-b border-border bg-card">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <Database className="h-7 w-7" />
              <div>
                <h1 className="text-2xl font-semibold text-foreground">Backup & Sync</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage data backups and cloud synchronization
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                onClick={handleCancel}
                disabled={!hasChanges}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSaveSettings}
                disabled={!hasChanges}
                className="gap-2"
              >
                <Save className="h-4 w-4" />
                Save Settings
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Backup Options Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HardDrive className="h-5 w-5" />
                  Backup Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Manual Backup</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        Create an immediate backup of all your data
                      </p>
                      <Button 
                        onClick={handleManualBackup}
                        disabled={isBackingUp}
                        className="w-full"
                      >
                        {isBackingUp ? (
                          <>
                            <Clock className="h-4 w-4 mr-2 animate-spin" />
                            Backing up...
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4 mr-2" />
                            Start Manual Backup
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Automatic Backup</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        Schedule regular automatic backups
                      </p>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="auto-backup">Enable Auto Backup</Label>
                          <Switch
                            id="auto-backup"
                            checked={settings.autoBackupEnabled}
                            onCheckedChange={(checked) => handleSettingChange('autoBackupEnabled', checked)}
                          />
                        </div>

                        {settings.autoBackupEnabled && (
                          <div className="space-y-2">
                            <Label className="text-sm">Backup Interval</Label>
                            <Select
                              value={settings.backupInterval}
                              onValueChange={(value: 'hourly' | 'daily' | 'weekly') => 
                                handleSettingChange('backupInterval', value)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="hourly">Every Hour</SelectItem>
                                <SelectItem value="daily">Daily</SelectItem>
                                <SelectItem value="weekly">Weekly</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Sync Options Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cloud className="h-5 w-5" />
                  Cloud Sync Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Wifi className="h-5 w-5 text-green-600" />
                        <div>
                          <h4 className="font-medium">Cloud Service</h4>
                          <p className="text-sm text-muted-foreground">Connected to POS Cloud</p>
                        </div>
                      </div>
                      <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Connected
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="cloud-sync">Enable Cloud Sync</Label>
                        <p className="text-xs text-muted-foreground">
                          Automatically sync data to the cloud
                        </p>
                      </div>
                      <Switch
                        id="cloud-sync"
                        checked={settings.cloudSyncEnabled}
                        onCheckedChange={(checked) => handleSettingChange('cloudSyncEnabled', checked)}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2">Sync Status</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Last Sync:</span>
                          <span>2 minutes ago</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Data Size:</span>
                          <span>245 MB</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Status:</span>
                          <span className="text-green-600">Up to date</span>
                        </div>
                      </div>
                    </div>

                    <Button 
                      variant="outline" 
                      onClick={handleSyncNow}
                      disabled={!settings.cloudSyncEnabled || isSyncing}
                      className="w-full"
                    >
                      {isSyncing ? (
                        <>
                          <Clock className="h-4 w-4 mr-2 animate-spin" />
                          Syncing...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          Sync Now
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Backup History Card */}
            <Card>
              <CardHeader>
                <CardTitle>Backup History</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {backupHistory.map((backup) => (
                      <TableRow key={backup.id}>
                        <TableCell>{backup.date}</TableCell>
                        <TableCell>{backup.size}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {backup.type === 'manual' ? 'Manual' : 'Automatic'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(backup.status)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Action Buttons */}
        <div className="border-t border-border bg-card p-6">
          <div className="max-w-4xl mx-auto flex justify-end gap-3">
            <Button 
              variant="outline" 
              onClick={handleCancel}
              disabled={!hasChanges}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveSettings}
              disabled={!hasChanges}
            >
              Save Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}