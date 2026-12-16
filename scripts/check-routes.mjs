#!/usr/bin/env node
// 渲染模式守卫：这些内容路由按设计是请求时渲染（force-dynamic），
// 退化为构建期静态会破坏后台保存后的即时生效。直接读构建 manifest，不靠 grep 渲染符号。
import { readFileSync } from 'node:fs';

const prerender = JSON.parse(readFileSync('.next/prerender-manifest.json', 'utf8'));
const routes = JSON.parse(readFileSync('.next/routes-manifest.json', 'utf8'));

const mustBeDynamic = ['/projects', '/resume', '/resume.json', '/rss.xml'];
const prerendered = mustBeDynamic.filter((p) => Object.hasOwn(prerender.routes, p));

if (prerendered.length > 0) {
  console.error(`内容路由被静态预渲染（应为 force-dynamic）: ${prerendered.join(', ')}`);
  process.exit(1);
}

if (!routes.dynamicRoutes.some((r) => r.page === '/projects/[slug]')) {
  console.error('routes-manifest 缺少 /projects/[slug] 动态路由');
  process.exit(1);
}

console.log(`OK: ${mustBeDynamic.join(', ')} 与 /projects/[slug] 均为按请求渲染`);
