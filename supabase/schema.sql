-- ============================================================
-- 门店网络报障中心 - Supabase 数据库建表脚本
-- 在 Supabase 控制台中的 SQL Editor 里执行此脚本
-- ============================================================

-- 1. 工单表
CREATE TABLE IF NOT EXISTS orders (
  id            TEXT    PRIMARY KEY DEFAULT 'NET-' || to_char(now(), 'YYMMDD') || '-' || lpad(floor(random() * 99999)::text, 5, '0'),
  title         TEXT    NOT NULL,
  store         TEXT    NOT NULL,
  type          TEXT    NOT NULL CHECK (type IN ('WiFi 问题', '有线连接', '设备故障')),
  status        TEXT    NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'resolved')),
  urgency       TEXT    NOT NULL DEFAULT 'normal' CHECK (urgency IN ('normal', 'critical')),
  description   TEXT,
  location      TEXT,
  technician    TEXT,
  time_elapsed  TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. 会话表
CREATE TABLE IF NOT EXISTS conversations (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  technician_name     TEXT        NOT NULL,
  technician_avatar   TEXT,
  last_message        TEXT,
  unread_count        INTEGER     NOT NULL DEFAULT 0,
  order_id            TEXT        REFERENCES orders(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. 消息表
CREATE TABLE IF NOT EXISTS messages (
  id               BIGSERIAL   PRIMARY KEY,
  conversation_id  UUID        NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  text             TEXT        NOT NULL,
  sender           TEXT        NOT NULL CHECK (sender IN ('user', 'bot', 'technician')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- 索引优化
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at ASC);
CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at DESC);

-- ============================================================
-- 自动更新 updated_at 的触发器
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_conversations_updated_at
  BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- 种子数据（与前端 Mock 数据一致）
-- ============================================================

-- 工单数据
INSERT INTO orders (id, title, store, type, status, urgency, description, location, technician, created_at)
VALUES
  ('#NET-88291', '收银系统断网故障',   '静安嘉里中心店',   'WiFi 问题', 'processing', 'critical',
   '门店收银系统无法连接主服务器，已尝试重启光猫及核心交换机，故障依旧。目前所有POS终端处于脱机状态，急需现场支持。',
   '静安区久光百货店 - 全区域', '李明 (高级工程师)',
   now() - INTERVAL '2 hours'),
  ('#NET-88304', '客用 Wi-Fi 速率缓慢', '徐汇美罗城店',  'WiFi 问题', 'pending', 'normal',
   NULL, '徐汇区美罗城店 - 2楼机房', NULL,
   now() - INTERVAL '5 hours'),
  ('#TK-882890', '监控摄像头画面闪烁',  '黄浦新天地店',   '设备故障', 'resolved', 'normal',
   NULL, '黄浦区新天地店 - 入口处', '张伟 (系统工程师)',
   now() - INTERVAL '1 day' - INTERVAL '1 hour'),
  ('#TK-882855', 'DNS 解析异常',       '浦东正大广场店', '有线连接', 'resolved', 'normal',
   NULL, '浦东新区正大广场店 - 办公网段', NULL,
   now() - INTERVAL '1 day' - INTERVAL '6 hours')
ON CONFLICT (id) DO NOTHING;

-- 更新 resolved 工单的耗时
UPDATE orders SET time_elapsed = '45min' WHERE id = '#TK-882890';
UPDATE orders SET time_elapsed = '12min' WHERE id = '#TK-882855';

-- 会话数据
WITH ins AS (
  INSERT INTO conversations (technician_name, technician_avatar, last_message, unread_count, order_id)
  VALUES
    ('李明 (高级工程师)', 'https://picsum.photos/seed/tech1/100/100',
     '好的，我已经在路上了，预计15分钟到达。', 2, '#NET-88291'),
    ('王强 (网络专家)',   'https://picsum.photos/seed/tech2/100/100',
     '请问路由器背面的指示灯是什么颜色的？', 0, '#NET-88304'),
    ('张伟 (系统工程师)', 'https://picsum.photos/seed/tech3/100/100',
     '故障已修复，请确认收银系统是否正常。', 0, '#TK-882890')
  ON CONFLICT DO NOTHING
  RETURNING id, technician_name
)
-- 为李明会话插入初始消息
INSERT INTO messages (conversation_id, text, sender)
SELECT ins.id, '你好，我是负责您工单的工程师。', 'technician'
FROM ins WHERE ins.technician_name = '李明 (高级工程师)';
