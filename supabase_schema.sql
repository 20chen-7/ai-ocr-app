-- Supabase schema for Pro Inventory System

-- Users / profiles
create table profiles (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  role text not null,
  email text unique,
  created_at timestamp with time zone default now()
);

-- Inventory items
create table inventory (
  id uuid primary key default uuid_generate_v4(),
  sku text not null unique,
  name text not null,
  quantity integer not null default 0,
  unit text not null,
  status text not null,
  location text,
  image_url text,
  created_at timestamp with time zone default now()
);

-- Audit logs for actions on inventory
create table audit_logs (
  id uuid primary key default uuid_generate_v4(),
  admin_id uuid references profiles(id),
  admin_name text not null,
  admin_role text not null,
  action text not null,
  item_id uuid references inventory(id),
  before jsonb,
  after jsonb,
  created_at timestamp with time zone default now()
);

-- Enable extensions for UUID generation (if not already enabled)
create extension if not exists "uuid-ossp";

-- Sample test data
INSERT INTO profiles (id, name, role, email) VALUES (uuid_generate_v4(), '张伟', '经理', 'zhangwei@example.com');
INSERT INTO profiles (id, name, role, email) VALUES (uuid_generate_v4(), '李芳', '主管', 'lifa@example.com');
INSERT INTO profiles (id, name, role, email) VALUES (uuid_generate_v4(), '王刚', '管理员', 'wanggang@example.com');

INSERT INTO inventory (id, sku, name, quantity, unit, status, location) VALUES (uuid_generate_v4(), 'FR-APL-001', '红富士苹果', 100, '斤', '有库存', '仓库A');
INSERT INTO inventory (id, sku, name, quantity, unit, status, location) VALUES (uuid_generate_v4(), 'DK-MLK-240', '蒙牛纯牛奶', 200, '箱', '有库存', '仓库B');
INSERT INTO inventory (id, sku, name, quantity, unit, status, location) VALUES (uuid_generate_v4(), 'BK-CRS-012', '精选原味牛角包', 50, '个', '低库存', '仓库C');

INSERT INTO audit_logs (id, admin_id, admin_name, admin_role, action, item_id, before, after)
SELECT uuid_generate_v4(), p.id, p.name, p.role, '更新', i.id, '{"quantity":45}', '{"quantity":120}'
FROM profiles p JOIN inventory i ON p.email = 'zhangwei@example.com' AND i.sku = 'FR-APL-001'
LIMIT 1;
