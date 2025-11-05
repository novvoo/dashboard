import { NextRequest, NextResponse } from 'next/server';
import pool, { parseImageInfo } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ imageName: string[] }> }
) {
  try {
    const resolvedParams = await params;
    const imageName = resolvedParams.imageName.join('/');
    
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
    
    if (!(imageName in imageStats)) {
      return NextResponse.json(
        { error: `镜像 ${imageName} 未找到` },
        { status: 404 }
      );
    }
    
    const imageData = imageStats[imageName];
    
    // 统计使用情况
    const clusterUsage: Record<string, number> = {};
    const namespaceUsage: Record<string, number> = {};
    
    imageData.locations.forEach((location: any) => {
      const cluster = location.cluster;
      const namespace = location.namespace;
      
      clusterUsage[cluster] = (clusterUsage[cluster] || 0) + 1;
      const namespaceKey = `${cluster}/${namespace}`;
      namespaceUsage[namespaceKey] = (namespaceUsage[namespaceKey] || 0) + 1;
    });
    
    return NextResponse.json({
      image: imageName,
      image_info: imageData.image_info,
      usage_summary: {
        total_usage: imageData.usage_count,
        cluster_count: Object.keys(clusterUsage).length,
        namespace_count: Object.keys(namespaceUsage).length
      },
      cluster_usage: clusterUsage,
      namespace_usage: namespaceUsage,
      all_locations: imageData.locations
    });
  } catch (error) {
    console.error('Image details error:', error);
    return NextResponse.json(
      { error: `获取镜像详情错误: ${error}` },
      { status: 500 }
    );
  }
}