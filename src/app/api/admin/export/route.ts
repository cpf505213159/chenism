import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin/guard';
import { listProjects, readResume, readSite } from '@/lib/admin/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * 一键导出当前服务器 content/ 完整备份（JSON 快照）。
 * 在线编辑内容只落在服务器本地磁盘，不自动推 Git；
 * 提供显式下载备份，防止误操作或磁盘故障丢稿。
 */
export async function GET(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ ok: false, error: '未登录或后台未启用' }, { status: 401 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const snapshot = {
    exportedAt: new Date().toISOString(),
    site: readSite(),
    resume: readResume(),
    projects: listProjects(),
  };

  return new NextResponse(`${JSON.stringify(snapshot, null, 2)}\n`, {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': `attachment; filename="chenism-content-${today}.json"`,
      'cache-control': 'no-store',
    },
  });
}
