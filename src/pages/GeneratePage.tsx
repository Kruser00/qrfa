import { useState, ChangeEvent } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Upload, Copy, Check, Settings2 } from 'lucide-react';
import { db } from '../db/database';

export default function GeneratePage() {
  const [text, setText] = useState('https://fa.wikipedia.org');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setLogoUrl(url);
    }
  };

  const handleDownload = async () => {
    const canvas = document.getElementById('qr-canvas') as HTMLCanvasElement;
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `qirfa-${Date.now()}.png`;
      a.click();
      
      if (text) {
        await db.history.add({
          type: 'generate',
          content: text,
          timestamp: Date.now()
        });
      }
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">تولید کد QR</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Area */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">محتوا (لینک یا متن)</label>
              <div className="relative">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-sans text-left"
                  dir="auto"
                  rows={4}
                  placeholder="https://fa.wikipedia.org"
                />
                <button
                  onClick={copyToClipboard}
                  className="absolute top-2 left-2 p-2 text-gray-400 hover:text-gray-700 bg-white rounded-md shadow-sm border border-gray-100 transition-colors"
                  title="کپی متن"
                >
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button 
              onClick={() => setShowOptions(!showOptions)}
              className="flex items-center justify-between gap-2 text-sm font-medium text-blue-600 hover:bg-blue-50 py-3 px-4 rounded-xl w-full border border-blue-100 transition-colors"
            >
              <span className="flex items-center gap-2">
                <Settings2 className="w-4 h-4" />
                تنظیمات ظاهری پیشرفته
              </span>
              <span className="text-lg font-mono leading-none">{showOptions ? '-' : '+'}</span>
            </button>

            {/* Options Panel */}
            {showOptions && (
              <div className="space-y-5 p-5 rounded-xl border border-gray-100 bg-gray-50/50 mt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">رنگ کد</label>
                    <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                      <input 
                        type="color" 
                        value={fgColor} 
                        onChange={(e) => setFgColor(e.target.value)}
                        className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                      />
                      <span className="text-xs text-gray-500 font-mono" dir="ltr">{fgColor.toUpperCase()}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">رنگ پس‌زمینه</label>
                    <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-gray-200 shadow-sm">
                      <input 
                        type="color" 
                        value={bgColor} 
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                      />
                      <span className="text-xs text-gray-500 font-mono" dir="ltr">{bgColor.toUpperCase()}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">لوگوی وسط QR</label>
                  <label className="flex items-center justify-center w-full px-4 py-4 bg-white border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 hover:border-blue-400 transition-colors">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Upload className="w-4 h-4" />
                      <span className="text-sm">آپلود تصویر لوگو</span>
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                  </label>
                  {logoUrl && (
                    <div className="mt-3 flex items-center justify-between bg-white p-3 border border-gray-200 rounded-xl shadow-sm">
                      <div className="flex items-center gap-3">
                        <img src={logoUrl} alt="Logo Preview" className="w-10 h-10 object-contain rounded bg-gray-50" />
                        <span className="text-sm font-medium text-gray-700">تصویر انتخاب شد</span>
                      </div>
                      <button onClick={() => setLogoUrl(null)} className="text-xs font-medium text-red-500 hover:text-red-700 px-3 py-1 bg-red-50 rounded-lg">حذف</button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Preview Area */}
          <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-xl border border-gray-200">
            <div className="bg-white p-4 shadow-sm rounded-2xl mb-8">
              <QRCodeCanvas
                id="qr-canvas"
                value={text || ' '}
                size={240}
                level="H"
                fgColor={fgColor}
                bgColor={bgColor}
                imageSettings={
                  logoUrl ? {
                    src: logoUrl,
                    height: 56,
                    width: 56,
                    excavate: true,
                  } : undefined
                }
              />
            </div>
            
            <button
              onClick={handleDownload}
              disabled={!text}
              className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm w-full sm:w-auto justify-center"
            >
              <Download className="w-5 h-5" />
              دریافت تصویر
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
