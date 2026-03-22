import { Router, Request, Response } from 'express';
import { supabase } from '../supabase.js';

const router = Router();

// GET /api/messages/:conversationId - 获取指定会话的消息列表
router.get('/:conversationId', async (req: Request, res: Response) => {
  try {
    const { conversationId } = req.params;

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    const messages = data.map((row: any) => ({
      id: row.id,
      text: row.text,
      sender: row.sender,
      time: new Date(row.created_at).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
    }));

    res.json(messages);
  } catch (err: any) {
    console.error('[messages] GET /:conversationId error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/messages - 发送新消息
router.post('/', async (req: Request, res: Response) => {
  try {
    const { conversationId, text, sender } = req.body;

    if (!conversationId || !text || !sender) {
      return res.status(400).json({ error: '缺少必填字段: conversationId, text, sender' });
    }

    // 插入消息
    const { data, error } = await supabase
      .from('messages')
      .insert({ conversation_id: conversationId, text, sender })
      .select()
      .single();

    if (error) throw error;

    // 同步更新会话表的最后一条消息和时间
    await supabase
      .from('conversations')
      .update({ last_message: text, updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    res.status(201).json({
      id: data.id,
      text: data.text,
      sender: data.sender,
      time: new Date(data.created_at).toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }),
    });
  } catch (err: any) {
    console.error('[messages] POST / error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

export default router;
