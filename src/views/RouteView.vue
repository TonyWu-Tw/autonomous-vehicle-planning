<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAMap } from '@/composables/useAMap'
import {
  kmeans,
  calculateDistanceMatrix,
  calculateTotalDistance,
  geneticAlgorithmTSP,
  getClusterColor,
} from '@/utils/algorithms'
import type { Point, Route } from '@/types/map'
import { ALGORITHM_CONFIG } from '@/config/map.config'

// 使用高德地图组合式函数
const { generateRandomPoints, displayClusters, displayRoutes, resetMap } = useAMap('mapContainer')

// 状态管理
const points = ref<Point[]>([])
const clusters = ref<Point[][]>([])
const centers = ref<Point[]>([])
const routes = ref<Route[]>([])
const isLoading = ref(false)

// 计算属性
const hasClusters = computed(() => clusters.value.length > 0)
const hasRoutes = computed(() => routes.value.length > 0)

// 生成随机点
const handleGeneratePoints = () => {
  const generatedPoints = generateRandomPoints(ALGORITHM_CONFIG.pointCount)
  points.value = generatedPoints
  clusters.value = []
  centers.value = []
  routes.value = []
}

// K-means分群
const handleClusterPoints = () => {
  if (points.value.length === 0) {
    alert('请先生成随机点！')
    return
  }

  isLoading.value = true

  setTimeout(() => {
    const result = kmeans(
      points.value,
      ALGORITHM_CONFIG.vehicleCount,
      ALGORITHM_CONFIG.kmeansMaxIterations,
    )
    clusters.value = result.clusters
    centers.value = result.centers

    displayClusters(result.clusters, result.centers)

    isLoading.value = false
  }, 100)
}

// 计算最优路径
const handleCalculateRoutes = () => {
  if (clusters.value.length === 0) {
    alert('请先进行分群！')
    return
  }

  isLoading.value = true

  setTimeout(() => {
    const calculatedRoutes: Route[] = []

    clusters.value.forEach((cluster, index) => {
      const distanceMatrix = calculateDistanceMatrix(cluster)
      const bestRoute = geneticAlgorithmTSP(
        cluster,
        distanceMatrix,
        ALGORITHM_CONFIG.geneticAlgorithm.populationSize,
        ALGORITHM_CONFIG.geneticAlgorithm.generations,
      )
      const totalDistance = calculateTotalDistance(bestRoute, distanceMatrix)

      calculatedRoutes.push({
        clusterIndex: index,
        path: bestRoute,
        totalDistance,
        color: getClusterColor(index),
      })
    })

    routes.value = calculatedRoutes
    displayRoutes(
      calculatedRoutes.map((r) => r.path),
      clusters.value,
    )

    isLoading.value = false
  }, 100)
}

// 重置所有
const handleResetAll = () => {
  resetMap()
  points.value = []
  clusters.value = []
  centers.value = []
  routes.value = []
}
</script>

<template>
  <div class="route-planning-system">
    <div class="container">
      <header class="header">
        <h1>多车多路径规划系统</h1>
        <p class="subtitle">基于高德地图API实现3台车对50个点的路径规划</p>
      </header>

      <!-- 控制按钮 -->
      <div class="controls">
        <button class="btn btn-primary" @click="handleGeneratePoints" :disabled="isLoading">
          生成50个随机点
        </button>
        <button class="btn btn-success" @click="handleClusterPoints" :disabled="isLoading">
          K-means分群
        </button>
        <button class="btn btn-warning" @click="handleCalculateRoutes" :disabled="isLoading">
          计算最优路径
        </button>
        <button class="btn btn-danger" @click="handleResetAll" :disabled="isLoading">重置</button>
      </div>

      <!-- 加载指示器 -->
      <div v-if="isLoading" class="loading">
        <div class="spinner"></div>
        <p>正在计算中...</p>
      </div>

      <!-- 主要内容区 -->
      <div class="main-content">
        <!-- 左侧：聚类信息 -->
        <aside class="sidebar">
          <div v-if="hasClusters" class="clusters-info">
            <div
              v-for="(cluster, index) in clusters"
              :key="index"
              class="cluster-card"
              :class="`cluster-${index + 1}`"
            >
              <h5>车辆 {{ index + 1 }}</h5>
              <p>负责 {{ cluster.length }} 个点</p>
              <p v-if="centers[index]" class="center-point">
                中心点: {{ centers[index]!.lng.toFixed(4) }}, {{ centers[index]!.lat.toFixed(4) }}
              </p>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>暂无聚类信息</p>
            <p class="hint">请先生成随机点并进行分群</p>
          </div>
        </aside>

        <!-- 右侧：地图容器 -->
        <div class="map-wrapper">
          <div id="mapContainer" class="map-container"></div>
        </div>
      </div>

      <!-- 路径规划结果 -->
      <div v-if="hasRoutes" class="results">
        <h3>路径规划结果</h3>
        <div class="routes-grid">
          <div
            v-for="route in routes"
            :key="route.clusterIndex"
            class="route-card"
            :class="`cluster-${route.clusterIndex + 1}`"
          >
            <h5>车辆 {{ route.clusterIndex + 1 }} 路径</h5>
            <p class="route-path">路径顺序: {{ route.path.map((i) => i + 1).join(' → ') }}</p>
            <p class="route-distance">总距离: {{ route.totalDistance.toFixed(4) }} 单位</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.route-planning-system {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 2rem 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1rem;
}

.header {
  text-align: center;
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2.5rem;
  color: #333;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #666;
  font-size: 1.1rem;
}

.controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-success {
  background: #28a745;
  color: white;
}

.btn-warning {
  background: #ffc107;
  color: #333;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.loading {
  text-align: center;
  padding: 2rem;
  background: white;
  border-radius: 8px;
  margin-bottom: 2rem;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.main-content {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

@media (max-width: 968px) {
  .main-content {
    grid-template-columns: 1fr;
  }
}

.sidebar {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  height: fit-content;
}

.clusters-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cluster-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  border-left: 5px solid;
}

.cluster-1 {
  border-left-color: #ff6b6b;
}

.cluster-2 {
  border-left-color: #4ecdc4;
}

.cluster-3 {
  border-left-color: #45b7d1;
}

.cluster-card h5 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 1.2rem;
}

.cluster-card p {
  margin: 0.25rem 0;
  color: #666;
  font-size: 0.9rem;
}

.center-point {
  font-family: monospace;
  font-size: 0.85rem !important;
}

.empty-state {
  text-align: center;
  color: #999;
  padding: 2rem 0;
}

.empty-state .hint {
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.map-wrapper {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.map-container {
  width: 100%;
  height: 600px;
}

.results {
  background: white;
  border-radius: 8px;
  padding: 2rem;
}

.results h3 {
  margin: 0 0 1.5rem 0;
  color: #333;
}

.routes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.route-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  border-left: 5px solid;
}

.route-card h5 {
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 1.2rem;
}

.route-path {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.6;
  margin-bottom: 0.5rem;
  word-break: break-all;
}

.route-distance {
  color: #333;
  font-weight: 600;
  font-size: 1rem;
  margin: 0;
}
</style>
