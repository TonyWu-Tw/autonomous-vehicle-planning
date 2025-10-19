// 算法工具函数

import type { Point, ClusterResult } from '@/types/map'

/**
 * 计算两点之间的欧几里得距离
 */
export function calculateDistance(point1: Point, point2: Point): number {
  const dx = point1.lng - point2.lng
  const dy = point1.lat - point2.lat
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * K-means聚类算法
 * @param points 所有点的坐标
 * @param k 聚类数量
 * @param maxIterations 最大迭代次数
 */
export function kmeans(points: Point[], k: number, maxIterations = 100): ClusterResult {
  // 随机选择初始中心点
  const centers: Point[] = []
  for (let i = 0; i < k; i++) {
    const randomIndex = Math.floor(Math.random() * points.length)
    const point = points[randomIndex]
    if (point) {
      centers.push({ ...point })
    }
  }

  let clusters: Point[][] = Array(k)
    .fill(null)
    .map(() => [])
  let iterations = 0
  let changed = true

  while (iterations < maxIterations && changed) {
    changed = false

    // 清空聚类
    clusters = Array(k)
      .fill(null)
      .map(() => [])

    // 分配每个点到最近的聚类中心
    points.forEach((point) => {
      let minDistance = Infinity
      let clusterIndex = 0

      centers.forEach((center, index) => {
        const distance = calculateDistance(point, center)
        if (distance < minDistance) {
          minDistance = distance
          clusterIndex = index
        }
      })

      const cluster = clusters[clusterIndex]
      if (cluster) {
        cluster.push(point)
      }
    })

    // 重新计算聚类中心
    centers.forEach((center, index) => {
      const cluster = clusters[index]
      if (cluster && cluster.length > 0) {
        const newCenter: Point = {
          lng: cluster.reduce((sum, p) => sum + p.lng, 0) / cluster.length,
          lat: cluster.reduce((sum, p) => sum + p.lat, 0) / cluster.length
        }

        // 检查中心是否改变
        if (calculateDistance(center, newCenter) > 0.001) {
          changed = true
        }

        centers[index] = newCenter
      }
    })

    iterations++
  }

  return { clusters, centers }
}

/**
 * 计算距离矩阵
 */
export function calculateDistanceMatrix(points: Point[]): number[][] {
  const matrix: number[][] = []
  for (let i = 0; i < points.length; i++) {
    matrix[i] = []
    const pi = points[i]
    for (let j = 0; j < points.length; j++) {
      const pj = points[j]
      if (i === j) {
        matrix[i]![j] = 0
      } else if (pi && pj) {
        matrix[i]![j] = calculateDistance(pi, pj)
      }
    }
  }
  return matrix
}

/**
 * 计算路径总距离
 */
export function calculateTotalDistance(route: number[], distanceMatrix: number[][]): number {
  let total = 0
  for (let i = 0; i < route.length - 1; i++) {
    const ri = route[i]
    const ri1 = route[i + 1]
    if (ri !== undefined && ri1 !== undefined) {
      total += distanceMatrix[ri]?.[ri1] ?? 0
    }
  }
  // 回到起点
  const lastIndex = route[route.length - 1]
  const firstIndex = route[0]
  if (lastIndex !== undefined && firstIndex !== undefined) {
    total += distanceMatrix[lastIndex]?.[firstIndex] ?? 0
  }
  return total
}

/**
 * 洗牌算法
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = result[i]
    result[i] = result[j]!
    result[j] = temp!
  }
  return result
}

/**
 * 选择个体（轮盘赌选择）
 */
function selectIndividual(population: number[][], fitness: number[]): number[] {
  const totalFitness = fitness.reduce((sum, f) => sum + f, 0)
  let random = Math.random() * totalFitness

  for (let i = 0; i < population.length; i++) {
    const f = fitness[i]
    if (f !== undefined) {
      random -= f
    }
    if (random <= 0) {
      const individual = population[i]
      return individual ? [...individual] : []
    }
  }

  const lastIndividual = population[population.length - 1]
  return lastIndividual ? [...lastIndividual] : []
}

/**
 * 交叉操作
 */
function crossover(parent1: number[], parent2: number[]): number[] {
  const start = Math.floor(Math.random() * parent1.length)
  const end = Math.floor(Math.random() * (parent1.length - start)) + start

  const child: number[] = new Array(parent1.length)
  const segment = parent1.slice(start, end + 1)

  // 复制片段
  for (let i = start; i <= end; i++) {
    const gene = parent1[i]
    if (gene !== undefined) {
      child[i] = gene
    }
  }

  // 填充剩余部分
  let currentIndex = 0
  for (let i = 0; i < parent2.length; i++) {
    const gene = parent2[i]
    if (gene !== undefined && !segment.includes(gene)) {
      if (currentIndex === start) {
        currentIndex = end + 1
      }
      if (currentIndex < parent1.length) {
        child[currentIndex] = gene
        currentIndex++
      }
    }
  }

  return child
}

/**
 * 变异操作
 */
function mutate(individual: number[]): void {
  const index1 = Math.floor(Math.random() * individual.length)
  let index2 = Math.floor(Math.random() * individual.length)

  while (index2 === index1) {
    index2 = Math.floor(Math.random() * individual.length)
  }

  const temp = individual[index1]
  individual[index1] = individual[index2]!
  individual[index2] = temp!
}

/**
 * 遗传算法求解TSP问题
 * @param points 点的坐标数组
 * @param distanceMatrix 距离矩阵
 * @param populationSize 种群大小
 * @param generations 进化代数
 */
export function geneticAlgorithmTSP(
  points: Point[],
  distanceMatrix: number[][],
  populationSize = 100,
  generations = 500
): number[] {
  // 初始化种群
  let population: number[][] = []
  for (let i = 0; i < populationSize; i++) {
    const individual = Array.from({ length: points.length }, (_, index) => index)
    population.push(shuffleArray(individual))
  }

  // 进化
  for (let gen = 0; gen < generations; gen++) {
    // 评估适应度
    const fitness = population.map(
      (individual) => 1 / calculateTotalDistance(individual, distanceMatrix)
    )

    // 选择、交叉、变异
    const newPopulation: number[][] = []
    for (let i = 0; i < populationSize; i++) {
      const parent1 = selectIndividual(population, fitness)
      const parent2 = selectIndividual(population, fitness)

      // 交叉
      const child = crossover(parent1, parent2)

      // 变异
      if (Math.random() < 0.1) {
        mutate(child)
      }

      newPopulation.push(child)
    }

    population = newPopulation
  }

  // 找到最优解
  let bestIndividual = population[0] ?? []
  let bestFitness = calculateTotalDistance(bestIndividual, distanceMatrix)

  for (let i = 1; i < population.length; i++) {
    const individual = population[i]
    if (individual) {
      const fitness = calculateTotalDistance(individual, distanceMatrix)
      if (fitness < bestFitness) {
        bestFitness = fitness
        bestIndividual = individual
      }
    }
  }

  return bestIndividual
}

/**
 * 获取聚类颜色
 */
export function getClusterColor(index: number): string {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1']
  return colors[index % colors.length] ?? '#333'
}
