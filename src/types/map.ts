// 地图相关类型定义

export interface Point {
  lng: number
  lat: number
}

export interface Cluster {
  points: Point[]
  center: Point
  color: string
}

export interface Route {
  clusterIndex: number
  path: number[]
  totalDistance: number
  color: string
}

export interface ClusterResult {
  clusters: Point[][]
  centers: Point[]
}

// 高德地图类型声明
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    AMap: any
  }
}
