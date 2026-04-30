/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Send, User, MapPin, MessageSquare, Coffee, Plus, Minus, Trash2 } from 'lucide-react';
import { db } from '../lib/db';
import { MenuItem, OrderItem, LocationType } from '../types';
import { cn } from '../lib/utils';

export default function OrderForm() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [ordererName, setOrdererName] = useState('');
  const [locationType, setLocationType] = useState<LocationType>('OFFICE');
  const [locationDetail, setLocationDetail] = useState('');
  const [requests, setRequests] = useState('');
  const [basket, setBasket] = useState<OrderItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    db.getMenuItems().then(setMenu);
  }, []);

  const addToBasket = (item: MenuItem, option: 'HOT' | 'ICE') => {
    const existing = basket.find(i => i.menuId === item.id && i.option === option);
    if (existing) {
      setBasket(basket.map(i => 
        (i.menuId === item.id && i.option === option) ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      setBasket([...basket, { menuId: item.id, name: item.name, option, quantity: 1 }]);
    }
  };

  const updateQuantity = (menuId: string, option: 'HOT' | 'ICE', delta: number) => {
    setBasket(basket.map(i => {
      if (i.menuId === menuId && i.option === option) {
        const newQty = Math.max(0, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }).filter(i => i.quantity > 0));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (basket.length === 0) return alert('메뉴를 선택해주세요!');
    if (!ordererName) return alert('선생님 성함을 입력해주세요!');

    setIsSubmitting(true);
    try {
      const locationLabel = locationType === 'OFFICE' 
        ? `교무실로 배달 받기 (${locationDetail})` 
        : '학생회실에서 테이크아웃(텀블러 지참 시 선물 증정!)';

      await db.addOrder({
        ordererName,
        location: locationLabel,
        locationType,
        items: basket,
        requests,
      });

      setOrdererName('');
      setLocationDetail('');
      setRequests('');
      setBasket([]);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error(error);
      alert('주문 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-20 p-4">
      <header className="text-center space-y-2 py-8">
        <h1 className="text-4xl font-serif text-brand-primary font-medium tracking-tight">배달의 당곡 주문하기</h1>
        <p className="text-brand-warm-black opacity-70">선생님의 노고에 깊이 감사드립니다!</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* User Info Section */}
        <section className="space-y-6 bg-white p-6 rounded-[2rem] card-shadow">
          <div className="flex items-center gap-3 border-b border-brand-cream pb-4">
            <User className="w-5 h-5 text-brand-primary" />
            <h2 className="text-xl font-medium">주문 정보</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-brand-warm-black opacity-80">주문자 성함</label>
              <input 
                required
                type="text" 
                value={ordererName} 
                onChange={(e) => setOrdererName(e.target.value)}
                placeholder="성함을 입력해주세요"
                className="w-full bg-brand-cream bg-opacity-50 border-none rounded-2xl px-4 py-3 focus:ring-2 focus:ring-brand-primary outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-brand-warm-black opacity-80">수령 장소</label>
              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => setLocationType('OFFICE')}
                  className={cn(
                    "flex-1 py-3 rounded-2xl transition-all duration-300 font-medium",
                    locationType === 'OFFICE' ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" : "bg-brand-cream text-brand-warm-black opacity-60"
                  )}
                >
                  교무실 배달
                </button>
                <button 
                  type="button"
                  onClick={() => setLocationType('TAKEAWAY')}
                  className={cn(
                    "flex-1 py-3 rounded-2xl transition-all duration-300 font-medium",
                    locationType === 'TAKEAWAY' ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" : "bg-brand-cream text-brand-warm-black opacity-60"
                  )}
                >
                  학생회실 (텀블러)
                </button>
              </div>
              
              {locationType === 'OFFICE' ? (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                  <input 
                    required={locationType === 'OFFICE'}
                    type="text" 
                    value={locationDetail}
                    onChange={(e) => setLocationDetail(e.target.value)}
                    placeholder="교무실 위치를 적어주세요 (예: 2층 창체부)"
                    className="w-full bg-brand-cream bg-opacity-50 border-none rounded-2xl px-4 py-3 focus:ring-2 focus:ring-brand-primary outline-none transition-all mt-2"
                  />
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-brand-primary/10 p-4 rounded-2xl border border-brand-primary/20 mt-2"
                >
                  <p className="text-sm text-brand-primary font-medium leading-relaxed">
                    ✨ 텀블러를 들고 학생회실로 직접 오시면  <span className="font-bold"> 선물을 따로 드립니다!</span> 
                            <br/>저탄소 실천에 동참해주세요.
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* Menu Section */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 border-b border-brand-primary/20 pb-4 mx-4">
            <Coffee className="w-5 h-5 text-brand-primary" />
            <h2 className="text-xl font-medium">메뉴 선택</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-4 px-4">
            {menu.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-3xl card-shadow flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h3 className="font-medium text-lg">{item.name}</h3>
                  <p className="text-xs text-brand-warm-black opacity-50">{item.category}</p>
                </div>
                <div className="flex gap-2">
                  {item.options.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => addToBasket(item, opt)}
                      className="px-4 py-2 bg-brand-cream hover:bg-brand-primary hover:text-white transition-colors rounded-xl text-sm font-medium"
                    >
                      {opt === 'HOT' ? '🔥 HOT' : '❄️ ICE'} 담기
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Request Section */}
        <section className="space-y-4 px-4">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-5 h-5 text-brand-primary" />
            <h2 className="text-sm font-medium text-brand-warm-black opacity-80">요청사항</h2>
          </div>
          <textarea 
            value={requests}
            onChange={(e) => setRequests(e.target.value)}
            placeholder="연하게 해주세요, 얼음 많이 주세요 등 요청사항을 적어주세요."
            className="w-full h-32 bg-white border-none rounded-3xl p-4 focus:ring-2 focus:ring-brand-primary outline-none transition-all card-shadow resize-none"
          />
        </section>

        {/* Basket Section */}
        <section className="px-4">
          <AnimatePresence>
            {basket.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-brand-warm-black text-white p-6 rounded-[2.5rem] space-y-4 overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-brand-cream" />
                    <h2 className="font-medium">장바구니</h2>
                  </div>
                  <span className="text-xs bg-brand-primary px-2 py-0.5 rounded-full">{basket.length}개 메뉴</span>
                </div>
                
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                  {basket.map((item, idx) => (
                    <motion.div 
                      key={`${item.menuId}-${item.option}`}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-center justify-between py-2 border-b border-white/10"
                    >
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-[10px] opacity-60">{item.option}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button 
                          type="button" 
                          onClick={() => updateQuantity(item.menuId, item.option, -1)}
                          className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono w-4 text-center">{item.quantity}</span>
                        <button 
                          type="button" 
                          onClick={() => updateQuantity(item.menuId, item.option, 1)}
                          className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="pt-2">
                  <button 
                    disabled={isSubmitting}
                    className="w-full bg-brand-primary text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 active:scale-[0.98] transition-transform disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        주문 접수하기
                        <Send className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </form>

      {/* Success Notification */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-8 left-4 right-4 z-50 pointer-events-none"
          >
            <div className="bg-brand-primary text-white p-4 rounded-2xl shadow-xl flex items-center justify-center gap-3 font-medium mx-auto max-w-sm">
              <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                ✨
              </div>
              주문이 성공적으로 접수되었습니다!
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
