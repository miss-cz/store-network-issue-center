import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import ordersRouter from './routes/orders.js';
import conversationsRouter from './routes/conversations.js';
import messagesRouter from './routes/messages.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ─── 中间件 ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志
app.use((req, _res, next) => {
  console.log(`[${new Date().toLocaleTimeString('zh-CN')}] ${req.method} ${req.path}`);
  next();
});

// ─── 路由 ─────────────────────────────────────────────────
app.use('/api/orders', ordersRouter);
app.use('/api/conversations', conversationsRouter);
app.use('/api/messages', messagesRouter);

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ─── 启动 ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 门店网络报障中心 后端已启动`);
  console.log(`   地址: http://localhost:${PORT}`);
  console.log(`   健康: http://localhost:${PORT}/api/health\n`);
});
