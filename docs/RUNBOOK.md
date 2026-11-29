# 运维手册

部署目标：IthacaServer / trainear.jadynwu.com（IthacaServer v2 git-source 单容器模式，配置放在 IthacaServer 仓库的 `apps/trainear/`：`app.env`、`docker-compose.yml`、`config/Dockerfile`）。

## 部署流程

1. 把改动推到本仓库 `main` 分支。
2. `ssh trainear 'ops deploy'` 拉取最新代码并重建/重启容器。
3. 验证：
   - `ssh trainear 'ops status'` 确认容器状态为运行中
   - `ssh trainear 'ops logs'` 查看启动日志，确认没有报错（尤其 SMTP 配置、数据目录权限）
4. 如需回滚，参照 IthacaServer 仓库的回滚流程（本应用没有独立的回滚脚本，依赖 git 历史 + `ops deploy` 到指定 commit）。

## 健康检查

- `GET /api/health` → `{ ok: true }`
- 容器内 healthcheck 与平台探活共用此端点，连续失败会被平台标记为不健康。

## 关键部署环境变量

| 变量 | 作用 | 何时需要 |
|------|------|----------|
| `TRUST_PROXY=1` | 信任 Traefik 等反代注入的 `X-Forwarded-*`，限速按真实客户端 IP 计算 | 任何部署在反代之后的环境 |
| `SECURE_COOKIES=1` | 会话 cookie 加 `Secure`，仅 HTTPS 下发 | 任何通过 HTTPS 对外提供服务的环境 |
| `DATA_DIR` | SQLite 数据库与上传采样所在目录（容器内 `/data`，宿主侧挂载到 `apps/trainear/data/app`） | 生产环境必须正确挂载，否则重启丢数据 |

本地开发不设置以上三个变量即可。

## 数据与备份

- 数据库（better-sqlite3）与用户上传的音频采样都落在 `DATA_DIR` 下，没有独立的数据库类型需要单独 dump（`DB_TYPE=""`）。
- 备份：`ssh trainear 'ops backup'`，直接打包整个数据目录即备份全部账号与进度。
- 恢复：把备份内容还原到宿主侧的 `apps/trainear/data/app`，重启容器。

## 常见问题与处理

| 现象 | 可能原因 | 处理 |
|------|----------|------|
| 收不到注册/登录验证码邮件 | 未配置 SMTP 环境变量 | 默认是「console 模式」：验证码直接打印在容器日志，`ops logs` 查看；要真实发信需在 `app.env` 配好 `SMTP_*` |
| 内网 SMTP（如 Stalwart）连接失败或证书报错 | 明文直连未开 `SMTP_IGNORE_TLS`，或自签证书未开 `SMTP_TLS_INSECURE` | 仅在可信内网环境下设置 `SMTP_IGNORE_TLS=1` / `SMTP_TLS_INSECURE=1` |
| 反代后登录状态异常 / 限速按同一 IP 计算 | 未设 `TRUST_PROXY=1` | 确认反代（Traefik）转发 `X-Forwarded-*`，并设置该环境变量 |
| HTTPS 环境下登录后很快掉线 | Cookie 未设 `Secure`，被浏览器或中间层处理异常 | 确认已设置 `SECURE_COOKIES=1` |
| 容器重启后数据丢失 | `DATA_DIR` 未正确挂载到持久化宿主目录 | 检查 `docker-compose.yml` 的 volume 映射是否指向 `apps/trainear/data/app` |
| 健康检查反复失败 | 服务未监听预期端口，或启动时异常退出 | `ops logs` 查看启动报错；确认 `PORT` 与平台探活配置一致（默认 8321） |

## 告警与升级路径

本项目目前没有接入独立的告警/监控系统；容器层面的健康检查由 IthacaServer 平台统一处理（探活失败会反映在平台的容器状态上）。发现持续不健康或数据异常时，直接按上方「部署流程」排查并必要时回滚。
