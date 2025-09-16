# 贡献指南

感谢您对 SIMPAL POS 项目的关注！我们欢迎任何形式的贡献，包括但不限于：

- 🐛 报告 Bug
- ✨ 提出新功能建议
- 📝 改进文档
- 🔧 提交代码修复
- 🎨 改进用户界面

## 开发环境设置

### 1. Fork 项目
点击项目页面右上角的 "Fork" 按钮，将项目 fork 到您的 GitHub 账户。

### 2. 克隆项目
```bash
git clone https://github.com/your-username/IOSpage-Webversion.git
cd IOSpage-Webversion
```

### 3. 安装依赖
```bash
npm install
```

### 4. 启动开发服务器
```bash
npm run dev
```

### 5. 创建功能分支
```bash
git checkout -b feature/your-feature-name
# 或
git checkout -b fix/your-bug-fix
```

## 代码规范

### TypeScript
- 使用 TypeScript 进行类型检查
- 为所有函数和组件添加类型注解
- 避免使用 `any` 类型，优先使用具体类型

### React 组件
- 使用函数式组件和 Hooks
- 组件名使用 PascalCase
- 文件名使用 PascalCase（如：`UserProfile.tsx`）
- 每个组件一个文件

### 样式规范
- 使用 Tailwind CSS 类名
- 避免内联样式
- 保持响应式设计

### 代码格式
- 使用 Prettier 进行代码格式化
- 使用 ESLint 进行代码检查
- 保持一致的缩进（2个空格）

## 提交规范

我们使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

### 类型说明
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整（不影响代码逻辑）
- `refactor`: 代码重构
- `test`: 添加或修改测试
- `chore`: 构建过程或辅助工具的变动

### 示例
```bash
feat(ordering): 添加外带点餐功能
fix(payment): 修复支付金额计算错误
docs(readme): 更新安装说明
```

## 提交流程

### 1. 提交代码
```bash
git add .
git commit -m "feat: 添加新功能"
```

### 2. 推送分支
```bash
git push origin feature/your-feature-name
```

### 3. 创建 Pull Request
1. 访问您的 fork 页面
2. 点击 "New Pull Request"
3. 选择正确的分支
4. 填写 PR 描述
5. 等待代码审查

## Pull Request 指南

### PR 描述模板
```markdown
## 变更描述
简要描述此 PR 的变更内容

## 变更类型
- [ ] Bug 修复
- [ ] 新功能
- [ ] 文档更新
- [ ] 代码重构
- [ ] 其他

## 测试
- [ ] 已测试新功能
- [ ] 已测试现有功能
- [ ] 已更新相关文档

## 截图（如适用）
添加相关截图

## 相关 Issue
Closes #123
```

### 代码审查清单
- [ ] 代码符合项目规范
- [ ] 添加了必要的测试
- [ ] 更新了相关文档
- [ ] 没有破坏现有功能
- [ ] 代码已通过所有检查

## 报告 Bug

### Bug 报告模板
```markdown
## Bug 描述
简要描述 bug 的情况

## 重现步骤
1. 进入页面 '...'
2. 点击 '...'
3. 滚动到 '...'
4. 看到错误

## 预期行为
描述您期望的行为

## 实际行为
描述实际发生的行为

## 环境信息
- OS: [e.g. Windows 10]
- 浏览器: [e.g. Chrome 91]
- 版本: [e.g. 1.0.0]

## 截图
如果适用，添加截图

## 额外信息
添加任何其他相关信息
```

## 功能建议

### 功能建议模板
```markdown
## 功能描述
简要描述您建议的功能

## 使用场景
描述在什么情况下会使用此功能

## 预期效果
描述此功能将如何改善用户体验

## 替代方案
描述您考虑过的其他解决方案

## 额外信息
添加任何其他相关信息
```

## 开发工具推荐

### VS Code 扩展
- ES7+ React/Redux/React-Native snippets
- TypeScript Importer
- Tailwind CSS IntelliSense
- Prettier - Code formatter
- ESLint

### 浏览器扩展
- React Developer Tools
- Redux DevTools

## 联系方式

如果您有任何问题，可以通过以下方式联系我们：

- 创建 [Issue](https://github.com/your-username/IOSpage-Webversion/issues)
- 发送邮件到 [your-email@example.com]

## 致谢

感谢所有为项目做出贡献的开发者！您的贡献让项目变得更好。

---

再次感谢您的贡献！🎉
