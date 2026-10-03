/**
 * chatAndMessengerAlgorithm.ts — Real-Time Chat, Messaging & Web Conferencing Resolver.
 *
 * Specializes in communication apps (Slack, Discord, WhatsApp Web, MS Teams, Telegram, Zoom):
 * 1. Identifies active conversation channels or DM recipients.
 * 2. Groups message history bubbles with author and timestamp.
 * 3. Identifies conferencing controls (mic mute, cam mute, screen share, leave call).
 */

export interface ChatMessageContext {
  isChatElement: boolean;
  channelName?: string;
  sender?: string;
  messageSnippet?: string;
  controlType?: 'mic-mute' | 'cam-mute' | 'screen-share' | 'leave-call' | 'send-msg' | 'reaction';
}

export function extractChatContext(el: Element): ChatMessageContext | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const aria = (el.getAttribute('aria-label') || '').toLowerCase();
  const testId = (el.getAttribute('data-testid') || el.getAttribute('data-qa') || '').toLowerCase();
  const cls = (el.className && typeof el.className === 'string' ? el.className : '').toLowerCase();

  // 1. Web Conferencing Controls (Zoom, Meet, Teams)
  let controlType: 'mic-mute' | 'cam-mute' | 'screen-share' | 'leave-call' | 'send-msg' | 'reaction' | undefined;

  if (aria.includes('microphone') || aria.includes('mute audio') || aria.includes('unmute') || testId.includes('audio-btn')) {
    controlType = 'mic-mute';
  } else if (aria.includes('camera') || aria.includes('video') || testId.includes('video-btn')) {
    controlType = 'cam-mute';
  } else if (aria.includes('share screen') || aria.includes('present') || testId.includes('screen-share')) {
    controlType = 'screen-share';
  } else if (aria.includes('leave') || aria.includes('end call') || cls.includes('leave-btn')) {
    controlType = 'leave-call';
  } else if (aria.includes('send') || testId.includes('send-button')) {
    controlType = 'send-msg';
  } else if (aria.includes('reaction') || testId.includes('reaction')) {
    controlType = 'reaction';
  }

  // 2. Active Channel / Recipient Resolution
  let channelName: string | undefined;
  if (typeof document !== 'undefined') {
    const channelHeader = document.querySelector(
      '[data-qa="channel_name"], .active-chat-title, [class*="channel-name" i], [class*="conversation-title" i], header h2'
    );
    if (channelHeader) {
      channelName = (channelHeader.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    }
  }

  // 3. Message Bubble Clustering
  let sender: string | undefined;
  let messageSnippet: string | undefined;

  const messageContainer = typeof el.closest === 'function'
    ? el.closest('[data-qa="message_container"], .message-in, .message-out, [role="listitem"], .chat-message')
    : null;

  if (messageContainer) {
    const senderEl = messageContainer.querySelector(
      '.c-message__sender, [data-qa="message_sender"], .sender-name, strong'
    );
    if (senderEl) sender = (senderEl.textContent || '').trim().slice(0, 30);

    const bodyEl = messageContainer.querySelector(
      '.c-message__body, .message-text, [class*="message-body" i], p'
    );
    if (bodyEl) messageSnippet = (bodyEl.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  }

  if (controlType || sender || channelName || messageSnippet) {
    return {
      isChatElement: true,
      channelName: channelName || undefined,
      sender: sender || undefined,
      messageSnippet: messageSnippet || undefined,
      controlType: controlType || undefined,
    };
  }

  return null;
}
