
# SIMPAL POS - 餐厅点餐系统

一个现代化的餐厅POS（销售点）系统，基于React + TypeScript + Vite构建，提供完整的餐厅管理功能。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-18.3.1-blue.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.0+-blue.svg)

## ✨ 功能特性

### 🍽️ 点餐管理
- **堂食点餐**: 支持桌台选择和订单管理
- **外带点餐**: 客户信息收集和订单处理
- **外卖配送**: 地址管理和配送费计算
- **订单修改**: 实时修改现有订单

### 🏪 餐厅管理
- **桌台管理**: 实时桌台状态监控
- **员工管理**: 员工登录、打卡和权限控制
- **预约管理**: 客户预约和桌台分配
- **模式切换**: 前台模式、桌台模式、自定义模式

### 💳 支付系统
- **多种支付方式**: 刷卡、现金、分单支付
- **小费调整**: 灵活的小费管理
- **批量处理**: 批量小费调整功能
- **分单功能**: 订单拆分和独立支付

### 📊 数据管理
- **实时报表**: 销售数据和统计信息
- **交易记录**: 完整的交易历史
- **员工考勤**: 工时统计和打卡记录

## 🚀 快速开始

### 环境要求
- Node.js 18.0.0 或更高版本
- npm 或 yarn 包管理器

### 安装依赖
```bash
npm install
```

### 开发环境启动
```bash
npm run dev
```
访问 [http://localhost:3000](http://localhost:3000) 查看应用

### 生产环境构建
```bash
npm run build
```
构建后的文件将输出到 `build` 目录

## 📁 项目结构

```
src/
├── components/          # React组件
│   ├── ui/             # 基础UI组件
│   └── ...             # 业务组件
├── data/               # 数据文件
├── styles/             # 样式文件
├── guidelines/         # 开发指南
├── App.tsx            # 主应用组件
└── main.tsx           # 应用入口
```

## 🛠️ 技术栈

- **前端框架**: React 18.3.1
- **类型系统**: TypeScript
- **构建工具**: Vite 6.3.5
- **UI组件库**: Radix UI
- **样式方案**: Tailwind CSS
- **状态管理**: React Hooks
- **图标库**: Lucide React
- **表单处理**: React Hook Form
- **图表库**: Recharts

## 📱 界面预览

### 设备绑定
- 设备注册和绑定流程
- 安全代码验证
- 员工PIN码登录

### 点餐界面
- 直观的菜单展示
- 实时订单管理
- 多种支付选项

### 管理面板
- 桌台状态监控
- 员工管理
- 数据统计

## 🔧 开发指南

### 代码规范
- 使用TypeScript进行类型检查
- 遵循React Hooks最佳实践
- 组件化开发，保持代码复用性

### 提交规范
- feat: 新功能
- fix: 修复bug
- docs: 文档更新
- style: 代码格式调整
- refactor: 代码重构
- test: 测试相关
- chore: 构建过程或辅助工具的变动

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🤝 贡献指南

欢迎贡献代码！请查看 [CONTRIBUTING.md](CONTRIBUTING.md) 了解如何参与项目开发。

## 📞 支持

如果您遇到任何问题或有建议，请：
1. 查看 [Issues](https://github.com/your-username/IOSpage-Webversion/issues) 页面
2. 创建新的Issue描述问题
3. 或联系开发团队

## 🔗 相关链接

- [Figma设计稿](https://www.figma.com/design/jvJa1DlBYRDkSWrpe9Ep6L/%E4%B8%BB%E7%95%8C%E9%9D%A2--Dashboard-)
- [Vite文档](https://vitejs.dev/)
- [React文档](https://react.dev/)
- [Tailwind CSS文档](https://tailwindcss.com/)

---

⭐ 如果这个项目对您有帮助，请给我们一个星标！
  