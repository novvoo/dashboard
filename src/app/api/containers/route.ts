import { NextRequest, NextResponse } from 'next/server';
import pool, { parseImageInfo } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cluster = searchParams.get('cluster');
    const namespace = searchParams.get('namespace');
    const includeSystem = searchParams.get('include_system') === 'true';

    // 构建查询条件
    const whereConditions: string[] = [];
    const params: any[] = [];
    
    if (cluster) {
      whereConditions.push("ClusterName LIKE ?");
      params.push(`%${cluster}%`);
    }
    
    if (namespace) {
      whereConditions.push("namespace LIKE ?");
      params.push(`%${namespace}%`);
    }
    
    if (!includeSystem) {
      whereConditions.push("namespace != 'kube-system'");
    }
    
    const whereClause = whereConditions.length > 0 ? whereConditions.join(" AND ") : "1=1";
    const query = `SELECT ClusterName, namespace, container_details FROM k8s_cluster WHERE ${whereClause}`;
    
    const [rows] = await pool.execute(query, params);
    const resultData: any[] = [];
    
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
        
        // 为每个容器添加解析后的镜像信息
        const processedContainers = containers
          .filter(container => container.image)
          .map(container => ({
            ...container,
            image_info: parseImageInfo(container.image)
          }));
        
        if (processedContainers.length > 0) {
          resultData.push({
            cluster_name: clusterName,
            namespace: namespaceName,
            containers: processedContainers,
            container_count: processedContainers.length
          });
        }
      } catch (error) {
        // 忽略 JSON 解析错误
      }
    });
    
    return NextResponse.json(resultData);
  } catch (error) {
    console.error('Database query error:', error);
    return NextResponse.json(
      { error: `数据库查询错误: ${error}` },
      { status: 500 }
    );
  }
}