/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Download, 
  CheckCircle, 
  Clock, 
  Search, 
  Filter, 
  ArrowRight,
  ClipboardList,
  PlusCircle,
  XCircle,
  ChevronDown,
  MapPin,
  Trash2
} from 'lucide-react';
import { db } from '../lib/db';
import { Order, MenuItem, OrderStatus } from '../types';
import { exportOrdersToExcel } from '../lib/excel';
import { cn } from '../lib/utils';

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'HISTORY'>('PENDING');
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Menu management state
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('커피/차');
  const [newItemOptions, setNewItemOptions] = useState<('HOT' | 'ICE')[]>(['ICE']);

  const loadData = async () => {
    setIsLoading(true);
    const [fetchedOrders, fetchedMenu] = await Promise.all([
      db.getOrders(),
      db.getMenuItems()
    ]);
    setOrders(fetchedOrders);
    setMenu(fetchedMenu);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
    // Refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleCompleteOrder = async (id: string) => {
    await db.updateOrderStatus(id, 'COMPLETED');
    loadData();
  };

  const handleDeleteOrder = async (id: string) => {
    if(confirm('이 주문 내역을 삭제하시겠습니까?')) {
      await db.deleteOrder(id);
      loadData();
    }
  }

  const handleAddMenuItem = async () => {
    if(!newItemName) return;
    await db.addMenuItem({
      name: newItemName,
      category: newItemCategory,
      options: newItemOptions,
    });
    setNewItemName('');
    setIsAddingItem(false);
    loadData();
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.ordererName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         order.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'PENDING' ? order.status === 'PENDING' : order.status === 'COMPLETED';
    return matchesSearch && matchesTab;
  });

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 py-8">
        <div>
          <h1 className="text-4xl font-serif text-brand-primary font-medium">관리자 대시보드</h1>
          <p className="text-brand-warm-black opacity-60">실시간 주문 현황과 메뉴를 관리하세요</p>
        </div>
        <button 
          onClick={() => exportOrdersToExcel(orders)}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-brand-primary/10 rounded-2xl text-sm font-medium hover:bg-brand-primary hover:text-white transition-all card-shadow"
        >
          <Download className="w-4 h-4" />
          엑셀 데이터 내보내기
        </button>
      </header>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between border-b border-brand-primary/10 pb-4">
        <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-brand-primary/5">
          <button 
            onClick={() => setActiveTab('PENDING')}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2",
              activeTab === 'PENDING' ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20" : "text-brand-warm-black opacity-50 hover:bg-brand-cream"
            )}
          >
            대기 주문
            {orders.filter(o => o.status === 'PENDING').length > 0 && (
              <span className="w-5 h-5 flex items-center justify-center bg-white/20 text-[10px] rounded-full">
                {orders.filter(o => o.status === 'PENDING').length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('HISTORY')}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-medium transition-all",
              activeTab === 'HISTORY' ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20" : "text-brand-warm-black opacity-50 hover:bg-brand-cream"
            )}
          >
            처리 내역
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-primary opacity-50" />
          <input 
            type="text" 
            placeholder="주문자/장소 검색"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-11 pr-4 py-2.5 bg-white rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand-primary/20 card-shadow text-sm min-w-[240px]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Orders List */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {isLoading ? (
              <div className="py-20 flex flex-col items-center gap-4 opacity-50">
                <div className="w-10 h-10 border-2 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
                <p className="text-sm serif italic">데이터를 불러오는 중...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="py-20 flex flex-col items-center gap-4 text-brand-warm-black opacity-30">
                <ClipboardList className="w-12 h-12" />
                <p className="serif italic">표시할 주문 내역이 없습니다.</p>
              </div>
            ) : (
              filteredOrders.map((order) => (
                <motion.div
                  layout
                  key={order.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-[2rem] p-6 card-shadow border border-brand-primary/5 space-y-4 relative overflow-hidden group"
                >
                  {order.status === 'PENDING' && (
                    <div className="absolute top-0 right-0 p-4">
                      <motion.div 
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="bg-amber-100 text-amber-700 text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-full"
                      >
                        신규 주문
                      </motion.div>
                    </div>
                  )}

                  <div className="flex justify-between items-start pt-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold serif">{order.ordererName}</h3>
                        <span className="text-xs text-brand-primary/60 font-mono">#{order.id.slice(0, 4)}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-brand-warm-black opacity-60">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(order.createdAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {order.location}
                        </span>
                      </div>
                    </div>

                    {order.status === 'PENDING' ? (
                      <button 
                        onClick={() => handleCompleteOrder(order.id)}
                        className="p-3 bg-brand-cream text-brand-primary rounded-full hover:bg-brand-primary hover:text-white transition-all transform hover:scale-110 active:scale-95 shadow-sm"
                        title="완료 체크"
                      >
                        <CheckCircle className="w-6 h-6" />
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-3 bg-red-50 text-red-400 rounded-full hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                        title="기록 삭제"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div className="bg-brand-cream/50 rounded-2xl p-4 space-y-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm">
                        <span className="flex items-center gap-2">
                          <span className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            item.option === 'HOT' ? "bg-red-400" : "bg-blue-400"
                          )} />
                          <span className="font-medium">{item.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 bg-white/60 rounded-md font-mono">{item.option}</span>
                        </span>
                        <span className="font-mono font-bold">x {item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {order.requests && (
                    <div className="flex items-start gap-2 text-xs text-brand-warm-black opacity-60 bg-white border border-brand-primary/10 p-3 rounded-xl italic">
                      " {order.requests} "
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Right: Menu Management */}
        <div className="space-y-6">
          <section className="bg-brand-primary text-white p-6 rounded-[2.5rem] card-shadow space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-medium flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-brand-cream" />
                메뉴 목록
              </h2>
              <button 
                onClick={() => setIsAddingItem(!isAddingItem)}
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-all"
              >
                {isAddingItem ? <XCircle className="w-5 h-5 text-brand-cream" /> : <PlusCircle className="w-5 h-5 text-brand-cream" />}
              </button>
            </div>

            <AnimatePresence>
              {isAddingItem && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden space-y-4 bg-white/10 p-4 rounded-3xl"
                >
                  <p className="text-[10px] uppercase font-bold tracking-widest text-brand-cream/60">새 메뉴 추가</p>
                  <input 
                    type="text" 
                    placeholder="메뉴 이름"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    className="w-full bg-white/10 border-none rounded-xl px-4 py-2 text-sm outline-none placeholder:text-white/30"
                  />
                  <div className="flex gap-2">
                    {['HOT', 'ICE'].map(opt => (
                      <button 
                        key={opt}
                        onClick={() => {
                          const o = opt as 'HOT' | 'ICE';
                          setNewItemOptions(prev => prev.includes(o) ? prev.filter(x => x !== o) : [...prev, o]);
                        }}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                          newItemOptions.includes(opt as 'HOT' | 'ICE') ? "bg-white text-brand-primary" : "bg-white/5 text-white/50"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={handleAddMenuItem}
                    className="w-full bg-brand-cream text-brand-primary py-2 rounded-xl text-sm font-bold shadow-lg"
                  >
                    메뉴 추가하기
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scroll">
              {menu.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b border-white/10 last:border-0">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">{item.name}</p>
                    <div className="flex gap-1">
                      {item.options.map(o => (
                        <span key={o} className="text-[8px] px-1 bg-white/20 rounded font-mono uppercase">{o}</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-[10px] opacity-50 italic">{item.category}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Quick Stats */}
          <section className="bg-white p-6 rounded-[2.5rem] card-shadow border border-brand-primary/5 space-y-4">
             <h2 className="text-sm font-bold uppercase tracking-widest text-brand-primary/40 font-mono">Today Stats</h2>
             <div className="grid grid-cols-2 gap-4">
               <div className="space-y-1">
                 <p className="text-3xl font-serif text-brand-primary font-bold">{orders.filter(o => o.status === 'PENDING').length}</p>
                 <p className="text-[10px] font-medium opacity-50 uppercase">Pending</p>
               </div>
               <div className="space-y-1">
                 <p className="text-3xl font-serif text-brand-primary font-bold">{orders.filter(o => o.status === 'COMPLETED').length}</p>
                 <p className="text-[10px] font-medium opacity-50 uppercase">Completed</p>
               </div>
             </div>
          </section>
        </div>
      </div>
    </div>
  );
}
