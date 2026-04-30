import * as XLSX from 'xlsx';
import { Order } from '../types';

export const exportOrdersToExcel = (orders: Order[]) => {
  const data = orders.map(order => ({
    '주문시간': new Date(order.createdAt).toLocaleString('ko-KR'),
    '주문자': order.ordererName,
    '장소': order.location,
    '메뉴': order.items.map(i => `${i.name}(${i.option}) x ${i.quantity}`).join(', '),
    '요청사항': order.requests,
    '상태': order.status === 'PENDING' ? '대기중' : order.status === 'COMPLETED' ? '처리완료' : '취소됨'
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "주문내역");

  // Generate filename with date
  const date = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `배달의당곡_주문내역_${date}.xlsx`);
};
