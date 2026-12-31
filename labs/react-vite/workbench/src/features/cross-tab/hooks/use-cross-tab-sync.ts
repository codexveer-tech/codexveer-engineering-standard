import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { TAB_CHANNEL_NAME, TabMessageSchema } from '../model/tab-message';

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16);
    const value = character === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

export function useCrossTabSync() {
  const queryClient = useQueryClient();
  const sourceId = useRef(createId());
  const channelRef = useRef<BroadcastChannel | null>(null);
  const seenIds = useRef(new Set<string>());
  const [supported, setSupported] = useState(false);
  const [receivedCount, setReceivedCount] = useState(0);
  const [lastMessage, setLastMessage] = useState('No message received yet.');

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') {
      setSupported(false);
      return;
    }

    const channel = new BroadcastChannel(TAB_CHANNEL_NAME);
    channelRef.current = channel;
    setSupported(true);

    channel.addEventListener('message', (event: MessageEvent<unknown>) => {
      const parsed = TabMessageSchema.safeParse(event.data);
      if (!parsed.success) return;
      const message = parsed.data;
      if (message.sourceId === sourceId.current || seenIds.current.has(message.id)) return;

      seenIds.current.add(message.id);
      if (seenIds.current.size > 100) {
        const oldest = seenIds.current.values().next().value;
        if (oldest) seenIds.current.delete(oldest);
      }

      setReceivedCount((count) => count + 1);
      setLastMessage('Received project invalidation from another tab.');
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
    });

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [queryClient]);

  const broadcastInvalidation = useCallback(() => {
    if (!channelRef.current) return false;
    channelRef.current.postMessage({
      version: 1,
      id: createId(),
      sourceId: sourceId.current,
      occurredAt: Date.now(),
      type: 'PROJECTS_INVALIDATED',
    });
    return true;
  }, []);

  return { supported, receivedCount, lastMessage, broadcastInvalidation };
}
