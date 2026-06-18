'use client';
import { useState } from 'react';
import { WebviewWindow } from '@tauri-apps/api/webviewWindow';

export default function Browser() {
  const [url, setUrl] = useState('');
  const [tabs, setTabs] = useState<{ id: string; url: string; title: string }[]>([]);

  const navigate = async () => {
    if (!url.trim()) return;
    const fullUrl = url.startsWith('http') ? url : `https://${url}`;
    const tabId = `tab-${Date.now()}`;

    const webview = new WebviewWindow(tabId, {
      url: fullUrl,
      title: fullUrl,
      width: 1280,
      height: 800,
    });

    webview.once('tauri://created', () => {
      console.log('تبويب مفتوح:', fullUrl);
    });

    setTabs(prev => [...prev, { id: tabId, url: fullUrl, title: fullUrl }]);
    setUrl('');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white">
      
      {/* شريط التبويبات */}
      <div className="flex items-center bg-gray-900 border-b border-gray-700 overflow-x-auto min-h-10">
        {tabs.map(tab => (
          <div key={tab.id} className="flex items-center gap-2 px-3 py-2 bg-gray-800 border-r border-gray-700 text-xs max-w-40 truncate hover:bg-gray-700">
            <span className="truncate">{tab.title}</span>
          </div>
        ))}
        <button className="px-3 py-2 hover:bg-gray-700 text-lg leading-none">+</button>
      </div>

      {/* شريط العنوان */}
      <div className="flex items-center gap-2 p-2 bg-gray-900 border-b border-gray-700">
        <button className="px-2 py-1 rounded hover:bg-gray-700 text-gray-400">←</button>
        <button className="px-2 py-1 rounded hover:bg-gray-700 text-gray-400">→</button>
        <button className="px-2 py-1 rounded hover:bg-gray-700 text-gray-400">↻</button>
        <input
          type="text"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && navigate()}
          placeholder="ابحث أو أدخل رابطاً..."
          className="flex-1 bg-gray-800 rounded-full px-4 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-right"
          dir="rtl"
        />
        <button
          onClick={navigate}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-1.5 rounded-full text-sm font-medium"
        >
          انتقال
        </button>
      </div>

      {/* الصفحة الرئيسية */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <h1 className="text-4xl font-bold text-white">Sanda Browser</h1>
        <p className="text-gray-400 text-sm">أدخل رابطاً في الشريط أعلاه للبدء</p>
        
        {/* روابط سريعة */}
        <div className="grid grid-cols-4 gap-4 mt-4">
          {['google.com', 'youtube.com', 'github.com', 'wikipedia.org'].map(site => (
            <button
              key={site}
              onClick={() => { setUrl(site); }}
              className="flex flex-col items-center gap-2 p-4 bg-gray-800 rounded-xl hover:bg-gray-700 transition-colors w-24"
            >
              <span className="text-2xl">🌐</span>
              <span className="text-xs text-gray-300">{site}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}