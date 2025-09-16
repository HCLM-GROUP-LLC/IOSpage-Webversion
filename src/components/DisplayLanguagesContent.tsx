import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { 
  Languages, 
  Type, 
  DollarSign,
  Calendar,
  Clock,
  Globe,
  CheckCircle2
} from 'lucide-react';

export function DisplayLanguagesContent() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedRegion, setSelectedRegion] = useState('us');
  const [rtlSupport, setRtlSupport] = useState(false);
  const [autoDetectLanguage, setAutoDetectLanguage] = useState(true);
  const [currencyFormat, setCurrencyFormat] = useState('usd');
  const [dateFormat, setDateFormat] = useState('mm-dd-yyyy');
  const [timeFormat, setTimeFormat] = useState('12h');
  const [numberFormat, setNumberFormat] = useState('1,234.56');

  const languages = [
    { value: 'en', label: 'English', nativeName: 'English', flag: '🇺🇸', popular: true },
    { value: 'zh', label: 'Chinese', nativeName: '中文', flag: '🇨🇳', popular: true },
    { value: 'es', label: 'Spanish', nativeName: 'Español', flag: '🇪🇸', popular: true },
    { value: 'fr', label: 'French', nativeName: 'Français', flag: '🇫🇷', popular: false },
    { value: 'de', label: 'German', nativeName: 'Deutsch', flag: '🇩🇪', popular: false },
    { value: 'ja', label: 'Japanese', nativeName: '日本語', flag: '🇯🇵', popular: false },
    { value: 'ko', label: 'Korean', nativeName: '한국어', flag: '🇰🇷', popular: false },
    { value: 'ar', label: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', popular: false },
    { value: 'pt', label: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', popular: false },
    { value: 'ru', label: 'Russian', nativeName: 'Русский', flag: '🇷🇺', popular: false },
    { value: 'it', label: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', popular: false },
    { value: 'nl', label: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', popular: false }
  ];

  const regions = [
    { value: 'us', label: 'United States', flag: '🇺🇸', currency: 'USD' },
    { value: 'cn', label: 'China', flag: '🇨🇳', currency: 'CNY' },
    { value: 'uk', label: 'United Kingdom', flag: '🇬🇧', currency: 'GBP' },
    { value: 'ca', label: 'Canada', flag: '🇨🇦', currency: 'CAD' },
    { value: 'au', label: 'Australia', flag: '🇦🇺', currency: 'AUD' },
    { value: 'de', label: 'Germany', flag: '🇩🇪', currency: 'EUR' },
    { value: 'fr', label: 'France', flag: '🇫🇷', currency: 'EUR' },
    { value: 'jp', label: 'Japan', flag: '🇯🇵', currency: 'JPY' },
    { value: 'es', label: 'Spain', flag: '🇪🇸', currency: 'EUR' },
    { value: 'it', label: 'Italy', flag: '🇮🇹', currency: 'EUR' }
  ];

  const currencyFormats = [
    { value: 'usd', label: '$1,234.56', symbol: '$', name: 'USD' },
    { value: 'eur', label: '€1.234,56', symbol: '€', name: 'EUR' },
    { value: 'gbp', label: '£1,234.56', symbol: '£', name: 'GBP' },
    { value: 'cny', label: '¥1,234.56', symbol: '¥', name: 'CNY' },
    { value: 'jpy', label: '¥1,235', symbol: '¥', name: 'JPY' },
    { value: 'cad', label: 'C$1,234.56', symbol: 'C$', name: 'CAD' }
  ];

  const dateFormats = [
    { value: 'mm-dd-yyyy', label: 'MM/DD/YYYY', example: '12/25/2024' },
    { value: 'dd-mm-yyyy', label: 'DD/MM/YYYY', example: '25/12/2024' },
    { value: 'yyyy-mm-dd', label: 'YYYY-MM-DD', example: '2024-12-25' },
    { value: 'dd-mmm-yyyy', label: 'DD MMM YYYY', example: '25 Dec 2024' }
  ];

  const timeFormats = [
    { value: '12h', label: '12-hour', example: '2:30 PM' },
    { value: '24h', label: '24-hour', example: '14:30' }
  ];

  const numberFormats = [
    { value: '1,234.56', label: '1,234.56', description: 'Comma thousands, dot decimal (US)' },
    { value: '1.234,56', label: '1.234,56', description: 'Dot thousands, comma decimal (EU)' },
    { value: '1 234,56', label: '1 234,56', description: 'Space thousands, comma decimal (FR)' },
    { value: '1,234', label: '1,234', description: 'Whole numbers only' }
  ];

  const currentLanguage = languages.find(lang => lang.value === selectedLanguage);
  const currentRegion = regions.find(region => region.value === selectedRegion);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">Display & Languages</h1>
        <p className="text-muted-foreground">
          Configure language preferences and display formats for your POS system
        </p>
      </div>

      <div className="space-y-6">
        {/* Language & Region Settings */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <Languages className="h-5 w-5" />
              </div>
              <span>Language & Region</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Selection Preview */}
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 border border-border/30">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{currentLanguage?.flag}</span>
                <div>
                  <div className="font-medium text-foreground">{currentLanguage?.label}</div>
                  <div className="text-sm text-muted-foreground">{currentLanguage?.nativeName}</div>
                </div>
              </div>
              <Separator orientation="vertical" className="h-8" />
              <div className="flex items-center gap-3">
                <span className="text-lg">{currentRegion?.flag}</span>
                <div>
                  <div className="font-medium text-foreground">{currentRegion?.label}</div>
                  <div className="text-sm text-muted-foreground">{currentRegion?.currency}</div>
                </div>
              </div>
              {autoDetectLanguage && (
                <Badge variant="secondary" className="ml-auto">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Auto-detect
                </Badge>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Display Language */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Display Language
                </Label>
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                  <SelectTrigger className="h-12 hover:bg-muted/50 transition-colors focus:ring-2 focus:ring-ring/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    {/* Popular Languages First */}
                    <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Popular
                    </div>
                    {languages.filter(lang => lang.popular).map(lang => (
                      <SelectItem 
                        key={lang.value} 
                        value={lang.value}
                        className="hover:bg-muted/60 focus:bg-muted/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 w-full">
                          <span className="text-lg">{lang.flag}</span>
                          <div className="flex-1">
                            <div className="font-medium">{lang.label}</div>
                            <div className="text-sm text-muted-foreground">{lang.nativeName}</div>
                          </div>
                          {selectedLanguage === lang.value && (
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          )}
                        </div>
                      </SelectItem>
                    ))}
                    
                    <Separator className="my-2" />
                    
                    <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      All Languages
                    </div>
                    {languages.filter(lang => !lang.popular).map(lang => (
                      <SelectItem 
                        key={lang.value} 
                        value={lang.value}
                        className="hover:bg-muted/60 focus:bg-muted/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 w-full">
                          <span className="text-lg">{lang.flag}</span>
                          <div className="flex-1">
                            <div className="font-medium">{lang.label}</div>
                            <div className="text-sm text-muted-foreground">{lang.nativeName}</div>
                          </div>
                          {selectedLanguage === lang.value && (
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Region/Locale */}
              <div className="space-y-3">
                <Label>Region & Locale</Label>
                <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                  <SelectTrigger className="h-12 hover:bg-muted/50 transition-colors focus:ring-2 focus:ring-ring/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map(region => (
                      <SelectItem 
                        key={region.value} 
                        value={region.value}
                        className="hover:bg-muted/60 focus:bg-muted/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 w-full">
                          <span className="text-lg">{region.flag}</span>
                          <div className="flex-1">
                            <div className="font-medium">{region.label}</div>
                            <div className="text-sm text-muted-foreground">{region.currency}</div>
                          </div>
                          {selectedRegion === region.value && (
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Language Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Auto-detect Language</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically detect language from device settings
                  </p>
                </div>
                <Switch
                  checked={autoDetectLanguage}
                  onCheckedChange={setAutoDetectLanguage}
                  className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-switch-background"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Right-to-Left Support</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable RTL text direction for Arabic, Hebrew, etc.
                  </p>
                </div>
                <Switch
                  checked={rtlSupport}
                  onCheckedChange={setRtlSupport}
                  className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-switch-background"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Format Settings */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-50 text-green-600">
                <Type className="h-5 w-5" />
              </div>
              <span>Display Formats</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Currency Format */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Currency Format
                </Label>
                <Select value={currencyFormat} onValueChange={setCurrencyFormat}>
                  <SelectTrigger className="hover:bg-muted/50 transition-colors focus:ring-2 focus:ring-ring/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencyFormats.map(format => (
                      <SelectItem 
                        key={format.value} 
                        value={format.value}
                        className="hover:bg-muted/60 focus:bg-muted/60 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-medium">{format.label}</span>
                          <span className="text-sm text-muted-foreground">{format.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Format */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Date Format
                </Label>
                <Select value={dateFormat} onValueChange={setDateFormat}>
                  <SelectTrigger className="hover:bg-muted/50 transition-colors focus:ring-2 focus:ring-ring/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dateFormats.map(format => (
                      <SelectItem 
                        key={format.value} 
                        value={format.value}
                        className="hover:bg-muted/60 focus:bg-muted/60 transition-colors cursor-pointer"
                      >
                        <div className="space-y-1">
                          <div className="font-medium">{format.label}</div>
                          <div className="text-sm text-muted-foreground">{format.example}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Time Format */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Time Format
                </Label>
                <Select value={timeFormat} onValueChange={setTimeFormat}>
                  <SelectTrigger className="hover:bg-muted/50 transition-colors focus:ring-2 focus:ring-ring/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeFormats.map(format => (
                      <SelectItem 
                        key={format.value} 
                        value={format.value}
                        className="hover:bg-muted/60 focus:bg-muted/60 transition-colors cursor-pointer"
                      >
                        <div className="space-y-1">
                          <div className="font-medium">{format.label}</div>
                          <div className="text-sm text-muted-foreground">{format.example}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Number Format */}
              <div className="space-y-3">
                <Label>Number Format</Label>
                <Select value={numberFormat} onValueChange={setNumberFormat}>
                  <SelectTrigger className="hover:bg-muted/50 transition-colors focus:ring-2 focus:ring-ring/20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {numberFormats.map(format => (
                      <SelectItem 
                        key={format.value} 
                        value={format.value}
                        className="hover:bg-muted/60 focus:bg-muted/60 transition-colors cursor-pointer"
                      >
                        <div className="space-y-1">
                          <div className="font-medium">{format.label}</div>
                          <div className="text-sm text-muted-foreground">{format.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Format Preview */}
            <Separator className="my-6" />
            <div className="space-y-3">
              <h4 className="font-medium text-foreground">Preview</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-muted/20 border border-border/30">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Currency</div>
                  <div className="font-medium">
                    {currencyFormats.find(f => f.value === currencyFormat)?.label}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Date</div>
                  <div className="font-medium">
                    {dateFormats.find(f => f.value === dateFormat)?.example}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Time</div>
                  <div className="font-medium">
                    {timeFormats.find(f => f.value === timeFormat)?.example}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">Number</div>
                  <div className="font-medium">{numberFormat}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}