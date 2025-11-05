import { NextRequest, NextResponse } from 'next/server';
import pool, { parseImageInfo } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const registry = searchParams.get('registry');
    const tag = searchParams.get('tag');

    const query = "SELECT ClusterName, namespace, container_details FROM k8s_cluster WHERE 1=1";
    const [rows] = await pool.execute(query);
    
    const imageStats: Record<string, any> = {};
    
    (rows as any[]).forEach((row: any) => {
      const clusterName = row.ClusterName || 'N/A';
      const namespaceName = row.namespace || 'N/A';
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
          const containerName = container.name || 'N/A';
          const imageInfo = parseImageInfo(image);
          
          // 应用过滤条件
          if (search && !image.toLowerCase().includes(search.toLowerCase())) {
            return;
          }
          if (registry && !imageInfo.registry.toLowerCase().includes(registry.toLowerCase())) {
            return;
          }
          if (tag && imageInfo.tag.toLowerCase() !== tag.toLowerCase()) {
            return;
          }
          
          if (!imageStats[image]) {
            imageStats[image] = {
              usage_count: 0,
              locations: [],
              image_info: imageInfo
            };
          }
          
          imageStats[image].usage_count += 1;
          imageStats[image].locations.push({
            cluster: clusterName,
            namespace: namespaceName,
            container_name: containerName
          });
        });
      } catch (error) {
        // 忽略 JSON 解析错误
      }
    });
    
    // 按使用次数排序
    const sortedImages = Object.fromEntries(
      Object.entries(imageStats).sort(([, a], [, b]) => b.usage_count - a.usage_count)
    );
    
    return NextResponse.json({
      total_unique_images: Object.keys(sortedImages).length,
      images: sortedImages
    });
  } catch (error) {
    console.error('Image statistics error:', error);
    return NextResponse.json(
      { error: `镜像统计错误: ${error}` },
      { status: 500 }
    );
  }
}