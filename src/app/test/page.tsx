'use client';

import ClusterHierarchyComponent from '@/components/ClusterHierarchy';
import { mockClusterData } from '@/lib/mockData';

export default function TestPage() {
  return (
    <div className="h-screen bg-gray-50">
      <div className="p-4 bg-white border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">抽屉式菜单测试</h1>
        <p className="text-sm text-gray-500 mt-1">使用模拟数据测试抽屉式菜单功能</p>
      </div>
      <div className="h-full">
        <ClusterHierarchyComponent clusters={mockClusterData} />
      </div>
    </div>
  );
}