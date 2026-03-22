/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  LayoutGrid, 
  Wifi, 
  WifiOff, 
  Zap, 
  History, 
  Package, 
  Headphones, 
  BarChart3, 
  Home as HomeIcon, 
  ClipboardList, 
  ChevronRight, 
  ArrowRight, 
  Router, 
  Gauge, 
  ArrowLeft, 
  Camera, 
  Trash2, 
  Info, 
  Send, 
  Phone, 
  CheckCircle2, 
  Clock, 
  Search, 
  RefreshCw,
  MoreHorizontal,
  User,
  Check,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Screen, Order, Status, Urgency, Conversation, ChatMessage } from './types';
import { getOrders, createOrder, getConversations, getMessages, sendMessage, markConversationRead } from './api';

// 数据通过 API 加载，不使用静态 Mock 数据

// --- Components ---

const TopAppBar = ({ title, onBack, showBack = false }: { title: string, onBack?: () => void, showBack?: boolean }) => (
  <header className="fixed top-0 w-full z-50 glass-header shadow-[0_8px_24px_rgba(25,28,30,0.06)]">
    <div className="flex justify-between items-center px-4 py-3 w-full max-w-screen-xl mx-auto">
      <div className="flex items-center gap-2">
        {showBack ? (
          <button onClick={onBack} className="p-1.5 hover:bg-surface-container-low rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5 text-on-surface" />
          </button>
        ) : (
          <LayoutGrid className="w-5 h-5 text-primary" />
        )}
        <h1 className="text-sm font-bold text-on-surface tracking-tight font-headline truncate max-w-[200px]">{title}</h1>
      </div>
      {!showBack && (
        <div className="hidden md:flex items-center space-x-6">
          <button className="text-primary font-bold px-2 py-1 rounded-lg text-sm">首页</button>
          <button className="text-on-surface-variant hover:bg-surface-container-low transition-colors px-2 py-1 rounded-lg text-sm">报障记录</button>
        </div>
      )}
    </div>
  </header>
);

const BottomNavBar = ({ activeScreen, setScreen }: { activeScreen: Screen, setScreen: (s: Screen) => void }) => (
  <nav className="fixed bottom-0 left-0 w-full z-50 bg-white/90 backdrop-blur-md shadow-[0_-8px_24px_rgba(25,28,30,0.04)] rounded-t-2xl">
    <div className="w-full flex justify-around items-center px-4 pb-4 pt-2 max-w-screen-xl mx-auto">
      <button 
        onClick={() => setScreen('home')}
        className={`flex flex-col items-center justify-center rounded-xl px-3 py-1 transition-all ${activeScreen === 'home' ? 'bg-secondary-container text-primary' : 'text-on-surface-variant'}`}
      >
        <HomeIcon className={`w-5 h-5 ${activeScreen === 'home' ? 'fill-current' : ''}`} />
        <span className="text-[9px] font-bold mt-0.5 whitespace-nowrap">首页</span>
      </button>
      <button 
        onClick={() => setScreen('records')}
        className={`flex flex-col items-center justify-center rounded-xl px-2 py-1 transition-all ${activeScreen === 'records' ? 'bg-secondary-container text-primary' : 'text-on-surface-variant'}`}
      >
        <ClipboardList className={`w-5 h-5 ${activeScreen === 'records' ? 'fill-current' : ''}`} />
        <span className="text-[9px] font-medium mt-0.5 whitespace-nowrap">报障记录</span>
      </button>
      <button 
        onClick={() => setScreen('messages')}
        className={`flex flex-col items-center justify-center rounded-xl px-2 py-1 transition-all ${activeScreen === 'messages' ? 'bg-secondary-container text-primary' : 'text-on-surface-variant'}`}
      >
        <MessageSquare className={`w-5 h-5 ${activeScreen === 'messages' ? 'fill-current' : ''}`} />
        <span className="text-[9px] font-medium mt-0.5 whitespace-nowrap">消息</span>
      </button>
    </div>
  </nav>
);

// --- Screens ---

const HomeScreen = ({ onNewReport, onOrderClick, onSeeAll, onHistory, onCustomerService }: { 
  onNewReport: () => void, 
  onOrderClick: (o: Order) => void, 
  onSeeAll: () => void,
  onHistory: () => void,
  onCustomerService: () => void
}) => {
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrders()
      .then(all => setActiveOrders(all.filter(o => o.status !== 'resolved')))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      {/* Hero Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div 
          onClick={onNewReport}
          className="relative group overflow-hidden bg-gradient-to-br from-primary to-primary-container rounded-xl p-6 flex flex-col justify-between min-h-[180px] shadow-lg transition-transform active:scale-95 cursor-pointer md:col-span-2"
        >
          <div className="relative z-10">
            <h2 className="text-white text-xl font-bold mb-1 tracking-tight font-headline">立即报障</h2>
            <p className="text-white/80 text-[10px] max-w-xs">一键提交网络异常，专业技术团队将在15分钟内响应处理。</p>
          </div>
          <div className="relative z-10 flex items-center gap-2">
            <span className="bg-white/20 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-bold">快速报修</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </div>
          <Router className="absolute -right-6 -bottom-6 w-40 h-40 text-white/10 rotate-12" />
        </div>
      </section>

      {/* Active Orders */}
      <section className="space-y-4">
        <div className="flex justify-between items-end">
          <div>
            <h3 className="text-lg font-bold text-on-surface tracking-tight font-headline">正在进行的工单</h3>
            <p className="text-on-surface-variant text-[10px] mt-0.5">{loading ? '加载中...' : `当前有 ${activeOrders.length} 个待处理或维修中的工单`}</p>
          </div>
          <button onClick={onSeeAll} className="text-primary text-[11px] font-bold flex items-center gap-1 hover:underline">
            全部工单 <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        
        <div className="space-y-3">
          {activeOrders.map(order => (
            <div 
              key={order.id}
              onClick={() => onOrderClick(order)}
              className="bg-surface rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer hover:shadow-md transition-all active:scale-[0.99]"
            >
              <div className="flex gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${order.urgency === 'critical' ? 'bg-tertiary/10 text-tertiary' : 'bg-secondary-container text-primary'}`}>
                  {order.urgency === 'critical' ? <WifiOff className="w-5 h-5" /> : <Gauge className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-on-surface truncate">{order.title}</span>
                    {order.urgency === 'critical' && (
                      <span className="px-1.5 py-0.5 bg-tertiary text-white text-[9px] font-bold rounded-full whitespace-nowrap">高优先级</span>
                    )}
                  </div>
                  <p className="text-on-surface-variant text-[10px] mt-0.5 truncate">ID: {order.id} · {order.createdAt}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-3 md:pt-0">
                <div className="text-right">
                  <div className="flex items-center gap-1.5 justify-end">
                    <span className={`w-1.5 h-1.5 rounded-full ${order.status === 'processing' ? 'bg-tertiary animate-pulse' : 'bg-on-surface-variant'}`}></span>
                    <span className={`text-[11px] font-bold whitespace-nowrap ${order.status === 'processing' ? 'text-tertiary' : 'text-on-surface-variant'}`}>
                      {order.status === 'processing' ? '处理中 (工程师已出发)' : '待受理'}
                    </span>
                  </div>
                  <span className="text-[9px] text-on-surface-variant whitespace-nowrap">
                    {order.status === 'processing' ? '预计 15 分钟内到达' : '排队中'}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-on-surface-variant" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Utility Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-12">
        {[
          { icon: History, label: '历史记录', sub: '查看已完成工单', action: onHistory },
          { icon: Headphones, label: '在线客服', sub: '24h 技术专家支持', action: onCustomerService }
        ].map((item, i) => (
          <div 
            key={i} 
            onClick={item.action}
            className="bg-surface-container-low p-4 rounded-xl hover:bg-white transition-all cursor-pointer group shadow-sm hover:shadow-md flex items-center gap-4"
          >
            <div className="w-12 h-12 bg-secondary-container rounded-xl flex items-center justify-center text-primary shrink-0 group-hover:scale-105 transition-transform">
              <item.icon className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <span className="text-base font-bold block mb-0.5 truncate">{item.label}</span>
              <span className="text-[10px] text-on-surface-variant block truncate">{item.sub}</span>
            </div>
            <ArrowRight className="w-4 h-4 text-on-surface-variant ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        ))}
      </section>
    </motion.div>
  );
};

const NewReportScreen = ({ onBack }: { onBack: () => void }) => {
  const [type, setType] = useState('WiFi 问题');
  const [urgency, setUrgency] = useState<Urgency>('normal');
  const [description, setDescription] = useState('');
  const [store, setStore] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!store.trim()) { setError('请填写门店名称'); return; }
    setError(null);
    setSubmitting(true);
    try {
      await createOrder({
        title: `${store} - ${type}`,
        store: store.trim(),
        type,
        urgency,
        description: description.trim() || undefined,
      });
      onBack();
    } catch (err: any) {
      setError(err.message || '提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8 pb-12"
    >
      <section>
        <h2 className="text-xl font-bold text-on-surface mb-2 tracking-tight font-headline">新建报障工单</h2>
        <p className="text-on-surface-variant text-xs">请详细描述您遇到的网络故障，以便我们的技术团队快速响应。</p>
      </section>

      <form className="space-y-8" onSubmit={handleSubmit}>
        {/* Store Name */}
        <div className="space-y-3">
          <label className="text-base font-bold text-on-surface block">门店名称</label>
          <input
            value={store}
            onChange={e => setStore(e.target.value)}
            required
            placeholder="请输入门店名称，如：静安嘉里中心店"
            className="w-full bg-surface-container-highest border-none rounded-xl p-4 text-xs placeholder:text-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:bg-surface transition-all"
          />
        </div>

        {/* Fault Type */}
        <div className="space-y-3">
          <label className="text-base font-bold text-on-surface block">故障类型</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { label: 'WiFi 问题', icon: Wifi },
              { label: '有线连接', icon: Zap },
              { label: '设备故障', icon: Router }
            ].map((item) => (
              <button 
                key={item.label}
                type="button"
                onClick={() => setType(item.label)}
                className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all border-2 ${type === item.label ? 'bg-surface border-primary ring-2 ring-primary/10' : 'bg-surface-container-low border-transparent hover:bg-surface-container-high'}`}
              >
                <item.icon className={`w-6 h-6 mb-2 ${type === item.label ? 'text-primary' : 'text-on-surface-variant'}`} />
                <span className={`text-xs font-bold ${type === item.label ? 'text-primary' : 'text-on-surface-variant'}`}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="space-y-3">
          <label className="text-base font-bold text-on-surface block">问题详情描述</label>
          <textarea 
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full bg-surface-container-highest border-none rounded-xl p-4 text-xs placeholder:text-on-surface-variant/50 focus:ring-2 focus:ring-primary/20 focus:bg-surface transition-all" 
            placeholder="请描述故障发生的时间、受影响的设备以及具体表现..." 
            rows={4}
          />
        </div>

        {/* Photos */}
        <div className="space-y-3">
          <div className="flex justify-between items-end">
            <label className="text-base font-bold text-on-surface block">现场照片</label>
            <span className="text-[11px] text-on-surface-variant mb-1">至少上传3张图片</span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="aspect-square bg-surface-container-low rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer group">
              <Camera className="w-8 h-8 text-on-surface-variant group-hover:text-primary transition-colors" />
              <span className="text-[11px] text-on-surface-variant mt-2">设备正面</span>
            </div>
            <div className="aspect-square bg-surface-container-low rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer group">
              <Camera className="w-8 h-8 text-on-surface-variant group-hover:text-primary transition-colors" />
              <span className="text-[11px] text-on-surface-variant mt-2">接线细节</span>
            </div>
            <div className="aspect-square bg-surface-container-low rounded-xl flex flex-col items-center justify-center border-2 border-dashed border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer group relative overflow-hidden">
              <img 
                src="https://picsum.photos/seed/network/200/200" 
                alt="preview" 
                className="absolute inset-0 w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <Trash2 className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Urgency */}
        <div className="space-y-4">
          <label className="text-[1.125rem] font-bold text-on-surface block">紧急程度</label>
          <div className="flex gap-4 p-1 bg-surface-container-high rounded-full w-fit">
            <button 
              type="button"
              onClick={() => setUrgency('normal')}
              className={`px-8 py-2 rounded-full text-[0.875rem] font-bold transition-all ${urgency === 'normal' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant'}`}
            >
              普通
            </button>
            <button 
              type="button"
              onClick={() => setUrgency('critical')}
              className={`px-8 py-2 rounded-full text-[0.875rem] font-bold transition-all ${urgency === 'critical' ? 'bg-tertiary text-white shadow-sm' : 'text-on-surface-variant'}`}
            >
              紧急
            </button>
          </div>
          <div className="mt-2 p-4 bg-secondary-container/30 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-primary shrink-0" />
            <p className="text-[11px] text-on-surface-variant leading-relaxed">
              {urgency === 'normal' 
                ? '普通：网络偶尔波动，不影响核心收银及业务系统。预计 24 小时内解决。'
                : '紧急：核心业务中断，收银系统无法使用。技术团队将在 15 分钟内响应。'}
            </p>
          </div>
        </div>

        {error && (
          <p className="text-tertiary text-xs font-bold bg-tertiary/10 rounded-xl p-3">{error}</p>
        )}

        {/* Submit */}
        <div className="pt-8">
          <button 
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-gradient-to-br from-primary to-primary-container text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            {submitting ? '提交中...' : '提交报障申请'}
          </button>
          <p className="text-center mt-4 text-[11px] text-on-surface-variant">
            点击提交即视为您已确认以上信息的准确性
          </p>
        </div>
      </form>
    </motion.div>
  );
};

const RecordsScreen = ({ onOrderClick }: { onOrderClick: (o: Order) => void }) => {
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayCount, setDisplayCount] = useState(5);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    getOrders({ status: filter, search: search || undefined })
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter, search]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const displayedOrders = orders.slice(0, displayCount);

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setDisplayCount(prev => prev + 5);
      setIsLoadingMore(false);
    }, 500);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6 pb-12"
    >
      <section>
        <h2 className="text-lg font-bold text-on-surface mb-1 font-headline">报障记录</h2>
        <p className="text-on-surface-variant text-[10px]">实时监控与历史故障处理追踪</p>
      </section>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant w-4 h-4" />
          <input 
            value={search}
            onChange={e => { setSearch(e.target.value); setDisplayCount(5); }}
            className="w-full pl-10 pr-4 py-3 bg-white shadow-sm rounded-xl border border-surface-container-high focus:ring-2 focus:ring-primary/20 transition-all text-sm text-on-surface placeholder:text-on-surface-variant/50" 
            placeholder="搜索工单 ID 或 故障类型" 
            type="text"
          />
        </div>
        <div className="grid grid-cols-4 bg-surface-container-high p-1 rounded-xl w-full md:w-auto gap-0.5">
          {['all', 'pending', 'processing', 'resolved'].map((f) => (
            <button 
              key={f}
              onClick={() => {
                setFilter(f as any);
                setDisplayCount(5); // Reset count on filter change
              }}
              className={`px-1 py-2 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${filter === f ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low'}`}
            >
              {f === 'all' ? '全部' : f === 'pending' ? '待处理' : f === 'processing' ? '处理中' : '已解决'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {displayedOrders.map(order => (
          <div 
            key={order.id}
            onClick={() => onOrderClick(order)}
            className={`p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 group transition-all cursor-pointer ${order.status === 'resolved' ? 'bg-surface-container-low/50 opacity-80' : 'bg-white shadow-sm hover:translate-y-[-1px] hover:shadow-md'}`}
          >
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${order.status === 'resolved' ? 'bg-surface-container-high text-on-surface-variant' : order.status === 'processing' ? 'bg-secondary-container text-primary' : 'bg-tertiary/10 text-tertiary'}`}>
                {order.type === 'WiFi 问题' ? <Wifi className="w-5 h-5" /> : order.type === '设备故障' ? <Router className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-bold tracking-tight text-on-surface-variant uppercase">#{order.id}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold whitespace-nowrap ${order.status === 'resolved' ? 'bg-primary/10 text-primary' : order.status === 'processing' ? 'bg-secondary-container text-primary' : 'bg-tertiary text-white'}`}>
                    {order.status === 'resolved' ? '已解决' : order.status === 'processing' ? '处理中' : '待处理'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-on-surface truncate">{order.title}</h3>
                <p className="text-[10px] text-on-surface-variant mt-0.5 truncate">{order.location}</p>
              </div>
            </div>
            <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-1 border-t md:border-t-0 pt-2 md:pt-0">
              <span className="text-[10px] text-on-surface-variant whitespace-nowrap">{order.createdAt}</span>
              {order.status === 'resolved' ? (
                <span className="text-on-surface-variant text-[10px] italic font-medium whitespace-nowrap">耗时: {order.timeElapsed}</span>
              ) : (
                <button className="text-primary text-[11px] font-bold flex items-center gap-1 group-hover:underline whitespace-nowrap">
                  {order.status === 'processing' ? '详情' : '响应'}
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {displayCount < orders.length && (
        <div className="mt-12 flex justify-center">
          <button 
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="px-10 py-3 bg-surface-container-high text-on-surface-variant rounded-xl text-sm font-bold hover:bg-surface-container-highest transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingMore ? 'animate-spin' : ''}`} />
            {isLoadingMore ? '正在加载...' : '加载更多历史记录'}
          </button>
        </div>
      )}
    </motion.div>
  );
};

const HistoryScreen = ({ onOrderClick }: { onOrderClick: (o: Order) => void }) => {
  const [resolvedOrders, setResolvedOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrders({ status: 'resolved' })
      .then(setResolvedOrders)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-4 pb-12"
    >
      <section>
        <h2 className="text-lg font-bold text-on-surface mb-1 font-headline">历史报障记录</h2>
        <p className="text-on-surface-variant text-[10px]">{loading ? '加载中...' : `查看已完成处理的故障工单及解决方案`}</p>
      </section>
      <div className="space-y-3">
        {resolvedOrders.map(order => (
          <div 
            key={order.id}
            onClick={() => onOrderClick(order)}
            className="bg-surface rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer hover:shadow-md transition-all active:scale-[0.99]"
          >
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-on-surface truncate">{order.title}</span>
                  <span className="px-1.5 py-0.5 bg-primary/10 text-primary text-[9px] font-bold rounded-full whitespace-nowrap">已解决</span>
                </div>
                <p className="text-on-surface-variant text-[10px] mt-0.5 truncate">ID: {order.id} · 耗时 {order.timeElapsed}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-on-surface-variant" />
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const CustomerServiceScreen = ({ onChat, onFAQ }: { onChat: () => void, onFAQ: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="space-y-6 pb-12"
    >
      <section className="bg-gradient-to-br from-primary to-primary-container rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold mb-1 font-headline">在线技术支持</h2>
        <p className="text-white/80 text-xs">24小时全天候为您提供门店网络技术咨询与故障协助</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface p-5 rounded-xl shadow-sm space-y-3">
          <div className="w-10 h-10 bg-secondary-container rounded-xl flex items-center justify-center text-primary">
            <Phone className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold">语音咨询</h3>
          <p className="text-on-surface-variant text-xs">直接拨打技术专家热线，获得即时语音指导。</p>
          <button className="w-full py-2.5 bg-surface-container-high rounded-lg font-bold text-primary text-sm hover:bg-surface-container-highest transition-colors">
            拨打 400-888-1234
          </button>
        </div>

        <div className="bg-surface p-5 rounded-xl shadow-sm space-y-3">
          <div className="w-10 h-10 bg-secondary-container rounded-xl flex items-center justify-center text-primary">
            <Send className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold">在线聊天</h3>
          <p className="text-on-surface-variant text-xs">通过文字、图片或视频与在线工程师进行沟通。</p>
          <button 
            onClick={onChat}
            className="w-full py-2.5 bg-primary text-white rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
          >
            发起在线咨询
          </button>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-on-surface">常见问题</h3>
          <button onClick={onFAQ} className="text-primary text-xs font-bold flex items-center gap-1">
            查看全部 <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="space-y-2">
          {[
            '收银机无法连接 WiFi 怎么办？',
            '如何重启门店核心路由器？',
            '客用网络认证页面无法弹出？',
            '监控画面出现黑屏如何处理？'
          ].map((q, i) => (
            <div 
              key={i} 
              onClick={onFAQ}
              className="bg-surface p-3.5 rounded-xl flex items-center justify-between cursor-pointer hover:bg-surface-container-low transition-colors"
            >
              <span className="text-xs text-on-surface truncate pr-4">{q}</span>
              <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
};

const ChatScreen = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: '您好，我是技术专家李明，请问有什么可以帮您？', sender: 'bot', time: '10:00' },
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now(), text: input, sender: 'user', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setInput('');
    // Simulate bot response
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now() + 1, text: '收到您的反馈，正在为您查询相关设备状态，请稍候。', sender: 'bot', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 1000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col h-[calc(100vh-240px)] bg-surface rounded-2xl shadow-sm overflow-hidden"
    >
      <div className="flex-1 p-4 overflow-y-auto space-y-3 no-scrollbar">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-xs ${m.sender === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-surface-container-high text-on-surface rounded-tl-none'}`}>
              <p className="leading-relaxed">{m.text}</p>
              <p className={`text-[9px] mt-1 ${m.sender === 'user' ? 'text-white/70' : 'text-on-surface-variant'}`}>{m.time}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="p-3 bg-surface-container-low flex gap-2 items-center border-t border-surface-container-high">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="请输入您的问题..."
          className="flex-1 bg-white px-3 py-2.5 rounded-xl text-xs focus:ring-2 focus:ring-primary/20 outline-none"
        />
        <button onClick={handleSend} className="p-2.5 bg-primary text-white rounded-xl hover:opacity-90 transition-opacity">
          <Send className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

const FAQScreen = () => {
  const faqs = [
    { q: '收银机无法连接 WiFi 怎么办？', a: '1. 检查收银机 WiFi 开关是否开启。\n2. 确认门店 WiFi 信号是否正常。\n3. 尝试重启收银机或路由器。\n4. 若仍无法连接，请联系技术支持。' },
    { q: '如何重启门店核心路由器？', a: '1. 找到机房内的核心路由器设备。\n2. 拔掉电源线，等待 30 秒。\n3. 重新插入电源线，等待 5 分钟系统启动。\n4. 检查网络是否恢复。' },
    { q: '客用网络认证页面无法弹出？', a: '1. 确认手机已连接客用 WiFi。\n2. 在浏览器中手动输入 1.1.1.1 尝试触发认证。\n3. 检查认证服务器状态。' },
    { q: '监控画面出现黑屏如何处理？', a: '1. 检查摄像头电源线是否松动。\n2. 确认录像机（NVR）是否正常运行。\n3. 尝试在管理后台重启对应通道。' },
  ];

  const [selected, setSelected] = useState<number | null>(null);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="space-y-4 pb-12"
    >
      {faqs.map((f, i) => (
        <div key={i} className="bg-surface rounded-xl overflow-hidden shadow-sm transition-all border border-surface-container-low">
          <button 
            onClick={() => setSelected(selected === i ? null : i)}
            className="w-full p-4 flex items-center justify-between hover:bg-surface-container-low transition-colors"
          >
            <span className="font-bold text-on-surface text-sm text-left truncate pr-4">{f.q}</span>
            <ChevronRight className={`w-4 h-4 text-on-surface-variant shrink-0 transition-transform ${selected === i ? 'rotate-90' : ''}`} />
          </button>
          <AnimatePresence>
            {selected === i && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-4 pb-4"
              >
                <div className="pt-3 border-t border-surface-container-low text-xs text-on-surface-variant leading-relaxed whitespace-pre-line">
                  {f.a}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </motion.div>
  );
};

const MessagesScreen = ({ onConversationClick }: { onConversationClick: (c: Conversation) => void }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getConversations()
      .then(setConversations)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-4 pb-12"
    >
      <section>
        <h2 className="text-lg font-bold text-on-surface mb-1 font-headline">消息中心</h2>
        <p className="text-on-surface-variant text-[10px]">{loading ? '加载中...' : '与技术支持工程师的沟通记录'}</p>
      </section>

      <div className="space-y-2">
        {conversations.map(conv => (
          <div 
            key={conv.id}
            onClick={() => onConversationClick(conv)}
            className="bg-surface p-4 rounded-xl flex items-center gap-4 shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-[0.98]"
          >
            <div className="relative">
              <img 
                src={conv.technicianAvatar} 
                alt={conv.technicianName}
                className="w-12 h-12 rounded-full object-cover border-2 border-surface-container-high"
                referrerPolicy="no-referrer"
              />
              {conv.unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-tertiary text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-surface">
                  {conv.unreadCount}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center mb-0.5">
                <h3 className="text-sm font-bold text-on-surface truncate pr-2">{conv.technicianName}</h3>
                <span className="text-[9px] text-on-surface-variant whitespace-nowrap shrink-0">{conv.time}</span>
              </div>
              <p className="text-[11px] text-on-surface-variant truncate leading-tight">{conv.lastMessage}</p>
              {conv.orderId && (
                <div className="mt-1 flex items-center">
                  <span className="px-1.5 py-0.5 bg-secondary-container text-primary text-[8px] font-bold rounded whitespace-nowrap">
                    工单: {conv.orderId}
                  </span>
                </div>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-on-surface-variant shrink-0" />
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const EngineerChatScreen = ({ conversation }: { conversation: Conversation }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 加载历史消息
    getMessages(conversation.id)
      .then(setMessages)
      .catch(() => {
        // 如果 API 承接失败，显示初始消息
        setMessages([
          { id: 1, text: '你好，我是负责您工单的工程师。', sender: 'technician', time: '14:00' },
          { id: 2, text: conversation.lastMessage || '请问有什么需要帮助？', sender: 'technician', time: conversation.time },
        ]);
      });
    // 标记会话已读
    markConversationRead(conversation.id).catch(() => {});
  }, [conversation.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput('');
    setSending(true);

    // 乐观更新
    const optimistic: ChatMessage = {
      id: Date.now(),
      text,
      sender: 'user',
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }),
    };
    setMessages(prev => [...prev, optimistic]);

    try {
      await sendMessage({ conversationId: conversation.id, text, sender: 'user' });
    } catch (e) {
      console.error('发送失败', e);
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-[calc(100vh-180px)] bg-surface rounded-2xl shadow-sm overflow-hidden"
    >
      <div className="bg-surface-container-low p-3 flex items-center gap-3 border-b border-surface-container-high">
        <img 
          src={conversation.technicianAvatar} 
          alt={conversation.technicianName}
          className="w-8 h-8 rounded-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-on-surface truncate">{conversation.technicianName}</h3>
          <p className="text-[9px] text-on-surface-variant whitespace-nowrap">在线 · 正在为您服务</p>
        </div>
      </div>
      <div className="flex-1 p-4 overflow-y-auto space-y-3 no-scrollbar">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-xs ${m.sender === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-surface-container-high text-on-surface rounded-tl-none'}`}>
              <p className="leading-relaxed">{m.text}</p>
              <p className={`text-[9px] mt-1 ${m.sender === 'user' ? 'text-white/70' : 'text-on-surface-variant'}`}>{m.time}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="p-3 bg-surface-container-low flex gap-2 items-center border-t border-surface-container-high">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="输入消息..."
          className="flex-1 bg-white px-3 py-2.5 rounded-xl text-xs focus:ring-2 focus:ring-primary/20 outline-none"
        />
        <button onClick={handleSend} disabled={sending} className="p-2.5 bg-primary text-white rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60">
          {sending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </motion.div>
  );
};

const DetailsScreen = ({ order, onBack }: { order: Order, onBack: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="space-y-3 pb-12"
    >
      <section className="bg-surface p-4 rounded-xl shadow-sm flex items-center justify-between">
        <div className="space-y-0.5">
          <p className="text-on-surface-variant text-[9px] uppercase tracking-wider font-bold">当前处理状态</p>
          <h2 className="text-primary text-base font-bold font-headline">正在现场处理</h2>
        </div>
        <div className="bg-secondary-container text-primary px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1.5 whitespace-nowrap">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
          </span>
          处理中
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 space-y-3">
          <div className="bg-surface p-4 rounded-xl space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="bg-surface-container-high p-2 rounded-xl shrink-0">
                  <HomeIcon className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-on-surface-variant text-[9px] whitespace-nowrap">报障门店</p>
                  <p className="text-on-surface text-sm font-bold truncate">上海静安嘉里中心旗舰店 (S0024)</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="bg-surface-container-high p-2 rounded-xl shrink-0">
                  <Router className="w-4 h-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-on-surface-variant text-[9px] whitespace-nowrap">故障类型</p>
                  <p className="text-on-surface text-sm font-bold truncate">{order.title}</p>
                </div>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl border-l-4 border-primary">
                <p className="text-on-surface-variant text-[9px] mb-0.5">详情描述</p>
                <p className="text-on-surface leading-relaxed text-[11px]">
                  {order.description || '门店收银系统无法连接主服务器，已尝试重启光猫及核心交换机，故障依旧。目前所有POS终端处于脱机状态，急需现场支持。'}
                </p>
              </div>
            </div>

            <div className="pt-1 space-y-2">
              <p className="text-on-surface font-bold text-[11px]">现场附件</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="aspect-square bg-surface-container-highest rounded-xl overflow-hidden relative group">
                  <img className="w-full h-full object-cover" src="https://picsum.photos/seed/server/300/300" alt="attachment" referrerPolicy="no-referrer" />
                </div>
                <div className="aspect-square bg-surface-container-highest rounded-xl overflow-hidden relative group">
                  <img className="w-full h-full object-cover" src="https://picsum.photos/seed/error/300/300" alt="attachment" referrerPolicy="no-referrer" />
                </div>
                <div className="aspect-square bg-surface-container-low rounded-xl flex flex-col items-center justify-center text-on-surface-variant border-2 border-dashed border-outline-variant">
                  <Camera className="w-4 h-4 mb-0.5" />
                  <span className="text-[8px]">补充照片</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-primary p-4 rounded-xl flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/20">
                <img className="w-full h-full object-cover" src="https://picsum.photos/seed/tech/100/100" alt="technician" referrerPolicy="no-referrer" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-base truncate">{order.technician || '李明 (高级工程师)'}</p>
                <p className="text-white/70 text-[10px] truncate">负责本次故障远程及现场支持</p>
              </div>
            </div>
            <button className="bg-white/10 hover:bg-white/20 transition-colors p-2.5 rounded-full">
              <Phone className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="bg-surface p-5 rounded-xl space-y-4 sticky top-20">
            <h3 className="text-on-surface text-base font-bold">处理进度</h3>
            <div className="relative space-y-6 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-container-high">
              {[
                { title: '技术员已到场', time: '14:20', desc: '“正在对核心交换机进行物理链路检测，初步怀疑为SFP模块损坏。”', current: true },
                { title: '已指派工程师', time: '13:45', desc: '系统已指派 李明 负责跟进，预计1小时内到达现场。' },
                { title: '报障审核通过', time: '13:30', desc: '区域网络管理员已确认故障级别为：高紧急度。' },
                { title: '报障单已提交', time: '13:22', desc: '门店经理 张伟 通过移动端提交报障。' }
              ].map((step, i) => (
                <div key={i} className="relative flex gap-4">
                  <div className={`z-10 w-5 h-5 rounded-full flex items-center justify-center ${step.current ? 'bg-primary ring-2 ring-secondary-container' : 'bg-primary'}`}>
                    {step.current ? <Gauge className="w-2.5 h-2.5 text-white" /> : <Check className="w-2.5 h-2.5 text-white" />}
                  </div>
                  <div className="flex-1 -mt-0.5 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <p className={`font-bold text-xs truncate ${step.current ? 'text-on-surface' : 'text-on-surface-variant'}`}>{step.title}</p>
                      <p className="text-[9px] text-on-surface-variant whitespace-nowrap">{step.time}</p>
                    </div>
                    <p className={`text-[11px] mt-0.5 leading-relaxed ${step.current ? 'text-on-surface-variant italic' : 'text-on-surface-variant/70'}`}>{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-surface-container-low">
              <button className="w-full bg-surface-container-low py-2.5 rounded-full font-bold text-primary text-xs hover:bg-surface-container-high transition-colors flex items-center justify-center gap-2">
                <History className="w-3.5 h-3.5" />
                查看完整日志
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Actions */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-md shadow-[0_-8px_24px_rgba(25,28,30,0.04)] px-6 pb-6 pt-2 flex items-center justify-between gap-3 z-50">
        <button onClick={onBack} className="flex-1 bg-surface-container-high text-on-surface-variant py-3 rounded-xl font-bold text-sm">撤销报障</button>
        <button className="flex-[2] bg-gradient-to-br from-primary to-primary-container text-white py-3 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2">
          <Headphones className="w-4 h-4" />
          联系客服
        </button>
      </div>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order);
    setScreen('details');
  };

  const handleConversationClick = (conv: Conversation) => {
    setSelectedConversation(conv);
    setScreen('engineer-chat');
  };

  const getTitle = () => {
    switch (screen) {
      case 'home': return '门店网络报障中心';
      case 'new-report': return '新建报障工单';
      case 'records': return '报障记录';
      case 'details': return '报障详情';
      case 'history': return '历史报障记录';
      case 'customer-service': return '在线技术支持';
      case 'chat': return '在线聊天';
      case 'faq': return '常见问题解答';
      case 'messages': return '消息中心';
      case 'engineer-chat': return selectedConversation?.technicianName || '工程师对话';
      default: return '门店网络报障中心';
    }
  };

  const handleBack = () => {
    if (screen === 'details') {
      setScreen('records');
    } else if (screen === 'chat' || screen === 'faq') {
      setScreen('customer-service');
    } else if (screen === 'engineer-chat') {
      setScreen('messages');
    } else {
      setScreen('home');
    }
  };

  return (
    <div className="min-h-screen pb-32">
      <TopAppBar 
        title={getTitle()} 
        showBack={screen !== 'home' && screen !== 'records' && screen !== 'messages'} 
        onBack={handleBack} 
      />
      
      <main className="pt-20 px-4 max-w-screen-xl mx-auto">
        <AnimatePresence mode="wait">
          {screen === 'home' && (
            <HomeScreen 
              onNewReport={() => setScreen('new-report')} 
              onOrderClick={handleOrderClick}
              onSeeAll={() => setScreen('records')}
              onHistory={() => setScreen('history')}
              onCustomerService={() => setScreen('customer-service')}
            />
          )}
          {screen === 'new-report' && (
            <NewReportScreen onBack={() => setScreen('home')} />
          )}
          {screen === 'records' && (
            <RecordsScreen onOrderClick={handleOrderClick} />
          )}
          {screen === 'details' && selectedOrder && (
            <DetailsScreen order={selectedOrder} onBack={() => setScreen('records')} />
          )}
          {screen === 'history' && (
            <HistoryScreen onOrderClick={handleOrderClick} />
          )}
          {screen === 'customer-service' && (
            <CustomerServiceScreen 
              onChat={() => setScreen('chat')}
              onFAQ={() => setScreen('faq')}
            />
          )}
          {screen === 'chat' && (
            <ChatScreen />
          )}
          {screen === 'faq' && (
            <FAQScreen />
          )}
          {screen === 'messages' && (
            <MessagesScreen onConversationClick={handleConversationClick} />
          )}
          {screen === 'engineer-chat' && selectedConversation && (
            <EngineerChatScreen conversation={selectedConversation} />
          )}
        </AnimatePresence>
      </main>

      <BottomNavBar activeScreen={screen} setScreen={setScreen} />
    </div>
  );
}
