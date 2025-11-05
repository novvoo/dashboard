import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 启用 standalone 输出以支持 Docker 部署
  output: 'standalone',
  
  // 图片优化配置
  images: {
    unoptimized: false,
  },
};

export default nextConfig;
