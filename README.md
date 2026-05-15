# PDF 合并工具

本地 PDF 文件合并工具，支持上传、预览、管理和合并多个 PDF 文件。

## 功能介绍

### 核心功能
- **PDF 上传**：支持单个或批量上传 PDF 文件
- **PDF 预览**：内置 PDF 预览功能，无需下载即可查看内容
- **文件管理**：查看已上传文件列表，支持删除单个文件
- **PDF 合并**：按指定顺序合并多个 PDF 文件
- **下载输出**：合并完成后可预览或下载合并结果

### 界面特性
- 拖拽上传：支持拖拽文件到上传区域
- 实时进度：上传和合并过程显示进度条
- 分页预览：支持 PDF 多页翻页浏览
- 缩放控制：支持调整 PDF 预览缩放比例
- 响应式布局：适配不同屏幕尺寸

## 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                        用户界面 (Browser)                     │
│    React 18 + TypeScript + Vite + Tailwind + shadcn/ui     │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP API
┌─────────────────────────▼───────────────────────────────────┐
│                      后端服务 (localhost:8000)                  │
│                                                              │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐       │
│  │   上传模块    │   │   文件管理    │   │   合并模块    │       │
│  │  /api/upload │   │  /api/files  │   │  /api/merge  │       │
│  └──────────────┘   └──────────────┘   └──────────────┘       │
│                                                              │
│  FastAPI + pypdf + aiofiles + uvicorn                        │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────┐
│                     临时存储 (temp/)                          │
│              上传的 PDF 文件 + 合并后的输出文件                  │
└─────────────────────────────────────────────────────────────┘
```

### 技术栈详情

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 前端框架 | React 18 + TypeScript | 现代化响应式 UI |
| 构建工具 | Vite 5 | 快速开发热更新 |
| UI 组件库 | shadcn/ui (New York) | violet 主题 |
| 样式方案 | Tailwind CSS | 原子化 CSS |
| PDF 渲染 | react-pdf + pdfjs-dist | 客户端 PDF 预览 |
| 后端框架 | FastAPI | 高性能 Python Web 框架 |
| PDF 处理 | pypdf | PDF 读取与合并 |
| 文件处理 | aiofiles | 异步文件 I/O |
| 服务器 | uvicorn | ASGI 生产服务器 |

### 端口配置

| 服务 | 地址 | 用途 |
|------|------|------|
| 前端开发服务器 | http://localhost:5173 | 用户界面访问 |
| 后端 API | http://localhost:8000 | 数据接口 |
| API 文档 | http://localhost:8000/docs | Swagger API 文档 |

## 功能使用流程图

```
┌─────────────────────────────────────────────────────────────────┐
│                        PDF 合并工具使用流程                        │
└─────────────────────────────────────────────────────────────────┘

  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
  │  启动服务  │ ─► │  打开页面  │ ─► │  上传文件  │ ─► │  预览文件  │
  └──────────┘    └──────────┘    └──────────┘    └──────────┘
                                              │
                                              ▼
  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
  │   完成    │ ◄──│  下载结果  │ ◄──│  合并 PDF │ ◄──│  选择文件  │
  └──────────┘    └──────────┘    └──────────┘    └──────────┘
       ▲                                              │
       │                                              ▼
  ┌──────────┐    ┌──────────┐                  ┌──────────┐
  │   退出    │    │  清理缓存  │                  │  删除文件  │
  └──────────┘    └──────────┘                  └──────────┘


详细步骤说明
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1️⃣  启动服务
    ├── 前端：`cd frontend && npm run dev`
    └── 后端：`cd backend && python run.py`

2️⃣  上传文件
    ├── 方式 A：点击上传按钮选择 PDF 文件
    ├── 方式 B：拖拽 PDF 文件到上传区域
    └── 支持：单文件上传 / 批量上传（可多选）

3️⃣  预览文件
    ├── 点击文件卡片上的「预览」按钮
    ├── 支持：翻页、缩放、关闭
    └── 用途：确认文件内容是否正确

4️⃣  选择文件进行合并
    ├── 勾选要合并的 PDF 文件（至少 2 个）
    ├── 通过拖拽调整合并顺序
    └── 点击「合并 PDF」按钮

5️⃣  合并处理
    ├── 显示合并进度条
    ├── 完成后自动展示结果预览
    └── 可下载合并后的 PDF 文件

6️⃣  文件管理
    ├── 查看已上传文件列表
    ├── 删除不需要的文件
    └── 服务重启时自动清理临时文件
```

## 服务启停命令

### 前置要求

```bash
# Node.js 环境
node --version  # >= 18.0.0

# Python 环境
python3 --version  # >= 3.10

# 安装依赖
cd frontend && npm install
cd ../backend && pip install -r requirements.txt
```

### 启动服务

```bash
# 启动后端服务（端口 8000）
cd backend
python run.py
# 输出：Uvicorn running on http://0.0.0.0:8000

# 新开终端窗口，启动前端服务（端口 5173）
cd frontend
npm run dev
# 输出：VITE v5.x.x  ready in xxx ms
```

### 访问应用

打开浏览器访问：http://localhost:5173

### 停止服务

```bash
# 在运行服务的终端按 Ctrl+C 停止
```

### 一键启动脚本（可选）

创建 `start.sh` 脚本：

```bash
#!/bin/bash
# 启动后端
cd "$(dirname "$0")/backend" && python run.py &
BACKEND_PID=$!

# 等待后端启动
sleep 2

# 启动前端
cd "$(dirname "$0")/frontend" && npm run dev &
FRONTEND_PID=$!

echo "服务已启动:"
echo "  前端: http://localhost:5173"
echo "  后端: http://localhost:8000"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 捕获退出信号
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT

# 保持脚本运行
wait
```

使用方式：

```bash
chmod +x start.sh
./start.sh
```

## 后续服务运维

### 日志查看

```bash
# 后端日志（终端输出）
cd backend && python run.py

# 查看 uvicorn 日志级别
# 可在 run.py 中配置：
uvicorn.run(..., log_level="info")
```

### API 接口列表

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/health` | 健康检查 |
| POST | `/api/upload` | 上传单个 PDF |
| POST | `/api/upload/batch` | 批量上传 PDF |
| GET | `/api/files` | 获取文件列表 |
| GET | `/api/files/{file_id}` | 获取单个文件（预览） |
| DELETE | `/api/files/{file_id}` | 删除文件 |
| POST | `/api/merge` | 合并 PDF |
| GET | `/api/merged/{merged_id}` | 获取合并结果（预览） |
| GET | `/api/merged/{merged_id}/download` | 下载合并结果 |

详细 API 文档：http://localhost:8000/docs

### 数据存储

```bash
# 临时文件目录
backend/temp/
├── uploads/      # 用户上传的 PDF 文件
└── merged/       # 合并后的 PDF 文件

# 注意：temp/ 目录下的文件为临时文件
# 服务重启时会自动清理
```

### 常见问题排查

**1. PDF 预览显示"无法加载"**
```bash
# 检查 pdfjs-dist 版本
cd frontend
npm ls pdfjs-dist
# 应为 5.4.296

# 如版本不对，重新安装
npm install pdfjs-dist@5.4.296
```

**2. 上传文件失败**
```bash
# 检查后端是否运行
curl http://localhost:8000/health
# 应返回：{"status":"ok"}

# 检查 temp 目录是否存在
ls -la backend/temp/
```

**3. 合并失败**
```bash
# 确保选择至少 2 个文件
# 检查文件是否损坏（尝试单独预览）

# 查看后端控制台错误信息
```

### 生产部署注意事项

1. **CORS 配置**：当前 `allow_origins=["*"]` 仅适用于开发环境，生产环境应指定具体域名
2. **文件清理**：建议配置定时任务清理 `temp/` 目录
3. **文件大小限制**：可添加文件大小校验（当前 FastAPI 默认 100MB）
4. **并发限制**：生产环境建议使用 gunicorn + uvicorn workers

### 更新依赖

```bash
# 前端更新
cd frontend
npm outdated
npm update

# 后端更新
cd backend
pip list --outdated
pip install -r requirements.txt --upgrade
```
