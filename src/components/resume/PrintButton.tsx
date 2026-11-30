'use client';

import { PrintIcon } from '@/components/ui/Icons';

export function PrintButton({ label = '打印 / 存为 PDF' }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-primary px-3.5 py-2 text-[0.8125rem]"
    >
      <PrintIcon size={14} />
      {label}
    </button>
  );
}
