import express from 'express';
import cors from 'cors';
import initSqlJs from 'sql.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;
const JWT_SECRET = 'blog-secret-2026-change-in-production';

app.use(cors());
app.use(express.json());

let db = null;

// 初始化数据库
async function initDB() {
  const SQL = await initSqlJs();
  const dbPath = path.join(__dirname, 'blog.db');
  
  if (fs.existsSync(dbPath)) {
    db = new SQL.Database(fs.readFileSync(dbPath));
    console.log('✅ 数据库已加载');
  } else {
    db = new SQL.Database();
    console.log('📦 创建新数据库');
    
    // 创建表结构
    db.run(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT,
        summary TEXT,
        status TEXT DEFAULT 'draft',
        view_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        description TEXT
      );
    `);
    
    // 插入默认数据
    const adminPassword = bcrypt.hashSync('admin123', 10);
    db.run(`INSERT INTO users (username, password, email) VALUES ('admin', '${adminPassword}', 'admin@example.com')`);
    db.run(`INSERT INTO categories (name, slug, description) VALUES 
      ('技术分享', 'tech', '技术文章、教程'),
      ('生活随笔', 'life', '生活感悟'),
      ('读书笔记', 'books', '读书心得')
    `);
    
    saveDB();
  }
}

function saveDB() {
  if (db) {
    const data = db.export();
    fs.writeFileSync(path.join(__dirname, 'blog.db'), Buffer.from(data));
  }
}

// API: 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API: 登录
app.post('/api/auth/login', (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }
    
    const result = db.exec(`SELECT * FROM users WHERE username = '${username}'`);
    
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: '用户不存在' });
    }
    
    const user = result[0].values[0];
    const passwordHash = user[2];
    
    if (!bcrypt.compareSync(password, passwordHash)) {
      return res.status(401).json({ error: '密码错误' });
    }
    
    const token = jwt.sign({ userId: user[0], username: user[1] }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      message: '登录成功',
      token,
      user: { id: user[0], username: user[1], email: user[3] }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: 获取文章列表
app.get('/api/articles', (req, res) => {
  try {
    const result = db.exec('SELECT * FROM articles ORDER BY created_at DESC LIMIT 50');
    const articles = result[0]?.values.map(r => ({
      id: r[0],
      title: r[1],
      content: r[2],
      summary: r[3],
      status: r[4],
      viewCount: r[5],
      createdAt: r[6],
      updatedAt: r[7]
    })) || [];
    res.json({ articles, total: articles.length });
  } catch (error) {
    console.error('获取文章失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: 获取分类列表
app.get('/api/categories', (req, res) => {
  try {
    const result = db.exec('SELECT * FROM categories ORDER BY id');
    const categories = result[0]?.values.map(r => ({
      id: r[0],
      name: r[1],
      slug: r[2],
      description: r[3]
    })) || [];
    res.json({ categories });
  } catch (error) {
    console.error('获取分类失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// API: 创建文章（需要登录）
app.post('/api/articles', (req, res) => {
  try {
    const { title, content, summary, status } = req.body;
    
    if (!title) {
      return res.status(400).json({ error: '标题不能为空' });
    }
    
    db.run(
      `INSERT INTO articles (title, content, summary, status) VALUES (?, ?, ?, ?)`,
      [title, content || '', summary || '', status || 'draft']
    );
    saveDB();
    
    const result = db.exec('SELECT last_insert_rowid() as id');
    const newId = result[0].values[0][0];
    
    res.json({ message: '创建成功', id: newId });
  } catch (error) {
    console.error('创建文章失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// 启动服务器
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 后端服务已启动`);
    console.log(`📍 地址：http://localhost:${PORT}`);
    console.log(`🧪 测试：http://localhost:${PORT}/health`);
    console.log(`📝 API 文档:`);
    console.log(`   POST http://localhost:${PORT}/api/auth/login`);
    console.log(`   GET  http://localhost:${PORT}/api/articles`);
    console.log(`   GET  http://localhost:${PORT}/api/categories`);
    console.log(`\n🔐 默认账号：admin / admin123\n`);
  });
}).catch(err => {
  console.error('❌ 启动失败:', err);
  process.exit(1);
});
