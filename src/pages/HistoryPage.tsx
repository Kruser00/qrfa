import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { Trash2, QrCode, ScanLine, Layers, ExternalLink, CalendarDays, Copy, Clock, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';

export default function HistoryPage() {
  const history = useLiveQuery(() => db.history.orderBy('timestamp').reverse().toArray());
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const clearHistory = async () => {
    if (window.confirm('آیا از حذف کل تاریخچه اطمینان دارید؟ اطلاعات حذف شده قابل بازیابی نیستند.')) {
      await db.history.clear();
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'generate': return <QrCode className="w-5 h-5 text-blue-500" />;
      case 'scan': return <ScanLine className="w-5 h-5 text-emerald-500" />;
      case 'batch': return <Layers className="w-5 h-5 text-purple-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const copyText = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(new Date(ts));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">تاریخچه فعالیت‌ها</h2>
          <p className="text-sm text-gray-500 mt-1">تمام کدهای اسکن یا تولید شده به صورت آفلاین در دستگاه شما ذخیره می‌شوند.</p>
        </div>
        
        {history && history.length > 0 && (
          <button
            onClick={clearHistory}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors border border-red-100"
          >
            <Trash2 className="w-4 h-4" />
            پاک‌سازی کل تاریخچه
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {!history ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <div className="p-16 text-center text-gray-500 flex flex-col items-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <CalendarDays className="w-10 h-10 text-gray-300" />
            </div>
            <p className="font-medium text-gray-600">هنوز هیچ تاریخچه‌ای ثبت نشده است!</p>
            <p className="text-sm text-gray-400 mt-1">پس از اسکن یا تولید QR، موارد اینجا نمایش داده می‌شوند.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {history.map((item) => (
              <div key={item.id} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 hover:bg-gray-50/50 transition-colors">
                <div className="flex items-start gap-4 flex-1">
                  <div className={cn("p-3 rounded-xl shrink-0 border", 
                    item.type === 'generate' ? "bg-blue-50 border-blue-100" : 
                    item.type === 'scan' ? "bg-emerald-50 border-emerald-100" : "bg-purple-50 border-purple-100"
                  )}>
                    {getIcon(item.type)}
                  </div>
                  <div className="overflow-hidden space-y-2">
                    <p className="font-mono text-sm text-gray-800 text-left break-all bg-gray-50 inline-block px-3 py-1.5 rounded-lg border border-gray-200/60 shadow-sm" dir="ltr">
                      {item.content}
                    </p>
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
                      <span>{formatDate(item.timestamp)}</span>
                      <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                      <span className={
                        item.type === 'generate' ? 'text-blue-600' :
                        item.type === 'scan' ? 'text-emerald-600' : 'text-purple-600'
                      }>
                        {item.type === 'generate' ? 'تولید شده' : item.type === 'scan' ? 'اسکن شده' : 'تولید گروهی'}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-2 sm:ml-auto shrink-0 justify-end mt-2 sm:mt-0">
                  {(item.content.startsWith('http://') || item.content.startsWith('https://')) && item.type !== 'batch' && (
                    <a
                      href={item.content}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-blue-600 bg-white border border-gray-200 hover:border-blue-200 rounded-lg shadow-sm transition-colors font-medium"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span className="hidden sm:inline">باز کردن</span>
                    </a>
                  )}
                  <button
                    onClick={() => copyText(item.content, item.id!)}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-blue-600 bg-white border border-gray-200 hover:border-blue-200 rounded-lg shadow-sm transition-colors font-medium"
                  >
                    {copiedId === item.id ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    <span className="hidden sm:inline">{copiedId === item.id ? 'کپی شد' : 'کپی'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
