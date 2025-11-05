import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    const query = "SELECT ClusterName, namespace, container_details FROM k8s_cluster WHERE 1=1";
    const [rows] = await pool.execute(query);
    
    const containersData: any[] = [];
    
    (rows as any[]).forEach((row: any) => {
      const clusterName = row.ClusterName || 'N/A';
      const namespaceName = row.namespace || 'N/A';
      const containerDetailsStr = row.container_details;
      
      if (!containerDetailsStr) {
        return;
      }
      
      try {
        const containers = JSON.parse(containerDetailsStr);
        if (Array.isArray(containers) && containers.length > 0) {
          containersData.push({
            cluster_name: clusterName,
            namespace: namespaceName,
            container_count: containers.length
          });
        }
      } catch (error) {
        // 忽略 JSON 解析错误
      }
    });
    
    const totalClusters = new Set(containersData.map(item => item.cluster_name)).size;
    const totalNamespaces = containersData.length;
    const totalContainers = containersData.reduce((sum, item) => sum + item.container_count, 0);
    
    return NextResponse.json({
      total_clusters: totalClusters,
      total_namespaces: totalNamespaces,
      total_containers: totalContainers
    });
  } catch (error) {
    console.error('Statistics error:', error);
    return NextResponse.json(
      { error: `统计数据错误: ${error}` },
      { status: 500 }
    );
  }
}