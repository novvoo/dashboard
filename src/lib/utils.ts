// 工具函数

/**
 * 生成唯一的 React key
 * @param prefix 前缀
 * @param values 用于生成 key 的值数组
 * @param fallbackIndex 备用索引
 * @returns 唯一的 key 字符串
 */
export function generateUniqueKey(prefix: string, values: (string | number)[], fallbackIndex?: number): string {
  const cleanValues = values
    .filter(v => v !== null && v !== undefined && v !== '')
    .map(v => String(v).replace(/[^a-zA-Z0-9-_]/g, '-'));
  
  if (cleanValues.length === 0 && fallbackIndex !== undefined) {
    return `${prefix}-${fallbackIndex}`;
  }
  
  return `${prefix}-${cleanValues.join('-')}`;
}

/**
 * 格式化日期时间
 * @param dateString 日期字符串
 * @returns 格式化后的日期时间字符串
 */
export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) return 'N/A';
  
  try {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return dateString;
  }
}

/**
 * 格式化字节大小
 * @param bytes 字节数
 * @returns 格式化后的大小字符串
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 解析 Kubernetes 资源限制字符串
 * @param limitStr 资源限制字符串 (如 "100m", "512Mi")
 * @returns 解析后的数值和单位
 */
export function parseResourceLimit(limitStr: string): { value: number; unit: string; displayValue: string } {
  if (!limitStr) return { value: 0, unit: '', displayValue: 'N/A' };
  
  const match = limitStr.match(/^(\d+(?:\.\d+)?)(.*)?$/);
  if (!match) return { value: 0, unit: '', displayValue: limitStr };
  
  const value = parseFloat(match[1]);
  const unit = match[2] || '';
  
  return {
    value,
    unit,
    displayValue: limitStr
  };
}

/**
 * 截断长文本
 * @param text 原始文本
 * @param maxLength 最大长度
 * @returns 截断后的文本
 */
export function truncateText(text: string, maxLength: number = 50): string {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * 获取资源状态颜色类
 * @param readyReplicas 就绪副本数
 * @param totalReplicas 总副本数
 * @returns CSS 类名
 */
export function getResourceStatusClass(readyReplicas?: number, totalReplicas?: number): string {
  if (readyReplicas === undefined || totalReplicas === undefined) {
    return 'status-unknown';
  }
  
  if (readyReplicas === totalReplicas && totalReplicas > 0) {
    return 'status-healthy';
  } else if (readyReplicas > 0) {
    return 'status-warning';
  } else {
    return 'status-error';
  }
}

/**
 * 深度合并对象
 * @param target 目标对象
 * @param sources 源对象数组
 * @returns 合并后的对象
 */
export function deepMerge(target: any, ...sources: any[]): any {
  if (!sources.length) return target;
  const source = sources.shift();

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (isObject(source[key])) {
        if (!target[key]) {
          target[key] = {};
        }
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  }

  return deepMerge(target, ...sources);
}

function isObject(item: any): boolean {
  return item && typeof item === 'object' && !Array.isArray(item);
}