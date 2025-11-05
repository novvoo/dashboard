'use client';

import { useState, useEffect } from 'react';
import { ClusterHierarchy, NamespaceHierarchy, ResourceTypeDetail, ApplicationDetail, ContainerAPI } from '@/lib/api';

interface ClusterHierarchyProps {
  clusters: Record<string, ClusterHierarchy>;
  initialExpandedCluster?: string | null;
}

export default function ClusterHierarchyComponent({ clusters: initialClusters, initialExpandedCluster }: ClusterHierarchyProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(true);
  const [expandedClusters, setExpandedClusters] = useState<Set<string>>(new Set());
  const [expandedNamespaces, setExpandedNamespaces] = useState<Set<string>>(new Set());
  const [expandedResourceTypes, setExpandedResourceTypes] = useState<Set<string>>(new Set());
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null);

  // 懒加载相关状态
  const [clusters, setClusters] = useState<Record<string, ClusterHierarchy>>({});
  const [loadingClusters, setLoadingClusters] = useState<Set<string>>(new Set());
  const [loadedClusters, setLoadedClusters] = useState<Set<string>>(new Set());
  const [loadingClusterList, setLoadingClusterList] = useState<boolean>(true);
  const [initialExpansionHandled, setInitialExpansionHandled] = useState<boolean>(false);

  // 获取集群列表
  const fetchClusterList = async () => {
    try {
      const data = await ContainerAPI.fetchClusters();
      // 将集群信息转换为 ClusterHierarchy 格式，但不包含详细数据
      const clusterList: Record<string, ClusterHierarchy> = {};
      Object.entries(data).forEach(([clusterName]) => {
        clusterList[clusterName] = {
          clusterName,
          namespaces: {}, // 空的，等待懒加载
          totalResources: 0,
          totalReplicas: 0,
          totalReadyReplicas: 0,
          totalUnavailableReplicas: 0
        };
      });
      setClusters(clusterList);
    } catch (error) {
      console.error('Failed to load cluster list:', error);
    } finally {
      setLoadingClusterList(false);
    }
  };

  // 初始化时获取集群列表
  useEffect(() => {
    fetchClusterList();
  }, []);

  // 处理初始展开的集群
  useEffect(() => {
    if (initialExpandedCluster &&
      Object.keys(clusters).length > 0 &&
      !loadingClusterList &&
      !initialExpansionHandled) {
      // 确保集群存在于列表中
      if (clusters[initialExpandedCluster]) {
        // 直接设置展开状态并加载数据，而不是调用 toggleCluster
        setExpandedClusters(prev => new Set(prev).add(initialExpandedCluster));
        loadClusterData(initialExpandedCluster);
        setInitialExpansionHandled(true);
      }
    }
  }, [initialExpandedCluster, clusters, loadingClusterList, initialExpansionHandled]);

  // 当 initialExpandedCluster 改变时，重置处理状态
  useEffect(() => {
    setInitialExpansionHandled(false);
  }, [initialExpandedCluster]);

  const toggleDrawer = () => {
    setIsDrawerOpen(!isDrawerOpen);
  };

  // 懒加载集群数据
  const loadClusterData = async (clusterName: string) => {
    if (loadedClusters.has(clusterName) || loadingClusters.has(clusterName)) {
      return;
    }

    setLoadingClusters(prev => new Set(prev).add(clusterName));

    try {
      const clusterData = await ContainerAPI.fetchClusterDetails(clusterName);
      setClusters(prev => ({ ...prev, ...clusterData }));
      setLoadedClusters(prev => new Set(prev).add(clusterName));
    } catch (error) {
      console.error(`Failed to load cluster data for ${clusterName}:`, error);
    } finally {
      setLoadingClusters(prev => {
        const newSet = new Set(prev);
        newSet.delete(clusterName);
        return newSet;
      });
    }
  };

  const toggleCluster = async (clusterName: string) => {
    const newExpanded = new Set(expandedClusters);
    if (newExpanded.has(clusterName)) {
      newExpanded.delete(clusterName);
    } else {
      newExpanded.add(clusterName);
      // 懒加载集群数据
      await loadClusterData(clusterName);
    }
    setExpandedClusters(newExpanded);
  };

  const toggleNamespace = (clusterName: string, namespaceName: string) => {
    const key = `${clusterName}-${namespaceName}`;
    const newExpanded = new Set(expandedNamespaces);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedNamespaces(newExpanded);
  };

  const toggleResourceType = (clusterName: string, namespaceName: string, resourceType: string) => {
    const key = `${clusterName}-${namespaceName}-${resourceType}`;
    const newExpanded = new Set(expandedResourceTypes);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedResourceTypes(newExpanded);
  };

  const selectApplication = (clusterName: string, namespaceName: string, resourceType: string, appName: string) => {
    const key = `${clusterName}|${namespaceName}|${resourceType}|${appName}`;
    setSelectedApplication(key);
  };

  // 键盘快捷键支持
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // ESC 键关闭抽屉
      if (event.key === 'Escape' && isDrawerOpen) {
        event.preventDefault();
        setIsDrawerOpen(false);
      }

      // Ctrl/Cmd + B 切换抽屉
      if (event.key === 'b' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        toggleDrawer();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen]);

  // 获取选中应用的详细信息
  const getSelectedApplicationDetail = () => {
    if (!selectedApplication) return null;

    const [clusterName, namespaceName, resourceType, appName] = selectedApplication.split('|');
    const cluster = clusters[clusterName];
    if (!cluster) return null;

    const namespace = cluster.namespaces[namespaceName];
    if (!namespace) return null;

    const resourceTypeDetail = namespace.resourceTypes[resourceType];
    if (!resourceTypeDetail) return null;

    const app = resourceTypeDetail.applications.find(a => a.name === appName);
    return app ? { app, clusterName, namespaceName, resourceType } : null;
  };

  // 渲染抽屉中的应用项
  const renderDrawerApplicationItem = (app: ApplicationDetail, clusterName: string, namespaceName: string, resourceType: string) => {
    const appKey = `${clusterName}|${namespaceName}|${resourceType}|${app.name}`;
    const isSelected = selectedApplication === appKey;

    return (
      <div
        key={appKey}
        className={`drawer-app-item cursor-pointer p-2 rounded-md transition-colors duration-200 ${isSelected
          ? 'bg-blue-100 border-l-4 border-blue-500 text-blue-900'
          : 'hover:bg-gray-100 text-gray-700'
          }`}
        onClick={() => selectApplication(clusterName, namespaceName, resourceType, app.name)}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{app.name}</div>
            <div className="text-xs text-gray-500 flex items-center gap-2">
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                {app.resourceType}
              </span>
              <span>{app.readyReplicas}/{app.replicas}</span>
            </div>
          </div>
          {app.unavailableReplicas > 0 && (
            <div className="w-2 h-2 bg-red-400 rounded-full"></div>
          )}
        </div>
      </div>
    );
  };

  // 渲染抽屉中的资源类型
  const renderDrawerResourceType = (resourceTypeDetail: ResourceTypeDetail, clusterName: string, namespaceName: string) => {
    const resourceKey = `${clusterName}-${namespaceName}-${resourceTypeDetail.resourceType}`;
    const isExpanded = expandedResourceTypes.has(resourceKey);

    return (
      <div key={resourceKey} className="drawer-resource-type">
        <div
          className="drawer-resource-header flex items-center justify-between p-2 hover:bg-gray-50 cursor-pointer rounded-md"
          onClick={() => toggleResourceType(clusterName, namespaceName, resourceTypeDetail.resourceType)}
        >
          <div className="flex items-center gap-2">
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-sm font-medium text-gray-700">{resourceTypeDetail.resourceType}</span>
          </div>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {resourceTypeDetail.applications.length}
          </span>
        </div>

        {isExpanded && (
          <div className="drawer-resource-apps ml-6 space-y-1">
            {resourceTypeDetail.applications.map((app) =>
              renderDrawerApplicationItem(app, clusterName, namespaceName, resourceTypeDetail.resourceType)
            )}
          </div>
        )}
      </div>
    );
  };

  // 渲染抽屉中的命名空间
  const renderDrawerNamespace = (namespaceDetail: NamespaceHierarchy, clusterName: string) => {
    const namespaceKey = `${clusterName}-${namespaceDetail.namespaceName}`;
    const isExpanded = expandedNamespaces.has(namespaceKey);

    return (
      <div key={namespaceKey} className="drawer-namespace">
        <div
          className="drawer-namespace-header flex items-center justify-between p-2 hover:bg-gray-50 cursor-pointer rounded-md"
          onClick={() => toggleNamespace(clusterName, namespaceDetail.namespaceName)}
        >
          <div className="flex items-center gap-2">
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-sm font-medium text-gray-800">{namespaceDetail.namespaceName}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {namespaceDetail.totalResources}
            </span>
            {namespaceDetail.totalUnavailableReplicas > 0 && (
              <div className="w-2 h-2 bg-red-400 rounded-full"></div>
            )}
          </div>
        </div>

        {isExpanded && (
          <div className="drawer-namespace-resources ml-6 space-y-2">
            {Object.values(namespaceDetail.resourceTypes).map((resourceType) =>
              renderDrawerResourceType(resourceType, clusterName, namespaceDetail.namespaceName)
            )}
          </div>
        )}
      </div>
    );
  };

  // 渲染抽屉中的集群
  const renderDrawerCluster = (clusterDetail: ClusterHierarchy) => {
    const isExpanded = expandedClusters.has(clusterDetail.clusterName);
    const isLoading = loadingClusters.has(clusterDetail.clusterName);
    const isLoaded = loadedClusters.has(clusterDetail.clusterName);

    return (
      <div key={clusterDetail.clusterName} className="drawer-cluster mb-4">
        <div
          className="drawer-cluster-header flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer rounded-md border-b border-gray-200"
          onClick={() => toggleCluster(clusterDetail.clusterName)}
        >
          <div className="flex items-center gap-2">
            {isLoading ? (
              <div className="w-4 h-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
            ) : (
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            )}
            <span className="text-base font-semibold text-gray-900">{clusterDetail.clusterName}</span>
            {!isLoaded && !isLoading && (
              <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                点击加载
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {clusterDetail.namespaces ? Object.keys(clusterDetail.namespaces).length : '?'} NS
            </span>
            {clusterDetail.totalUnavailableReplicas > 0 && (
              <div className="w-2 h-2 bg-red-400 rounded-full"></div>
            )}
          </div>
        </div>

        {isExpanded && (
          <div className="drawer-cluster-namespaces ml-4 mt-2 space-y-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-xs text-gray-500">加载集群数据中...</p>
                </div>
              </div>
            ) : clusterDetail.namespaces ? (
              Object.values(clusterDetail.namespaces).map((namespace) =>
                renderDrawerNamespace(namespace, clusterDetail.clusterName)
              )
            ) : (
              <div className="text-center py-4">
                <p className="text-xs text-gray-500">点击集群名称加载数据</p>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // 智能显示数组和对象的函数
  const renderSmartField = (field: any, fieldType: string = 'default', maxItems: number = 5) => {
    if (!field) return <span className="text-gray-400 text-xs">无</span>;

    // 如果是字符串，直接显示
    if (typeof field === 'string') {
      return <span className="json-string-value">{field}</span>;
    }

    // 如果是数字或布尔值
    if (typeof field === 'number') {
      return <span className="json-number-value">{field}</span>;
    }
    if (typeof field === 'boolean') {
      return <span className="json-boolean-value">{field.toString()}</span>;
    }

    // 如果是数组
    if (Array.isArray(field)) {
      if (field.length === 0) {
        return <span className="text-gray-400 text-xs">空数组</span>;
      }

      const displayItems = field.slice(0, maxItems);
      const hasMore = field.length > maxItems;

      return (
        <div className={`json-array-display ${fieldType}-display`}>
          <div className="json-array-items">
            {displayItems.map((item, idx) => (
              <span key={idx} className="json-array-item">
                {typeof item === 'object' ? JSON.stringify(item) : String(item)}
              </span>
            ))}
            {hasMore && (
              <span className="array-more">
                +{field.length - maxItems} 更多...
              </span>
            )}
          </div>
        </div>
      );
    }

    // 如果是对象
    if (typeof field === 'object') {
      const entries = Object.entries(field);
      if (entries.length === 0) {
        return <span className="text-gray-400 text-xs">空对象</span>;
      }

      const displayEntries = entries.slice(0, maxItems);
      const hasMore = entries.length > maxItems;

      return (
        <div className={`json-object-display ${fieldType}-display`}>
          {displayEntries.map(([key, value]) => (
            <div key={key} className="json-key-value">
              <span className="json-key">{key}:</span>
              <span className="json-value">
                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
              </span>
            </div>
          ))}
          {hasMore && (
            <div className="json-key-value">
              <span className="text-gray-500 text-xs">+{entries.length - maxItems} 更多字段...</span>
            </div>
          )}
        </div>
      );
    }

    return <span className="text-gray-600 text-xs">{String(field)}</span>;
  };

  // 渲染应用详情面板
  const renderApplicationDetails = () => {
    const selectedAppDetail = getSelectedApplicationDetail();
    if (!selectedAppDetail) {
      return (
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-lg font-medium">选择一个应用</p>
            <p className="text-sm">从左侧菜单中选择应用以查看详细信息</p>
          </div>
        </div>
      );
    }

    const { app, clusterName, namespaceName, resourceType } = selectedAppDetail;

    return (
      <div className="h-full overflow-y-auto bg-gray-50">
        {/* 应用头部信息 */}
        <div className="bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{app.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {clusterName}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {namespaceName}
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  {resourceType}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">副本状态</div>
              <div className="text-lg font-semibold">
                <span className="text-green-600">{app.readyReplicas}</span>
                <span className="text-gray-400">/</span>
                <span className="text-gray-900">{app.replicas}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 应用详细信息 */}
        <div className="p-6 space-y-6 pb-12">
          {/* 容器信息 */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">容器信息</h3>

            {/* 主容器 */}
            {app.containers && app.containers.length > 0 && (
              <div className="mb-6">
                <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center gap-2">
                  <span className="text-lg">📦</span>
                  主容器 ({app.containers.length})
                </h4>
                <div className="space-y-3">
                  {app.containers.map((container, idx) => (
                    <div key={idx} className="border border-gray-100 rounded-lg p-4 bg-blue-50">
                      <div className="flex items-center gap-2 mb-2">
                        <h5 className="font-medium text-gray-900">{container.name || `容器-${idx + 1}`}</h5>
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          主容器
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 font-mono bg-white p-2 rounded border">
                        {container.image}
                      </div>
                      {container.imagePullPolicy && (
                        <div className="mt-2">
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                            {container.imagePullPolicy}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Init 容器 */}
            {app.initContainers && app.initContainers.length > 0 && (
              <div className="mb-6">
                <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center gap-2">
                  <span className="text-lg">🔧</span>
                  Init 容器 ({app.initContainers.length})
                </h4>
                <div className="space-y-3">
                  {app.initContainers.map((container, idx) => (
                    <div key={idx} className="border border-gray-100 rounded-lg p-4 bg-orange-50">
                      <div className="flex items-center gap-2 mb-2">
                        <h5 className="font-medium text-gray-900">{container.name || `Init容器-${idx + 1}`}</h5>
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-orange-100 text-orange-800">
                          Init容器
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 font-mono bg-white p-2 rounded border">
                        {container.image}
                      </div>
                      {container.imagePullPolicy && (
                        <div className="mt-2">
                          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                            {container.imagePullPolicy}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 无容器信息 */}
            {(!app.containers || app.containers.length === 0) && (!app.initContainers || app.initContainers.length === 0) && (
              <p className="text-gray-500">无容器信息</p>
            )}
          </div>

          {/* 资源配置 */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">资源配置</h3>

            {/* 主容器资源 */}
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center gap-2">
                <span className="text-sm">📦</span>
                主容器资源
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {app.containerCpuLimits && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CPU 限制</label>
                    <div className="text-sm text-gray-900">{renderSmartField(app.containerCpuLimits)}</div>
                  </div>
                )}
                {app.containerMemoryLimits && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">内存限制</label>
                    <div className="text-sm text-gray-900">{renderSmartField(app.containerMemoryLimits)}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Init 容器资源 */}
            {(app.initContainerCpuLimits || app.initContainerMemoryLimits) && (
              <div className="mb-6">
                <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center gap-2">
                  <span className="text-sm">🔧</span>
                  Init 容器资源
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {app.initContainerCpuLimits && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Init CPU 限制</label>
                      <div className="text-sm text-gray-900">{renderSmartField(app.initContainerCpuLimits)}</div>
                    </div>
                  )}
                  {app.initContainerMemoryLimits && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Init 内存限制</label>
                      <div className="text-sm text-gray-900">{renderSmartField(app.initContainerMemoryLimits)}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 其他配置 */}
            <div>
              <h4 className="text-md font-medium text-gray-800 mb-3">其他配置</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {app.updateStrategy && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">更新策略</label>
                    <div className="text-sm text-gray-900">{app.updateStrategy}</div>
                  </div>
                )}
                {app.restartPolicy && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">重启策略</label>
                    <div className="text-sm text-gray-900">{app.restartPolicy}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 环境变量 */}
          {((app.containerEnvVars && Object.keys(app.containerEnvVars).length > 0) ||
            (app.initEnvVars && Object.keys(app.initEnvVars).length > 0)) && (
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">环境变量</h3>

                {/* 主容器环境变量 */}
                {app.containerEnvVars && Object.keys(app.containerEnvVars).length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-md font-medium text-gray-800 mb-2 flex items-center gap-2">
                      <span className="text-sm">📦</span>
                      主容器环境变量
                    </h4>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      {renderSmartField(app.containerEnvVars, 'env-vars', 10)}
                    </div>
                  </div>
                )}

                {/* Init 容器环境变量 */}
                {app.initEnvVars && Object.keys(app.initEnvVars).length > 0 && (
                  <div>
                    <h4 className="text-md font-medium text-gray-800 mb-2 flex items-center gap-2">
                      <span className="text-sm">🔧</span>
                      Init 容器环境变量
                    </h4>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      {renderSmartField(app.initEnvVars, 'env-vars', 10)}
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* 标签和注解 */}
          {((app.labels && Object.keys(app.labels).length > 0) || (app.annotations && Object.keys(app.annotations).length > 0)) && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">元数据</h3>
              <div className="space-y-4">
                {app.labels && Object.keys(app.labels).length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">标签</label>
                    <div>{renderSmartField(app.labels, 'labels', 10)}</div>
                  </div>
                )}
                {app.annotations && Object.keys(app.annotations).length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">注解</label>
                    <div>{renderSmartField(app.annotations, 'annotations', 5)}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 时间信息 */}
          {(app.createdAt || app.updateTime) && (
            <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">时间信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {app.createdAt && (
                  <div className="min-w-0">
                    <label className="block text-sm font-medium text-gray-700 mb-1">创建时间</label>
                    <div className="text-sm text-gray-900 break-words">{new Date(app.createdAt).toLocaleString()}</div>
                  </div>
                )}
                {app.updateTime && (
                  <div className="min-w-0">
                    <label className="block text-sm font-medium text-gray-700 mb-1">更新时间</label>
                    <div className="text-sm text-gray-900 break-words">{new Date(app.updateTime).toLocaleString()}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* 抽屉菜单 */}
      <div className={`bg-white border-r border-gray-200 transition-all duration-300 ${isDrawerOpen ? 'w-80' : 'w-12'} flex flex-col`}>
        {/* 抽屉头部 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          {isDrawerOpen && (
            <h2 className="text-lg font-semibold text-gray-900">集群资源</h2>
          )}
          <button
            onClick={toggleDrawer}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors duration-200"
            title={isDrawerOpen ? "收起菜单 (Ctrl+B)" : "展开菜单 (Ctrl+B)"}
          >
            <svg
              className={`w-5 h-5 transition-transform duration-200 ${isDrawerOpen ? '' : 'rotate-180'}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
        </div>

        {/* 抽屉内容 */}
        <div className="flex-1 overflow-y-auto">
          {isDrawerOpen ? (
            <div className="p-4">
              {loadingClusterList ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-sm text-gray-500">加载集群列表中...</p>
                </div>
              ) : Object.keys(clusters).length === 0 ? (
                <div className="text-center py-8">
                  <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <p className="text-sm text-gray-500">暂无集群数据</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.values(clusters).map((cluster) => renderDrawerCluster(cluster))}
                </div>
              )}
            </div>
          ) : (
            <div className="p-2">
              {/* 收起状态下的简化图标 */}
              <div className="space-y-2">
                {loadingClusterList ? (
                  <div className="w-8 h-8 bg-gray-100 rounded-md flex items-center justify-center">
                    <div className="w-4 h-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
                  </div>
                ) : (
                  Object.values(clusters).map((cluster) => (
                    <div
                      key={cluster.clusterName}
                      className="w-8 h-8 bg-gray-100 rounded-md flex items-center justify-center cursor-pointer hover:bg-gray-200"
                      title={cluster.clusterName}
                      onClick={async () => {
                        setIsDrawerOpen(true);
                        await toggleCluster(cluster.clusterName);
                      }}
                    >
                      <span className="text-xs font-medium text-gray-600">
                        {cluster.clusterName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="flex-1 overflow-hidden">
        {renderApplicationDetails()}
      </div>
    </div>
  );
}