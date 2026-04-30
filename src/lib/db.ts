/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order, MenuItem, OrderStatus } from '../types';

// Mock DB using LocalStorage
class MockDB {
  private getOrdersFromStorage(): Order[] {
    const data = localStorage.getItem('danggok_orders');
    return data ? JSON.parse(data) : [];
  }

  private saveOrdersToStorage(orders: Order[]) {
    localStorage.setItem('danggok_orders', JSON.stringify(orders));
  }

  private getMenuItemsFromStorage(): MenuItem[] {
    const data = localStorage.getItem('danggok_menu');
    if (!data) {
      // Default initial menu
      const initial: MenuItem[] = [
        { id: '1', name: '밀크티', options: ['HOT', 'ICE'], category: '커피/차' },
        { id: '2', name: '블루레몬에이드', options: ['ICE'], category: '에이드' },
        { id: '3', name: '딸기라떼', options: ['ICE'], category: '라떼' },
        { id: '4', name: '말차라떼', options: ['ICE'], category: '라떼' },
      ];
      this.saveMenuItemsToStorage(initial);
      return initial;
    }
    return JSON.parse(data);
  }

  private saveMenuItemsToStorage(items: MenuItem[]) {
    localStorage.setItem('danggok_menu', JSON.stringify(items));
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(this.getOrdersFromStorage().sort((a, b) => b.createdAt - a.createdAt)), 300);
    });
  }

  async addOrder(order: Omit<Order, 'id' | 'createdAt' | 'status'>): Promise<Order> {
    return new Promise((resolve) => {
      const orders = this.getOrdersFromStorage();
      const newOrder: Order = {
        ...order,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: Date.now(),
        status: 'PENDING',
      };
      orders.push(newOrder);
      this.saveOrdersToStorage(orders);
      setTimeout(() => resolve(newOrder), 300);
    });
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
    return new Promise((resolve) => {
      const orders = this.getOrdersFromStorage();
      const index = orders.findIndex(o => o.id === id);
      if (index !== -1) {
        orders[index].status = status;
        this.saveOrdersToStorage(orders);
      }
      setTimeout(resolve, 300);
    });
  }

  async deleteOrder(id: string): Promise<void> {
     return new Promise((resolve) => {
      const orders = this.getOrdersFromStorage();
      const filtered = orders.filter(o => o.id !== id);
      this.saveOrdersToStorage(filtered);
      setTimeout(resolve, 300);
    });
  }

  // Menu
  async getMenuItems(): Promise<MenuItem[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(this.getMenuItemsFromStorage()), 300);
    });
  }

  async addMenuItem(item: Omit<MenuItem, 'id'>): Promise<MenuItem> {
    return new Promise((resolve) => {
      const items = this.getMenuItemsFromStorage();
      const newItem: MenuItem = {
        ...item,
        id: Math.random().toString(36).substr(2, 9),
      };
      items.push(newItem);
      this.saveMenuItemsToStorage(items);
      setTimeout(() => resolve(newItem), 300);
    });
  }
}

export const db = new MockDB();
