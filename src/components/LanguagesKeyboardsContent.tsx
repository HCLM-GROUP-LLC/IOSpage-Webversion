import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { 
  Languages, 
  Keyboard, 
  Type, 
  DollarSign,
  Calendar,
  Clock
} from 'lucide-react';

export function LanguagesKeyboardsContent() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedKeyboard, setSelectedKeyboard] = useState('qwerty');
  const [selectedRegion, setSelectedRegion] = useState('us');
  const [rtlSupport, setRtlSupport] = useState(false);
  const [autoDetectLanguage, setAutoDetectLanguage] = useState(true);
  const [currencyFormat, setCurrencyFormat] = useState('usd');
  const [dateFormat, setDateFormat] = useState('mm-dd-yyyy');
  const [timeFormat, setTimeFormat] = useState('12h');
  const [numberFormat, setNumberFormat] = useState('1,234.56');

  const languages = [
    { value: 'en', label: 'English', flag: '🇺🇸' },
    { value: 'zh', label: '中文 (Chinese)', flag: '🇨🇳' },
    { value: 'es', label: 'Español (Spanish)', flag: '🇪🇸' },
    { value: 'fr', label: 'Français (French)', flag: '🇫🇷' },
    { value: 'de', label: 'Deutsch (German)', flag: '🇩🇪' },
    { value: 'ja', label: '日本語 (Japanese)', flag: '🇯🇵' },
    { value: 'ko', label: '한국어 (Korean)', flag: '🇰🇷' },
    { value: 'ar', label: 'العربية (Arabic)', flag: '🇸🇦' },
    { value: 'pt', label: 'Português (Portuguese)', flag: '🇵🇹' },
    { value: 'ru', label: 'Русский (Russian)', flag: '🇷🇺' }
  ];

  const keyboards = [
    { value: 'qwerty', label: 'QWERTY (US)', description: 'Standard US English layout' },
    { value: 'azerty', label: 'AZERTY (French)', description: 'French keyboard layout' },
    { value: 'qwertz', label: 'QWERTZ (German)', description: 'German keyboard layout' },
    { value: 'dvorak', label: 'Dvorak', description: 'Alternative efficient layout' },
    { value: 'colemak', label: 'Colemak', description: 'Modern efficient layout' },
    { value: 'pinyin', label: 'Pinyin (Chinese)', description: 'Chinese input method' },
    { value: 'hiragana', label: 'Hiragana (Japanese)', description: 'Japanese input method' },
    { value: 'hangul', label: 'Hangul (Korean)', description: 'Korean input method' }
  ];

  const regions = [
    { value: 'us', label: 'United States', flag: '🇺🇸' },
    { value: 'cn', label: 'China', flag: '🇨🇳' },
    { value: 'uk', label: 'United Kingdom', flag: '🇬🇧' },
    { value: 'ca', label: 'Canada', flag: '🇨🇦' },
    { value: 'au', label: 'Australia', flag: '🇦🇺' },
    { value: 'de', label: 'Germany', flag: '🇩🇪' },
    { value: 'fr', label: 'France', flag: '🇫🇷' },
    { value: 'jp', label: 'Japan', flag: '🇯🇵' }
  ];

  const currencyFormats = [
    { value: 'usd', label: '$1,234.56 (USD)', symbol: '$' },
    { value: 'eur', label: '€1.234,56 (EUR)', symbol: '€' },
    { value: 'gbp', label: '£1,234.56 (GBP)', symbol: '£' },
    { value: 'cny', label: '¥1,234.56 (CNY)', symbol: '¥' },
    { value: 'jpy', label: '¥1,235 (JPY)', symbol: '¥' }
  ];

  const dateFormats = [
    { value: 'mm-dd-yyyy', label: 'MM/DD/YYYY', example: '12/25/2024' },
    { value: 'dd-mm-yyyy', label: 'DD/MM/YYYY', example: '25/12/2024' },
    { value: 'yyyy-mm-dd', label: 'YYYY-MM-DD', example: '2024-12-25' },
    { value: 'dd-mmm-yyyy', label: 'DD MMM YYYY', example: '25 Dec 2024' }
  ];

  const timeFormats = [
    { value: '12h', label: '12-hour (AM/PM)', example: '2:30 PM' },
    { value: '24h', label: '24-hour', example: '14:30' }
  ];

  const numberFormats = [
    { value: '1,234.56', label: '1,234.56 (US)', description: 'Comma thousands, dot decimal' },
    { value: '1.234,56', label: '1.234,56 (EU)', description: 'Dot thousands, comma decimal' },
    { value: '1 234,56', label: '1 234,56 (FR)', description: 'Space thousands, comma decimal' },
    { value: '1,234', label: '1,234 (Integer)', description: 'No decimal places' }
  ];



  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Languages and Keyboards</h1>
        <p className="text-muted-foreground">Configure language preferences and input methods</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Languages className="h-5 w-5" />
              Language Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Display Language</Label>
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map(lang => (
                    <SelectItem key={lang.value} value={lang.value}>
                      <div className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Region/Locale</Label>
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {regions.map(region => (
                    <SelectItem key={region.value} value={region.value}>
                      <div className="flex items-center gap-2">
                        <span>{region.flag}</span>
                        <span>{region.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-detect Language</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically detect language from device settings
                </p>
              </div>
              <Switch
                checked={autoDetectLanguage}
                onCheckedChange={setAutoDetectLanguage}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Right-to-Left (RTL) Support</Label>
                <p className="text-sm text-muted-foreground">
                  Enable RTL text direction for Arabic, Hebrew, etc.
                </p>
              </div>
              <Switch
                checked={rtlSupport}
                onCheckedChange={setRtlSupport}
              />
            </div>
          </CardContent>
        </Card>

        {/* Keyboard Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Keyboard className="h-5 w-5" />
              Keyboard & Input
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Keyboard Layout</Label>
              <Select value={selectedKeyboard} onValueChange={setSelectedKeyboard}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {keyboards.map(keyboard => (
                    <SelectItem key={keyboard.value} value={keyboard.value}>
                      <div className="space-y-1">
                        <div className="font-medium">{keyboard.label}</div>
                        <div className="text-sm text-muted-foreground">{keyboard.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label>Preview</Label>
              <div className="p-4 bg-muted rounded-lg">
                <div className="grid grid-cols-10 gap-1 text-xs">
                  {selectedKeyboard === 'qwerty' && (
                    <>
                      <div className="p-2 bg-background rounded text-center">Q</div>
                      <div className="p-2 bg-background rounded text-center">W</div>
                      <div className="p-2 bg-background rounded text-center">E</div>
                      <div className="p-2 bg-background rounded text-center">R</div>
                      <div className="p-2 bg-background rounded text-center">T</div>
                      <div className="p-2 bg-background rounded text-center">Y</div>
                      <div className="p-2 bg-background rounded text-center">U</div>
                      <div className="p-2 bg-background rounded text-center">I</div>
                      <div className="p-2 bg-background rounded text-center">O</div>
                      <div className="p-2 bg-background rounded text-center">P</div>
                    </>
                  )}
                  {selectedKeyboard === 'azerty' && (
                    <>
                      <div className="p-2 bg-background rounded text-center">A</div>
                      <div className="p-2 bg-background rounded text-center">Z</div>
                      <div className="p-2 bg-background rounded text-center">E</div>
                      <div className="p-2 bg-background rounded text-center">R</div>
                      <div className="p-2 bg-background rounded text-center">T</div>
                      <div className="p-2 bg-background rounded text-center">Y</div>
                      <div className="p-2 bg-background rounded text-center">U</div>
                      <div className="p-2 bg-background rounded text-center">I</div>
                      <div className="p-2 bg-background rounded text-center">O</div>
                      <div className="p-2 bg-background rounded text-center">P</div>
                    </>
                  )}
                  {selectedKeyboard === 'qwertz' && (
                    <>
                      <div className="p-2 bg-background rounded text-center">Q</div>
                      <div className="p-2 bg-background rounded text-center">W</div>
                      <div className="p-2 bg-background rounded text-center">E</div>
                      <div className="p-2 bg-background rounded text-center">R</div>
                      <div className="p-2 bg-background rounded text-center">T</div>
                      <div className="p-2 bg-background rounded text-center">Z</div>
                      <div className="p-2 bg-background rounded text-center">U</div>
                      <div className="p-2 bg-background rounded text-center">I</div>
                      <div className="p-2 bg-background rounded text-center">O</div>
                      <div className="p-2 bg-background rounded text-center">P</div>
                    </>
                  )}
                  {selectedKeyboard === 'pinyin' && (
                    <>
                      <div className="p-2 bg-background rounded text-center">拼</div>
                      <div className="p-2 bg-background rounded text-center">音</div>
                      <div className="p-2 bg-background rounded text-center">输</div>
                      <div className="p-2 bg-background rounded text-center">入</div>
                      <div className="p-2 bg-background rounded text-center">法</div>
                      <div className="p-2 bg-background rounded text-center">中</div>
                      <div className="p-2 bg-background rounded text-center">文</div>
                      <div className="p-2 bg-background rounded text-center">键</div>
                      <div className="p-2 bg-background rounded text-center">盘</div>
                      <div className="p-2 bg-background rounded text-center">布</div>
                    </>
                  )}
                  {!['qwerty', 'azerty', 'qwertz', 'pinyin'].includes(selectedKeyboard) && (
                    <div className="col-span-10 p-4 text-center text-muted-foreground">
                      Keyboard layout preview for {keyboards.find(k => k.value === selectedKeyboard)?.label}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Format Settings */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Type className="h-5 w-5" />
              Number & Date Formats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Currency Format
                </Label>
                <Select value={currencyFormat} onValueChange={setCurrencyFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currencyFormats.map(format => (
                      <SelectItem key={format.value} value={format.value}>
                        {format.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Date Format
                </Label>
                <Select value={dateFormat} onValueChange={setDateFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dateFormats.map(format => (
                      <SelectItem key={format.value} value={format.value}>
                        <div className="space-y-1">
                          <div>{format.label}</div>
                          <div className="text-sm text-muted-foreground">{format.example}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Time Format
                </Label>
                <Select value={timeFormat} onValueChange={setTimeFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeFormats.map(format => (
                      <SelectItem key={format.value} value={format.value}>
                        <div className="space-y-1">
                          <div>{format.label}</div>
                          <div className="text-sm text-muted-foreground">{format.example}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Number Format</Label>
                <Select value={numberFormat} onValueChange={setNumberFormat}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {numberFormats.map(format => (
                      <SelectItem key={format.value} value={format.value}>
                        <div className="space-y-1">
                          <div>{format.label}</div>
                          <div className="text-sm text-muted-foreground">{format.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}