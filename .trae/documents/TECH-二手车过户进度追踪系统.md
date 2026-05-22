## 1. 架构设计

系统采用前后端完全分离的架构，前端为移动端 H5 单页应用，后端为 RESTful API 服务。

```mermaid
flowchart TD
    subgraph "前端 (Mobile H5)"
        A["React SPA"] --> B["API Client (Axios)"]
        A --> C["状态管理 (React Hooks)"]
        A --> D["UI Components"]
    end
    
    subgraph "后端 (Express API)"
        E["Controller 层"] --> F["Service 层"]
        F --> G["Repository 层"]
        F --> H["流程模板引擎"]
        G --> I["数据库 (SQLite)"]
        F --> J["文件存储 (本地)"]
    end
    
    B -->|"HTTP/HTTPS"| E
```

## 2. 技术选型

### 2.1 前端技术栈
- **框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **样式方案**: TailwindCSS 3
- **路由**: React Router DOM 6
- **HTTP 客户端**: Axios
- **图标**: Lucide React
- **图片压缩**: browser-image-compression
- **移动端适配**: postcss-px-to-viewport

### 2.2 后端技术栈
- **框架**: Express 4 + TypeScript
- **数据库**: SQLite3 + better-sqlite3
- **ORM**: 原生 Repository 模式
- **文件上传**: Multer
- **图片处理**: Sharp
- **数据校验**: Joi
- **CORS**: cors 中间件
- **日志**: Winston

### 2.3 项目目录结构

```
o4/
├── frontend/                    # 前端移动端 H5
│   ├── src/
│   │   ├── api/                 # API 接口层
│   │   │   ├── client.ts        # Axios 实例配置
│   │   │   ├── transfer.ts      # 过户单相关接口
│   │   │   └── auth.ts          # 认证相关接口
│   │   ├── components/          # 通用组件
│   │   │   ├── Timeline/        # 时间轴组件
│   │   │   ├── Uploader/        # 图片上传组件
│   │   │   └── NavBar/          # 导航栏组件
│   │   ├── pages/               # 页面组件
│   │   │   ├── Login/           # 登录页
│   │   │   ├── TransferList/    # 过户单列表页
│   │   │   ├── TransferDetail/  # 过户单详情页
│   │   │   ├── TransferCreate/  # 过户单创建页
│   │   │   └── ImagePreview/    # 图片预览页
│   │   ├── types/               # TypeScript 类型定义
│   │   ├── hooks/               # 自定义 Hooks
│   │   ├── utils/               # 工具函数
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
└── backend/                     # 后端 API 服务
    ├── src/
    │   ├── config/              # 配置模块
    │   │   ├── database.ts      # 数据库配置
    │   │   ├── multer.ts        # 文件上传配置
    │   │   └── app.ts           # 应用配置
    │   ├── controllers/         # 控制层
    │   │   ├── auth.controller.ts
    │   │   ├── transfer.controller.ts
    │   │   └── template.controller.ts
    │   ├── services/            # 业务逻辑层
    │   │   ├── auth.service.ts
    │   │   ├── transfer.service.ts
    │   │   ├── template.service.ts
    │   │   └── upload.service.ts
    │   ├── repositories/        # 数据访问层
    │   │   ├── base.repository.ts
    │   │   ├── transfer.repository.ts
    │   │   ├── step.repository.ts
    │   │   ├── template.repository.ts
    │   │   └── user.repository.ts
    │   ├── models/              # 数据模型
    │   │   ├── transfer.model.ts
    │   │   ├── step.model.ts
    │   │   ├── template.model.ts
    │   │   └── user.model.ts
    │   ├── templates/           # 流程模板定义
    │   │   ├── index.ts
    │   │   ├── beijing-local.ts  # 北京本市过户模板
    │   │   └── beijing-outbound.ts # 北京外迁过户模板
    │   ├── middleware/          # 中间件
    │   │   ├── auth.middleware.ts
    │   │   └── error.middleware.ts
    │   ├── routes/              # 路由定义
    │   │   ├── auth.routes.ts
    │   │   ├── transfer.routes.ts
    │   │   ├── template.routes.ts
    │   │   └── index.ts
    │   ├── types/               # TypeScript 类型
    │   ├── utils/               # 工具函数
    │   └── server.ts            # 应用入口
    ├── data/                    # SQLite 数据文件
    ├── uploads/                 # 上传文件存储目录
    ├── package.json
    ├── tsconfig.json
    └── .env.example
```

## 3. 路由定义

### 3.1 前端路由

| 路由路径 | 页面名称 | 说明 |
|---------|---------|------|
| `/login` | 登录页 | 用户登录 |
| `/` | 过户单列表页 | 展示过户单列表，支持筛选和搜索 |
| `/transfer/:id` | 过户单详情页 | 展示进度时间轴，上传凭证 |
| `/transfer/create` | 过户单创建页 | 新建过户单 |
| `/preview/:imageUrl` | 图片预览页 | 全屏预览凭证照片 |

### 3.2 后端 API 路由

| HTTP 方法 | 路由路径 | 功能描述 |
|----------|---------|---------|
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/transfers` | 获取过户单列表（支持筛选） |
| GET | `/api/transfers/:id` | 获取过户单详情（含步骤和凭证） |
| POST | `/api/transfers` | 创建过户单 |
| PUT | `/api/transfers/:id/steps/:stepId` | 更新步骤状态 |
| POST | `/api/transfers/:id/steps/:stepId/evidence` | 上传步骤凭证照片 |
| DELETE | `/api/transfers/:id/steps/:stepId/evidence/:evidenceId` | 删除凭证照片 |
| GET | `/api/templates` | 获取可用的流程模板列表 |
| GET | `/api/templates/:id` | 获取流程模板详情 |

## 4. API 接口定义

### 4.1 TypeScript 类型定义

```typescript
// 步骤状态枚举
enum StepStatus {
  PENDING = 'pending',      // 待办理
  IN_PROGRESS = 'in_progress', // 进行中
  COMPLETED = 'completed',  // 已完成
  SKIPPED = 'skipped'       // 已跳过
}

// 过户单状态枚举
enum TransferStatus {
  IN_PROGRESS = 'in_progress', // 进行中
  COMPLETED = 'completed',     // 已完成
  CANCELLED = 'cancelled'      // 已取消
}

// 过户类型枚举
enum TransferType {
  LOCAL = 'local',         // 本市过户
  OUTBOUND = 'outbound',   // 外迁过户
  INHERIT = 'inherit',     // 继承过户
  GIFT = 'gift'            // 赠予过户
}

// 流程模板步骤定义
interface TemplateStep {
  id: string;
  name: string;
  description: string;
  order: number;
  required: boolean;        // 是否为必办步骤
  estimatedDuration: number; // 预计办理时间（分钟）
  tips?: string;            // 办理注意事项
}

// 流程模板定义
interface ProcessTemplate {
  id: string;
  name: string;
  type: TransferType;
  region: string;           // 适用地区，如 'beijing'
  description: string;
  steps: TemplateStep[];
  createdAt: Date;
  updatedAt: Date;
}

// 过户单步骤（实例）
interface TransferStep {
  id: string;
  transferId: string;
  templateStepId: string;
  name: string;
  description: string;
  order: number;
  status: StepStatus;
  required: boolean;
  startTime?: Date;
  completedAt?: Date;
  operatorId?: string;
  operatorName?: string;
  remarks?: string;
  evidences: Evidence[];
}

// 凭证照片
interface Evidence {
  id: string;
  transferStepId: string;
  fileName: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  thumbnailUrl: string;
  uploadedBy: string;
  uploadedAt: Date;
}

// 过户单
interface TransferOrder {
  id: string;
  orderNo: string;          // 过户单号
  plateNumber: string;      // 车牌号
  vehicleType: string;      // 车辆类型
  transferType: TransferType;
  templateId: string;
  sellerName: string;       // 卖方姓名
  buyerName: string;        // 买方姓名
  status: TransferStatus;
  currentStepOrder: number; // 当前进行到第几步
  progress: number;         // 进度百分比 0-100
  assigneeId?: string;      // 指派业务员ID
  assigneeName?: string;    // 指派业务员姓名
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  steps: TransferStep[];
}

// 用户
interface User {
  id: string;
  phone: string;
  name: string;
  role: 'agent' | 'dealer' | 'admin';
  createdAt: Date;
}
```

### 4.2 请求/响应示例

**创建过户单 Request:**
```typescript
interface CreateTransferRequest {
  plateNumber: string;
  vehicleType: string;
  transferType: TransferType;
  templateId: string;
  sellerName: string;
  buyerName: string;
  assigneeId?: string;
}
```

**创建过户单 Response:**
```typescript
interface CreateTransferResponse {
  success: boolean;
  data: TransferOrder;
  message?: string;
}
```

**更新步骤状态 Request:**
```typescript
interface UpdateStepStatusRequest {
  status: StepStatus;
  remarks?: string;
}
```

## 5. 服务端架构

```mermaid
flowchart TD
    subgraph "API 路由层"
        R1["/api/auth/*"]
        R2["/api/transfers/*"]
        R3["/api/templates/*"]
    end
    
    subgraph "中间件层"
        M1["认证中间件"]
        M2["错误处理中间件"]
        M3["请求日志中间件"]
    end
    
    subgraph "业务逻辑层 (Services)"
        S1["AuthService"]
        S2["TransferService"]
        S3["TemplateService"]
        S4["UploadService"]
        S5["TemplateEngine"]
    end
    
    subgraph "数据访问层 (Repositories)"
        RE1["UserRepository"]
        RE2["TransferRepository"]
        RE3["StepRepository"]
        RE4["TemplateRepository"]
        RE5["EvidenceRepository"]
    end
    
    subgraph "数据层"
        D1["SQLite 数据库"]
        D2["本地文件存储"]
    end
    
    R1 --> M1
    R2 --> M1
    R3 --> M1
    M1 --> M2
    M2 --> S1
    M2 --> S2
    M2 --> S3
    M2 --> S4
    
    S1 --> RE1
    S2 --> RE2
    S2 --> RE3
    S2 --> S5
    S3 --> RE4
    S4 --> RE5
    S4 --> D2
    
    RE1 --> D1
    RE2 --> D1
    RE3 --> D1
    RE4 --> D1
    RE5 --> D1
    
    S5 --> RE4
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER ||--o{ TRANSFER_ORDER : "创建/指派"
    TRANSFER_TEMPLATE ||--o{ TRANSFER_ORDER : "使用"
    TRANSFER_TEMPLATE ||--|{ TEMPLATE_STEP : "包含"
    TRANSFER_ORDER ||--|{ TRANSFER_STEP : "包含"
    TEMPLATE_STEP ||--o{ TRANSFER_STEP : "实例化"
    TRANSFER_STEP ||--o{ EVIDENCE : "拥有"
    USER ||--o{ EVIDENCE : "上传"
    
    USER {
        string id PK
        string phone
        string name
        string role
        datetime created_at
    }
    
    TRANSFER_TEMPLATE {
        string id PK
        string name
        string type
        string region
        string description
        datetime created_at
        datetime updated_at
    }
    
    TEMPLATE_STEP {
        string id PK
        string template_id FK
        string name
        string description
        int order
        boolean required
        int estimated_duration
        string tips
    }
    
    TRANSFER_ORDER {
        string id PK
        string order_no
        string plate_number
        string vehicle_type
        string transfer_type
        string template_id FK
        string seller_name
        string buyer_name
        string status
        int current_step_order
        int progress
        string assignee_id FK
        string created_by FK
        datetime created_at
        datetime updated_at
        datetime completed_at
    }
    
    TRANSFER_STEP {
        string id PK
        string transfer_id FK
        string template_step_id FK
        string name
        string description
        int order
        string status
        boolean required
        datetime start_time
        datetime completed_at
        string operator_id FK
        string operator_name
        string remarks
    }
    
    EVIDENCE {
        string id PK
        string transfer_step_id FK
        string file_name
        string original_name
        int file_size
        string mime_type
        string url
        string thumbnail_url
        string uploaded_by FK
        datetime uploaded_at
    }
```

### 6.2 DDL 语句

```sql
-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  phone TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('agent', 'dealer', 'admin')),
  password_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 流程模板表
CREATE TABLE IF NOT EXISTS transfer_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  region TEXT NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 模板步骤表
CREATE TABLE IF NOT EXISTS template_steps (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES transfer_templates(id),
  name TEXT NOT NULL,
  description TEXT,
  "order" INTEGER NOT NULL,
  required INTEGER NOT NULL DEFAULT 1,
  estimated_duration INTEGER,
  tips TEXT,
  UNIQUE(template_id, "order")
);

-- 过户单表
CREATE TABLE IF NOT EXISTS transfer_orders (
  id TEXT PRIMARY KEY,
  order_no TEXT UNIQUE NOT NULL,
  plate_number TEXT NOT NULL,
  vehicle_type TEXT NOT NULL,
  transfer_type TEXT NOT NULL,
  template_id TEXT NOT NULL REFERENCES transfer_templates(id),
  seller_name TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress',
  current_step_order INTEGER NOT NULL DEFAULT 1,
  progress INTEGER NOT NULL DEFAULT 0,
  assignee_id TEXT REFERENCES users(id),
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME
);

-- 过户单步骤表
CREATE TABLE IF NOT EXISTS transfer_steps (
  id TEXT PRIMARY KEY,
  transfer_id TEXT NOT NULL REFERENCES transfer_orders(id),
  template_step_id TEXT NOT NULL REFERENCES template_steps(id),
  name TEXT NOT NULL,
  description TEXT,
  "order" INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  required INTEGER NOT NULL DEFAULT 1,
  start_time DATETIME,
  completed_at DATETIME,
  operator_id TEXT REFERENCES users(id),
  operator_name TEXT,
  remarks TEXT,
  UNIQUE(transfer_id, "order")
);

-- 凭证表
CREATE TABLE IF NOT EXISTS evidences (
  id TEXT PRIMARY KEY,
  transfer_step_id TEXT NOT NULL REFERENCES transfer_steps(id),
  file_name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT NOT NULL,
  uploaded_by TEXT NOT NULL REFERENCES users(id),
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_transfer_orders_status ON transfer_orders(status);
CREATE INDEX IF NOT EXISTS idx_transfer_orders_assignee ON transfer_orders(assignee_id);
CREATE INDEX IF NOT EXISTS idx_transfer_orders_created ON transfer_orders(created_at);
CREATE INDEX IF NOT EXISTS idx_transfer_steps_transfer ON transfer_steps(transfer_id);
CREATE INDEX IF NOT EXISTS idx_evidences_step ON evidences(transfer_step_id);
```

### 6.3 初始化数据

```sql
-- 插入默认用户（密码均为 123456，实际需 bcrypt 哈希）
INSERT OR IGNORE INTO users (id, phone, name, role, password_hash) VALUES
  ('admin_001', '13800000000', '系统管理员', 'admin', '$2b$10$...'),
  ('agent_001', '13800000001', '张业务员', 'agent', '$2b$10$...'),
  ('agent_002', '13800000002', '李业务员', 'agent', '$2b$10$...'),
  ('dealer_001', '13800000003', '王车商', 'dealer', '$2b$10$...');
```
