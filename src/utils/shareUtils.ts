/**
 * Universal Cross-Device & Cross-OS Share and Clipboard Utility
 * Works seamlessly across Android, iOS, macOS, Windows, Linux, ChromeOS,
 * and within sandboxed preview iframes.
 */

export interface ShareData {
  title: string;
  text: string;
  url?: string;
}

export async function shareOrCopy(
  data: ShareData,
  onCopied?: () => void,
  onShared?: () => void
): Promise<{ success: boolean; method: 'share' | 'clipboard' | 'fallback' }> {
  // 1. Try native Web Share API (Android, iOS Safari, macOS Safari/Chrome)
  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare && navigator.canShare(data)) {
    try {
      await navigator.share(data);
      onShared?.();
      return { success: true, method: 'share' };
    } catch (err: any) {
      // If user aborted or canceled share sheet, return gracefully
      if (err.name === 'AbortError') {
        return { success: false, method: 'share' };
      }
      // If permission denied in iframe, fall through to clipboard
    }
  }

  const textToCopy = `${data.title}\n\n${data.text}${data.url ? `\n${data.url}` : ''}`;

  // 2. Try modern Clipboard API
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(textToCopy);
      onCopied?.();
      return { success: true, method: 'clipboard' };
    } catch (clipboardErr) {
      // If clipboard permission rejected (common in sandboxed iframes), fall through to legacy textarea
    }
  }

  // 3. Fallback: Hidden Textarea with document.execCommand('copy')
  // Supported on all legacy browsers (older Android WebViews, Safari 10+, IE11, Linux, etc.)
  try {
    const textArea = document.createElement('textarea');
    textArea.value = textToCopy;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    textArea.setAttribute('readonly', '');
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);

    if (successful) {
      onCopied?.();
      return { success: true, method: 'fallback' };
    }
  } catch (err) {
    console.error('All copy/share methods failed:', err);
  }

  return { success: false, method: 'fallback' };
}
