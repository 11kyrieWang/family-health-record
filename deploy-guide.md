# 🌐 家庭健康档案网站部署指南

## 📋 部署选项

### 方案一：GitHub Pages（推荐 - 免费）

#### 步骤1：创建GitHub仓库
1. 登录 [GitHub](https://github.com)
2. 点击 "New repository"
3. 仓库名称建议：`family-health-record`
4. 设置为 Public（公开）
5. 点击 "Create repository"

#### 步骤2：上传文件
1. 将 `deploy/github-pages/` 文件夹中的所有文件上传到仓库
2. 或者使用 Git 命令：
```bash
git clone https://github.com/您的用户名/family-health-record.git
cd family-health-record
# 复制 deploy/github-pages/ 中的所有文件到此文件夹
git add .
git commit -m "初始化家庭健康档案网站"
git push origin main
```

#### 步骤3：启用GitHub Pages
1. 进入仓库设置（Settings）
2. 滚动到 "Pages" 部分
3. Source 选择 "Deploy from a branch"
4. Branch 选择 "main"
5. 点击 "Save"

#### 步骤4：获取网站地址
- 网站地址格式：`https://您的用户名.github.io/family-health-record/`
- 通常几分钟后网站就能访问了

#### 📱 分享给家人
1. 复制网站地址
2. 在微信群或家庭群中分享
3. 家人可以直接在手机浏览器中打开使用
4. 支持添加到手机主屏幕（PWA）

---

### 方案二：Netlify（免费，更快）

#### 步骤1：注册Netlify
1. 访问 [netlify.com](https://netlify.com)
2. 使用GitHub账户登录

#### 步骤2：部署网站
1. 点击 "New site from Git"
2. 选择 GitHub，授权访问
3. 选择您的仓库
4. Build settings 留空
5. 点击 "Deploy site"

#### 步骤3：自定义域名（可选）
1. 进入 Site settings
2. 点击 "Change site name"
3. 输入自定义名称，如：`wang-family-health`
4. 网站地址变为：`https://wang-family-health.netlify.app`

---

### 方案三：Vercel（免费，最快）

#### 步骤1：注册Vercel
1. 访问 [vercel.com](https://vercel.com)
2. 使用GitHub账户登录

#### 步骤2：导入项目
1. 点击 "New Project"
2. 从GitHub导入您的仓库
3. 保持默认设置
4. 点击 "Deploy"

#### 步骤3：获取地址
- 自动分配域名，如：`family-health-record.vercel.app`

---

## 🔧 自定义配置

### 修改家庭成员
编辑 `app.js` 文件，找到：
```javascript
this.familyMembers = ['王庆生', '何秀英', '王利华', '王利伟', '王洪艳'];
```
修改为您的家庭成员姓名。

### 添加图标文件
1. 使用在线工具生成PWA图标：[realfavicongenerator.net](https://realfavicongenerator.net)
2. 上传一个512x512的图标文件
3. 下载生成的图标包
4. 将图标文件上传到网站根目录

### 修改应用名称
编辑 `manifest.json` 文件中的：
```json
{
  "name": "您的应用名称",
  "short_name": "简短名称"
}
```

---

## 📱 移动端优化

### 添加到主屏幕
**iOS Safari：**
1. 打开网站
2. 点击分享按钮
3. 选择"添加到主屏幕"

**Android Chrome：**
1. 打开网站
2. 点击菜单按钮
3. 选择"添加到主屏幕"

### 微信中使用
1. 在微信中打开网站链接
2. 点击右上角"..."菜单
3. 选择"在浏览器中打开"
4. 然后可以添加到主屏幕

---

## 🔒 数据安全说明

### 本地存储
- 所有数据存储在用户的浏览器本地
- 不会上传到服务器
- 每个用户的数据相互独立

### 数据备份
1. 定期使用"导出数据"功能
2. 将CSV文件保存到云盘
3. 可以通过导入功能恢复数据

### 隐私保护
- 网站采用HTTPS加密传输
- 符合PWA安全标准
- 支持离线使用

---

## 🛠 故障排除

### 网站无法访问
1. 检查GitHub Pages是否启用
2. 确认仓库设置为Public
3. 等待5-10分钟让部署生效

### 数据丢失
1. 检查浏览器是否清除了本地存储
2. 尝试使用之前导出的CSV文件
3. 确保在同一浏览器中使用

### 功能异常
1. 清除浏览器缓存
2. 检查浏览器控制台错误
3. 确保JavaScript已启用

---

## 📞 技术支持

### 常见问题
- **Q**: 能否同步数据到云端？
- **A**: 当前版本专注于本地存储，保护隐私。未来可能添加可选的云同步功能。

- **Q**: 是否支持多人协作？
- **A**: 每个设备的数据独立，可以通过导出/导入功能在设备间传输数据。

- **Q**: 如何更新应用？
- **A**: 直接访问网站即可获得最新版本，PWA会自动更新。

### 获取帮助
1. 查看控制台错误信息
2. 检查浏览器兼容性
3. 确保网络连接正常

---

## 🎉 部署成功！

恭喜！您的家庭健康档案网站已经成功部署。现在您可以：

1. **分享给家人**：将网站链接发到家庭群
2. **添加到主屏幕**：像APP一样使用
3. **开始记录数据**：血压、用药、症状等
4. **定期导出备份**：保护重要的健康数据

享受便捷的家庭健康管理吧！ 🏥❤️
