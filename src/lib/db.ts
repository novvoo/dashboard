import mysql from 'mysql2/promise';

// 数据库连接配置
const DB_CONFIG = {
  host: '10.10.10.10',
  port: 3306,
  user: 'root',
  password: '123456',
  database: 'k8sinfo',
  charset: 'utf8mb4'
};

// 创建数据库连接池
const pool = mysql.createPool({
  ...DB_CONFIG,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default pool;

// 镜像信息解析函数
export function parseImageInfo(image: string) {
  // 默认值
  let registry = "docker.io";
  let repository = image;
  let tag = "latest";
  
  // 解析 tag
  let imageWithoutTag = image;
  if (image.includes(':')) {
    const parts = image.split(':');
    tag = parts[parts.length - 1];
    imageWithoutTag = parts.slice(0, -1).join(':');
  }
  
  // 解析 registry 和 repository
  if (imageWithoutTag.includes('/')) {
    const parts = imageWithoutTag.split('/');
    if (parts[0].includes('.') || parts[0].includes(':')) {  // 包含域名或端口
      registry = parts[0];
      repository = parts.slice(1).join('/');
    } else {
      repository = imageWithoutTag;
    }
  } else {
    repository = imageWithoutTag;
  }
  
  return {
    registry,
    repository,
    tag,
    full_name: image
  };
}