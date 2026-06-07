import type { DatabaseSchema, TableSchema } from './types'

export const mockTables: TableSchema[] = [
  {
    name: 'users',
    comment: '用户表',
    columns: [
      { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false, isForeignKey: false, comment: '用户ID' },
      { name: 'username', type: 'VARCHAR(50)', isPrimaryKey: false, isNullable: false, isForeignKey: false, comment: '用户名' },
      { name: 'email', type: 'VARCHAR(100)', isPrimaryKey: false, isNullable: false, isForeignKey: false, comment: '邮箱' },
      { name: 'status', type: 'VARCHAR(20)', isPrimaryKey: false, isNullable: true, isForeignKey: false, defaultValue: "'active'", comment: '账号状态' },
      { name: 'created_at', type: 'DATETIME', isPrimaryKey: false, isNullable: true, isForeignKey: false, defaultValue: 'CURRENT_TIMESTAMP', comment: '创建时间' },
    ],
    foreignKeys: [],
  },
  {
    name: 'orders',
    comment: '订单表',
    columns: [
      { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false, isForeignKey: false, comment: '订单ID' },
      { name: 'user_id', type: 'INTEGER', isPrimaryKey: false, isNullable: false, isForeignKey: true, comment: '用户ID (外键)' },
      { name: 'total_amount', type: 'DECIMAL(10,2)', isPrimaryKey: false, isNullable: false, isForeignKey: false, comment: '订单总金额' },
      { name: 'status', type: 'VARCHAR(20)', isPrimaryKey: false, isNullable: true, isForeignKey: false, defaultValue: "'pending'", comment: '订单状态' },
      { name: 'created_at', type: 'DATETIME', isPrimaryKey: false, isNullable: true, isForeignKey: false, defaultValue: 'CURRENT_TIMESTAMP', comment: '创建时间' },
    ],
    foreignKeys: [
      { columnName: 'user_id', refTableName: 'users', refColumnName: 'id' },
    ],
  },
  {
    name: 'products',
    comment: '商品表',
    columns: [
      { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false, isForeignKey: false, comment: '商品ID' },
      { name: 'name', type: 'VARCHAR(200)', isPrimaryKey: false, isNullable: false, isForeignKey: false, comment: '商品名称' },
      { name: 'price', type: 'DECIMAL(10,2)', isPrimaryKey: false, isNullable: false, isForeignKey: false, comment: '商品价格' },
      { name: 'category_id', type: 'INTEGER', isPrimaryKey: false, isNullable: true, isForeignKey: true, comment: '分类ID' },
      { name: 'stock', type: 'INTEGER', isPrimaryKey: false, isNullable: true, isForeignKey: false, defaultValue: '0', comment: '库存数量' },
    ],
    foreignKeys: [
      { columnName: 'category_id', refTableName: 'categories', refColumnName: 'id' },
    ],
  },
  {
    name: 'categories',
    comment: '商品分类表',
    columns: [
      { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false, isForeignKey: false, comment: '分类ID' },
      { name: 'name', type: 'VARCHAR(100)', isPrimaryKey: false, isNullable: false, isForeignKey: false, comment: '分类名称' },
      { name: 'parent_id', type: 'INTEGER', isPrimaryKey: false, isNullable: true, isForeignKey: true, comment: '父分类ID' },
    ],
    foreignKeys: [
      { columnName: 'parent_id', refTableName: 'categories', refColumnName: 'id' },
    ],
  },
  {
    name: 'order_items',
    comment: '订单明细表',
    columns: [
      { name: 'id', type: 'INTEGER', isPrimaryKey: true, isNullable: false, isForeignKey: false, comment: '明细ID' },
      { name: 'order_id', type: 'INTEGER', isPrimaryKey: false, isNullable: false, isForeignKey: true, comment: '订单ID' },
      { name: 'product_id', type: 'INTEGER', isPrimaryKey: false, isNullable: false, isForeignKey: true, comment: '商品ID' },
      { name: 'quantity', type: 'INTEGER', isPrimaryKey: false, isNullable: false, isForeignKey: false, comment: '数量' },
      { name: 'unit_price', type: 'DECIMAL(10,2)', isPrimaryKey: false, isNullable: false, isForeignKey: false, comment: '单价' },
    ],
    foreignKeys: [
      { columnName: 'order_id', refTableName: 'orders', refColumnName: 'id' },
      { columnName: 'product_id', refTableName: 'products', refColumnName: 'id' },
    ],
  },
]

export const mockDatabaseSchema: DatabaseSchema = {
  name: 'ecommerce_mock',
  tables: mockTables,
}

export interface MockTableRow {
  [key: string]: unknown
}

export const mockTableData: Record<string, MockTableRow[]> = {
  users: [
    { id: 1, username: 'alice', email: 'alice@example.com', status: 'active', created_at: '2024-01-15 10:30:00' },
    { id: 2, username: 'bob', email: 'bob@example.com', status: 'active', created_at: '2024-02-20 14:22:00' },
    { id: 3, username: 'charlie', email: 'charlie@example.com', status: 'inactive', created_at: '2024-03-10 09:15:00' },
    { id: 4, username: 'diana', email: 'diana@example.com', status: 'active', created_at: '2024-04-05 16:45:00' },
    { id: 5, username: 'eve', email: 'eve@example.com', status: 'pending', created_at: '2024-05-12 11:00:00' },
  ],
  orders: [
    { id: 101, user_id: 1, total_amount: 299.99, status: 'completed', created_at: '2024-05-01 08:30:00' },
    { id: 102, user_id: 2, total_amount: 159.50, status: 'shipped', created_at: '2024-05-03 10:15:00' },
    { id: 103, user_id: 1, total_amount: 89.00, status: 'pending', created_at: '2024-05-05 14:00:00' },
    { id: 104, user_id: 4, total_amount: 520.00, status: 'completed', created_at: '2024-05-06 09:45:00' },
    { id: 105, user_id: 3, total_amount: 45.90, status: 'cancelled', created_at: '2024-05-08 17:30:00' },
    { id: 106, user_id: 2, total_amount: 310.75, status: 'completed', created_at: '2024-05-10 12:20:00' },
  ],
  products: [
    { id: 1, name: 'Laptop Pro 15', price: 1299.00, category_id: 1, stock: 50 },
    { id: 2, name: 'Wireless Mouse', price: 29.99, category_id: 2, stock: 200 },
    { id: 3, name: 'Mechanical Keyboard', price: 99.50, category_id: 2, stock: 80 },
    { id: 4, name: 'USB-C Hub', price: 45.00, category_id: 3, stock: 150 },
    { id: 5, name: 'Monitor 27" 4K', price: 599.00, category_id: 1, stock: 30 },
    { id: 6, name: 'Webcam HD', price: 79.99, category_id: 3, stock: 100 },
  ],
  categories: [
    { id: 1, name: '电脑设备', parent_id: null },
    { id: 2, name: '输入设备', parent_id: 1 },
    { id: 3, name: '配件', parent_id: 1 },
    { id: 4, name: '办公用品', parent_id: null },
  ],
  order_items: [
    { id: 1, order_id: 101, product_id: 1, quantity: 1, unit_price: 1299.00 },
    { id: 2, order_id: 101, product_id: 2, quantity: 2, unit_price: 29.99 },
    { id: 3, order_id: 102, product_id: 3, quantity: 1, unit_price: 99.50 },
    { id: 4, order_id: 102, product_id: 4, quantity: 1, unit_price: 45.00 },
    { id: 5, order_id: 103, product_id: 2, quantity: 3, unit_price: 29.99 },
    { id: 6, order_id: 104, product_id: 5, quantity: 1, unit_price: 599.00 },
    { id: 7, order_id: 106, product_id: 6, quantity: 1, unit_price: 79.99 },
    { id: 8, order_id: 106, product_id: 3, quantity: 2, unit_price: 99.50 },
  ],
}
