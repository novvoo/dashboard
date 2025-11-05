import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    // 查询集群基本信息
    const query = `
      SELECT 
        ClusterName,
        COUNT(DISTINCT namespace) as namespaces,
        COUNT(*) as containers
      FROM k8s_cluster 
      WHERE is_deleted = 0 OR is_deleted IS NULL
      GROUP BY ClusterName
      ORDER BY ClusterName
    `;
    
    const [rows] = await pool.execute(query);
    
    // 构建集群信息结构
    const clusters: Record<string, any> = {};
    
    (rows as any[]).forEach((row: any) => {
      const clusterName = row.ClusterName || 'Unknown';
      
      clusters[clusterName] = {
        namespaces: row.namespaces || 0,
        containers: row.containers || 0,
        namespaces_list: [] // 这里可以后续扩展添加命名空间列表
      };
    });
    
    return NextResponse.json(clusters);
  } catch (error) {
    console.error('Clusters list error:', error);
    return NextResponse.json(
      { error: `集群列表查询错误: ${error}` },
      { status: 500 }
    );
  }
}