import { NextResponse } from 'next/server';
import pool, { parseImageInfo } from '@/lib/db';

export async function GET() {
  try {
    const query = "SELECT ClusterName, namespace, container_details FROM k8s_cluster WHERE 1=1";
    const [rows] = await pool.execute(query);
    
    const imageStats: Record<string, any> = {};
    
    (rows as any[]).forEach((row: any) => {
      const containerDetailsStr = row.container_details;
      
      if (!containerDetailsStr) {
        return;
      }
      
      try {
        const containers = JSON.parse(containerDetailsStr);
        if (!Array.isArray(containers)) {
          return;
        }
        
        containers.forEach(container => {
          const image = container.image || 'N/A';
          const imageInfo = parseImageInfo(image);
          
          if (!imageStats[image]) {
            imageStats[image] = {
              usage_count: 0,
              image_info: imageInfo
            };
          }
          
          imageStats[image].usage_count += 1;
        });
      } catch (error) {
        // 忽略 JSON 解析错误
      }
    });
    
    const registryStats: Record<string, any> = {};
    
    Object.entries(imageStats).forEach(([image, data]) => {
      const registry = data.image_info.registry || 'unknown';
      if (!registryStats[registry]) {
        registryStats[registry] = {
          image_count: 0,
          usage_count: 0
        };
      }
      registryStats[registry].image_count += 1;
      registryStats[registry].usage_count += data.usage_count;
    });
    
    // 按使用次数排序
    const sortedRegistries = Object.fromEntries(
      Object.entries(registryStats).sort(([, a], [, b]) => b.usage_count - a.usage_count)
    );
    
    return NextResponse.json({
      total_registries: Object.keys(sortedRegistries).length,
      registries: sortedRegistries
    });
  } catch (error) {
    console.error('Registry list error:', error);
    return NextResponse.json(
      { error: `获取 registry 列表错误: ${error}` },
      { status: 500 }
    );
  }
}