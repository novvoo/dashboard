import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clusterName = searchParams.get('cluster');
    
    // 构建查询条件
    const whereConditions: string[] = ["is_deleted = 0 OR is_deleted IS NULL"];
    const params: any[] = [];
    
    if (clusterName) {
      whereConditions.push("ClusterName = ?");
      params.push(clusterName);
    }
    
    const whereClause = whereConditions.join(" AND ");
    
    // 查询完整的集群资源信息
    const query = `
      SELECT 
        ClusterName,
        namespace,
        resource_type,
        name,
        replicas,
        readyReplicas,
        unavailableReplicas,
        container_count,
        container_details,
        init_container_details,
        container_cpu_limits,
        container_memory_limits,
        container_env_vars,
        init_env_vars,
        container_image_pull_policies,
        init_image_pull_policies,
        container_commands,
        init_commands,
        container_args,
        init_args,
        init_container_cpu_limits,
        init_container_memory_limits,
        probe_details,
        init_probe_details,
        node_selectors,
        volumes,
        init_volumes,
        labels,
        annotations,
        update_strategy,
        service_account,
        security_context,
        affinity,
        anti_affinity,
        tolerations,
        host_network,
        dns_policy,
        termination_grace_period,
        restart_policy,
        scheduler_name,
        pod_disruption_budget,
        priority_class_name,
        priority,
        created_at,
        update_time
      FROM k8s_cluster 
      WHERE ${whereClause}
      ORDER BY ClusterName, namespace, resource_type, name
    `;
    
    const [rows] = await pool.execute(query, params);
    
    // 构建分层数据结构
    const clusterHierarchy: Record<string, any> = {};
    
    (rows as any[]).forEach((row: any) => {
      const cluster = row.ClusterName || 'Unknown';
      const namespace = row.namespace || 'default';
      const resourceType = row.resource_type || 'Unknown';
      const resourceName = row.name || 'Unknown';
      
      // 初始化集群
      if (!clusterHierarchy[cluster]) {
        clusterHierarchy[cluster] = {
          clusterName: cluster,
          namespaces: {},
          totalResources: 0,
          totalReplicas: 0,
          totalReadyReplicas: 0,
          totalUnavailableReplicas: 0
        };
      }
      
      // 初始化命名空间
      if (!clusterHierarchy[cluster].namespaces[namespace]) {
        clusterHierarchy[cluster].namespaces[namespace] = {
          namespaceName: namespace,
          resourceTypes: {},
          totalResources: 0,
          totalReplicas: 0,
          totalReadyReplicas: 0,
          totalUnavailableReplicas: 0
        };
      }
      
      // 初始化资源类型
      if (!clusterHierarchy[cluster].namespaces[namespace].resourceTypes[resourceType]) {
        clusterHierarchy[cluster].namespaces[namespace].resourceTypes[resourceType] = {
          resourceType: resourceType,
          applications: [],
          totalReplicas: 0,
          totalReadyReplicas: 0,
          totalUnavailableReplicas: 0
        };
      }
      
      // 解析容器详情
      let containers: any[] = [];
      let initContainers: any[] = [];
      
      try {
        if (row.container_details) {
          containers = JSON.parse(row.container_details);
        }
      } catch (e) {
        // 忽略解析错误
      }
      
      try {
        if (row.init_container_details) {
          initContainers = JSON.parse(row.init_container_details);
        }
      } catch (e) {
        // 忽略解析错误
      }
      
      // 解析其他 JSON 字段
      const parseJsonField = (field: string) => {
        try {
          return field ? JSON.parse(field) : null;
        } catch (e) {
          return field;
        }
      };
      
      // 构建应用详情
      const application = {
        name: resourceName,
        resourceType: resourceType,
        replicas: row.replicas || 0,
        readyReplicas: row.readyReplicas || 0,
        unavailableReplicas: row.unavailableReplicas || 0,
        containerCount: row.container_count || 0,
        containers: containers,
        initContainers: initContainers,
        
        // 资源限制
        containerCpuLimits: parseJsonField(row.container_cpu_limits),
        containerMemoryLimits: parseJsonField(row.container_memory_limits),
        initContainerCpuLimits: parseJsonField(row.init_container_cpu_limits),
        initContainerMemoryLimits: parseJsonField(row.init_container_memory_limits),
        
        // 环境变量
        containerEnvVars: parseJsonField(row.container_env_vars),
        initEnvVars: parseJsonField(row.init_env_vars),
        
        // 镜像拉取策略
        containerImagePullPolicies: parseJsonField(row.container_image_pull_policies),
        initImagePullPolicies: parseJsonField(row.init_image_pull_policies),
        
        // 命令和参数
        containerCommands: parseJsonField(row.container_commands),
        initCommands: parseJsonField(row.init_commands),
        containerArgs: parseJsonField(row.container_args),
        initArgs: parseJsonField(row.init_args),
        
        // 探针
        probeDetails: parseJsonField(row.probe_details),
        initProbeDetails: parseJsonField(row.init_probe_details),
        
        // 调度和配置
        nodeSelectors: parseJsonField(row.node_selectors),
        volumes: parseJsonField(row.volumes),
        initVolumes: parseJsonField(row.init_volumes),
        labels: parseJsonField(row.labels),
        annotations: parseJsonField(row.annotations),
        
        // 策略和配置
        updateStrategy: row.update_strategy,
        serviceAccount: row.service_account,
        securityContext: parseJsonField(row.security_context),
        affinity: row.affinity,
        antiAffinity: row.anti_affinity,
        tolerations: parseJsonField(row.tolerations),
        hostNetwork: row.host_network,
        dnsPolicy: row.dns_policy,
        terminationGracePeriod: row.termination_grace_period,
        restartPolicy: row.restart_policy,
        schedulerName: row.scheduler_name,
        podDisruptionBudget: row.pod_disruption_budget,
        priorityClassName: row.priority_class_name,
        priority: row.priority,
        
        // 时间信息
        createdAt: row.created_at,
        updateTime: row.update_time
      };
      
      // 添加应用到资源类型
      clusterHierarchy[cluster].namespaces[namespace].resourceTypes[resourceType].applications.push(application);
      
      // 更新统计信息
      const replicas = row.replicas || 0;
      const readyReplicas = row.readyReplicas || 0;
      const unavailableReplicas = row.unavailableReplicas || 0;
      
      // 资源类型级别统计
      clusterHierarchy[cluster].namespaces[namespace].resourceTypes[resourceType].totalReplicas += replicas;
      clusterHierarchy[cluster].namespaces[namespace].resourceTypes[resourceType].totalReadyReplicas += readyReplicas;
      clusterHierarchy[cluster].namespaces[namespace].resourceTypes[resourceType].totalUnavailableReplicas += unavailableReplicas;
      
      // 命名空间级别统计
      clusterHierarchy[cluster].namespaces[namespace].totalResources += 1;
      clusterHierarchy[cluster].namespaces[namespace].totalReplicas += replicas;
      clusterHierarchy[cluster].namespaces[namespace].totalReadyReplicas += readyReplicas;
      clusterHierarchy[cluster].namespaces[namespace].totalUnavailableReplicas += unavailableReplicas;
      
      // 集群级别统计
      clusterHierarchy[cluster].totalResources += 1;
      clusterHierarchy[cluster].totalReplicas += replicas;
      clusterHierarchy[cluster].totalReadyReplicas += readyReplicas;
      clusterHierarchy[cluster].totalUnavailableReplicas += unavailableReplicas;
    });
    
    return NextResponse.json(clusterHierarchy);
  } catch (error) {
    console.error('Cluster details error:', error);
    return NextResponse.json(
      { error: `集群详情查询错误: ${error}` },
      { status: 500 }
    );
  }
}