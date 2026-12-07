import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Eye, EyeOff, Cpu } from 'lucide-react';

export default function AISettings() {
  const [apiKey, setApiKey] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const handleTestConnection = async () => {
    if (!apiKey) {
      toast.error('الرجاء إدخال المفتاح أولاً / Please enter the key first');
      return;
    }
    setIsTesting(true);
    try {
      // Mocking API call to validate key
      await new Promise(res => setTimeout(res, 1500));
      toast.success('تم تفعيل الذكاء الاصطناعي بنجاح / AI activated successfully');
    } catch (error) {
      toast.error('فشل الاتصال / Connection failed');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto" dir="rtl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="w-5 h-5" />
            إعدادات الذكاء الاصطناعي / AI Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              مفتاح API الخاص بك / Your API Key
            </label>
            <div className="relative">
              <Input
                type={isVisible ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="pl-10"
              />
              <button
                type="button"
                onClick={() => setIsVisible(!isVisible)}
                className="absolute inset-y-0 left-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          
          <div className="flex gap-3">
            <Button 
              onClick={handleTestConnection} 
              disabled={isTesting}
              variant="outline"
              className="w-full"
            >
              {isTesting ? 'جاري الاختبار...' : 'اختبار التفعيل / Test Activation'}
            </Button>
            <Button 
              className="w-full"
              onClick={() => toast.success('تم الحفظ / Saved')}
            >
              حفظ الإعدادات / Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}