# Friends 台词与学习笔记

《老友记》英文台词学习站，包含词频统计、逐句台词检索和逐集中文学习笔记。

## 在线站点

部署完成后：

- [逐集学习笔记（主页）](https://qiudaoermu.github.io/friend-words-statistics/)
- [词频统计](https://qiudaoermu.github.io/friend-words-statistics/frequency.html)
- [全文台词检索](https://qiudaoermu.github.io/friend-words-statistics/%E5%8F%B0%E8%AF%8D.html)

## GitHub Pages 发布

仓库使用 GitHub Actions 打包静态页面，以 `notes/index.html` 作为网站主页。发布包还提供词频统计和台词检索，不会把 `node_modules` 或原始 Word 文档复制进网站。

1. 首次发布前，在仓库 **Settings → Pages → Build and deployment** 中，将 **Source** 设为 **GitHub Actions**。Pages 站点需要在仓库设置中启用；工作流不会用 `GITHUB_TOKEN` 自动创建它。
2. 将更改推送到 `main`，或在 **Actions → Deploy Friends Pages → Run workflow** 手动发布。

## 本地预览

可以直接打开 `index.html`；台词检索使用浏览器加载本地数据时，建议在仓库目录运行：

```sh
npx http-server .
```

学习笔记源文件入口是 `notes/index.html`。
