import { NextRequest, NextResponse } from 'next/server';
import pool, { parseImageInfo } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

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
    
    // 获取前N个最常用的镜像
    const topImages = Object.entries(imageStats)
      .sort(([, a], [, b]) => b.usage_count - a.usage_count)
      .slice(0, limit);
    
    const popularImages = topImages.map(([image, data]) => ({
      image,
      usage_count: data.usage_count,
      locations_count: data.locations.length,
      image_info: data.image_info,
      sample_locations: data.locations.slice(0, 3) // 只显示前3个位置作为示例
    }));
    
    return NextResponse.json({
      limit,
      total_unique_images: Object.keys(imageStats).length,
      popular_images: popularImages
    });
  } catch (error) {
    console.error('Popular images error:', error);
    return NextResponse.json(
      { error: `热门镜像统计错误: ${error}` },
      { status: 500 }
    );
  }
}