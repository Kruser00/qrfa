import { useState } from 'react';
import QRCodeBrowser from 'qrcode';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Download, Loader2, Info } from 'lucide-react';
import { db } from '../db/database';

export default function BatchPage() {
  const [lines, setLines] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleGenerateZip = async () => {
    const items = lines.split('\n').map(l => l.trim()).filter(Boolean);
    if (!items.length) return;
    
    setIsGenerating(true);
    setProgress(0);
    const zip = new JSZip();
    const qrFolder = zip.folder("qrcodes");
    
    try {
      for (let i = 0; i < items.length; i++) {
        const text = items[i];
        const url = await QRCodeBrowser.toDataURL(text, { errorCorrectionLevel: 'H', width: 500, margin: 2 });
        const base64Data = url.replace(/^data:image\/png;base64,/, "");
        
        const safeName = text.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '_') || `qr_${i + 1}`;
        qrFolder?.file(`${safeName}-${i + 1}.png`, base64Data, { base64: true });
        
        setProgress(Math.round(((i + 1) / items.length) * 100));
      }
      
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `qrcodes-batch-${Date.now()}.zip`);

      await db.history.add({
        type: 'batch',
        content: `تولید گروهی ${items.length} کد مجزا`,
        metadata: { count: items.length },
        timestamp: Date.now()
      });
      
    } catch (err) {
      console.error(err);
      alert('خطا در تولید فایل فشرده!');
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">تولید گروهی QR</h2>
        
        <div className="bg-blue-50/80 border border-blue-100 rounded-xl p-4 flex gap-3 text-blue-800 mb-8 text-sm leading-relaxed">
          <Info className="w-5 h-5 shrink-0 mt-0.5 text-blue-600" />
          <p>
            با وارد کردن متون یا لینک‌های خود به صورت <strong>خط‌به‌خط</strong>، کدهای QR متعددی را یکجا در قالب یک فایل <strong>ZIP</strong> دریافت کنید. مناسب برای کارت ویزیت‌ها، برچسب‌ها و لینک‌های پرسنلی.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3">لیست مقادیر (هر خط = یک تصویر)</label>
            <textarea
              value={lines}
              onChange={(e) => setLines(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-sans text-left min-h-[220px]"
              dir="auto"
              placeholder={'https://example.com/user/1\nhttps://example.com/user/2\nhttps://example.com/user/3'}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200 mt-2">
            <span className="text-sm text-gray-600 font-medium flex items-center gap-2">
              تعداد کدهای قابل تولید: 
              <span className="inline-flex items-center justify-center bg-white px-2 py-1 rounded shadow-sm font-bold text-gray-900 border border-gray-200">
                {lines.split('\n').filter(l => l.trim()).length}
              </span>
            </span>
            
            <button
              onClick={handleGenerateZip}
              disabled={isGenerating || !lines.trim()}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  در حال آماده‌سازی {progress}%
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  ساخت و دریافت ZIP
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
