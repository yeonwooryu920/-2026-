/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import OrderForm from './components/OrderForm';
import AdminDashboard from './components/AdminDashboard';
import { Coffee, Settings, ShoppingBag } from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [view, setView] = useState<'CUSTOMER' | 'ADMIN'>('CUSTOMER');

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-brand-primary/10 md:top-0 md:bottom-auto">
        <div className="max-w-2xl mx-auto flex h-16 md:h-20">
          <button 
            onClick={() => setView('CUSTOMER')}
            className={cn(
              "flex-1 flex flex-col items-center justify-center gap-1 transition-all",
              view === 'CUSTOMER' ? "text-brand-primary" : "text-brand-warm-black opacity-40 hover:opacity-60"
            )}
          >
            <ShoppingBag className={cn("w-5 h-5", view === 'CUSTOMER' && "fill-brand-primary/20")} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Order</span>
            {view === 'CUSTOMER' && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-brand-primary rounded-full mt-0.5" />}
          </button>
          
          <div className="flex items-center justify-center p-2">
            <div className="w-10 h-10 bg-brand-primary rounded-full flex items-center justify-center text-white shadow-lg shadow-brand-primary/20">
              <Coffee className="w-5 h-5" />
            </div>
          </div>

          <button 
            onClick={() => setView('ADMIN')}
            className={cn(
              "flex-1 flex flex-col items-center justify-center gap-1 transition-all",
              view === 'ADMIN' ? "text-brand-primary" : "text-brand-warm-black opacity-40 hover:opacity-60"
            )}
          >
            <Settings className={cn("w-5 h-5", view === 'ADMIN' && "fill-brand-primary/20")} />
            <span className="text-[10px] font-bold uppercase tracking-widest">Admin</span>
            {view === 'ADMIN' && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-brand-primary rounded-full mt-0.5" />}
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-0 pb-20 md:pt-24 md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {view === 'CUSTOMER' ? <OrderForm /> : <AdminDashboard />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Branding */}
      <footer className="hidden md:block py-12 text-center opacity-20 hover:opacity-40 transition-opacity">
        <p className="serif italic text-xl">배달의 당곡 &copy; 2024</p>
      </footer>
    </div>
  );
}
