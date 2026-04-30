/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LocationType = 'OFFICE' | 'TAKEAWAY';

export interface MenuItem {
  id: string;
  name: string;
  options: ('HOT' | 'ICE')[];
  category: string;
  price?: number; // Optional as per user's current request
}

export interface OrderItem {
  menuId: string;
  name: string;
  option: 'HOT' | 'ICE';
  quantity: number;
}

export type OrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface Order {
  id: string;
  ordererName: string;
  location: string; // "교무실" or "학생회실 (텀블러)"
  locationType: LocationType;
  items: OrderItem[];
  requests: string;
  status: OrderStatus;
  createdAt: number;
}
