'use client';

import { useState, useEffect } from 'react';
import { ContainerAPI } from '@/lib/api';
import ClusterHierarchyComponent from '@/components/ClusterHierarchy';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [clusterList, setClusterList] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isClusterModalOpen, setIsClusterModalOpen] = useState(false);
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);

  // 获取集群列表
  const fetchClusterList = async () => {
    try {
      const data = await ContainerAPI.fetchClusters();
      setClusterList(Object.keys(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误');
    }
  };

  // 打开集群管理弹出页面
  const openClusterModal = (clusterName?: string) => {
    setIsClusterModalOpen(true);
    setSelectedCluster(clusterName || null);
    // 不加载任何数据，让 ClusterHierarchy 组件自己处理懒加载
  };

  // 关闭集群管理弹出页面
  const closeClusterModal = () => {
    setIsClusterModalOpen(false);
    setSelectedCluster(null);
  };



  // 初始化数据
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        await fetchClusterList();
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // ESC 键关闭弹出页面
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isClusterModalOpen) {
        closeClusterModal();
      }
    };

    if (isClusterModalOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // 防止页面滚动
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isClusterModalOpen]);





  const renderOverview = () => (
    <div className="space-y-6">
      {/* 集群详情 - 抽屉式菜单预览 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">集群资源管理</h3>
            <p className="text-sm text-gray-500 mt-1">使用抽屉式菜单浏览和管理 Kubernetes 集群资源</p>
          </div>
          <button
            onClick={() => openClusterModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-sm"
          >
            打开完整视图
          </button>
        </div>
        <div className="p-6">
          {clusterList.length === 0 ? (
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">暂无集群数据</h4>
              <p className="text-sm text-gray-500">
                点击上方"打开完整视图"按钮查看详细的集群资源管理界面
              </p>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-medium text-gray-900">集群列表</h4>
                <span className="text-sm text-gray-500">共 {clusterList.length} 个集群</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {clusterList.map((clusterName) => (
                  <div
                    key={clusterName}
                    className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => openClusterModal(clusterName)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-sm">
                          {clusterName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-gray-900 truncate">{clusterName}</h5>
                        <p className="text-xs text-gray-500">点击查看详情</p>
                      </div>
                      <div className="text-gray-400">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-500">
                  点击任意集群或"打开完整视图"按钮查看详细信息
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );



  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="error-message">
          <svg className="w-16 h-16 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">加载失败</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 集群管理全屏页面 */}
      {isClusterModalOpen && (
        <div className="fixed inset-0 z-50 bg-white">
          {/* 浮动关闭按钮 */}
          <button
            onClick={closeClusterModal}
            className="fixed top-4 right-4 z-10 p-2 rounded-full bg-white shadow-lg hover:bg-gray-100 transition-colors duration-200 border border-gray-200"
            title="关闭 (ESC)"
          >
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <ClusterHierarchyComponent clusters={{}} initialExpandedCluster={selectedCluster} />
        </div>
      )}
      {/* 头部 */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">集群管理</h1>
              <p className="mt-1 text-sm text-gray-500">Kubernetes 集群资源管理工具</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => window.location.reload()}
                className="btn-secondary"
              >
                刷新数据
              </button>
            </div>
          </div>
        </div>
      </header>



      {/* 主要内容 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderOverview()}
      </main>
    </div>
  );
}