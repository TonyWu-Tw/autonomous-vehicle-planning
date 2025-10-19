// 高德地图配置

export const AMAP_CONFIG = {
  // 高德地图API密钥
  key: '693a853e2c8d641d9ef3cde5d84661f6',

  // 地图版本
  version: '2.0',

  // 默认中心点（海宁市）
  defaultCenter: [120.68, 30.53] as [number, number],

  // 默认缩放级别
  defaultZoom: 12,
}

// 算法配置
export const ALGORITHM_CONFIG = {
  // 生成的随机点数量
  pointCount: 50,

  // 车辆数量（聚类数量）
  vehicleCount: 5,

  // K-means最大迭代次数
  kmeansMaxIterations: 100,

  // 遗传算法配置
  geneticAlgorithm: {
    populationSize: 100,
    generations: 500,
    mutationRate: 0.1,
  },
}
