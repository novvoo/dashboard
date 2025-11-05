// 显示优化工具函数

export const formatImageName = (imageName: string): string => {
  if (!imageName) return 'N/A';
  
  // 如果镜像名太长，进行智能截断
  if (imageName.length > 60) {
    const parts = imageName.split('/');
    if (parts.length > 2) {
      // 保留 registry 和最后的 image:tag
      const registry = parts[0];
      const imageTag = parts[parts.length - 1];
      const middle = parts.slice(1, -1).join('/');
      if (middle.length > 20) {
        return `${registry}/.../${imageTag}`;
      }
    }
  }
  return imageName;
};

export const parseImageInfo = (imageName: string) => {
  if (!imageName) return { registry: 'N/A', repository: 'N/A', tag: 'N/A' };
  
  const parts = imageName.split('/');
  const lastPart = parts[parts.length - 1];
  const [repository, tag] = lastPart.split(':');
  
  return {
    registry: parts.length > 1 ? parts[0] : 'docker.io',
    repository: repository || 'N/A',
    tag: tag || 'latest'
  };
};

export const formatArrayField = (field: any, maxItems: number = 3): { items: string[], hasMore: boolean } => {
  if (!field) return { items: [], hasMore: false };
  
  let items: string[] = [];
  
  if (Array.isArray(field)) {
    items = field.map(item => 
      typeof item === 'object' ? JSON.stringify(item) : String(item)
    );
  } else if (typeof field === 'string') {
    try {
      const parsed = JSON.parse(field);
      if (Array.isArray(parsed)) {
        items = parsed.map(item => 
          typeof item === 'object' ? JSON.stringify(item) : String(item)
        );
      } else {
        items = [field];
      }
    } catch {
      items = [field];
    }
  } else if (typeof field === 'object') {
    items = Object.entries(field).map(([key, value]) => `${key}: ${value}`);
  }

  return {
    items: items.slice(0, maxItems),
    hasMore: items.length > maxItems
  };
};

export const formatResourceValue = (value: any): string => {
  if (!value) return 'N/A';
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
};

export const getContainerStatusIcon = (container: any): string => {
  if (container.state?.running) return '🟢';
  if (container.state?.waiting) return '🟡';
  if (container.state?.terminated) return '🔴';
  return '📦';
};

export const formatBytes = (bytes: string | number): string => {
  if (!bytes) return 'N/A';
  
  const numBytes = typeof bytes === 'string' ? parseInt(bytes) : bytes;
  if (isNaN(numBytes)) return String(bytes);
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = numBytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

export const formatCpuValue = (cpu: string | number): string => {
  if (!cpu) return 'N/A';
  
  const cpuStr = String(cpu);
  if (cpuStr.endsWith('m')) {
    const milliCpu = parseInt(cpuStr.slice(0, -1));
    if (milliCpu >= 1000) {
      return `${(milliCpu / 1000).toFixed(1)} CPU`;
    }
    return `${milliCpu}m CPU`;
  }
  
  return `${cpu} CPU`;
};

export const truncateText = (text: string, maxLength: number = 50): string => {
  if (!text || text.length <= maxLength) return text;
  return `${text.substring(0, maxLength - 3)}...`;
};

export const getResourceTypeIcon = (resourceType: string): string => {
  const icons: Record<string, string> = {
    'Deployment': '🚀',
    'Service': '🌐',
    'Pod': '📦',
    'ConfigMap': '⚙️',
    'Secret': '🔐',
    'Ingress': '🌍',
    'StatefulSet': '💾',
    'DaemonSet': '👥',
    'Job': '⚡',
    'CronJob': '⏰',
    'PersistentVolume': '💿',
    'PersistentVolumeClaim': '📀',
    'ServiceAccount': '👤',
    'Role': '🔑',
    'RoleBinding': '🔗',
    'ClusterRole': '🗝️',
    'ClusterRoleBinding': '🔒',
    'NetworkPolicy': '🛡️',
    'HorizontalPodAutoscaler': '📈',
    'VerticalPodAutoscaler': '📊'
  };
  
  return icons[resourceType] || '📋';
};

export const formatTimestamp = (timestamp: string | Date): string => {
  if (!timestamp) return 'N/A';
  
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Invalid Date';
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMinutes < 1) return '刚刚';
  if (diffMinutes < 60) return `${diffMinutes}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;
  
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};