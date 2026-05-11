import React, { useState, useEffect } from 'react';
import {
  Users,
  ShieldCheck,
  Clock,
  ChevronRight,
  Search,
  Filter,
  Download,
  Package,
  LayoutDashboard,
  TrendingDown,
  ArrowRight,
  Image as ImageIcon,
  FileText,
  LogOut,
  Fingerprint,
  Lock,
  Menu,
  Flashlight,
  Camera,
  RotateCw,
  CheckCircle2,
  Trash2,
  Minus,
  Plus,
  ArrowLeft,
  Info,
  QrCode,
  Check,
  AlertCircle,
  RefreshCw,
  X,
  FileDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { InventoryItem } from '../types';

// --- MOCK DATA ---


const HISTORY_LOGS = [
  { date: '2023-11-24', operator: '张伟', action: '入库完成', type: 'success' },
  { date: '2023-11-24', operator: '王芳', action: '出库扫描', type: 'neutral' },
  { date: '2023-11-23', operator: '李强', action: '库存盘点', type: 'info' },
  { date: '2023-11-23', operator: '张伟', action: '异常上报', type: 'error' },
  { date: '2023-11-22', operator: '刘洋', action: '入库完成', type: 'success' },
];

// --- COMPONENTS ---

export const InventoryLogView = ({ onNavigateToHistory }: { onNavigateToHistory?: (filter?: string) => void }) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('全部类型');
  const [searchQuery, setSearchQuery] = useState('');
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/audit-logs')
      .then(res => res.json())
      .then(data => setAuditLogs(data))
      .catch(err => console.error('Failed to load audit logs', err));
  }, []);

  const [isConfirmExportOpen, setIsConfirmExportOpen] = React.useState(false);

  const handleDownloadCSV = () => {
    const headers = ['管理员', '角色', '操作', '时间', '变动前', '变动后'];
    const rows = auditLogs.map(log => [
      log.admin_name,
      log.admin_role,
      log.action,
      log.created_at,
      log.before || '-',
      log.after
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Add BOM for Excel Chinese support
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `库存审计报告_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsConfirmExportOpen(false);
  };

  const filterOptions = ['全部类型', '库存更新', '新项插入', '删除记录'];

  const filteredLogs = auditLogs.filter(log => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query ||
      log.admin.toLowerCase().includes(query) ||
      log.role.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.time.toLowerCase().includes(query) ||
      (log.before || '').toLowerCase().includes(query) ||
      log.after.toLowerCase().includes(query);

    if (!matchesSearch) return false;

    if (selectedFilter === '全部类型') return true;
    if (selectedFilter === '库存更新') return log.action === '更新';
    if (selectedFilter === '新项插入') return log.action === '插入';
    if (selectedFilter === '删除记录') return log.action === '删除';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-container-margin py-8 space-y-8">
      <AnimatePresence>
        {isConfirmExportOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
              onClick={() => setIsConfirmExportOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="relative bg-white text-slate-900 p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-2 max-w-sm w-full border border-slate-100"
            >
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
                <FileDown className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold">确认导出审计报告？</h4>
              <p className="text-sm text-slate-500 text-center leading-relaxed">
                系统将生成当前所有库存变动的审计日志报表。文件格式为 <strong>.CSV</strong>，可使用 Excel 或 WPS 打开查看。
              </p>
              <div className="mt-8 flex gap-3 w-full">
                <button
                  onClick={() => setIsConfirmExportOpen(false)}
                  className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors active:scale-95"
                >
                  放弃
                </button>
                <button
                  onClick={handleDownloadCSV}
                  className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs hover:bg-indigo-700 transition-colors active:scale-95 shadow-lg shadow-indigo-100"
                >
                  确认并下载
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-gutter">
        <div>
          <h2 className="text-h1 text-slate-900">审计日志</h2>
          <p className="text-slate-500 font-body-md mt-1">所有库存修改的实时监控</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 h-10 border border-slate-200 bg-white rounded-xl text-body-sm w-full md:w-64 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="搜索日志 (人名/时间/产品...)"
            />
          </div>
          <div className="relative inline-block text-left">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 px-3 h-10 ${isFilterOpen ? 'bg-primary text-white' : 'bg-white text-slate-700'} border border-slate-200 rounded-xl font-label-md transition-all active:scale-95 shadow-sm`}
            >
              <Filter className="w-4 h-4" /> {selectedFilter}
            </button>

            <AnimatePresence>
              {isFilterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden"
                >
                  <div className="py-1">
                    {filterOptions.map((option) => (
                      <button
                        key={option}
                        className={`flex items-center justify-between w-full px-4 py-2.5 text-left text-sm transition-colors ${selectedFilter === option
                          ? 'bg-indigo-50 text-indigo-700 font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        onClick={() => {
                          setSelectedFilter(option);
                          setIsFilterOpen(false);
                        }}
                      >
                        {option}
                        {selectedFilter === option && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-gutter">
        <div className="lg:col-span-3 space-y-gutter">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-[12px] uppercase font-bold tracking-wider text-slate-500">管理员</th>
                    <th className="px-6 py-4 text-[12px] uppercase font-bold tracking-wider text-slate-500">操作</th>
                    <th className="px-6 py-4 text-[12px] uppercase font-bold tracking-wider text-slate-500">时间</th>
                    <th className="px-6 py-4 text-[12px] uppercase font-bold tracking-wider text-slate-500">对比</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map(log => (
                    <tr key={log.id} className="audit-row transition-colors h-[64px]">
                      <td className="px-6 py-2.5 whitespace-nowrap">
                        <div className="flex items-baseline gap-2">
                          <span className="text-slate-900 font-semibold">{log.admin}</span>
                          <span className="text-slate-500 uppercase font-bold text-[10px]">{log.role}</span>
                        </div>
                      </td>
                      <td className="px-6 py-2.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${log.action === '插入' ? 'bg-emerald-50 text-emerald-700' :
                          log.action === '删除' ? 'bg-rose-50 text-rose-700' :
                            'bg-indigo-50 text-indigo-700'
                          }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-2.5 text-slate-500 text-[12px] font-medium">
                        {log.time}
                      </td>
                      <td className="px-6 py-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-2 font-data-mono text-[11px]">
                          {log.before && <span className="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded italic">{log.before}</span>}
                          {log.before && log.after && log.after !== '已移除' && <ArrowRight className="w-3 h-3 text-slate-400" />}
                          <span className={`${log.isDeleted ? 'text-rose-600 font-semibold underline' : 'bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-bold'}`}>
                            {log.after}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-slate-50 px-6 border-t border-slate-200 flex justify-between items-center py-4">
              <span className="text-body-sm text-slate-500">显示第 1-{filteredLogs.length} 条，共 {filteredLogs.length} 条记录</span>
              <div className="flex gap-2">
                <button className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 shadow-sm transition-colors"><ChevronRight className="w-4 h-4 rotate-180" /></button>
                <button className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 shadow-sm transition-colors"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-gutter">
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-h3 mb-6">实时统计</h3>
            <div className="space-y-6">
              <button
                onClick={() => onNavigateToHistory?.('入库操作')}
                className="w-full flex justify-between items-center border-b border-slate-800 pb-4 hover:bg-slate-800/50 transition-colors group cursor-pointer"
              >
                <span className="text-sm text-slate-400 font-medium group-hover:text-white transition-colors">24h 更新数</span>
                <span className="text-h2 text-white">142</span>
              </button>
              <button
                onClick={() => onNavigateToHistory?.('异常报警')}
                className="w-full flex justify-between items-center hover:bg-slate-800/50 transition-colors group cursor-pointer"
              >
                <span className="text-sm text-slate-400 font-medium group-hover:text-rose-400 transition-colors">库存异常项</span>
                <span className="text-h2 text-rose-400">12</span>
              </button>
              <div className="pt-2">
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-500 w-3/4 h-full"></div>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 uppercase font-bold tracking-widest">系统负载情况</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <button
              onClick={() => setIsConfirmExportOpen(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-dashed border-slate-200 text-slate-600 rounded-2xl font-bold hover:border-primary hover:text-primary transition-all active:scale-[0.98] group"
            >
              <Download className="w-5 h-5 group-hover:bounce" />
              <div>
                <p>导出审计报告 (CSV)</p>
                <p className="text-[10px] font-normal text-slate-500">仅限主管/经理权限</p>
              </div>
            </button>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 uppercase tracking-wider text-xs">权限说明</h3>
              </div>
              <p className="text-body-sm text-slate-500 mb-6 leading-relaxed">此审计终端仅面向拥有<strong>核心管理权</strong>的用户开放，用于追踪资产流动安全性。</p>
              <div className="flex -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-slate-100 shadow-sm overflow-hidden flex items-center justify-center font-bold text-[10px] text-slate-400">
                    U{i}
                  </div>
                ))}
                <div className="h-8 w-8 rounded-full border-2 border-white bg-indigo-50 flex items-center justify-center text-[10px] font-bold text-indigo-600 shadow-sm">+1</div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const ScannerView = ({ onVerification }: { onVerification: () => void }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [ocrLoading, setOcrLoading] = React.useState(false);
  const [ocrResult, setOcrResult] = React.useState<string>('');

  const [mode, setMode] = useState<'camera' | 'manual'>('camera');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<{ name: string, sku: string } | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [sku, setSku] = useState('');
  const [isPositive, setIsPositive] = useState(true);

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);

  useEffect(() => {
    fetch('/api/inventory')
      .then(res => res.json())
      .then(data => setInventoryItems(data))
      .catch(err => console.error('Failed to load inventory', err));
  }, []);

  // Start/stop camera when mode changes
  // 初始化/关闭摄像头流
  React.useEffect(() => {
    let stream: MediaStream | null = null;
    if (mode !== 'camera') {
      const video = videoRef.current;
      if (video && video.srcObject instanceof MediaStream) {
        video.srcObject.getTracks().forEach(t => t.stop());
        video.srcObject = null;
      }
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    
    setCameraError(null);
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode } })
      .then(s => {
        stream = s;
        video.srcObject = s;
      })
      .catch(err => {
        console.error('Camera init error', err);
        if (err.name === 'NotAllowedError') {
          setCameraError('摄像头访问被拒绝，请在浏览器设置中开启权限');
        } else {
          setCameraError('无法访问摄像头，请确认设备支持并重试');
        }
      });
      
    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
      if (video && video.srcObject instanceof MediaStream) {
        video.srcObject.getTracks().forEach(t => t.stop());
      }
    };
  }, [mode, facingMode]);

  const toggleFacingMode = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  // 捕获当前帧并进行 OCR
  const captureFrame = async (): Promise<Blob> => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) throw new Error('Video or canvas not ready');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Cannot get 2D context');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas toBlob failed'));
      }, 'image/png');
    });
  };

    const handleOcr = async () => {
      try {
        setOcrLoading(true);
        const blob = await captureFrame();
        // 动态导入避免首次加载体积过大
        const { recognizeImage, parseResult } = await import('@/lib/ocr');
        const text = await recognizeImage(blob);
        const { name, sku } = parseResult(text);
        setOcrResult(text);
        // Populate selected item and SKU if parsed
        if (name) setSelectedItem({ name, sku });
        setSearchQuery(name || text);
        if (sku) setSku(sku);
      } catch (e) {
        console.error('OCR error', e);
        alert('文字识别失败，请重试');
      } finally {
        setOcrLoading(false);
      }
    };

  const suggestions = searchQuery
    ? inventoryItems.filter(item =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : [];

  const handleManualConfirm = () => {
    onVerification();
  };

  return (
    <div className="relative w-full h-[calc(100vh-64px)] lg:h-screen bg-black overflow-hidden flex flex-col">
      <div className="absolute inset-0 z-0">
        {mode === 'camera' ? (
          <div className="relative w-full h-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              onError={() => setCameraError('摄像头错误')}
            />
            {/* OCR Loading Overlay */}
            <AnimatePresence>
              {ocrLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm"
                >
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin [animation-duration:1.5s]" />
                    </div>
                  </div>
                  <p className="mt-4 text-white font-bold tracking-widest animate-pulse">正在 AI 识别中...</p>
                </motion.div>
              )}
            </AnimatePresence>

            {cameraError && (
              <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900 p-8 text-center">
                <div className="max-w-xs">
                  <div className="w-16 h-16 bg-rose-500/20 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">摄像头启动失败</h3>
                  <p className="text-slate-400 text-sm mb-6 leading-relaxed">{cameraError}</p>
                  <button
                    onClick={() => setFacingMode(f => f === 'user' ? 'user' : 'environment')} // Trigger re-effect
                    className="w-full py-3 bg-white text-slate-900 rounded-xl font-bold hover:bg-slate-100 transition-colors"
                  >
                    重试连接
                  </button>
                  <button
                    onClick={() => setMode('manual')}
                    className="w-full py-3 mt-2 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition-colors"
                  >
                    切换手动录入
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-full bg-slate-800 p-4 sm:p-8 flex items-center justify-center overflow-y-auto">
            <div className="w-full max-w-sm space-y-4 sm:space-y-6 text-center my-auto">
              {!selectedItem ? (
                <div className="bg-white/5 p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-white/10 backdrop-blur-xl">
                  <Search className="w-10 h-10 sm:w-12 sm:h-12 text-indigo-400 mx-auto mb-4" />
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">手动输入模式</h3>
                  <p className="text-slate-400 text-xs sm:text-sm mb-6">如果扫描识别困难，请直接搜索库存</p>
                  <div className="relative">
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base"
                      placeholder="输入产品名称或 SKU..."
                    />
                    {/* 隐藏的 canvas 用于拍照 */}
                    <canvas ref={canvasRef} className="hidden" />

                    <AnimatePresence>
                      {suggestions.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="absolute top-full left-0 w-full mt-2 bg-white rounded-xl shadow-2xl overflow-hidden z-50 text-left max-h-[40vh] overflow-y-auto"
                        >
                          {suggestions.map((item, i) => (
                            <button
                              key={i}
                              onClick={() => {
                                setSelectedItem(item);
                                setSearchQuery('');
                              }}
                              className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors text-left border-b border-slate-100 last:border-0"
                            >
                              <div className="min-w-0 pr-2">
                                <p className="font-bold text-slate-900 text-sm truncate">{item.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono truncate">{item.sku}</p>
                              </div>
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl shadow-2xl space-y-5 sm:space-y-6 mx-2"
                >
                  <div className="flex justify-between items-start">
                    <div className="text-left min-w-0">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">已选择产品</p>
                      <h3 className="text-lg sm:text-xl font-black text-slate-900 truncate">{selectedItem.name}</h3>
                      <p className="text-xs font-mono text-slate-500">{selectedItem.sku}</p>
                    </div>
                    <button
                      onClick={() => setSelectedItem(null)}
                      className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 shrink-0"
                    >
                      修改
                    </button>
                  </div>

                  <div className="space-y-3 sm:space-y-4">
                    <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest text-left">数量与方向</p>
                    <div className="flex items-center gap-3 sm:gap-4">
                      <button
                        onClick={() => setIsPositive(!isPositive)}
                        className={`w-14 h-14 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center text-2xl font-bold transition-all shadow-lg active:scale-90 shrink-0 ${isPositive ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-rose-500 text-white shadow-rose-200'
                          }`}
                      >
                        {isPositive ? <Plus className="w-6 h-6 sm:w-8 sm:h-8" /> : <Minus className="w-6 h-6 sm:w-8 sm:h-8" />}
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        className="flex-1 h-14 sm:h-16 bg-slate-50 border-2 border-slate-100 rounded-xl sm:rounded-2xl px-4 sm:px-6 text-2xl sm:text-3xl font-black text-slate-900 focus:border-indigo-600 focus:bg-white outline-none transition-all text-center min-w-0"
                        autoFocus
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row justify-between px-1 gap-1">
                      <span className={`text-[10px] sm:text-xs font-bold whitespace-nowrap ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {isPositive ? '增加库存 (入库)' : '减少库存 (出库)'}
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold text-slate-400">
                        最终变动: {isPositive ? '+' : '-'}{quantity}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleManualConfirm}
                    className={`w-full py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 text-sm sm:text-base ${isPositive ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : 'bg-rose-600 hover:bg-rose-700 shadow-rose-100'
                      } text-white`}
                  >
                    确认录入 <Check className="w-5 h-5" />
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        )}
      </div>

      {mode === 'camera' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
          <div className="mb-4 px-4 py-1.5 bg-black/40 backdrop-blur-md rounded-full border border-white/20 pointer-events-auto">
            <span className="text-white text-xs font-semibold tracking-wide">AI 实时采集中心</span>
          </div>

          <div className="w-[85%] h-[55%] border-2 border-white/20 relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0 flex flex-col justify-between p-6">
              <div className="flex justify-between">
                <div className="w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl" />
                <div className="w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl" />
              </div>
              <div className="flex justify-between">
                <div className="w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl" />
                <div className="w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl" />
              </div>
            </div>

            <motion.div
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_20px_#4f46e5] opacity-80 z-20"
            />

            {/* Detected Item with Confidence */}
            <div className="absolute top-[30%] left-[15%] pointer-events-auto">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-black/80 backdrop-blur-xl border border-white/20 p-3 rounded-2xl flex items-center gap-3 w-56 shadow-2xl"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-bold truncate">红富士苹果</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 w-[98%]" />
                    </div>
                    <span className="text-emerald-400 text-[8px] font-bold">98% 信心</span>
                  </div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </motion.div>
            </div>
          </div>
        </div>
      )}

      <div className="absolute top-8 right-8 z-30">
        <button
          onClick={() => setMode(mode === 'camera' ? 'manual' : 'camera')}
          className="flex items-center gap-2 px-5 py-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white text-xs font-bold hover:bg-white/20 active:scale-95 transition-all"
        >
          {mode === 'camera' ? <FileText className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
          {mode === 'camera' ? '切换手动录入' : '返回相机模式'}
        </button>
      </div>

      <div className="absolute bottom-12 left-0 w-full flex flex-col items-center gap-6 z-20 px-6">
        {mode === 'camera' ? (
          <div className="flex items-center justify-center gap-12 w-full max-w-md">
            <button className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-transform border border-white/10">
              <Flashlight className="w-6 h-6" />
            </button>
            <button
              onClick={handleOcr}
              disabled={ocrLoading}
              className="w-24 h-24 rounded-full border-4 border-white/30 flex items-center justify-center p-1.5 group active:scale-90 transition-transform shadow-2xl relative overflow-hidden"
            >
              <div className="w-full h-full rounded-full bg-white group-hover:bg-slate-100 transition-colors flex items-center justify-center">
                <div className="w-[85%] h-[85%] rounded-full border-2 border-slate-200" />
              </div>
              {ocrLoading && (
                <div className="absolute inset-0 bg-indigo-600/20 animate-pulse" />
              )}
            </button>
            <button 
              onClick={toggleFacingMode}
              className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-transform border border-white/10"
            >
              <RotateCw className="w-6 h-6" />
            </button>
          </div>
        ) : (
          <div className="h-24 flex items-center justify-center">
            {/* Space holder or manual specific controls */}
          </div>
        )}

        <button
          onClick={onVerification}
          className={`w-full max-w-sm ${mode === 'camera' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-white text-slate-900 border border-slate-200 hover:bg-slate-50'} py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-2xl active:opacity-95 transition-all`}
        >
          {mode === 'camera' ? '核对已识别项' : '进入核对中心'}
          <span className={`${mode === 'camera' ? 'bg-indigo-500' : 'bg-slate-200 text-slate-700'} px-2 py-0.5 rounded text-[10px]`}>
            2项
          </span>
        </button>
      </div>
    </div>
  );
};

export const ScanVerificationView = ({ onSync, onDiscard, onManual }: { onSync: () => void, onDiscard: () => void, onManual: () => void }) => {
  const [items, setItems] = useState([
    { id: 1, scan: 'Apels', match: '红富士苹果', confidence: 98, isManual: false, confirmed: false },
    { id: 2, scan: 'Org Jce 1L', match: '高级橙汁 1L', confidence: 92, isManual: false, confirmed: false },
    { id: 3, scan: 'Wtr Btl 500ml', match: '矿泉水 500ml', confidence: 100, isManual: false, confirmed: false },
  ]);

  const confirmAll = () => {
    setItems(items.map(item => ({ ...item, confirmed: true })));
  };

  const confirmItem = (id: number) => {
    setItems(items.map(item => item.id === id ? { ...item, confirmed: true } : item));
  };

  const removeItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const toggleManual = (id: number) => {
    setItems(items.map(item => item.id === id ? { ...item, isManual: !item.isManual } : item));
  };

  const updateMatch = (id: number, val: string) => {
    setItems(items.map(item => item.id === id ? { ...item, match: val } : item));
  };

  return (
    <main className="max-w-4xl mx-auto px-container-margin py-8 space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">核对识别结果</h1>
          <p className="text-slate-500 font-medium mt-1">请确认扫描项的准确性。低置信度项需手动修正。</p>
        </div>
        <button
          onClick={confirmAll}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg active:scale-95"
        >
          一键确认全部
        </button>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {items.map((item) => (
          <motion.div
            layout
            key={item.id}
            className={`bg-white border-2 rounded-2xl overflow-hidden transition-all duration-300 shadow-sm ${item.confirmed ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-100'
              }`}
          >
            {/* Mobile Scrollable Container for Comparison */}
            <div>
              <div className="flex flex-col md:flex-row md:items-center">
                <div className="p-4 md:p-5 md:w-1/4 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-100 shrink-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">扫描源</p>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${item.confidence > 95 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {item.confidence}%
                    </span>
                  </div>
                  <span className="font-mono text-base md:text-lg font-bold text-indigo-600 block truncate">{item.scan}</span>
                </div>

                <div className="p-4 md:p-5 flex-1 space-y-3">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500">匹配结果</p>
                    <button
                      onClick={() => toggleManual(item.id)}
                      className="text-[10px] text-indigo-600 font-bold hover:underline flex items-center gap-1"
                    >
                      {item.isManual ? '切换' : '修正'}
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>

                  {item.isManual ? (
                    <div className="relative group">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600" />
                      <input
                        autoFocus
                        type="text"
                        value={item.match}
                        onChange={(e) => updateMatch(item.id, e.target.value)}
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl pl-10 pr-4 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-indigo-600 focus:bg-white transition-all shadow-inner"
                        placeholder="输入关键词..."
                      />
                    </div>
                  ) : (
                    <div className="relative group">
                      <select
                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 outline-none hover:border-slate-200 focus:border-indigo-600 transition-all appearance-none cursor-pointer"
                        value={item.match}
                        onChange={(e) => updateMatch(item.id, e.target.value)}
                      >
                        <option>{item.match}</option>
                        <option>红富士苹果 (散装)</option>
                        <option>奶油富士苹果 (盒装)</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <Filter className="w-3 h-3" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 md:p-5 flex flex-row items-center gap-3 shrink-0 border-t md:border-t-0 md:border-l border-slate-100 bg-slate-50/30">
                  {item.confirmed ? (
                    <div className="flex-1 min-w-[100px] md:min-w-[120px] flex items-center justify-center gap-2 text-emerald-600 font-bold">
                      <CheckCircle2 className="w-5 h-5" /> 已确认
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => confirmItem(item.id)}
                        className="flex-1 min-w-[80px] md:min-w-[100px] bg-indigo-600 text-white px-4 md:px-6 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 active:scale-95 transition-all shadow-md"
                      >
                        <Check className="w-4 h-4" /> 确认
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-3 bg-white border border-slate-200 text-slate-400 rounded-xl hover:text-rose-500 hover:border-rose-200 active:scale-95 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        <div className="bg-rose-50 border-2 border-dashed border-rose-200 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="h-16 w-16 bg-rose-100 rounded-2xl flex items-center justify-center shrink-0">
            <AlertCircle className="w-8 h-8 text-rose-600" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h4 className="font-bold text-rose-900 text-lg">无法识别的项目</h4>
            <p className="text-rose-700/70 text-sm mt-1 mb-4">文本“Unk 4421”匹配度极低，请手动匹配。</p>
          </div>
          <button
            onClick={onManual}
            className="px-8 py-3 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 transition-all shadow-lg active:scale-95 flex items-center gap-2"
          >
            <Search className="w-4 h-4" /> 手动录入
          </button>
        </div>
      </div>

      <footer className="pt-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 px-6 py-3 bg-slate-50 rounded-2xl border border-slate-100">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 font-bold">
            {items.filter(i => i.confirmed).length}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 uppercase">进度</p>
            <p className="text-[10px] text-slate-500 font-medium">共 {items.length} 个扫描项</p>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button
            onClick={onDiscard}
            className="flex-1 md:flex-none border-2 border-slate-200 px-8 py-3.5 font-bold rounded-2xl text-slate-600 hover:bg-slate-50 active:scale-95 transition-all"
          >
            放弃此批次
          </button>
          <button
            onClick={onSync}
            className="flex-1 md:flex-none bg-indigo-600 text-white px-10 py-3.5 font-bold rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all"
          >
            <RefreshCw className="w-5 h-5" /> 同步
          </button>
        </div>
      </footer>
    </main>
  );
};

export const ManualAssignView = ({ onBack, onAssign }: { onBack: () => void, onAssign?: (item: any) => void }) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('全部');

  const items = [
    { id: 1, name: '红富士苹果 (特级)', sku: 'FR-APL-001', stock: '1,240 斤', category: '水果生鲜' },
    { id: 2, name: '蒙牛纯牛奶 250ml*24', sku: 'DK-MLK-240', stock: '85 箱', category: '乳品烘焙' },
    { id: 3, name: '精选原味牛角包', sku: 'BK-CRS-012', stock: '12 个', low: true, category: '乳品烘焙' },
    { id: 4, name: '三只松鼠夏威夷果', sku: 'SNK-WT-772', stock: '452 袋', category: '休闲零食' },
    { id: 5, name: '康师傅红烧牛肉面', sku: 'INST-NDL-01', stock: '230 箱', category: '休闲零食' },
  ];

  const filteredItems = items.filter(item => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || item.name.toLowerCase().includes(query) || item.sku.toLowerCase().includes(query);
    const matchesCategory = activeCategory === '全部' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-background min-h-screen">
      <header className="fixed top-0 w-full z-50 flex items-center px-4 h-14 bg-white border-b border-outline-variant">
        <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg">
          <ArrowLeft className="w-6 h-6 text-primary" />
        </button>
        <h1 className="ml-3 font-bold text-lg text-primary">手动指派产品</h1>
      </header>

      <main className="pt-20 px-4 max-w-4xl mx-auto pb-44">
        <section className="mb-8">
          <h2 className="text-[10px] font-bold text-on-surface-variant mb-3 uppercase tracking-widest px-1">待指派来源</h2>
          <div className="bg-white border border-outline-variant p-4 rounded-xl flex items-center gap-4 shadow-sm">
            <div className="w-24 h-16 bg-surface-container-high rounded-lg overflow-hidden flex-shrink-0" />
            <div className="flex-grow">
              <p className="text-error font-bold text-xs flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> 待匹配项: [AI无法识别]
              </p>
              <p className="text-body-sm text-on-surface-variant mt-1">系统无法从手写单据中提取有效的SKU或产品名称，请手动搜索并指派。</p>
            </div>
          </div>
        </section>

        <section className="mb-6 sticky top-14 z-40 bg-background/95 backdrop-blur-md py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-5 h-5" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 h-10 bg-white border border-outline-variant rounded-xl focus:border-primary outline-none transition-all text-sm"
              placeholder="搜索产品数据库 (名称/SKU)..."
            />
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
            {['全部', '水果生鲜', '乳品烘焙', '休闲零食'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 h-10 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${activeCategory === cat ? 'bg-primary text-white' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <div className="space-y-3">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`bg-white border-2 rounded-xl p-3 flex items-center gap-4 transition-all cursor-pointer group ${selectedId === item.id ? 'border-primary bg-primary/5 shadow-md' : 'border-outline-variant hover:border-outline'
                  }`}
              >
                <div className="w-16 h-16 rounded-lg bg-surface-container-low shrink-0 flex items-center justify-center">
                  <Package className="w-8 h-8 text-slate-300" />
                </div>
                <div className="flex-grow">
                  <h3 className="font-bold text-on-surface text-sm">{item.name}</h3>
                  <p className="font-data-mono text-xs text-outline">SKU: {item.sku}</p>
                  <div className="mt-1">
                    <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold border ${item.low ? 'bg-error-container/20 text-error border-error/20' : 'bg-secondary-container/20 text-on-secondary-container border-secondary/20'}`}>
                      库存: {item.stock}
                    </span>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onAssign?.(item);
                  }}
                  className={`px-5 py-2 rounded-lg font-bold text-xs transition-all ${selectedId === item.id ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                  {selectedId === item.id ? '已选' : '选择'}
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
              <Package className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">未找到匹配的产品</p>
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 w-full z-50 bg-white border-t border-outline-variant px-6 py-4 lg:hidden">
        <div className="flex gap-4">
          <button onClick={onBack} className="flex-1 h-12 border border-outline rounded-xl font-bold text-primary active:bg-slate-50">取消</button>
          <button
            disabled={!selectedId}
            onClick={() => onAssign?.(items.find(i => i.id === selectedId))}
            className={`flex-2 h-12 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${selectedId ? 'bg-primary text-white shadow-lg active:scale-95' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
          >
            确认指派 <Check className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};


export const ProfileView = ({ onLogout }: { onLogout: () => void }) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = React.useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = React.useState(true);
  const [showToast, setShowToast] = React.useState<{ message: string, type: 'success' | 'info' } | null>(null);
  const [profileData, setProfileData] = React.useState({
    name: '管理员用户',
    phone: '+86 138 0000 0000'
  });

  const handleSaveProfile = () => {
    setIsEditing(false);
    triggerToast('基本信息已更新', 'success');
  };

  const triggerToast = (message: string, type: 'success' | 'info') => {
    setShowToast({ message, type });
    setTimeout(() => setShowToast(null), 3000);
  };

  return (
    <main className="max-w-4xl mx-auto px-6 py-12 relative">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-white font-bold text-sm ${showToast.type === 'success' ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
          >
            {showToast.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {showToast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-10">
        <h2 className="text-h2 mb-1">个人中心</h2>
        <p className="text-on-surface-variant font-body-md">管理您的个人资料、账户安全与应用设置</p>
      </div>

      <div className="space-y-6">
        <section className="space-y-6">
          <div className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex justify-between items-center">
              <h4 className="font-bold text-primary">基本信息</h4>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-bold text-secondary hover:underline cursor-pointer"
                >
                  编辑资料
                </button>
              )}
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block">姓名</label>
                  <input
                    readOnly={!isEditing}
                    className={`w-full h-10 px-3 border rounded outline-none transition-all ${isEditing ? 'border-secondary ring-2 ring-secondary/10 shadow-sm' : 'border-outline bg-slate-50/50 text-slate-500 cursor-default'
                      }`}
                    value={profileData.name}
                    onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block">员工编号</label>
                  <input className="w-full h-10 px-3 border border-outline rounded bg-surface-container-low/50 text-outline cursor-not-allowed" readOnly defaultValue="EMP-94203" />
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block">联系电话</label>
                  <input
                    readOnly={!isEditing}
                    className={`w-full h-10 px-3 border rounded outline-none transition-all ${isEditing ? 'border-secondary ring-2 ring-secondary/10 shadow-sm' : 'border-outline bg-slate-50/50 text-slate-500 cursor-default'
                      }`}
                    value={profileData.phone}
                    onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
              </div>

              <AnimatePresence>
                {isEditing && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="flex justify-end gap-3 pt-4 border-t border-slate-50"
                  >
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-6 py-2 border border-outline rounded-lg font-bold text-sm text-on-surface-variant hover:bg-slate-50"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleSaveProfile}
                      className="bg-primary text-on-primary px-8 py-2 rounded-lg font-bold hover:opacity-90 transition-opacity text-sm shadow-lg shadow-primary/20"
                    >
                      保存更改
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low">
              <h4 className="font-bold text-primary">安全设置</h4>
            </div>
            <div className="divide-y divide-outline-variant">
              <div
                onClick={() => setIsPasswordModalOpen(true)}
                className="flex items-center justify-between p-6 hover:bg-slate-50 cursor-pointer group transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded bg-primary-container flex items-center justify-center text-on-primary-container">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-on-surface">修改登录密码</p>
                    <p className="text-xs text-on-surface-variant">定期更新密码以确保账户安全</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-outline group-hover:text-primary transition-colors" />
              </div>
              <div
                onClick={() => {
                  setIsBiometricEnabled(!isBiometricEnabled);
                  triggerToast(isBiometricEnabled ? '生物识别已禁用' : '生物识别已启用', 'info');
                }}
                className="flex items-center justify-between p-6 hover:bg-slate-50 cursor-pointer group transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded flex items-center justify-center transition-colors ${isBiometricEnabled ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
                    }`}>
                    {isBiometricEnabled ? <Check className="w-6 h-6" /> : <Fingerprint className="w-6 h-6" />}
                  </div>
                  <div>
                    <p className="font-bold text-on-surface">生物识别</p>
                    <p className="text-xs text-on-surface-variant">{isBiometricEnabled ? '已开启指纹及面容 ID 登录' : '未开启快速登录功能'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`relative w-11 h-6 transition-colors rounded-full ${isBiometricEnabled ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                    <div className={`absolute top-[2px] start-[2px] bg-white border border-gray-300 rounded-full h-5 w-5 transition-all ${isBiometricEnabled ? 'translate-x-full border-white' : ''}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button onClick={onLogout} className="w-full h-12 border border-error text-error font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-error/5 active:scale-[0.98] transition-all">
            <LogOut className="w-5 h-5" /> 退出当前登录
          </button>
        </section>
      </div>

      <AnimatePresence>
        {isPasswordModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setIsPasswordModalOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-lg font-bold">修改密码</h3>
                <button onClick={() => setIsPasswordModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form className="p-6 space-y-4" onSubmit={(e) => { e.preventDefault(); setIsPasswordModalOpen(false); triggerToast('密码更新成功', 'success'); }}>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">当前密码</label>
                  <input required type="password" placeholder="••••••••" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">新密码</label>
                  <input required type="password" placeholder="••••••••" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase">确认新密码</label>
                  <input required type="password" placeholder="••••••••" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsPasswordModalOpen(false)} className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl active:scale-95 transition-all">取消</button>
                  <button type="submit" className="flex-1 py-3 bg-primary text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all">确认修改</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};

export const UserManagementView = () => {
  const [filter, setFilter] = React.useState('全部');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = React.useState(false);
  const [isConfirmExportOpen, setIsConfirmExportOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<any>(null);
  const [userActionType, setUserActionType] = React.useState<'edit' | 'delete' | 'approve' | null>(null);
  const [showToast, setShowToast] = React.useState<{ message: string, type: 'success' | 'info' } | null>(null);
  const tableRef = React.useRef<HTMLDivElement>(null);

  const triggerToast = (message: string, type: 'success' | 'info') => {
    setShowToast({ message, type });
    setTimeout(() => setShowToast(null), 3000);
  };

  const handleDownloadCSV = () => {
    const headers = ['姓名', '角色', '管理员权限', '状态'];
    const rows = USERS.map(u => [
      u.name,
      u.role,
      u.isAdmin ? '是' : '否',
      u.isPending ? '待审核' : '正常'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Add BOM for Excel Chinese support
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `用户权限报表_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsConfirmExportOpen(false);
  };

  const scrollToTable = (newFilter: string) => {
    setFilter(newFilter);
    setCurrentPage(1);
    tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const USERS = [
    { name: '李华', role: '总经理', isAdmin: true, isPending: false },
    { name: '张伟', role: '经理', isAdmin: false, isPending: false },
    { name: '王芳', role: '技工', isAdmin: false, isPending: false },
    { name: '赵敏', role: '经理', isAdmin: false, isPending: true },
    { name: '陈诚', role: '管理员', isAdmin: true, isPending: false },
    { name: '刘洋', role: '经理', isAdmin: false, isPending: true },
  ];

  const filteredUsers = USERS.filter(u => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      if (filter === '全部') return true;
      if (filter === '管理员') return u.isAdmin;
      if (filter === '待审核') return u.isPending;
      return true;
    }

    const matchesSearch =
      u.name.toLowerCase().includes(query) ||
      u.role.toLowerCase().includes(query);

    if (!matchesSearch) return false;

    if (filter === '全部') return true;
    if (filter === '管理员') return u.isAdmin;
    if (filter === '待审核') return u.isPending;
    return true;
  });

  const totalItems = (filter === '全部' && !searchQuery.trim()) ? 1284 : filteredUsers.length;
  const itemsPerPage = 6;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const renderPageButtons = () => {
    const buttons = [];
    const maxVisible = 5;

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          onClick={() => setCurrentPage(i)}
          className={`w-8 h-8 rounded flex items-center justify-center text-xs font-bold transition-all ${currentPage === i
            ? 'bg-primary text-white shadow-sm'
            : 'bg-white border border-slate-200 text-slate-600 hover:border-primary/50'
            }`}
        >
          {i}
        </button>
      );
    }
    return buttons;
  };

  const [showPermissionAlert, setShowPermissionAlert] = React.useState(false);

  React.useEffect(() => {
    if (showPermissionAlert) {
      const timer = setTimeout(() => setShowPermissionAlert(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showPermissionAlert]);

  const handleExport = () => {
    setShowPermissionAlert(true);
  };

  return (
    <main className="px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 py-6 sm:py-8 w-full max-w-full overflow-x-hidden relative">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: -20 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`fixed bottom-0 left-1/2 z-[110] px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-white font-bold text-sm ${showToast.type === 'success' ? 'bg-emerald-500' : 'bg-slate-800'
              }`}
          >
            {showToast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <Info className="w-4 h-4" />}
            {showToast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {userActionType && selectedUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setUserActionType(null)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-lg font-bold text-slate-900">
                  {userActionType === 'approve' ? '通过审核' : userActionType === 'edit' ? '管理用户权限' : '删除确认'}
                </h3>
                <button onClick={() => setUserActionType(null)} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6">
                {userActionType === 'delete' ? (
                  <div className="space-y-4">
                    <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto">
                      <Trash2 className="w-8 h-8" />
                    </div>
                    <div className="text-center">
                      <p className="text-slate-900 font-bold">确定要删除用户 {selectedUser.name} 吗？</p>
                      <p className="text-xs text-slate-500 mt-2">此操作不可逆，该用户将失去所有系统访问权限。</p>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button onClick={() => setUserActionType(null)} className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50">取消</button>
                      <button onClick={() => { setUserActionType(null); triggerToast(`用户 ${selectedUser.name} 已删除`, 'info'); }} className="flex-1 py-3 bg-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-100">确认删除</button>
                    </div>
                  </div>
                ) : userActionType === 'approve' ? (
                  <div className="space-y-4">
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div className="text-center">
                      <p className="text-slate-900 font-bold">审核通过 {selectedUser.name}？</p>
                      <p className="text-xs text-slate-500 mt-2">点击确认后，该用户将能够正式登录并根据当前分配的角色（{selectedUser.role}）进行操作。</p>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button onClick={() => setUserActionType(null)} className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50">取消</button>
                      <button onClick={() => { setUserActionType(null); triggerToast(`用户 ${selectedUser.name} 审核已通过`, 'success'); }} className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-100">确认通过</button>
                    </div>
                  </div>
                ) : (
                  <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); setUserActionType(null); triggerToast('用户信息及权限已更新', 'success'); }}>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">用户名</label>
                      <input required defaultValue={selectedUser.name} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase">当前角色</label>
                      <select defaultValue={selectedUser.role} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none font-medium">
                        <option>总经理</option>
                        <option>经理</option>
                        <option>主管</option>
                        <option>技工</option>
                        <option>管理员</option>
                      </select>
                    </div>
                    <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl flex gap-3">
                      <div className="shrink-0 w-8 h-8 bg-white rounded-lg flex items-center justify-center text-indigo-600 shadow-sm">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-indigo-900">分配管理权限</p>
                        <p className="text-[10px] text-indigo-700/70 mt-1 leading-relaxed">允许访问审计日志和权限管理模块。</p>
                        <label className="mt-3 inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked={selectedUser.isAdmin} className="sr-only peer" />
                          <div className="relative w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button type="button" onClick={() => setUserActionType(null)} className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50">取消</button>
                      <button type="submit" className="flex-1 py-3 bg-primary text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all">保存更改</button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isConfirmExportOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
              onClick={() => setIsConfirmExportOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="relative bg-white text-slate-900 p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-2 max-w-sm w-full border border-slate-100"
            >
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
                <FileDown className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold">确认导出数据？</h4>
              <p className="text-sm text-slate-500 text-center leading-relaxed">
                系统将生成当前所有用户的权限信息报表。文件格式为 <strong>.CSV</strong>，可使用 Excel 或 WPS 打开查看。
              </p>
              <div className="mt-8 flex gap-3 w-full">
                <button
                  onClick={() => setIsConfirmExportOpen(false)}
                  className="flex-1 py-3 border border-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors active:scale-95"
                >
                  放弃
                </button>
                <button
                  onClick={handleDownloadCSV}
                  className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold text-xs hover:bg-indigo-700 transition-colors active:scale-95 shadow-lg shadow-indigo-100"
                >
                  确认并下载
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPermissionAlert && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
              onClick={() => setShowPermissionAlert(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="relative bg-white text-slate-900 px-8 py-6 rounded-3xl shadow-2xl flex flex-col items-center gap-2 max-w-sm w-full border border-slate-100"
            >
              <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mb-2">
                <AlertCircle className="w-6 h-6 text-rose-600" />
              </div>
              <h4 className="text-lg font-bold">操作权限受限</h4>
              <p className="text-sm text-slate-500 text-center leading-relaxed">
                您当前的账户权限不足，无法执行导出审计报告的操作。如有疑问，请咨询系统管理员。
              </p>
              <button
                onClick={() => setShowPermissionAlert(false)}
                className="mt-4 w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-colors active:scale-95 shadow-lg"
              >
                我知道了
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6">
        <div>
          <h2 className="text-xl sm:text-h1 font-bold text-slate-900">用户管理</h2>
          <p className="text-slate-500 text-xs sm:text-body-md mt-1">查看、编辑和分配系统权限</p>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 h-10 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-xs sm:text-sm"
              placeholder="搜索用户或角色..."
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setIsAddUserModalOpen(true)}
            className="bg-primary text-white px-4 sm:px-6 h-10 flex items-center gap-2 font-bold hover:shadow-lg active:scale-95 shrink-0 text-xs sm:text-sm rounded-xl transition-all"
          >
            <Plus className="w-4 h-4" /> 添加用户
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-gutter">
        <div className="lg:col-span-3 space-y-gutter">
          <div ref={tableRef} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm scroll-mt-8 w-full max-w-full">
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center text-left">
              <h3 className="font-bold text-slate-800 text-xs sm:text-body-md uppercase tracking-wider">用户列表 {filter !== '全部' && <span className="text-primary ml-1">({filter})</span>}</h3>
              {filter !== '全部' && (
                <button onClick={() => setFilter('全部')} className="text-xs font-bold text-primary hover:underline">清除筛选</button>
              )}
            </div>
            <div>
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500">用户信息</th>
                    <th className="px-6 py-4 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center sm:text-left">角色权限</th>
                    <th className="px-6 py-4 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user, i) => (
                    <tr key={i} className="hover:bg-slate-50 transition-colors h-[64px]">
                      <td className="px-6 py-3">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3">
                          <span className="font-bold text-slate-900 text-sm">{user.name}</span>
                          {user.isPending && (
                            <span className="w-fit text-[8px] sm:text-[10px] bg-rose-100 text-rose-600 px-1.5 py-0.5 rounded font-bold">待审核</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-3 text-center sm:text-left">
                        <span className={`inline-block px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${user.isAdmin ? 'bg-indigo-600 text-white shadow-sm' :
                          user.role === '技工' ? 'bg-slate-800 text-white' :
                            'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex justify-end items-center gap-1">
                          {user.isPending ? (
                            <button
                              onClick={() => { setSelectedUser(user); setUserActionType('approve'); }}
                              className="p-2 hover:bg-emerald-50 text-emerald-600 rounded-lg transition-colors group"
                              title="通过审核"
                            >
                              <CheckCircle2 className="w-5 h-5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => { setSelectedUser(user); setUserActionType('edit'); }}
                              className="p-2 hover:bg-slate-100 text-slate-500 rounded-lg transition-colors group"
                              title="编辑信息"
                            >
                              <Lock className="w-5 h-5 group-hover:text-primary transition-colors" />
                            </button>
                          )}
                          <button
                            onClick={() => { setSelectedUser(user); setUserActionType('delete'); }}
                            className="p-2 hover:bg-rose-50 text-rose-500 rounded-lg transition-colors group"
                            title="删除用户"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                        没有找到符合筛选条件的用户
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-body-sm text-slate-500 text-center sm:text-left">
                显示 {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, totalItems)} 条，共 {totalItems.toLocaleString()} 条
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-2 border border-slate-200 rounded-lg bg-white shadow-sm disabled:opacity-30 transition-all hover:bg-slate-50 active:scale-95"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </button>

                <div className="flex items-center gap-1.5 mx-1">
                  {renderPageButtons()}
                  {totalPages > 5 && currentPage < totalPages - 2 && (
                    <>
                      <span className="text-slate-400 text-xs px-1">...</span>
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        className="w-8 h-8 rounded flex items-center justify-center text-xs font-bold bg-white border border-slate-200 text-slate-600 hover:border-primary/50"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 border border-slate-200 rounded-lg bg-white shadow-sm disabled:opacity-30 transition-all hover:bg-slate-50 active:scale-95"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-gutter">
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-lg">
            <h3 className="text-h3 mb-6">用户概览</h3>
            <div className="space-y-6">
              {[
                { label: '总用户数', val: '1,284', icon: Users, color: 'text-white', action: () => scrollToTable('全部') },
                { label: '活跃管理员', val: '12', icon: ShieldCheck, color: 'text-indigo-400', action: () => scrollToTable('管理员') },
                { label: '待审核申请', val: '5', icon: Clock, color: 'text-rose-400', action: () => scrollToTable('待审核') },
              ].map((stat, i) => (
                <button
                  key={i}
                  onClick={stat.action}
                  className={`w-full flex justify-between items-center group transition-colors text-left ${i !== 2 ? 'border-b border-slate-800 pb-5' : ''}`}
                >
                  <div>
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider group-hover:text-white transition-colors">{stat.label}</span>
                    <div className="mt-1 flex items-center gap-2">
                      <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
                      <span className={`text-h2 font-black ${stat.color}`}>{stat.val}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Lock className="w-4 h-4 text-primary" />
                <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">角色管理说明</h3>
              </div>
              <p className="text-body-sm text-slate-500 mb-6 leading-relaxed">
                管理员可分配对应的工作职能。<strong>待审核</strong>用户在通过验证前无法访问核心业务模块。
              </p>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 mb-6">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">今日活跃率</p>
                <div className="flex items-end gap-2">
                  <span className="text-h3 font-black text-slate-900">84%</span>
                  <span className="text-[10px] text-emerald-600 font-bold mb-1">+2.4%</span>
                </div>
              </div>
              <button
                onClick={() => setIsConfirmExportOpen(true)}
                className="w-full py-2.5 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-colors shadow-lg active:scale-95"
              >
                导出用户权限报表
              </button>
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {isAddUserModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddUserModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">添加新用户</h3>
                  <p className="text-xs text-slate-500 mt-0.5">请填写以下信息以创建新成员账户</p>
                </div>
                <button
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form className="p-5 space-y-4" onSubmit={(e) => { e.preventDefault(); setIsAddUserModalOpen(false); }}>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">姓名</label>
                  <input
                    required
                    onInvalid={(e) => (e.target as HTMLInputElement).setCustomValidity('请输入用户姓名')}
                    onInput={(e) => (e.target as HTMLInputElement).setCustomValidity('')}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all text-sm font-medium"
                    placeholder="例如：张建国"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">职位/角色</label>
                    <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all text-sm font-medium appearance-none">
                      <option>经理</option>
                      <option>主管</option>
                      <option>技工</option>
                      <option>管理员</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">初始权限层级</label>
                    <select className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all text-sm font-medium appearance-none">
                      <option>普通用户</option>
                      <option>高级用户</option>
                      <option>超级管理员</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider text-left block">员工邮箱/联系电话</label>
                  <input className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white outline-none transition-all text-sm font-medium" placeholder="用于发送激活链接" />
                </div>
                <div className="p-3.5 bg-indigo-50 border border-indigo-100 rounded-2xl flex gap-3">
                  <div className="shrink-0 w-8 h-8 bg-white rounded-lg flex items-center justify-center text-indigo-600 shadow-sm">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-indigo-900">管理员权限</p>
                    <p className="text-[10px] text-indigo-700/70 mt-0.5 leading-relaxed">启用此选项将允许该用户访问“审计日志”。</p>
                    <label className="mt-2 inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="relative w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                      <span className="ms-3 text-xs font-bold text-slate-600">分配管理权限</span>
                    </label>
                  </div>
                </div>
                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddUserModalOpen(false)}
                    className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 active:scale-[0.98] transition-all"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex-2 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:shadow-indigo-200 active:scale-[0.98] transition-all text-sm"
                  >
                    创建账户
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};

export const HistoryLogsView = ({
  initialFilter = '全部',
  onSelect,
  onAuditLogs
}: {
  initialFilter?: string,
  onSelect: () => void,
  onAuditLogs?: () => void
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState(initialFilter);
  const [searchQuery, setSearchQuery] = useState('');

  const filterOptions = ['全部', '入库完成', '出库扫描', '库存盘点', '异常上报', '本日记录', '入库操作', '异常报警'];

  const filteredLogs = HISTORY_LOGS.filter(log => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query ||
      log.operator.toLowerCase().includes(query) ||
      log.date.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query);

    if (!matchesSearch) return false;

    if (selectedFilter === '全部') return true;
    if (selectedFilter === '异常警报') return log.type === 'error';
    if (selectedFilter === '本日记录') return log.date === '2023-11-24';
    if (selectedFilter === '入库操作') return log.action === '入库完成';
    return log.action === selectedFilter;
  });

  return (
    <main className="p-container-margin max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-h3 font-bold text-slate-900">历史记录</h2>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 h-10 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              placeholder="搜索历史 (人名/时间/动作...)"
            />
          </div>
          <div className="relative">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 px-4 h-10 border border-slate-200 rounded-xl text-sm font-bold transition-all active:scale-95 ${isFilterOpen ? 'bg-primary text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
            >
              <Filter className="w-4 h-4" /> {selectedFilter}
            </button>

            <AnimatePresence>
              {isFilterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-48 origin-top-right rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden"
                >
                  <div className="py-1">
                    {filterOptions.map((option) => (
                      <button
                        key={option}
                        className={`flex items-center justify-between w-full px-4 py-2.5 text-left text-sm transition-colors ${selectedFilter === option
                          ? 'bg-indigo-50 text-indigo-700 font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        onClick={() => {
                          setSelectedFilter(option);
                          setIsFilterOpen(false);
                        }}
                      >
                        {option}
                        {selectedFilter === option && <Check className="w-4 h-4" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { id: '本日记录', label: '本日记录', val: '128', color: 'text-indigo-600', bg: 'bg-indigo-50 border-indigo-100' },
          { id: '入库操作', label: '入库操作', val: '42', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
          { id: '异常报警', label: '异常报警', val: '0', color: 'text-rose-600', bg: 'bg-rose-50 border-rose-100' },
        ].map((stat) => (
          <button
            key={stat.id}
            onClick={() => setSelectedFilter(stat.id)}
            className={`text-left px-5 py-4 rounded-xl border transition-all active:scale-95 shadow-sm group ${selectedFilter === stat.id ? stat.bg : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
          >
            <p className={`text-[10px] font-bold uppercase tracking-[0.1em] mb-1 ${selectedFilter === stat.id ? stat.color : 'text-slate-500'}`}>
              {stat.label}
            </p>
            <div className="flex items-baseline gap-2">
              <p className={`text-2xl font-black ${selectedFilter === stat.id ? stat.color : 'text-slate-900'}`}>{stat.val}</p>
              <div className={`h-1 w-4 rounded-full transition-all ${selectedFilter === stat.id ? (stat.color === 'text-rose-600' ? 'bg-rose-400' : stat.color === 'text-emerald-600' ? 'bg-emerald-400' : 'bg-indigo-400') : 'bg-slate-100'}`} />
            </div>
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div>
          <table className="w-full border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-3 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-left">时间</th>
                <th className="px-3 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-left">操作员</th>
                <th className="px-3 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 text-left">动作类型</th>
                <th className="px-3 py-4 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredLogs.map((log, i) => (
                <tr key={i} onClick={onSelect} className="hover:bg-slate-50 transition-colors cursor-pointer group h-16">
                  <td className="px-3 py-4 font-data-mono text-slate-900 font-medium">{log.date}</td>
                  <td className="px-3 py-4 text-slate-700 font-semibold">{log.operator}</td>
                  <td className="px-3 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${log.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      log.type === 'error' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                        log.type === 'info' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                          'bg-slate-50 text-slate-500 border-slate-200'
                      }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-3 text-right">
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary transition-colors translate-x-0 group-hover:translate-x-1" />
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="w-8 h-8 opacity-20" />
                      <p className="text-sm font-medium">没有找到匹配的记录</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="pt-4">
        <button
          onClick={onAuditLogs}
          className="w-full flex items-center justify-between p-6 bg-white border border-slate-200 rounded-2xl hover:border-indigo-300 hover:bg-slate-50 transition-all group shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <LayoutDashboard className="w-6 h-6" />
            </div>
            <div className="text-left">
              <p className="font-bold text-slate-900">查看审计日志 (Audit Logs)</p>
              <p className="text-xs text-slate-500 font-medium">追踪详细的系统操作细节与资产变动记录</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-600 transition-all group-hover:translate-x-1" />
        </button>
      </div>
    </main>
  );
};

export const ModificationDetailView = ({ onBack }: { onBack: () => void }) => (
  <main className="p-container-margin max-w-4xl mx-auto space-y-8">
    <header className="flex flex-col md:flex-row justify-between gap-6 items-start">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-[10px] font-bold text-on-primary-container bg-surface-container px-1.5 py-0.5 rounded">操作 ID: #LOG-88219</span>
        </div>
        <h2 className="text-h2">修改详情</h2>
        <p className="text-xs text-outline">更新于 2023年10月24日 14:30 · 操作员: 张建国</p>
      </div>

      <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-outline-variant shadow-sm w-full md:w-auto">
        <div className="w-12 h-12 rounded-lg bg-surface-container-high overflow-hidden border border-outline-variant shrink-0" />
        <div className="min-w-0">
          <p className="font-bold text-on-surface text-sm truncate">核心处理器单元 XT-500</p>
          <p className="font-data-mono text-xs text-outline">SKU: CPU-005-XT</p>
        </div>
      </div>
    </header>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white border border-outline-variant p-6 rounded-xl flex flex-col justify-between shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-secondary" />
            <span className="text-xs font-bold text-outline uppercase tracking-wider">库存数量</span>
          </div>
          <span className="bg-error-container text-error px-2 py-0.5 rounded text-[10px] font-bold">-5.00</span>
        </div>
        <div className="flex items-center justify-between px-4">
          <div className="text-center">
            <p className="text-[10px] font-bold text-outline uppercase mb-1">修改前</p>
            <p className="font-data-mono text-3xl">120</p>
          </div>
          <TrendingDown className="w-6 h-6 text-outline opacity-50" />
          <div className="text-center">
            <p className="text-[10px] font-bold text-outline uppercase mb-1">修改后</p>
            <p className="font-data-mono text-3xl text-error font-bold">115</p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-outline-variant p-6 rounded-xl flex flex-col justify-between shadow-sm">
        <div className="flex items-center gap-2 mb-8">
          <Clock className="w-5 h-5 text-secondary" />
          <span className="text-xs font-bold text-outline uppercase tracking-wider">库存状态</span>
        </div>
        <div className="flex items-center justify-between px-4">
          <div className="text-center">
            <p className="text-[10px] font-bold text-outline uppercase mb-2">修改前</p>
            <span className="bg-secondary/10 text-secondary px-3 py-1 rounded-full text-xs font-bold border border-secondary/20">有库存</span>
          </div>
          <ArrowRight className="w-6 h-6 text-outline opacity-50" />
          <div className="text-center">
            <p className="text-[10px] font-bold text-outline uppercase mb-2">修改后</p>
            <span className="bg-error-container text-error px-3 py-1 rounded-full text-xs font-bold border border-error/20">低库存</span>
          </div>
        </div>
      </div>
    </div>
  </main>
);

export const LoginView = ({ onLogin }: { onLogin: () => void }) => {
  const [showPass, setShowPass] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsForgotModalOpen(false);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface-container-lowest relative">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 bg-emerald-500 text-white rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-sm"
          >
            <CheckCircle2 className="w-5 h-5" />
            重置链接已发送至您的邮箱
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isForgotModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsForgotModalOpen(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">找回密码</h3>
                <button onClick={() => setIsForgotModalOpen(false)} className="p-1.5 hover:bg-slate-200 rounded-full text-slate-400 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form className="p-5 space-y-5" onSubmit={handleForgotSubmit}>
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-primary-container/10 text-primary rounded-xl flex items-center justify-center mx-auto">
                    <RotateCw className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed text-center px-2">
                    请输入您的注册邮箱，我们将向您发送一个重置密码的链接。
                  </p>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-700 tracking-wider uppercase">电子邮箱</label>
                    <input
                      required
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="admin@inventorypro.com"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all text-sm"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setIsForgotModalOpen(false)} className="flex-1 py-3 border border-slate-200 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-colors active:scale-95 text-sm">取消</button>
                  <button type="submit" className="flex-2 py-3 bg-on-surface text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 transition-all active:scale-95 text-sm">发送重置邮件</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <div className="hidden md:flex md:w-1/2 lg:w-3/5 bg-on-surface items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-40 grayscale bg-slate-900" />
        <div className="relative z-10 max-w-xl text-center space-y-8">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-2xl">
            <Package className="w-12 h-12 text-on-surface" />
          </div>
          <h1 className="text-5xl font-black text-white tracking-tight">Inventory Pro</h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            企业级智能仓储与库存管理系统。实时数据同步，精准库存控制，优化您的物流工作流。
          </p>
        </div>
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-surface">
        <div className="w-full max-w-md space-y-5">
          <div className="md:hidden flex flex-col items-center mb-6">
            <div className="w-14 h-14 bg-on-surface rounded-2xl flex items-center justify-center mb-3">
              <Package className="w-9 h-9 text-white" />
            </div>
            <h2 className="text-xl font-black uppercase">仓库管理系统</h2>
          </div>

          <div className="text-center md:text-left">
            <h2 className="text-2xl font-black tracking-tight mb-1">欢迎回来</h2>
            <p className="text-on-surface-variant text-sm font-medium">请登录您的管理账户以继续</p>
          </div>

          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface">用户名 / 邮箱</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-4 h-4 pointer-events-none" />
                <input
                  required
                  onInvalid={(e) => (e.target as HTMLInputElement).setCustomValidity('请输入您的用户名')}
                  onInput={(e) => (e.target as HTMLInputElement).setCustomValidity('')}
                  className="w-full pl-10 pr-4 py-2.5 border border-outline-variant rounded-xl outline-none focus:ring-2 focus:ring-secondary transition-all text-sm"
                  placeholder="请输入您的用户名"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-4 h-4 pointer-events-none" />
                <input
                  required
                  type={showPass ? 'text' : 'password'}
                  onInvalid={(e) => (e.target as HTMLInputElement).setCustomValidity('请输入密码')}
                  onInput={(e) => (e.target as HTMLInputElement).setCustomValidity('')}
                  className="w-full pl-10 pr-10 py-2.5 border border-outline-variant rounded-xl outline-none focus:ring-2 focus:ring-secondary transition-all text-sm"
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary p-1">
                  {showPass ? <RotateCw className="w-3.5 h-3.5" /> : <RotateCw className="w-3.5 h-3.5 rotate-180" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-bold">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-3.5 h-3.5 rounded border-outline-variant text-primary focus:ring-primary" />
                记住我
              </label>
              <button
                type="button"
                onClick={() => setIsForgotModalOpen(true)}
                className="hover:underline text-primary transition-colors"
              >
                忘记密码？
              </button>
            </div>

            <button type="submit" className="w-full h-11 bg-on-surface text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-lg active:scale-95 text-sm">
              立即登录
            </button>
          </form>

          <footer className="pt-6 border-t border-outline-variant text-center md:text-left space-y-3">
            <p className="text-[11px] text-on-surface-variant leading-relaxed">
              无法登录？请联系系统管理员或 <a href="#" className="font-bold text-on-surface hover:underline">查看帮助中心</a>
            </p>
            <div className="flex items-center justify-center md:justify-start gap-4 text-[10px] text-outline font-bold uppercase tracking-widest">
              <span>版本 v4.2.1-stable</span>
              <div className="w-1 h-1 bg-outline-variant rounded-full" />
              <span>© 2024 Inventory Pro</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
