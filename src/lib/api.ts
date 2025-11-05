// API 客户端，用于调用 Next.js API Routes

export interface ContainerStats {
  total_clusters: number;
  total_namespaces: number;
  total_containers: number;
}



export interface ImageInfo {
  registry: string;
  repository: string;
  tag: string;
  full_name: string;
}

export interface ImageData {
  usage_count: number;
  locations: Array<{
    cluster: string;
    namespace: string;
    container_name: string;
  }>;
  image_info: ImageInfo;
}

export interface PopularImage {
  image: string;
  usage_count: number;
  locations_count: number;
  image_info: ImageInfo;
  sample_locations: Array<{
    cluster: string;
    namespace: string;
    container_name: string;
  }>;
}

export interface ContainerDetail {
  name: string;
  image: string;
  image_pull_policy: string;
  image_info: ImageInfo;
}

export interface NamespaceDetail {
  cluster_name: string;
  namespace: string;
  container_count: number;
  containers: ContainerDetail[];
}

// 新的分层数据结构
export interface ApplicationDetail {
  name: string;
  resourceType: string;
  replicas: number;
  readyReplicas: number;
  unavailableReplicas: number;
  containerCount: number;
  containers: any[];
  initContainers: any[];
  containerCpuLimits: any;
  containerMemoryLimits: any;
  initContainerCpuLimits: any;
  initContainerMemoryLimits: any;
  containerEnvVars: any;
  initEnvVars: any;
  containerImagePullPolicies: any;
  initImagePullPolicies: any;
  containerCommands: any;
  initCommands: any;
  containerArgs: any;
  initArgs: any;
  probeDetails: any;
  initProbeDetails: any;
  nodeSelectors: any;
  volumes: any;
  initVolumes: any;
  labels: any;
  annotations: any;
  updateStrategy: string;
  serviceAccount: string;
  securityContext: any;
  affinity: string;
  antiAffinity: string;
  tolerations: any;
  hostNetwork: string;
  dnsPolicy: string;
  terminationGracePeriod: string;
  restartPolicy: string;
  schedulerName: string;
  podDisruptionBudget: string;
  priorityClassName: string;
  priority: string;
  createdAt: string;
  updateTime: string;
}

export interface ResourceTypeDetail {
  resourceType: string;
  applications: ApplicationDetail[];
  totalReplicas: number;
  totalReadyReplicas: number;
  totalUnavailableReplicas: number;
}

export interface NamespaceHierarchy {
  namespaceName: string;
  resourceTypes: Record<string, ResourceTypeDetail>;
  totalResources: number;
  totalReplicas: number;
  totalReadyReplicas: number;
  totalUnavailableReplicas: number;
}

export interface ClusterHierarchy {
  clusterName: string;
  namespaces: Record<string, NamespaceHierarchy>;
  totalResources: number;
  totalReplicas: number;
  totalReadyReplicas: number;
  totalUnavailableReplicas: number;
}

export interface ClusterInfo {
  namespaces: number;
  containers: number;
  namespaces_list: Array<{
    namespace: string;
    container_count: number;
  }>;
}





export class ContainerAPI {
  private static baseURL = '/api';

  private static async fetchJSON(url: string) {
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }
    return response.json();
  }

  // 获取基础统计信息
  static async fetchStats(): Promise<ContainerStats> {
    return this.fetchJSON(`${this.baseURL}/containers/stats`);
  }



  // 获取热门镜像
  static async fetchPopularImages(limit: number = 10): Promise<{
    limit: number;
    total_unique_images: number;
    popular_images: PopularImage[];
  }> {
    return this.fetchJSON(`${this.baseURL}/images/popular?limit=${limit}`);
  }

  // 搜索镜像
  static async fetchImages(search?: string, registry?: string, tag?: string): Promise<{
    total_unique_images: number;
    images: Record<string, ImageData>;
  }> {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (registry) params.append('registry', registry);
    if (tag) params.append('tag', tag);
    
    const queryString = params.toString();
    const url = `${this.baseURL}/images${queryString ? `?${queryString}` : ''}`;
    return this.fetchJSON(url);
  }



  // 获取镜像详情
  static async fetchImageDetails(imageName: string): Promise<{
    image: string;
    image_info: ImageInfo;
    usage_summary: {
      total_usage: number;
      cluster_count: number;
      namespace_count: number;
    };
    cluster_usage: Record<string, number>;
    namespace_usage: Record<string, number>;
    all_locations: Array<{
      cluster: string;
      namespace: string;
      container_name: string;
    }>;
  }> {
    return this.fetchJSON(`${this.baseURL}/images/${encodeURIComponent(imageName)}`);
  }

  // 获取 Registry 列表
  static async fetchRegistries(): Promise<{
    total_registries: number;
    registries: Record<string, {
      image_count: number;
      usage_count: number;
    }>;
  }> {
    return this.fetchJSON(`${this.baseURL}/registries`);
  }

  // 获取摘要信息
  static async fetchSummary(): Promise<{
    summary: {
      total_clusters: number;
      total_namespaces: number;
      total_containers: number;
    };
    cluster_breakdown: Record<string, {
      namespaces: number;
      containers: number;
    }>;
  }> {
    return this.fetchJSON(`${this.baseURL}/containers/summary`);
  }

  // 获取集群信息
  static async fetchClusters(): Promise<Record<string, ClusterInfo>> {
    return this.fetchJSON(`${this.baseURL}/containers/clusters`);
  }

  // 获取集群详细分层信息
  static async fetchClusterDetails(cluster?: string): Promise<Record<string, ClusterHierarchy>> {
    const params = new URLSearchParams();
    if (cluster) params.append('cluster', cluster);
    
    const queryString = params.toString();
    const url = `${this.baseURL}/containers/clusters/details${queryString ? `?${queryString}` : ''}`;
    return this.fetchJSON(url);
  }

  // 获取命名空间详情
  static async fetchNamespaces(cluster?: string, includeSystem: boolean = false): Promise<{
    total_namespaces: number;
    namespaces: NamespaceDetail[];
  }> {
    const params = new URLSearchParams();
    if (cluster) params.append('cluster', cluster);
    if (includeSystem) params.append('include_system', 'true');
    
    const queryString = params.toString();
    const url = `${this.baseURL}/containers/namespaces${queryString ? `?${queryString}` : ''}`;
    return this.fetchJSON(url);
  }

  // 获取所有容器信息
  static async fetchContainers(cluster?: string, namespace?: string, includeSystem: boolean = false): Promise<Array<{
    cluster_name: string;
    namespace: string;
    containers: Array<{
      name: string;
      image: string;
      imagePullPolicy?: string;
      image_info: ImageInfo;
    }>;
    container_count: number;
  }>> {
    const params = new URLSearchParams();
    if (cluster) params.append('cluster', cluster);
    if (namespace) params.append('namespace', namespace);
    if (includeSystem) params.append('include_system', 'true');
    
    const queryString = params.toString();
    const url = `${this.baseURL}/containers${queryString ? `?${queryString}` : ''}`;
    return this.fetchJSON(url);
  }





}