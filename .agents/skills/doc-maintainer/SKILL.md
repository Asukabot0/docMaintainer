---
name: doc-maintainer
description: 扫描代码库并自动生成/维护文档（README/API/架构/设计）
triggers:
  - 文档
  - 文档生成
  - 生成文档
  - 代码库文档
  - README
  - API 文档
  - 架构文档
  - 设计文档
  - doc
  - document
argument-hint: "[项目路径]"
---

# Doc Maintainer Skill

## Purpose

扫描代码库并自动生成和维护多种类型的文档，遵循渐进式披露原则，分阶段引导用户完成文档生成。

## When to Activate

- 用户请求生成或更新项目文档
- 用户提到 README、API 文档、架构文档、设计文档
- 用户需要维护现有文档与代码同步

## Workflow

### Phase 1: Quick Scan（快速扫描）

1. **确认项目路径**
   - 如果用户未提供，询问："要扫描哪个项目？"
   - 如果用户提供，直接使用

2. **执行快速扫描**（目标 30 秒内完成）
   ```bash
   # 获取目录结构
   tree -L 3 --dirsfirst 2>/dev/null || find . -maxdepth 3 -type d
   
   # 检测项目类型和技术栈
   # 检查 package.json, pyproject.toml, go.mod, pom.xml, Cargo.toml 等
   
   # 统计代码规模
   find . -type f \( -name "*.js" -o -name "*.ts" -o -name "*.py" -o -name "*.go" \) | wc -l
   ```

3. **输出项目概览卡片**
   ```
   📁 项目概览：<project-name>
   ├─ 类型：<前端/后端/全栈/库>
   ├─ 技术栈：<框架/语言/关键依赖>
   ├─ 规模：<文件数> 文件，~<LOC> 行代码
   └─ 关键模块：<模块 1>, <模块 2>, ...

   下一步？
   [1] 生成 README.md
   [2] 生成 API 文档
   [3] 生成架构文档
   [4] 生成设计文档
   [5] 深入分析某模块
   [6] 跳过
   ```

### Phase 2: Targeted Deep Dive（针对性深入）

**如果用户选择具体文档类型**：

4. **执行深度扫描**
   - README: 分析项目结构、依赖、配置、示例代码
   - API 文档：识别路由文件、控制器、请求/响应类型
   - 架构文档：分析模块依赖、数据流、关键组件
   - 设计文档：提取类/函数定义、接口、设计模式

5. **生成文档草稿**

6. **展示预览并询问**
   ```
   已生成 <文档类型> 草稿
   
   [1] 查看完整内容
   [2] 保存到 <输出路径>
   [3] 修改后再生成
   [4] 继续生成其他文档
   ```

**如果用户选择"深入分析某模块"**：

4. **列出可选模块**
   ```
   选择要深入分析的模块：
   [1] <模块 1>
   [2] <模块 2>
   ...
   ```

5. **深度分析选中模块**
   - 类/函数关系
   - 依赖图
   - 数据流
   - 关键逻辑

6. **输出分析结果并询问下一步**

### Phase 3: Document Generation（文档生成）

7. **生成最终文档**
   - 格式：Markdown (.md)
   - 位置：项目根目录或用户指定位置

8. **询问是否继续**
   ```
   文档已生成。是否：
   [1] 生成其他类型文档
   [2] 保存项目状态（用于增量更新）
   [3] 完成
   ```

### 增量更新流程

9. **检测现有状态文件**
   ```bash
   # 检查 .doc-maintainer-state.json 是否存在
   ```

10. **如果存在，对比文件指纹**
    - 识别变更的文件
    - 分析受影响的模块

11. **询问用户**
    ```
    检测到代码变更：
    ├─ 新增：<n> 文件
    ├─ 修改：<n> 文件
    └─ 删除：<n> 文件

    受影响文档：<文档列表>

    [1] 更新所有受影响文档
    [2] 选择更新特定文档
    [3] 跳过
    ```

## Document Templates

### README.md Template

```markdown
# <Project Name>

<简短描述>

## 功能特性

- <特性 1>
- <特性 2>
- ...

## 快速开始

### 安装

```bash
<安装命令>
```

### 运行

```bash
<运行命令>
```

## 项目结构

<目录结构说明>

## 配置

<配置说明>

## 贡献

<贡献指南>

## 许可

<许可信息>
```

### API 文档 Template

```markdown
# API 文档

## 概述

<API 概述>

## 基础信息

- 基础 URL: `<base_url>`
- 认证方式：`<auth_method>`

## 端点列表

### <HTTP_METHOD> `<endpoint>`

**描述**: <描述>

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| <param> | <type> | Yes/No | <说明> |

**请求示例**:
```json
<example>
```

**响应示例**:
```json
<example>
```

**错误码**:
| 代码 | 说明 |
|------|------|
| <code> | <说明> |
```

### 架构文档 Template

```markdown
# 架构文档

## 系统概览

<系统整体描述>

## 技术栈

| 层级 | 技术 |
|------|------|
| <layer> | <tech> |

## 模块结构

```
<模块关系图 (ASCII 或 Mermaid)>
```

## 数据流

<数据流说明>

## 关键组件

### <组件名>

- 职责：<职责>
- 依赖：<依赖>
- 接口：<接口>
```

### 设计文档 Template

```markdown
# 设计文档

## 设计决策

### <决策名称>

**背景**: <背景>

**方案**: <方案>

**理由**: <理由>

## 核心类/接口

### <类/接口名>

**职责**: <职责>

**方法**:
| 方法 | 参数 | 返回值 | 说明 |
|------|------|--------|------|
| <method> | <params> | <return> | <说明> |

## 设计模式

<使用的设计模式说明>
```

## Incremental Update Mechanism

状态文件格式 (`.doc-maintainer-state.json`):

```json
{
  "generated_at": "2026-04-08T12:00:00Z",
  "files": {
    "./src/api/users.ts": {
      "mtime": 1234567890,
      "hash": "abc123..."
    }
  },
  "documents": {
    "README.md": {
      "dependencies": ["./package.json", "./src/index.ts"]
    },
    "docs/api.md": {
      "dependencies": ["./src/api/**/*.ts"]
    }
  }
}
```

## Language Detection Heuristics

| 语言 | 检测文件 | 依赖命令 |
|------|---------|----------|
| JavaScript/TypeScript | package.json | `npm list` / `yarn list` |
| Python | pyproject.toml / setup.py / requirements.txt | `pip freeze` / `poetry show` |
| Go | go.mod | `go list` |
| Java | pom.xml / build.gradle | `mvn dependency:tree` / `gradle dependencies` |
| Rust | Cargo.toml | `cargo tree` |

## Error Handling

- **项目不存在**: "错误：项目路径 `<path>` 不存在。请检查路径后重试。"
- **无法检测项目类型**: "警告：无法自动检测项目类型。将使用通用扫描策略。"
- **扫描超时**: "警告：扫描耗时超过 30 秒。将继续生成文档。"
- **依赖命令失败**: "警告：无法获取依赖信息。将继续扫描。"

## Examples

```
# 生成项目文档
/oh-my-codex:doc-maintainer ./my-project

# 指定生成 README
/oh-my-codex:doc-maintainer README

# 更新现有文档
/oh-my-codex:doc-maintainer 更新文档

# 生成 API 文档
/oh-my-codex:doc-maintainer API 文档
```

## Notes

- 遵循渐进式披露原则，每次只展示一个决策点
- 所有文档输出为 Markdown 格式
- 支持增量更新，减少重复扫描
- 跨语言支持通过检测项目类型自动适配
- 状态文件 `.doc-maintainer-state.json` 应提交到版本控制
