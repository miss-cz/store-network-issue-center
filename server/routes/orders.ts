import { Router, Request, Response } from 'express';
import { supabase } from '../supabase.js';

const router = Router();

// GET /api/orders - 获取工单列表（支持 ?status=pending|processing|resolved|all）
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, search } = req.query;
    let query = supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('status', status as string);
    }

    if (search) {
      query = query.or(`id.ilike.%${search}%,title.ilike.%${search}%,type.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) throw error;

    // 将数据库字段映射为前端格式
    const orders = data.map(mapOrder);
    res.json(orders);
  } catch (err: any) {
    console.error('[orders] GET / error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:id - 获取单个工单详情
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', decodeURIComponent(id))
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: '工单不存在' });

    res.json(mapOrder(data));
  } catch (err: any) {
    console.error('[orders] GET /:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders - 创建新工单
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, store, type, urgency, description, location } = req.body;

    if (!title || !store || !type || !urgency) {
      return res.status(400).json({ error: '缺少必填字段: title, store, type, urgency' });
    }

    // 生成工单 ID
    const now = new Date();
    const dateStr = now.toISOString().replace(/-/g, '').slice(2, 8);
    const rand = Math.floor(Math.random() * 99999).toString().padStart(5, '0');
    const id = `#NET-${dateStr}${rand}`;

    const { data, error } = await supabase
      .from('orders')
      .insert({
        id,
        title,
        store,
        type,
        urgency,
        description: description || null,
        location: location || null,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(mapOrder(data));
  } catch (err: any) {
    console.error('[orders] POST / error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/orders/:id - 更新工单状态
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, technician, time_elapsed } = req.body;

    const updates: Record<string, any> = {};
    if (status) updates.status = status;
    if (technician) updates.technician = technician;
    if (time_elapsed) updates.time_elapsed = time_elapsed;

    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', decodeURIComponent(id))
      .select()
      .single();

    if (error) throw error;

    res.json(mapOrder(data));
  } catch (err: any) {
    console.error('[orders] PATCH /:id error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 字段映射：数据库列 → 前端 Order 类型
function mapOrder(row: any) {
  return {
    id: row.id,
    title: row.title,
    store: row.store,
    type: row.type,
    status: row.status,
    urgency: row.urgency,
    description: row.description,
    location: row.location,
    technician: row.technician,
    timeElapsed: row.time_elapsed,
    createdAt: formatTime(row.created_at),
    createdAtISO: row.created_at,
  };
}

// 格式化时间：今天显示 HH:MM，昨天显示"昨天 HH:MM"，更早显示日期
function formatTime(isoStr: string): string {
  const d = new Date(isoStr);
  const now = new Date();
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((nowDate.getTime() - targetDate.getTime()) / 86400000);

  const hhmm = d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  if (diffDays === 0) return hhmm;
  if (diffDays === 1) return `昨天 ${hhmm}`;
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  if (diffDays < 7) return days[d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default router;
