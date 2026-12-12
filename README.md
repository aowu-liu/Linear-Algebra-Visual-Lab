# Linear Algebra Visual Lab
## 线性代数可视化实验室

**Explore matrices from 1×1 to 20×20.** Choose rows and columns independently, inspect row products and see the reduced row echelon form. For 2×2 matrices, try the animated grid. Drag a vector, change a matrix, and watch a square stretch, turn, or collapse into a line. Explore eight transformations with exact fractions and explanations in Chinese and English.

行、列可分别选择 1–20，支持逐行点积与行最简形。选择 2×2，观察整个平面如何变化。拖动金色向量，用进度条逐帧观察变换，再展开计算步骤，理解行列式、秩与可逆性的关系。

[下载源码 · Download ZIP](https://github.com/aowu-liu/Linear-Algebra-Visual-Lab/archive/refs/heads/main.zip) · [验证记录 · Tests](TESTS.md) · [版本记录 · Changelog](CHANGELOG.md)

![线性变换示例：输入向量 (1, 2) 变换为 (4, 2) · Matrix input, transformed grid and exact results](docs/preview.png)

| Explore · 实验 | Observe · 观察 |
| --- | --- |
| Identity 恒等 · Scale 缩放 | Unit square and area factor · 单位方格与面积倍数 |
| Rotate 旋转 · Reflect 镜像 | Orientation and motion · 方向与运动轨迹 |
| Shear 剪切 · Project 投影 | Changes in shape and dimension · 形状与维度的变化 |
| Singular 奇异 · Zero 零矩阵 | Rank 1 vs. rank 0 · 一条直线与一个点 |

**HTML · CSS · JavaScript · SVG** — No build step, no runtime dependencies. 下载并解压后即可运行。

## 开始使用 / Start
Mac 上双击 index.html，在 Chrome 或 Safari 打开。请保留同目录的 css、js 和 assets，所有计算都在本机完成。无需安装 Python 或 Node 即可使用。
Open index.html in Safari or Chrome. Keep the folders together. No installation or network connection is needed on Mac.

## 自选矩阵尺寸 / Matrix dimensions

![3×4 矩阵、逐行点积与行最简形 · Row products and RREF](docs/matrix-3x4.png)

分别选择 1–20 行和 1–20 列。m×n 矩阵将 n 维输入变成 m 维输出。尺寸改变时保留已有数字，新位置按主对角线为 1、其他为 0 补齐，新向量分量为 0。刷新页面后恢复默认值。
Choose 1–20 rows and columns independently. Resizing retains existing entries until reload. New entries follow the identity pattern, and new vector components default to zero.

2×2 使用网格动画，展开计算步骤可看 RREF。其他尺寸可选择任一行查看点积、秩、零空间维数和行最简形。仅方阵计算行列式，仅满秩方阵有双侧逆。
The animated grid is for 2×2. For other shapes, inspect each row product, rank, nullity and RREF. Determinants require square matrices and two-sided inverses require full-rank square matrices.

## 三个小实验 / Three experiments
1. 初始向量为 (1, 2)ᵀ。将矩阵第一项从 2 改成 3，观察输出从 (4, 2)ᵀ 变为 (5, 2)ᵀ。试着拖动金色箭头。 / Change the first entry from 2 to 3. Only the first output coordinate changes. Drag the gold tip to edit the input.
2. 选择「奇异」，把进度条拖到最右边。所有绿色网格线落在 y = 2x 上，面积为零。切换「零矩阵」，观察直线和点的区别。 / Select Singular and scrub to 100%. The image is the line y = 2x. Compare it with Zero, whose image is the origin.
3. 选择「镜像」，拖到 50%。此时平面暂时变成直线，但终值的行列式是 −1，终值仍可逆。 / Pause Reflect at 50%. The intermediate frame collapses but the final determinant is −1.

## 读图 / Reading the plot
- 支持正负整数、有限小数和整数分数，每个输入最多 36 个字符。无效输入时保留上次有效结果。 / Enter signed integers, finite decimals or integer fractions up to 36 characters. Invalid edits keep the last valid results.
- 灰色为原网格，绿色为变换网格。网格是有限采样，缩小时自动增大间距。金色 v 为输入，绿色 Aₜv 为当前帧。零向量显示为原点。⊙ 恢复自动缩放。 / Gray is the source grid, green its image. The sampled patch uses wider spacing when zoomed out. Gold denotes input and green the current image. Use ⊙ to fit.
- 终值栏显示 A，与时间进度无关。计算采用精确分数；小数模式最多 6 位有效数字，近似值标记 ≈。极小、极大或接近奇异时，像素和浮点绘图可能无法区分不同点，以精确终值为准。 / Results always refer to A. Calculations use exact fractions. Decimal approximations have up to six significant digits. At extreme scales or near singularity, trust exact results over pixel geometry.
- 逆时针 90° 示例采用角度插值，其他矩阵采用 Aₜ = (1 − t)I + tA。系统开启减少动态效果后，选择示例直接显示终值，可手动播放。 / The 90° preset interpolates angle. Other matrices interpolate entries. Reduced motion disables autoplay.

## iPad 安装 / iPad setup
当前提供源代码和离线版，尚未托管在线演示。将网页资源部署到 HTTPS 静态站点并保持相对路径。用 Safari 打开网址，分享 → 添加到主屏幕 → 作为网页 App 打开。首次从主屏幕联网启动，等到「离线就绪」后再断网重开，测试播放与输入。系统清理站点数据后需重新联网缓存。ZIP 本身不能直接安装。
Hosting is pending. Serve the unzipped web bundle over HTTPS. In Safari use Share → Add to Home Screen → Open as Web App. Launch online from the Home Screen and wait for Offline ready. Reopen offline to verify. If storage is cleared, reconnect to cache again.

## 代码地图 / Code map
- HTML 定义输入与面板，CSS 控制布局，js/app.js 连接事件与视图。 / HTML defines controls, CSS handles layout, app.js wires events.
- js/math.js 使用 BigInt 分数，visualization.js 绘制 SVG，animation.js 负责播放与拖动，explanations.js 生成讲解。 / Exact math, SVG drawing, playback and explanations are separate modules.
- sw.js 缓存资源，部署新版本时同步更新资源清单和版本号。 / Bump the cache version and maintain the asset list on release.

## 验证 / Verification
在项目目录运行 `python3 tests/verify_math.py` 和 `python3 tests/verify_shapes.py`，需要 Python 3 和 Node.js。浏览器自动化另需 Playwright 与 Chrome，运行 `node tests/browser.cjs`。 / Run from the project root. Math tests need Python 3 and Node.js. Browser tests additionally require Playwright and Chrome.
