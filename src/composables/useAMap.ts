// 高德地图组合式函数

import { ref, onMounted, onUnmounted, type Ref } from 'vue'
import type { Point } from '@/types/map'
import { getClusterColor } from '@/utils/algorithms'
import { AMAP_CONFIG } from '@/config/map.config'
import pointsData from '@/assets/point.json'

export function useAMap(containerId: string) {
  const map: Ref<any> = ref(null)
  const markers: Ref<any[]> = ref([])
  const polylines: Ref<any[]> = ref([])
  const isMapReady = ref(false)

  // 初始化地图
  const initMap = () => {
    if (!window.AMap) {
      console.error('高德地图API未加载')
      return
    }

    map.value = new window.AMap.Map(containerId, {
      center: AMAP_CONFIG.defaultCenter,
      zoom: AMAP_CONFIG.defaultZoom,
    })

    isMapReady.value = true
  }

  // 从 point.json 中随机选取坐标点
  const generateRandomPoints = (count = 50): Point[] => {
    clearMap()

    // 从 pointsData 中随机选取 count 个点
    const shuffled = [...pointsData].sort(() => Math.random() - 0.5)
    const selectedPoints = shuffled.slice(0, Math.min(count, pointsData.length))

    const points: Point[] = []
    selectedPoints.forEach((point, i) => {
      const lng = parseFloat(point.longitude)
      const lat = parseFloat(point.latitude)
      points.push({ lng, lat })

      // 在地图上标记点
      const marker = new window.AMap.Marker({
        position: [lng, lat],
        map: map.value,
        title: `点 ${i + 1}: ${point.name}`,
        content: `<div style="background-color: #333; color: white; width: 24px; height: 24px; border-radius: 50%; text-align: center; line-height: 24px; font-size: 12px;">${i + 1}</div>`,
      })
      markers.value.push(marker)
    })

    return points
  }

  // 显示聚类结果
  const displayClusters = (clusters: Point[][], centers: Point[]) => {
    clusters.forEach((cluster, index) => {
      // 在地图上标记聚类中心
      const centerMarker = new window.AMap.Marker({
        position: [centers[index]!.lng, centers[index]!.lat],
        map: map.value,
        title: `聚类中心 ${index + 1}`,
        content: `<div style="background-color: ${getClusterColor(index)}; color: white; width: 30px; height: 30px; border-radius: 50%; text-align: center; line-height: 30px; font-weight: bold; font-size: 14px;">C${index + 1}</div>`,
        zIndex: 100,
      })
      markers.value.push(centerMarker)

      // 为每个点设置颜色
      cluster.forEach((point) => {
        const markerIndex = markers.value.findIndex((m) => {
          const pos = m.getPosition()
          return pos.lng === point.lng && pos.lat === point.lat
        })

        if (markerIndex !== -1) {
          const marker = markers.value[markerIndex]
          const title = marker?.getTitle().replace('点 ', '')
          marker?.setContent(
            `<div style="background-color: ${getClusterColor(index)}; color: white; width: 24px; height: 24px; border-radius: 50%; text-align: center; line-height: 24px; font-size: 12px;">${title}</div>`,
          )
        }
      })
    })
  }

  // 显示路径
  const displayRoutes = (routes: number[][], clusters: Point[][]) => {
    // 清除之前的路径
    polylines.value.forEach((polyline) => {
      map.value?.remove(polyline)
    })
    polylines.value = []

    routes.forEach((route, index) => {
      const cluster = clusters[index]
      if (!cluster) return

      // 构建路径
      const path = route
        .map((pointIndex) => {
          const point = cluster[pointIndex]
          return point ? [point.lng, point.lat] : null
        })
        .filter(Boolean)

      // 闭合路径
      const firstPoint = cluster[route[0] ?? 0]
      if (firstPoint) {
        path.push([firstPoint.lng, firstPoint.lat])
      }

      const polyline = new window.AMap.Polyline({
        path: path,
        strokeColor: getClusterColor(index),
        strokeWeight: 4,
        strokeOpacity: 0.8,
        map: map.value,
      })

      polylines.value.push(polyline)
    })
  }

  // 清除地图上的标记和路径
  const clearMap = () => {
    markers.value.forEach((marker) => {
      map.value?.remove(marker)
    })
    markers.value = []

    polylines.value.forEach((polyline) => {
      map.value?.remove(polyline)
    })
    polylines.value = []
  }

  // 重置地图
  const resetMap = () => {
    clearMap()
  }

  onMounted(() => {
    // 等待AMap加载完成
    const checkAMap = setInterval(() => {
      if (window.AMap) {
        clearInterval(checkAMap)
        initMap()
      }
    }, 100)

    // 超时处理
    setTimeout(() => {
      clearInterval(checkAMap)
      if (!window.AMap) {
        console.error('高德地图API加载超时')
      }
    }, 10000)
  })

  onUnmounted(() => {
    clearMap()
    if (map.value) {
      map.value.destroy()
    }
  })

  return {
    map,
    isMapReady,
    markers,
    polylines,
    generateRandomPoints,
    displayClusters,
    displayRoutes,
    clearMap,
    resetMap,
  }
}
