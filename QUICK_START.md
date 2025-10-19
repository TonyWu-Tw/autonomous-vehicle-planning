# 快速开始指南

## 安装和运行

1. **安装依赖**

```bash
pnpm install
```

2. **启动开发服务器**

```bash
pnpm dev
```

3. **打开浏览器访问**
   默认地址: http://localhost:5173

## 使用步骤

### 第一步：生成随机点

点击 **"生成50个随机点"** 按钮，系统会在海宁市范围内随机生成50个坐标点，这些点会在地图上以灰色标记显示。

### 第二步：K-means分群

点击 **"K-means分群"** 按钮，系统会将50个点分配给3台车：

- 🔴 车辆1（红色）
- 🔵 车辆2（青色）
- 🟢 车辆3（蓝色）

分群后，每个点会变成对应车辆的颜色，并在地图上显示聚类中心（标记为C1、C2、C3）。

左侧边栏会显示每台车负责的点数和聚类中心坐标。

### 第三步：计算最优路径

点击 **"计算最优路径"** 按钮，系统会使用遗传算法为每台车计算最优访问顺序：

- 地图上会绘制出每台车的行驶路径（带箭头的线）
- 下方会显示详细的路径信息：
  - 访问顺序
  - 总行驶距离

### 第四步：重置（可选）

点击 **"重置"** 按钮可以清空所有数据，重新开始。

## 自定义配置

如果需要修改参数，可以编辑 `src/config/map.config.ts` 文件：

```typescript
export const ALGORITHM_CONFIG = {
  pointCount: 50, // 修改点的数量
  vehicleCount: 3, // 修改车辆数量
  kmeansMaxIterations: 100, // 修改K-means最大迭代次数
  geneticAlgorithm: {
    populationSize: 100, // 修改种群大小
    generations: 500, // 修改进化代数
    mutationRate: 0.1, // 修改变异概率
  },
}
```

## 更换高德地图API密钥

1. 前往 [高德开放平台](https://lbs.amap.com/) 注册账号
2. 创建应用并获取Web端(JS API)密钥
3. 在 `index.html` 中替换密钥：

```html
<script src="https://webapi.amap.com/maps?v=2.0&key=YOUR_API_KEY"></script>
```

或者在 `src/config/map.config.ts` 中修改（需要额外配置）：

```typescript
export const AMAP_CONFIG = {
  key: 'YOUR_API_KEY', // 替换为你的密钥
  // ...
}
```

## 项目结构说明

```
src/
├── config/
│   └── map.config.ts       # 配置文件（修改参数在这里）
├── composables/
│   └── useAMap.ts          # 地图相关逻辑
├── utils/
│   └── algorithms.ts       # 算法实现（K-means、遗传算法）
├── types/
│   └── map.ts              # 类型定义
└── views/
    └── RouteView.vue       # 主界面
```

## 常见问题

### Q: 地图不显示？

A: 检查网络连接，确保可以访问高德地图API。或者检查浏览器控制台是否有错误信息。

### Q: 计算很慢？

A: 遗传算法需要一定计算时间（通常1-3秒）。如果需要更快的速度，可以减少 `generations` 参数。

### Q: 想要更多的点或车辆？

A: 修改 `src/config/map.config.ts` 中的 `pointCount` 和 `vehicleCount` 参数。

### Q: 路径不是最优的？

A: 遗传算法是启发式算法，不保证全局最优解，但通常能找到较好的解。可以增加 `generations` 和 `populationSize` 来提高解的质量。

## 技术支持

如有问题，请查看：

- [Vue 3 文档](https://vuejs.org/)
- [高德地图 JavaScript API 文档](https://lbs.amap.com/api/javascript-api/summary)
- [TypeScript 文档](https://www.typescriptlang.org/)

## 下一步

- 尝试修改配置参数看看效果变化
- 查看代码学习算法实现
- 根据需求扩展功能（如添加更多约束条件）
