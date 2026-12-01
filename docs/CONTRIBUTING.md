# 开发指南

<!-- AUTO-GENERATED:scripts -->
## 环境准备

- Node.js >= 18
- `npm install`

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 同时起后端（watch 模式）与前端 Vite dev server |
| `npm run dev:server` | 仅起后端（`node --watch server/index.js`） |
| `npm run dev:client` | 仅起前端 Vite dev server |
| `npm start` | 生产模式起服务（`node server/index.js`），默认端口 8321 |
| `npm run typecheck` | `tsc --noEmit`，仅类型检查不产出文件 |
| `npm run build` | 先 typecheck 再 `vite build`，产出到 `public/` |
| `npm test` | 构建后用 Playwright 跑端到端全流程测试 |
| `node tests/theory.mjs` | 乐理课引擎单测（不起服务/浏览器，直接 import 引擎） |
<!-- /AUTO-GENERATED:scripts -->

<!-- AUTO-GENERATED:env -->
## 环境变量

来源：`.env.example`。复制为 `.env` 后按需填写，全部可选。

| 变量 | 必填 | 说明 |
|------|------|------|
| `PORT` | 否 | 服务监听端口，默认 8321 |
| `DATA_DIR` | 否 | SQLite 与上传采样的数据目录，默认 `./data` |
| `SMTP_HOST` / `SMTP_PORT` | 否 | SMTP 服务器地址与端口；不配置时验证码直接打印在终端（本地开发模式） |
| `SMTP_SECURE` | 否 | `1` = 465 端口隐式 TLS；`0` = STARTTLS |
| `SMTP_USER` / `SMTP_PASS` | 否 | SMTP 认证账号与密码 |
| `SMTP_FROM` | 否 | 发信人显示名与地址 |
| `SMTP_IGNORE_TLS` | 否 | `1` = 明文直连不升级 TLS（仅限内网可信环境） |
| `SMTP_TLS_INSECURE` | 否 | `1` = 使用 TLS 但不校验证书（仅限内网可信环境） |
| `TRUST_PROXY` | 否 | 部署在反代（如 Traefik）之后时设为 `1`，信任 `X-Forwarded-*`，限速按真实 IP 计算 |
| `SECURE_COOKIES` | 否 | 设为 `1` 后会话 cookie 带 `Secure`，仅 HTTPS 下发；本地开发不设 |
<!-- /AUTO-GENERATED:env -->

## 测试

- `npm test`：起一个真实服务实例，用 Playwright 跑注册验证、答题同步、上传采样、切换音源等全流程。需要本机可用的 Chromium，路径可用环境变量 `CHROMIUM_PATH` 指定。
- `node tests/theory.mjs`：乐理课测试，直接在 Node 里 import `client/src/engine/index.js`，对拼写引擎跑标准答案比对，33 档各出 300 题检查不变式，并对每一课每一档做界面冒烟。

新增功能时：
- 纯逻辑放进 `client/src/engine/`（不依赖 DOM，Node 和浏览器都能 import），方便被 `tests/theory.mjs` 直接单测。
- 新增/修改 API 行为时，优先在 `tests/e2e.mjs` 里补对应流程。

## 代码风格

本仓库未配置 ESLint/Prettier 或 pre-commit hook；`npm run typecheck`（TypeScript）是唯一强制的静态检查，提交前请确保其通过。风格上请参照相邻代码的既有写法（如 `server/*.js` 的路由组织方式、`client/src/engine/*.js` 的纯函数风格）保持一致。

## 提交前检查清单

- [ ] `npm run typecheck` 通过
- [ ] `npm test`（如改动涉及前端交互或服务端 API）通过
- [ ] 如改动乐理引擎（`th-*.js`）或指板引擎（`fret.js` / `drills.js`），跑过 `node tests/theory.mjs`
- [ ] 涉及部署相关环境变量（`TRUST_PROXY` / `SECURE_COOKIES` / `DATA_DIR`）的改动已同步到 `docs/RUNBOOK.md` 与 README「部署」一节
