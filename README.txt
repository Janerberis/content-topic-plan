RIVEX 小红书选题策划方案 / 6 页

当前统一为 6 页，锚点依次为 #p01 至 #p06：封面、账号现状与选题方向、从内容参考到栏目创新、猜价王、现场竞猜、其他首发栏目。独立借鉴逻辑页已并入 P03。
打开 index.html 即可使用。部署上传 index.html、style.css、app.js、lots.js 和 assets 文件夹，无需构建或安装依赖。

交互
左右方向键、PageUp / PageDown 或页脚按钮翻页；Home / End 首尾页；F 或页脚全屏按钮进入 / 退出全屏。浏览器可能要求用户操作后才允许全屏。
左下角章节导航可直接跳页；Esc 关闭面板。页脚细线显示进度。
P03 三个 Tab 依次展示参考案例、机制提炼与 RIVEX 原创方案。点击“如何玩出新意”，连接线向深绿创新区域延伸并展开栏目方案；再次点击可收起，支持重复演示。切换 Tab 重置揭晓状态，动画不自动跳页。封面与播放数据同步淡入，180–240ms；系统减少动态效果时直接显示最终状态。
P05 现场竞猜可直接口头竞猜，不必输入数字。点击“揭晓价格”后显示历史成交价、来源链接和简短解析，再点击“下一件”。输入数字则同时显示与公布价格的差额。重置回到第一件；重新猜价仅重置当前件。资料缺失时明确占位。

藏品数据
长期替换资料只需编辑 lots.js 的 RIVEX_LOTS 数组，支持 2–3 件。价格使用原币种，不自动换算。price:null 表示没有可靠价格；没有图片用 image:''。只有价格、来源名和 http(s) 来源链接齐全时，页面才揭晓数值。
“设置藏品”可在当前页面临时修改资料；刷新后恢复 lots.js 配置。人工输入的价格会标为“参考价（手动填写）”。

默认两件案例的价格、时间、说明和图片来自拍卖行公开资料，均非 AI 估值：
1. 百达翡丽 Grandmaster Chime Ref.6300A-010，Only Watch 2019，2019-11-09，公布成交价 CHF 31,000,000。
来源：https://www.christies.com/en/lot/lot-6227458
图片来自该拍品页 og:image，为同一只表的正反面。
2. 麦卡伦 1926 Valerio Adami 60 年，2023-11-18，公布成交价 GBP 2,187,500。
来源：https://www.sothebys.com/en/articles/the-macallan-valerio-adami-60-year-old-revisiting-the-most-expensive-whisky-ever-sold
图片来自该官方案例文章 og:image。
资料读取与核对日期：2026-12-08。图片署名与版权属于相应拍卖行及原权利人。

动效
复用工作区已有 GSAP 3.13.0 本地文件 assets/gsap.min.js，没有安装新包或使用 CDN。翻页、揭晓、面板与案例采用约 200ms 淡入或短距离平移；系统偏好减少动态效果时跳过动画。
GSAP 许可见库文件头部与 https://gsap.com/standard-license。

其他素材
P02 三条原笔记截图已按本次用户提供图片永久加入 assets；点击可查看完整原图，未裁切点赞区域。黑武士光剑 77 赞（11-11）、MJ 手套 77 赞（11-10）、《赎罪》绿裙 72 赞（11-12）。不同内容类型点赞区间单列展示，避免与三条笔记逐一对应。P03 三张对标封面已随项目部署。P06 的两处插图已替换为用户本次提供的腕表结构拆解示意和标注 200× 的显微截图；这两张图不作为真假或价格鉴定结论。
其他摄影为藏品类别与分镜示意，来自 Unsplash；文件对应：
watch.jpg — photo-1524805444758-089113d48a6d
watch2.jpg — photo-1547996160-81dfa63595aa
watch3.jpg — photo-1522312346375-d1a52e2b99b3
watch4.jpg — photo-1523275335684-37898b6baf30
watch5.jpg — photo-1508057198894-247b23fe5ade
wine.jpg — photo-1569529465841-dfecdab7503b
bag.jpg — photo-1548036328-c9fa89d128fa
art.jpg — photo-1579783902614-a3fb3927b6a5
分发链接格式：https://images.unsplash.com/上述图片标识
P04 封面为自制栏目示意，不是已发布笔记。账号数据沿用站内复盘；对标视频播放数以本次用户提供的数据为准，不代表实时计数。栏目页不再放同类播放数，只保留参考来源链接。

qa 保存本地检查脚本、截图和检查记录，无需部署。

视觉更新：字体与配色已切换为 Noto Sans SC / Inter 和暖白、近黑、深松绿系统。字体随 assets/fonts 本地部署，无远程字体加载；中文变量字体覆盖 100–900 字重。页面内容、章节结构、藏品数据和原有交互保留。

对标视频与用户提供封面
猜价互动：432.1 万播放，assets/lks-guess.png，https://www.bilibili.com/video/BV1ee3WzqEJZ/
价格阶梯盲测：253.5 万播放，assets/lks-blind.png，https://www.bilibili.com/video/BV18mAkzwE9E/
显微镜对比：156.9 万播放，assets/lks-micro.png，https://www.bilibili.com/video/BV1Ug4y1t7fB/
三张图片来自用户本次提供的视频封面，未用无关素材替代，未重新抓取实时数据。

本次补充插图：assets/watch-structure.png（结构拆解静态示意），assets/watch-micro-200x.png（图中标注 200× 的显微细节）。均由用户提供，未重新调研或生成。
