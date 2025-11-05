import { NextRequest, NextResponse } from 'next/server';
import pool, { parseImageInfo } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cluster = searchParams.get('cluster');
    const includeSystem = searchParams.get('include_system') === 'true';

    // 构建查询条件
    const whereConditions: string[] = [];
    const params: any[] = [];
    
    if (cluster) {
      whereConditions.push("ClusterName LIKE ?");
      params.push(`%${cluster}%`);
    }
    
    if (!includeSystem) {
      whereConditions.push("namespace != 'kube-system'");
    }
    
    const whereClause = whereConditions.length > 0 ? whereConditions.join(" AND ") : "1=1";
    const query = `SELECT ClusterName, namespace, container_details FROM k8s_cluster WHERE ${whereClause}`;
    
    const [rows] = await pool.execute(query, params);
    const namespaceDetails: any[] = [];
    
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
        
        const namespaceInfo = {
          cluster_name: clusterName,
          namespace: namespaceName,
          container_count: containers.length,
          containers: containers.map(container => ({
            name: container.name || 'N/A',
            image: container.image || 'N/A',
            image_pull_policy: container.imagePullPolicy || 'N/A',
            image_info: container.image ? parseImageInfo(container.image) : {}
          }))
        };
        
        namespaceDetails.push(namespaceInfo);
      } catch (error) {
        // 忽略 JSON 解析错误
      }
    });
    
    // 按集群和命名空间排序
    namespaceDetails.sort((a, b) => {
      if (a.cluster_name !== b.cluster_name) {
        return a.cluster_name.localeCompare(b.cluster_name);
      }
      return a.namespace.localeCompare(b.namespace);
    });
    
    return NextResponse.json({
      total_namespaces: namespaceDetails.length,
      namespaces: namespaceDetails
    });
  } catch (error) {
    console.error('Namespace statistics error:', error);
    return NextResponse.json(
      { error: `命名空间统计错误: ${error}` },
      { status: 500 }
    );
  }
}