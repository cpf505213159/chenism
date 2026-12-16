'use client';

import { useEffect, useRef, useState } from 'react';
import { MailIcon } from '@/components/ui/Icons';

type Props = {
  email: string;
  className?: string;
  label?: string;
  icon?: boolean;
  iconSize?: number;
};

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 非安全上下文或权限被拒时走下面的兜底
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/**
 * 邮箱按钮：点击把邮箱复制到剪贴板（不用 mailto —— 内置浏览器/没装邮件客户端时点 mailto 没反应）。
 * 复制成功短暂提示「已复制邮箱地址 ✓」；失败则提示手动复制。
 */
export function CopyEmailButton({ email, className = '', label, icon = true, iconSize = 15 }: Props) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function onClick() {
    const ok = await writeClipboard(email);
    setState(ok ? 'copied' : 'failed');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 1800);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={className}
      title="点击复制邮箱地址"
      aria-label={`复制邮箱地址 ${email}`}
    >
      {icon && <MailIcon size={iconSize} />}
      <span aria-live="polite">
        {state === 'copied' ? '已复制邮箱地址 ✓' : state === 'failed' ? `复制失败，请手动复制：${email}` : (label ?? email)}
      </span>
    </button>
  );
}
