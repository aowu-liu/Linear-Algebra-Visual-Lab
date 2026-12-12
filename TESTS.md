# V1.0 验证记录 / Verification

2026-12-12 · Mac

- **计算 / Math** — PASS. Python Fraction + Gauss–Jordan 与 JavaScript 逐项比对。13 组固定、1500 组随机，秩 0 / 1 / 2 分别 1 / 304 / 1208 组。检查行列式、秩、变换向量、逆矩阵及左右乘积、单位方格顶点的鞋带面积。另测 10 个非法输入。 / 1,513 exact cases verified independently including two-sided inverses and polygon areas.
- **Chrome** — PASS. 本地文件打开、错误提示、分数与小数、指针拖动、八个示例、旋转中点、镜像中点、播放暂停、重播与倍速、缩放与图层控件、帮助和讲解。检查 320、390、600、768、801、820、1024、1081、1180、1340 px 下的面板横向溢出。 / Local UI, input, animation, pointer and layout checks passed across ten viewport widths.
- **Safari** — 本机从文件打开，目视确认初始图形、矩阵和结果正常。另用系统 WebKit 检查初始状态和奇异矩阵。 / Local visual check in Safari, initial and singular states checked in WebKit.
- **离线 / Offline** — PASS in Chrome. 临时回环地址缓存，关闭网页与服务，模拟断网，新开页面运行奇异示例并刷新。 / Reopened, ran Singular and reloaded with the local server stopped and context offline.
- **待验证 / Pending** — 未发布。HTTPS 部署与实际 iPad 主屏幕离线重开尚未执行。 / HTTPS hosting and physical iPad installation are pending.
