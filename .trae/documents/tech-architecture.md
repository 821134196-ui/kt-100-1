## 1. 架构设计

```mermaid
graph TD
    A["UI 层 (React Components)"] --> B["状态管理层 (Zustand Store)"]
    B --> C["Schema 模型层"]
    B --> D["查询 AST 模型层"]
    D --> E["SQL 生成器"]
    D --> F["SQL 解析器"]
    E --> G["SQL 编辑器"]
    F --> G
    B --> H["查询执行层"]
    H --> I["Mock 数据引擎"]
    H --> J["SQLite WASM (可选)"]
    I --> K["结果渲染层"]
    J --> K
    L["安全检查模块"] --> E
    L --> H
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand
- **代码编辑器**：@uiw/react-codemirror + @codemirror/lang-sql
- **SQL 解析**：node-sql-parser
- **SQL 格式化**：sql-formatter
- **数据执行**：sql.js (SQLite WASM) + 内置 Mock 引擎
- **图标库**：lucide-react
- **CSV 导出**：原生实现 + Blob 下载

## 3. 模块划分

| 模块路径 | 职责描述 |
|----------|----------|
| `src/models/schema/` | Schema 类型定义、表/列/关系模型、Mock Schema 数据 |
| `src/models/query/` | 查询 AST 类型定义、SELECT/JOIN/WHERE 等节点模型 |
| `src/modules/sqlGenerator/` | AST 转 SQL 字符串、格式化、参数替换 |
| `src/modules/sqlParser/` | SQL 字符串解析为 AST、双向同步 |
| `src/modules/security/` | 危险语句检测、只读模式校验 |
| `src/modules/engine/` | 查询执行引擎、Mock 数据查询、SQLite WASM 封装 |
| `src/components/schema/` | Schema 浏览器、表树、关系图组件 |
| `src/components/builder/` | 可视化构建器各 Tab 组件 |
| `src/components/editor/` | SQL 编辑器组件 |
| `src/components/result/` | 结果表格、分页、导出组件 |
| `src/components/templates/` | 查询模板面板 |
| `src/store/` | Zustand 全局状态 |

## 4. 数据模型

### 4.1 Schema 模型

```mermaid
erDiagram
    DATABASE ||--o{ TABLE : contains
    TABLE ||--o{ COLUMN : has
    TABLE ||--o{ FOREIGN_KEY : has
    COLUMN {
        string name
        string type
        boolean isPrimaryKey
        boolean isNullable
        string defaultValue
    }
    FOREIGN_KEY {
        string columnName
        string refTableName
        string refColumnName
    }
```

### 4.2 查询 AST 模型

```mermaid
classDiagram
    class QueryAST {
        +SelectNode select
        +FromNode from
        +JoinNode[] joins
        +WhereNode where
        +GroupByNode groupBy
        +OrderByNode[] orderBy
        +number limit
        +number offset
    }
    class SelectNode {
        +SelectItem[] items
        +boolean distinct
    }
    class SelectItem {
        +string expression
        +string alias
    }
    class JoinNode {
        +string joinType
        +string table
        +string alias
        +JoinCondition on
    }
    class WhereNode {
        +ConditionGroup conditions
    }
    class ConditionGroup {
        +string logic
        +ConditionItem[] items
    }
    class ConditionItem {
        +string column
        +string operator
        +any value
    }
```

### 4.3 项目目录结构

```
src/
├── models/
│   ├── schema/
│   │   ├── types.ts
│   │   └── mockData.ts
│   └── query/
│       └── ast.ts
├── modules/
│   ├── sqlGenerator/
│   │   └── index.ts
│   ├── sqlParser/
│   │   └── index.ts
│   ├── security/
│   │   └── index.ts
│   └── engine/
│       ├── mockEngine.ts
│       └── sqliteEngine.ts
├── components/
│   ├── schema/
│   │   ├── SchemaTree.tsx
│   │   ├── SchemaRelation.tsx
│   │   └── index.ts
│   ├── builder/
│   │   ├── SelectPanel.tsx
│   │   ├── JoinPanel.tsx
│   │   ├── WherePanel.tsx
│   │   ├── GroupByPanel.tsx
│   │   ├── OrderByPanel.tsx
│   │   └── index.ts
│   ├── editor/
│   │   ├── SqlEditor.tsx
│   │   └── index.ts
│   ├── result/
│   │   ├── ResultTable.tsx
│   │   ├── Pagination.tsx
│   │   └── index.ts
│   ├── templates/
│   │   ├── TemplatePanel.tsx
│   │   └── templates.ts
│   └── common/
│       └── ...
├── store/
│   └── useQueryStore.ts
├── App.tsx
├── main.tsx
└── index.css
```
