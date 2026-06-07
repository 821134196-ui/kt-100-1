import type { QueryTemplate } from '@/modules/sqlGenerator'

export const queryTemplates: QueryTemplate[] = [
  {
    id: 'simple-select',
    name: '简单查询',
    description: '从单表查询所有列',
    sqlTemplate: 'SELECT * FROM `{{table}}` LIMIT 100',
    params: [{ name: 'table', label: '表名', defaultValue: 'users', type: 'text' }],
  },
  {
    id: 'count-group',
    name: '分组统计',
    description: '按字段分组并统计数量',
    sqlTemplate: 'SELECT `{{groupColumn}}`, COUNT(*) AS cnt FROM `{{table}}` GROUP BY `{{groupColumn}}` ORDER BY cnt DESC',
    params: [
      { name: 'table', label: '表名', defaultValue: 'orders', type: 'text' },
      { name: 'groupColumn', label: '分组字段', defaultValue: 'status', type: 'text' },
    ],
  },
  {
    id: 'filter-order',
    name: '条件筛选+排序',
    description: '带 WHERE 条件并按字段排序',
    sqlTemplate: 'SELECT * FROM `{{table}}` WHERE `{{column}}` {{operator}} {{value}} ORDER BY `{{sortColumn}}` DESC LIMIT 100',
    params: [
      { name: 'table', label: '表名', defaultValue: 'users', type: 'text' },
      { name: 'column', label: '筛选字段', defaultValue: 'status', type: 'text' },
      { name: 'operator', label: '操作符', defaultValue: '=', type: 'text' },
      { name: 'value', label: '值', defaultValue: 'active', type: 'text' },
      { name: 'sortColumn', label: '排序字段', defaultValue: 'created_at', type: 'text' },
    ],
  },
  {
    id: 'join-query',
    name: '两表关联查询',
    description: 'INNER JOIN 两个表',
    sqlTemplate: 'SELECT t1.*, t2.* FROM `{{table1}}` t1 INNER JOIN `{{table2}}` t2 ON t1.`{{fkColumn}}` = t2.`{{pkColumn}}` LIMIT 100',
    params: [
      { name: 'table1', label: '左表', defaultValue: 'orders', type: 'text' },
      { name: 'table2', label: '右表', defaultValue: 'users', type: 'text' },
      { name: 'fkColumn', label: '左表外键', defaultValue: 'user_id', type: 'text' },
      { name: 'pkColumn', label: '右表主键', defaultValue: 'id', type: 'text' },
    ],
  },
  {
    id: 'sum-aggregate',
    name: '聚合求和',
    description: '按分组求和',
    sqlTemplate: 'SELECT `{{groupColumn}}`, SUM(`{{sumColumn}}`) AS total FROM `{{table}}` GROUP BY `{{groupColumn}}` ORDER BY total DESC',
    params: [
      { name: 'table', label: '表名', defaultValue: 'orders', type: 'text' },
      { name: 'groupColumn', label: '分组字段', defaultValue: 'user_id', type: 'text' },
      { name: 'sumColumn', label: '求和字段', defaultValue: 'total_amount', type: 'text' },
    ],
  },
  {
    id: 'top-n',
    name: 'Top N 查询',
    description: '按排序取前 N 条记录',
    sqlTemplate: 'SELECT * FROM `{{table}}` ORDER BY `{{sortColumn}}` DESC LIMIT {{limit}}',
    params: [
      { name: 'table', label: '表名', defaultValue: 'products', type: 'text' },
      { name: 'sortColumn', label: '排序字段', defaultValue: 'price', type: 'text' },
      { name: 'limit', label: '条数', defaultValue: '10', type: 'number' },
    ],
  },
]
