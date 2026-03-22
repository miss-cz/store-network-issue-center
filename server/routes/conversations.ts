import { Router, Request, Response } from 'express';
import { supabase } from '../supabase.js';

const router = Router();

// GET /api/conversations - 获取会话列表（按最近更新排序）
router.get('/', async (_req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) throw error;

    const conversations = data.map((row: any) => ({
      id: row.id,
      technicianName: row.technician_name,
      technicianAvatar: row.technician_avatar || `https://picsum.photos/seed/${row.id}/100/100`,
      lastMessage: row.last_message,
      time: formatTime(row.updated_at),
      unreadCount: row.unread_count,
      orderId: row.order_id,
    }));

    res.json(conversations);
  } catch (err: any) {
    console.error('[conversations] GET / error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/conversations/:id/read - 标记会话已读
router.patch('/:id/read', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error } = await supabase
      .from('conversations')
      .update({ unread_count: 0 })
      .eq('id', id);

    if (error) throw error;
    res.json({ success: true });
  } catch (err: any) {
    console.error('[conversations] PATCH read error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

function formatTime(isoStr: string): string {
  const d = new Date(isoStr);
  const now = new Date();
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((nowDate.getTime() - targetDate.getTime()) / 86400000);

  const hhmm = d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
  if (diffDays === 0) return hhmm;
  if (diffDays === 1) return '昨天';
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  if (diffDays < 7) return days[d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default router;
