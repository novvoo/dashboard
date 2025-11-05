import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    message: "容器镜像查看检索 API",
    version: "1.0.0"
  });
}