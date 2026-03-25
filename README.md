# 🦞 博客 CMS - Windows 简化版

一个超简单的博客系统，3 分钟就能跑起来！

## 🚀 快速启动（3 步）

### 1️⃣ 安装 Node.js

如果还没安装，去 https://nodejs.org/ 下载并安装 LTS 版本。

安装完成后，打开命令提示符（CMD），输入：
```bash
node --version
```
看到版本号就说明安装成功了。

### 2️⃣ 安装依赖

打开命令提示符，进入项目目录：
```bash
cd blog-cms-windows\backend
npm install
```

等待安装完成（第一次需要几分钟）。

### 3️⃣ 启动服务

**终端 1 - 启动后端：**
```bash
cd blog-cms-windows\backend
node server.js
```

看到 `🚀 后端服务已启动` 就说明成功了。

**终端 2 - 打开前端：**
直接用浏览器打开 `frontend/index.html` 文件即可！

或者在 `frontend` 文件夹里双击 `index.html`。

## 🎉 完成！

- **前端地址**: 直接打开 `frontend/index.html`
- **后端地址**: http://localhost:3000
- **默认账号**: `admin` / `admin123`

## 📁 项目结构

```
blog-cms-windows/
├── backend/
│   ├── server.js          # 后端服务器
│   ├── package.json       # 依赖配置
│   └── blog.db           # SQLite 数据库（自动创建）
├── frontend/
│   └── index.html        # 前端页面（单文件）
└── README.md             # 本文件
```

## 💡 常用操作

### 创建第一篇文章
1. 登录管理后台
2. 点击「写文章」标签
3. 输入标题和内容
4. 选择「立即发布」
5. 点击「发布文章」

### 查看 API
- 健康检查：http://localhost:3000/health
- 文章列表：http://localhost:3000/api/articles
- 分类列表：http://localhost:3000/api/categories
- 登录接口：POST http://localhost:3000/api/auth/login

## 🔧 故障排查

### 端口被占用
如果提示端口 3000 被占用，编辑 `backend/server.js`，修改 `PORT = 3000` 为其他端口。

### 无法访问前端
确保用浏览器直接打开 `frontend/index.html` 文件，而不是通过服务器。

### 依赖安装失败
```bash
# 清除缓存重试
npm cache clean --force
npm install --legacy-peer-deps
```

## 📝 下一步

- ✅ 添加更多功能（评论、标签、上传等）
- ✅ 美化界面
- ✅ 部署到生产环境

祝你使用愉快！🦞
