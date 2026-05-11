export type UserRole = '管理员' | '经理' | '主管' | '技工' | '系统管理员';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  employeeId: string;
  phone: string;
  avatar?: string;
}

export type ScanAction = '更新' | '插入' | '删除' | '同步' | '入库完成' | '出库扫描' | '库存盘点' | '异常上报';

export interface AuditLog {
  id: string;
  adminName: string;
  adminRole: UserRole;
  action: ScanAction;
  time: string;
  details: {
    before?: string;
    after?: string;
    type?: 'quantity' | 'sku' | 'price' | 'status' | 'location';
  };
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  unit: string;
  status: '有库存' | '低库存' | '库存不足';
  location: string;
  image?: string;
}

export interface ScanResult {
  id: string;
  scannedText: string;
  matchName: string;
  matchConfidence: number;
  status: 'confirmed' | 'pending' | 'low_confidence';
}
