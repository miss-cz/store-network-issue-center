/**
 * 前端 API 请求封装
 * 所有请求通过 Vite proxy 转发到 Express 后端 (localhost:3001)
 */

import { Order, Conversation, ChatMessage } from './types';

const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── 工单 ────────────────────────────────────────────────────

/** 获取工单列表，可按 status 和搜索词过滤 */
export function getOrders(params?: { status?: string; search?: string }): Promise<Order[]> {
  const qs = new URLSearchParams();
  if (params?.status && params.status !== 'all') qs.set('status', params.status);
  if (params?.search) qs.set('search', params.search);
  const query = qs.toString() ? `?${qs}` : '';
  return request<Order[]>(`/orders${query}`);
}

/** 获取单个工单详情 */
export function getOrderById(id: string): Promise<Order> {
  return request<Order>(`/orders/${encodeURIComponent(id)}`);
}

/** 创建新报障工单 */
export function createOrder(payload: {
  title: string;
  store: string;
  type: string;
  urgency: string;
  description?: string;
  location?: string;
}): Promise<Order> {
  return request<Order>('/orders', { method: 'POST', body: JSON.stringify(payload) });
}

/** 更新工单状态 */
export function updateOrder(id: string, updates: Partial<{ status: string; technician: string; time_elapsed: string }>): Promise<Order> {
  return request<Order>(`/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(updates) });
}

// ─── 会话 ────────────────────────────────────────────────────

/** 获取会话列表 */
export function getConversations(): Promise<Conversation[]> {
  return request<Conversation[]>('/conversations');
}

/** 标记会话已读 */
export function markConversationRead(conversationId: string): Promise<void> {
  return request<void>(`/conversations/${conversationId}/read`, { method: 'PATCH' });
}

// ─── 消息 ────────────────────────────────────────────────────

/** 获取指定会话的消息列表 */
export function getMessages(conversationId: string): Promise<ChatMessage[]> {
  return request<ChatMessage[]>(`/messages/${conversationId}`);
}

/** 发送新消息 */
export function sendMessage(payload: {
  conversationId: string;
  text: string;
  sender: 'user' | 'bot' | 'technician';
}): Promise<ChatMessage> {
  return request<ChatMessage>('/messages', { method: 'POST', body: JSON.stringify(payload) });
}
