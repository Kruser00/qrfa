import { useEffect, useState, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ExternalLink, Copy, Check, Camera } from 'lucide-react';
import { db } from '../db/database';

export default function ScanPage() {
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<Html5Qrcode | null>(null);
  
  useEffect(() => {
    return () => {
      if (qrRef.current && isScanning) {
        qrRef.current.stop().catch(console.error);
      }
    };
  }, [isScanning]);

  const startScanning = async () => {
    try {
      if (!qrRef.current) {
        qrRef.current = new Html5Qrcode('qr-reader');
      }
      
      setIsScanning(true);
      setError(null);
      setResult(null);

      await qrRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          setResult(decodedText);
          setIsScanning(false);
          await qrRef.current?.stop();
          
          await db.history.add({
            type: 'scan',
            content: decodedText,
            timestamp: Date.now()
          });
        },
        () => {}
      );
    } catch (err: any) {
      console.error('Scan error', err);
      setError(err?.message || 'خطا در دسترسی به دوربین. لطفاً مجوز را بررسی کنید.');
      setIsScanning(false);
    }
  };

  const stopScanning = async () => {
    if (qrRef.current && isScanning) {
      try {
        await qrRef.current.stop();
        setIsScanning(false);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-4">اسکن کد QR</h2>
        
        <div className="relative overflow-hidden rounded-xl bg-gray-900 border-2 border-gray-200 aspect-[4/3] flex flex-col items-center justify-center">
          <div id="qr-reader" className="w-full h-full" />
          
          {!isScanning && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm z-10 transition-all">
              <button
                onClick={startScanning}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 active:scale-95 transition-all shadow-xl"
              >
                <Camera className="w-5 h-5" />
                شروع اسکن دوربین
              </button>
            </div>
          )}
        </div>
        
        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100 font-medium">
            {error}
          </div>
        )}

        {isScanning && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={stopScanning}
              className="px-6 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            >
              لغو و توقف
            </button>
          </div>
        )}

        {result && (
          <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <label className="block text-sm font-bold text-gray-800">نتیجه اسکن:</label>
            <div className="p-4 bg-green-50 border border-green-200 rounded-xl shadow-sm">
              <p className="font-mono text-left break-all text-gray-900" dir="ltr">{result}</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={copyResult}
                className="flex flex-1 items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                کپی متن کلیپ‌بورد
              </button>
              
              {(result.startsWith('http://') || result.startsWith('https://')) && (
                <a
                  href={result}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-1 items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 border-2 border-blue-100 rounded-xl font-medium hover:bg-blue-100 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  باز کردن لینک
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
