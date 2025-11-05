import { ClusterHierarchy } from './api';

export const mockClusterData: Record<string, ClusterHierarchy> = {
  'production-cluster': {
    clusterName: 'production-cluster',
    totalResources: 15,
    totalReplicas: 45,
    totalReadyReplicas: 42,
    totalUnavailableReplicas: 3,
    namespaces: {
      'default': {
        namespaceName: 'default',
        totalResources: 5,
        totalReplicas: 15,
        totalReadyReplicas: 14,
        totalUnavailableReplicas: 1,
        resourceTypes: {
          'Deployment': {
            resourceType: 'Deployment',
            totalReplicas: 10,
            totalReadyReplicas: 9,
            totalUnavailableReplicas: 1,
            applications: [
              {
                name: 'web-app',
                resourceType: 'Deployment',
                replicas: 3,
                readyReplicas: 3,
                unavailableReplicas: 0,
                containerCount: 1,
                containers: [
                  {
                    name: 'web-container',
                    image: 'nginx:1.21',
                    imagePullPolicy: 'IfNotPresent'
                  }
                ],
                initContainers: [],
                containerCpuLimits: { 'web-container': '500m' },
                containerMemoryLimits: { 'web-container': '512Mi' },
                initContainerCpuLimits: {},
                initContainerMemoryLimits: {},
                containerEnvVars: {
                  'web-container': {
                    'NODE_ENV': 'production',
                    'PORT': '3000'
                  }
                },
                initEnvVars: {},
                containerImagePullPolicies: {},
                initImagePullPolicies: {},
                containerCommands: {},
                initCommands: {},
                containerArgs: {},
                initArgs: {},
                probeDetails: {},
                initProbeDetails: {},
                nodeSelectors: {},
                volumes: {},
                initVolumes: {},
                labels: {
                  'app': 'web-app',
                  'version': 'v1.0.0',
                  'environment': 'production'
                },
                annotations: {
                  'deployment.kubernetes.io/revision': '1',
                  'kubectl.kubernetes.io/last-applied-configuration': '{...}'
                },
                updateStrategy: 'RollingUpdate',
                serviceAccount: 'default',
                securityContext: {},
                affinity: '',
                antiAffinity: '',
                tolerations: {},
                hostNetwork: 'false',
                dnsPolicy: 'ClusterFirst',
                terminationGracePeriod: '30',
                restartPolicy: 'Always',
                schedulerName: 'default-scheduler',
                podDisruptionBudget: '',
                priorityClassName: '',
                priority: '0',
                createdAt: '2024-01-15T10:30:00Z',
                updateTime: '2024-01-15T14:20:00Z'
              },
              {
                name: 'api-server',
                resourceType: 'Deployment',
                replicas: 5,
                readyReplicas: 4,
                unavailableReplicas: 1,
                containerCount: 2,
                containers: [
                  {
                    name: 'api-container',
                    image: 'myapp/api:v2.1.0',
                    imagePullPolicy: 'Always'
                  },
                  {
                    name: 'sidecar',
                    image: 'istio/proxy:1.15.0',
                    imagePullPolicy: 'IfNotPresent'
                  }
                ],
                initContainers: [
                  {
                    name: 'init-db',
                    image: 'busybox:1.35',
                    imagePullPolicy: 'IfNotPresent'
                  }
                ],
                containerCpuLimits: { 
                  'api-container': '1000m',
                  'sidecar': '100m'
                },
                containerMemoryLimits: { 
                  'api-container': '1Gi',
                  'sidecar': '128Mi'
                },
                initContainerCpuLimits: { 'init-db': '100m' },
                initContainerMemoryLimits: { 'init-db': '64Mi' },
                containerEnvVars: {
                  'api-container': {
                    'DATABASE_URL': 'postgresql://...',
                    'REDIS_URL': 'redis://...',
                    'LOG_LEVEL': 'info'
                  }
                },
                initEnvVars: {},
                containerImagePullPolicies: {},
                initImagePullPolicies: {},
                containerCommands: {},
                initCommands: {},
                containerArgs: {},
                initArgs: {},
                probeDetails: {},
                initProbeDetails: {},
                nodeSelectors: { 'node-type': 'compute' },
                volumes: {
                  'config-volume': 'ConfigMap',
                  'secret-volume': 'Secret'
                },
                initVolumes: {},
                labels: {
                  'app': 'api-server',
                  'version': 'v2.1.0',
                  'tier': 'backend'
                },
                annotations: {
                  'deployment.kubernetes.io/revision': '3'
                },
                updateStrategy: 'RollingUpdate',
                serviceAccount: 'api-service-account',
                securityContext: {},
                affinity: '',
                antiAffinity: '',
                tolerations: {},
                hostNetwork: 'false',
                dnsPolicy: 'ClusterFirst',
                terminationGracePeriod: '30',
                restartPolicy: 'Always',
                schedulerName: 'default-scheduler',
                podDisruptionBudget: 'api-pdb',
                priorityClassName: 'high-priority',
                priority: '1000',
                createdAt: '2024-01-10T08:15:00Z',
                updateTime: '2024-01-16T09:45:00Z'
              }
            ]
          },
          'Service': {
            resourceType: 'Service',
            totalReplicas: 5,
            totalReadyReplicas: 5,
            totalUnavailableReplicas: 0,
            applications: [
              {
                name: 'web-service',
                resourceType: 'Service',
                replicas: 1,
                readyReplicas: 1,
                unavailableReplicas: 0,
                containerCount: 0,
                containers: [],
                initContainers: [],
                containerCpuLimits: {},
                containerMemoryLimits: {},
                initContainerCpuLimits: {},
                initContainerMemoryLimits: {},
                containerEnvVars: {},
                initEnvVars: {},
                containerImagePullPolicies: {},
                initImagePullPolicies: {},
                containerCommands: {},
                initCommands: {},
                containerArgs: {},
                initArgs: {},
                probeDetails: {},
                initProbeDetails: {},
                nodeSelectors: {},
                volumes: {},
                initVolumes: {},
                labels: {
                  'app': 'web-app'
                },
                annotations: {},
                updateStrategy: '',
                serviceAccount: '',
                securityContext: {},
                affinity: '',
                antiAffinity: '',
                tolerations: {},
                hostNetwork: '',
                dnsPolicy: '',
                terminationGracePeriod: '',
                restartPolicy: '',
                schedulerName: '',
                podDisruptionBudget: '',
                priorityClassName: '',
                priority: '',
                createdAt: '2024-01-15T10:30:00Z',
                updateTime: '2024-01-15T10:30:00Z'
              }
            ]
          }
        }
      },
      'kube-system': {
        namespaceName: 'kube-system',
        totalResources: 10,
        totalReplicas: 30,
        totalReadyReplicas: 28,
        totalUnavailableReplicas: 2,
        resourceTypes: {
          'DaemonSet': {
            resourceType: 'DaemonSet',
            totalReplicas: 15,
            totalReadyReplicas: 15,
            totalUnavailableReplicas: 0,
            applications: [
              {
                name: 'kube-proxy',
                resourceType: 'DaemonSet',
                replicas: 5,
                readyReplicas: 5,
                unavailableReplicas: 0,
                containerCount: 1,
                containers: [
                  {
                    name: 'kube-proxy',
                    image: 'k8s.gcr.io/kube-proxy:v1.25.0',
                    imagePullPolicy: 'IfNotPresent'
                  }
                ],
                initContainers: [],
                containerCpuLimits: {},
                containerMemoryLimits: {},
                initContainerCpuLimits: {},
                initContainerMemoryLimits: {},
                containerEnvVars: {},
                initEnvVars: {},
                containerImagePullPolicies: {},
                initImagePullPolicies: {},
                containerCommands: {},
                initCommands: {},
                containerArgs: {},
                initArgs: {},
                probeDetails: {},
                initProbeDetails: {},
                nodeSelectors: {},
                volumes: {},
                initVolumes: {},
                labels: {
                  'k8s-app': 'kube-proxy'
                },
                annotations: {},
                updateStrategy: 'RollingUpdate',
                serviceAccount: 'kube-proxy',
                securityContext: {},
                affinity: '',
                antiAffinity: '',
                tolerations: {},
                hostNetwork: 'true',
                dnsPolicy: 'ClusterFirstWithHostNet',
                terminationGracePeriod: '30',
                restartPolicy: 'Always',
                schedulerName: 'default-scheduler',
                podDisruptionBudget: '',
                priorityClassName: 'system-node-critical',
                priority: '2000001000',
                createdAt: '2024-01-01T00:00:00Z',
                updateTime: '2024-01-01T00:00:00Z'
              }
            ]
          }
        }
      }
    }
  },
  'staging-cluster': {
    clusterName: 'staging-cluster',
    totalResources: 8,
    totalReplicas: 20,
    totalReadyReplicas: 20,
    totalUnavailableReplicas: 0,
    namespaces: {
      'staging': {
        namespaceName: 'staging',
        totalResources: 8,
        totalReplicas: 20,
        totalReadyReplicas: 20,
        totalUnavailableReplicas: 0,
        resourceTypes: {
          'Deployment': {
            resourceType: 'Deployment',
            totalReplicas: 20,
            totalReadyReplicas: 20,
            totalUnavailableReplicas: 0,
            applications: [
              {
                name: 'test-app',
                resourceType: 'Deployment',
                replicas: 2,
                readyReplicas: 2,
                unavailableReplicas: 0,
                containerCount: 1,
                containers: [
                  {
                    name: 'test-container',
                    image: 'myapp/test:latest',
                    imagePullPolicy: 'Always'
                  }
                ],
                initContainers: [],
                containerCpuLimits: { 'test-container': '200m' },
                containerMemoryLimits: { 'test-container': '256Mi' },
                initContainerCpuLimits: {},
                initContainerMemoryLimits: {},
                containerEnvVars: {
                  'test-container': {
                    'NODE_ENV': 'staging',
                    'DEBUG': 'true'
                  }
                },
                initEnvVars: {},
                containerImagePullPolicies: {},
                initImagePullPolicies: {},
                containerCommands: {},
                initCommands: {},
                containerArgs: {},
                initArgs: {},
                probeDetails: {},
                initProbeDetails: {},
                nodeSelectors: {},
                volumes: {},
                initVolumes: {},
                labels: {
                  'app': 'test-app',
                  'environment': 'staging'
                },
                annotations: {},
                updateStrategy: 'RollingUpdate',
                serviceAccount: 'default',
                securityContext: {},
                affinity: '',
                antiAffinity: '',
                tolerations: {},
                hostNetwork: 'false',
                dnsPolicy: 'ClusterFirst',
                terminationGracePeriod: '30',
                restartPolicy: 'Always',
                schedulerName: 'default-scheduler',
                podDisruptionBudget: '',
                priorityClassName: '',
                priority: '0',
                createdAt: '2024-01-12T15:00:00Z',
                updateTime: '2024-01-16T11:30:00Z'
              }
            ]
          }
        }
      }
    }
  }
};