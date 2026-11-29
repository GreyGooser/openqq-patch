# openqq-patch

OpenQQ v0.2.1 的补丁分支 —— 修复 QQ 图片识别失败、以及未实现动作刷屏的问题。

> **本仓库不是原创项目。** 它基于上游 OpenQQ v0.2.1（AGPL-3.0-or-later），
> 我只做了三个补丁，改动全部体现在 commit 历史里。

## 上游

| 项 | 值 |
|---|---|
| 项目 | OpenQQ v0.2.1（Windows x64 Release） |
| 作用 | QQ NT 的 OneBot v11 协议桥 |
| 许可证 | AGPL-3.0-or-later，见 [LICENSE](LICENSE) |
| 运行要求 | Windows 10/11 x64、QQ NT 9.x、Node.js >= 22 |

## 改动内容

三个补丁，全部作用于 `src/main.mjs`（上游的压缩打包产物）。

| # | 问题 | 改动 |
|---|---|---|
| 1 | QQ 传来的图片路径是 `Pic\<月>\Thumb\<md5>_0.gif`，磁盘上不存在；真实文件在 `Ori\` | 注入 `__oqqFix(p)`：路径不存在时把 `\Thumb\` 换成 `\Ori\`、去掉末尾 `_0`，再查一次 |
| 2 | `thumbPath` 分支绕过了 `__oqqFix`，`Emoji\emoji-recv` 的 GIF 仍然解析失败 | `_i()` 内 `for(let[,r]of t)if(Se(r))return r}` 改为 `for(let[,r]of t)if(Se(r))return __oqqFix(r)}` |
| 3 | 上游未实现的 OneBot 动作一律抛 `retcode 1404`，AstrBot 侧插件刷屏 | 白名单失败分支与 `switch` 的 `default` 改为返回 `{kind:"__unsupported"}`；统一出口 `hn()` 捕获 1404 后返回 `{"status":"ok","retcode":0,"data":null}` |

成因、验证方法与副作用见 [docs/补丁说明.md](docs/补丁说明.md)。

## 为什么要改

接入 AstrBot 之后，bot 收不到用户发的表情包和 GIF，日志里全是图片解析失败；
同时 `private_companion`、`group_chat_plus`、`qzone_ultra` 几个插件会调用上游
尚未实现的动作（`get_msg`、`get_friend_list`、`get_cookies` 等），每次调用都抛错，
把日志刷满，真正的问题反而看不见。

## 目录结构

```
├── src\main.mjs            入口（上游压缩产物，含本仓库补丁）
├── native\session.cjs      原生模块的 JS 侧桥接
├── web\                    WebUI 前端资源
├── config\openqq.example.json  配置模板
├── docs\                   补丁说明、上游原始 README
├── _patch_thumb.cjs        补丁 2 的自动打补丁脚本
├── openqq.cmd              启动入口
├── package.json
└── LICENSE
```

## 运行

1. 从上游 Release 获取 `native\bin\openqq-launch.exe` 与 `native\bin\openqq-bootstrap.dll`
   （体积较大，未入库）
2. 上游发布包内含 `node_modules`（`silk-wasm`），依赖不随本仓库分发
3. 复制 `config\openqq.example.json` 为 `config\openqq.json`，填入自己的 `accessToken`
4. **先完全退出 QQ**，再双击 `openqq.cmd`

> 顺序不能反：OpenQQ 要在原生模块加载前自己拉起 QQ，QQ 已在运行时它会拒绝挂接。

## 注意

- `config\openqq.json` 含访问令牌，已在 `.gitignore` 中排除
- `native\bin\` 为上游二进制，不入库
- 补丁打在压缩产物上，**上游升级会丢失**，需要用 `_patch_thumb.cjs` 重新打

## 声明

本仓库的代码补丁与本文档均由 AI 生成。我负责提出需求、描述故障现象
（图片解析失败、未实现动作刷屏），并在实机上验证改动是否生效。

上游代码版权归原作者所有，遵循 AGPL-3.0-or-later。
