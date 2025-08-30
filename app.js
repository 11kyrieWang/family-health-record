// 家庭健康档案管理系统 - 增强版
class HealthRecordSystem {
    constructor() {
        this.currentMember = null;
        this.familyMembers = ['王庆生', '何秀英', '王利华', '王利伟', '王洪艳'];
        this.memberAvatars = {
            '王庆生': 'fas fa-user-tie',
            '何秀英': 'fas fa-female',
            '王利华': 'fas fa-male',
            '王利伟': 'fas fa-user',
            '王洪艳': 'fas fa-female'
        };
        
        this.initializeData();
        this.initializePWA();
        this.bindEvents();
        this.updateMemberStats();
    }

    // 初始化数据结构
    initializeData() {
        const existingData = localStorage.getItem('familyHealthData');
        if (!existingData) {
            const initialData = {};
            this.familyMembers.forEach(member => {
                initialData[member] = {
                    bloodPressure: [],
                    medication: [],
                    symptoms: []
                };
            });
            localStorage.setItem('familyHealthData', JSON.stringify(initialData));
        }
    }

    // 初始化PWA功能
    initializePWA() {
        // 检查Service Worker支持
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('sw.js')
                    .then(registration => {
                        console.log('SW registered: ', registration);
                    })
                    .catch(registrationError => {
                        console.log('SW registration failed: ', registrationError);
                    });
            });
        }

        // 处理安装提示
        let deferredPrompt;
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            this.showInstallPrompt();
        });

        // 安装按钮事件
        document.addEventListener('click', (e) => {
            if (e.target.id === 'installBtn' && deferredPrompt) {
                deferredPrompt.prompt();
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        console.log('用户接受了安装提示');
                    }
                    deferredPrompt = null;
                    this.hideInstallPrompt();
                });
            }
            
            if (e.target.id === 'dismissBtn') {
                this.hideInstallPrompt();
            }
        });
    }

    // 显示安装提示
    showInstallPrompt() {
        const installPrompt = document.getElementById('installPrompt');
        if (installPrompt) {
            installPrompt.style.display = 'block';
            setTimeout(() => {
                installPrompt.classList.add('show');
            }, 100);
        }
    }

    // 隐藏安装提示
    hideInstallPrompt() {
        const installPrompt = document.getElementById('installPrompt');
        if (installPrompt) {
            installPrompt.classList.remove('show');
            setTimeout(() => {
                installPrompt.style.display = 'none';
            }, 300);
        }
    }

    // 绑定事件
    bindEvents() {
        document.addEventListener('DOMContentLoaded', () => {
            this.initializeUI();
        });

        // 点击成员卡片事件
        document.addEventListener('click', (e) => {
            const memberCard = e.target.closest('.member-card');
            if (memberCard) {
                const memberName = memberCard.dataset.member;
                this.enterMemberPage(memberName);
            }

            // 分享按钮事件
            if (e.target.id === 'shareBtn' || e.target.closest('#shareBtn')) {
                this.shareApp();
            }

            // 选项卡切换
            if (e.target.classList.contains('tab')) {
                this.switchTab(e.target);
            }

            // 返回按钮
            if (e.target.id === 'backBtn' || e.target.closest('#backBtn')) {
                this.backToHome();
            }

            // 导出按钮
            if (e.target.id === 'exportBtn' || e.target.closest('#exportBtn')) {
                this.exportData(this.currentMember);
            }
        });

        // 表单提交事件
        document.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (e.target.id === 'bloodPressureForm') {
                this.addBloodPressure(this.currentMember);
            } else if (e.target.id === 'medicationForm') {
                this.addMedication(this.currentMember);
            } else if (e.target.id === 'symptomsForm') {
                this.addSymptom(this.currentMember);
            }
        });

        // 监听存储变化（多标签页同步）
        window.addEventListener('storage', (e) => {
            if (e.key === 'familyHealthData') {
                this.updateMemberStats();
                if (this.currentMember) {
                    this.loadMemberData(this.currentMember);
                }
            }
        });
    }

    // 初始化UI
    initializeUI() {
        this.updateMemberStats();
    }

    // 切换选项卡
    switchTab(tabElement) {
        const tabName = tabElement.dataset.tab;
        
        // 移除所有活动状态
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // 添加活动状态
        tabElement.classList.add('active');
        const targetContent = document.getElementById(tabName + 'Tab');
        if (targetContent) {
            targetContent.classList.add('active');
        }
    }

    // 分享应用
    async shareApp() {
        const shareData = {
            title: '家庭健康档案管理系统',
            text: '一个方便记录家庭成员血压、用药、症状等健康数据的应用',
            url: window.location.href
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                // 备用分享方案
                this.fallbackShare(shareData);
            }
        } catch (err) {
            console.log('分享失败:', err);
            this.fallbackShare(shareData);
        }
    }

    // 备用分享方案
    fallbackShare(shareData) {
        const url = encodeURIComponent(shareData.url);
        const text = encodeURIComponent(shareData.text);
        
        // 检测微信环境
        if (this.isWechat()) {
            alert('请点击右上角分享按钮，将应用分享给家人');
            return;
        }

        // 复制到剪贴板
        if (navigator.clipboard) {
            navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`)
                .then(() => {
                    this.showToast('链接已复制到剪贴板，您可以分享给家人了！');
                });
        } else {
            // 显示分享对话框
            this.showShareDialog(shareData);
        }
    }

    // 检测微信环境
    isWechat() {
        return /micromessenger/i.test(navigator.userAgent);
    }

    // 显示分享对话框
    showShareDialog(shareData) {
        const dialog = document.createElement('div');
        dialog.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center;">
                <div style="background: white; padding: 30px; border-radius: 15px; max-width: 400px; margin: 20px; text-align: center;">
                    <h3 style="margin-bottom: 15px; color: #2d3748;">分享给家人</h3>
                    <p style="margin-bottom: 20px; color: #666;">复制下面的链接分享给家人使用：</p>
                    <input type="text" value="${shareData.url}" readonly style="width: 100%; padding: 10px; border: 2px solid #e2e8f0; border-radius: 8px; margin-bottom: 15px; font-size: 14px;">
                    <div style="display: flex; gap: 10px; justify-content: center;">
                        <button onclick="this.parentElement.parentElement.parentElement.remove(); navigator.clipboard && navigator.clipboard.writeText('${shareData.url}').then(() => alert('已复制到剪贴板'));" style="background: #667eea; color: white; border: none; padding: 10px 20px; border-radius: 20px; cursor: pointer;">复制链接</button>
                        <button onclick="this.parentElement.parentElement.parentElement.remove();" style="background: #e2e8f0; color: #4a5568; border: none; padding: 10px 20px; border-radius: 20px; cursor: pointer;">关闭</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);
    }

    // 显示提示信息
    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div style="position: fixed; top: 20px; right: 20px; background: ${type === 'success' ? '#38a169' : '#e53e3e'}; color: white; padding: 15px 20px; border-radius: 10px; z-index: 2000; box-shadow: 0 5px 15px rgba(0,0,0,0.2); transform: translateX(100%); transition: transform 0.3s ease;">
                <i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}-circle" style="margin-right: 8px;"></i>
                ${message}
            </div>
        `;
        
        document.body.appendChild(toast);
        
        // 显示动画
        setTimeout(() => {
            toast.firstElementChild.style.transform = 'translateX(0)';
        }, 100);
        
        // 自动隐藏
        setTimeout(() => {
            toast.firstElementChild.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    // 更新成员统计信息
    updateMemberStats() {
        const data = this.getData();
        this.familyMembers.forEach(member => {
            const statsElement = document.getElementById(`stats-${member}`);
            if (statsElement) {
                const memberData = data[member] || { bloodPressure: [], medication: [], symptoms: [] };
                const totalRecords = memberData.bloodPressure.length + memberData.medication.length + memberData.symptoms.length;
                
                if (totalRecords === 0) {
                    statsElement.textContent = '暂无记录';
                } else {
                    statsElement.innerHTML = `
                        <small>
                            血压: ${memberData.bloodPressure.length} | 
                            用药: ${memberData.medication.length} | 
                            症状: ${memberData.symptoms.length}
                        </small>
                    `;
                }
            }
        });
    }

    // 获取存储的数据
    getData() {
        const data = localStorage.getItem('familyHealthData');
        return data ? JSON.parse(data) : {};
    }

    // 保存数据
    saveData(data) {
        localStorage.setItem('familyHealthData', JSON.stringify(data));
        this.updateMemberStats();
    }

    // 进入成员页面
    enterMemberPage(memberName) {
        this.currentMember = memberName;
        
        // 隐藏主页面，显示成员页面
        const memberPage = document.getElementById('memberPage');
        memberPage.style.display = 'block';
        
        // 更新页面标题
        document.getElementById('memberName').textContent = `${memberName} 的健康档案`;
        
        // 加载数据
        this.loadMemberData(memberName);
        
        // 设置默认时间
        this.setDefaultDateTime();
        
        // 滚动到顶部
        memberPage.scrollTop = 0;
    }

    // 返回主页
    backToHome() {
        const memberPage = document.getElementById('memberPage');
        memberPage.style.display = 'none';
        this.currentMember = null;
        
        // 重置为第一个选项卡
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        document.querySelector('.tab[data-tab="bloodPressure"]').classList.add('active');
        document.getElementById('bloodPressureTab').classList.add('active');
    }

    // 加载成员数据
    loadMemberData(memberName) {
        const data = this.getData();
        const memberData = data[memberName] || { bloodPressure: [], medication: [], symptoms: [] };
        
        // 更新血压记录
        this.updateBloodPressureRecords(memberData.bloodPressure, memberName);
        
        // 更新用药记录
        this.updateMedicationRecords(memberData.medication, memberName);
        
        // 更新症状记录
        this.updateSymptomsRecords(memberData.symptoms, memberName);
    }

    // 更新血压记录显示
    updateBloodPressureRecords(records, memberName) {
        const container = document.getElementById('bloodPressureRecords');
        if (!container) return;
        
        if (records.length === 0) {
            container.innerHTML = '<div class="empty-state">暂无血压记录</div>';
            return;
        }
        
        const tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>日期时间</th>
                        <th>收缩压</th>
                        <th>舒张压</th>
                        <th>状态评估</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${records.map((record, index) => `
                        <tr>
                            <td>${new Date(record.time).toLocaleString('zh-CN')}</td>
                            <td><strong>${record.systolic}</strong> mmHg</td>
                            <td><strong>${record.diastolic}</strong> mmHg</td>
                            <td><span class="bp-status bp-${this.getBloodPressureLevel(record.systolic, record.diastolic)}">${this.evaluateBloodPressure(record.systolic, record.diastolic)}</span></td>
                            <td>
                                <button class="delete-btn" onclick="healthSystem.deleteRecord('${memberName}', 'bloodPressure', ${index})">
                                    <i class="fas fa-trash"></i> 删除
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        container.innerHTML = tableHTML;
    }

    // 更新用药记录显示
    updateMedicationRecords(records, memberName) {
        const container = document.getElementById('medicationRecords');
        if (!container) return;
        
        if (records.length === 0) {
            container.innerHTML = '<div class="empty-state">暂无用药记录</div>';
            return;
        }
        
        const tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>服用时间</th>
                        <th>药品名称</th>
                        <th>剂量</th>
                        <th>频率</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${records.map((record, index) => `
                        <tr>
                            <td>${new Date(record.time).toLocaleString('zh-CN')}</td>
                            <td><strong>${record.name}</strong></td>
                            <td>${record.dosage}</td>
                            <td>${record.frequency}</td>
                            <td>
                                <button class="delete-btn" onclick="healthSystem.deleteRecord('${memberName}', 'medication', ${index})">
                                    <i class="fas fa-trash"></i> 删除
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        container.innerHTML = tableHTML;
    }

    // 更新症状记录显示
    updateSymptomsRecords(records, memberName) {
        const container = document.getElementById('symptomsRecords');
        if (!container) return;
        
        if (records.length === 0) {
            container.innerHTML = '<div class="empty-state">暂无症状记录</div>';
            return;
        }
        
        const tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>时间</th>
                        <th>症状类型</th>
                        <th>严重程度</th>
                        <th>描述</th>
                        <th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    ${records.map((record, index) => `
                        <tr>
                            <td>${new Date(record.time).toLocaleString('zh-CN')}</td>
                            <td><strong>${record.type}</strong></td>
                            <td><span class="severity-${record.severity}">${record.severity}</span></td>
                            <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${record.description}">${record.description}</td>
                            <td>
                                <button class="delete-btn" onclick="healthSystem.deleteRecord('${memberName}', 'symptoms', ${index})">
                                    <i class="fas fa-trash"></i> 删除
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        
        container.innerHTML = tableHTML;
    }

    // 设置默认时间
    setDefaultDateTime() {
        const now = new Date();
        const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
        
        const timeInputs = ['bloodPressureTime', 'medicationTime', 'symptomTime'];
        timeInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.value = localDateTime;
            }
        });
    }

    // 获取血压等级
    getBloodPressureLevel(systolic, diastolic) {
        if (systolic < 120 && diastolic < 80) return 'normal';
        if (systolic < 130 && diastolic < 80) return 'elevated';
        if (systolic < 140 || diastolic < 90) return 'stage1';
        if (systolic < 160 || diastolic < 100) return 'stage2';
        return 'stage3';
    }

    // 评估血压状态
    evaluateBloodPressure(systolic, diastolic) {
        if (systolic < 120 && diastolic < 80) return '正常';
        if (systolic < 130 && diastolic < 80) return '正常高值';
        if (systolic < 140 || diastolic < 90) return '高血压1级';
        if (systolic < 160 || diastolic < 100) return '高血压2级';
        return '高血压3级';
    }

    // 添加血压记录
    addBloodPressure(memberName) {
        const systolic = document.getElementById('systolic').value;
        const diastolic = document.getElementById('diastolic').value;
        const time = document.getElementById('bloodPressureTime').value;

        if (!systolic || !diastolic || !time) {
            this.showToast('请填写完整的血压信息', 'error');
            return;
        }

        if (systolic < 50 || systolic > 300 || diastolic < 30 || diastolic > 200) {
            this.showToast('血压数值不在正常范围内，请检查', 'error');
            return;
        }

        const data = this.getData();
        if (!data[memberName]) {
            data[memberName] = { bloodPressure: [], medication: [], symptoms: [] };
        }
        
        data[memberName].bloodPressure.unshift({
            systolic: parseInt(systolic),
            diastolic: parseInt(diastolic),
            time: time,
            timestamp: Date.now()
        });

        this.saveData(data);
        this.loadMemberData(memberName);
        
        // 清空表单
        document.getElementById('systolic').value = '';
        document.getElementById('diastolic').value = '';
        this.setDefaultDateTime();
        
        this.showToast('血压记录已保存');
    }

    // 添加用药记录
    addMedication(memberName) {
        const name = document.getElementById('medicationName').value.trim();
        const dosage = document.getElementById('dosage').value.trim();
        const frequency = document.getElementById('frequency').value;
        const time = document.getElementById('medicationTime').value;

        if (!name || !dosage || !frequency || !time) {
            this.showToast('请填写完整的用药信息', 'error');
            return;
        }

        const data = this.getData();
        if (!data[memberName]) {
            data[memberName] = { bloodPressure: [], medication: [], symptoms: [] };
        }
        
        data[memberName].medication.unshift({
            name: name,
            dosage: dosage,
            frequency: frequency,
            time: time,
            timestamp: Date.now()
        });

        this.saveData(data);
        this.loadMemberData(memberName);
        
        // 清空表单
        document.getElementById('medicationName').value = '';
        document.getElementById('dosage').value = '';
        document.getElementById('frequency').value = '';
        this.setDefaultDateTime();
        
        this.showToast('用药记录已保存');
    }

    // 添加症状记录
    addSymptom(memberName) {
        const type = document.getElementById('symptomType').value;
        const severity = document.getElementById('severity').value;
        const time = document.getElementById('symptomTime').value;
        const description = document.getElementById('symptomDescription').value.trim();

        if (!type || !severity || !time) {
            this.showToast('请填写完整的症状信息', 'error');
            return;
        }

        const data = this.getData();
        if (!data[memberName]) {
            data[memberName] = { bloodPressure: [], medication: [], symptoms: [] };
        }
        
        data[memberName].symptoms.unshift({
            type: type,
            severity: severity,
            time: time,
            description: description || '无特殊描述',
            timestamp: Date.now()
        });

        this.saveData(data);
        this.loadMemberData(memberName);
        
        // 清空表单
        document.getElementById('symptomType').value = '';
        document.getElementById('severity').value = '';
        document.getElementById('symptomDescription').value = '';
        this.setDefaultDateTime();
        
        this.showToast('症状记录已保存');
    }

    // 删除记录
    deleteRecord(memberName, category, index) {
        if (!confirm('确定要删除这条记录吗？')) {
            return;
        }

        const data = this.getData();
        data[memberName][category].splice(index, 1);
        this.saveData(data);
        this.loadMemberData(memberName);
        
        this.showToast('记录已删除');
    }

    // 导出数据
    exportData(memberName) {
        const data = this.getData();
        const memberData = data[memberName];
        
        if (!memberData || (memberData.bloodPressure.length === 0 && memberData.medication.length === 0 && memberData.symptoms.length === 0)) {
            this.showToast('暂无数据可导出', 'error');
            return;
        }
        
        // 创建CSV内容
        const BOM = '\uFEFF'; // UTF-8 BOM for Excel compatibility
        let csvContent = BOM + `${memberName} 健康档案导出\n`;
        csvContent += `导出时间：${new Date().toLocaleString('zh-CN')}\n\n`;
        
        // 血压数据
        if (memberData.bloodPressure.length > 0) {
            csvContent += '血压记录\n';
            csvContent += '日期时间,收缩压(mmHg),舒张压(mmHg),状态评估\n';
            memberData.bloodPressure.forEach(record => {
                csvContent += `${new Date(record.time).toLocaleString('zh-CN')},${record.systolic},${record.diastolic},${this.evaluateBloodPressure(record.systolic, record.diastolic)}\n`;
            });
            csvContent += '\n';
        }
        
        // 用药数据
        if (memberData.medication.length > 0) {
            csvContent += '用药记录\n';
            csvContent += '服用时间,药品名称,剂量,频率\n';
            memberData.medication.forEach(record => {
                csvContent += `${new Date(record.time).toLocaleString('zh-CN')},${record.name},${record.dosage},${record.frequency}\n`;
            });
            csvContent += '\n';
        }
        
        // 症状数据
        if (memberData.symptoms.length > 0) {
            csvContent += '症状记录\n';
            csvContent += '时间,症状类型,严重程度,描述\n';
            memberData.symptoms.forEach(record => {
                const description = record.description.replace(/"/g, '""'); // 转义CSV中的引号
                csvContent += `${new Date(record.time).toLocaleString('zh-CN')},${record.type},${record.severity},"${description}"\n`;
            });
        }
        
        // 创建下载链接
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${memberName}_健康档案_${new Date().toISOString().slice(0, 10)}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        this.showToast('数据导出成功！');
    }

    // 获取应用统计信息
    getAppStats() {
        const data = this.getData();
        let totalRecords = 0;
        let totalMembers = 0;
        
        Object.keys(data).forEach(member => {
            totalMembers++;
            const memberData = data[member];
            totalRecords += memberData.bloodPressure.length + memberData.medication.length + memberData.symptoms.length;
        });
        
        return {
            totalMembers,
            totalRecords,
            lastUpdate: localStorage.getItem('lastUpdate') || '从未'
        };
    }
}

// 全局变量
let healthSystem;

// 初始化系统
document.addEventListener('DOMContentLoaded', function() {
    healthSystem = new HealthRecordSystem();
});

// Service Worker 注册
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('sw.js')
            .then(function(registration) {
                console.log('ServiceWorker registration successful');
            }, function(err) {
                console.log('ServiceWorker registration failed: ', err);
            });
    });
}

// 防止表单重复提交
let formSubmitting = false;
document.addEventListener('submit', function(e) {
    if (formSubmitting) {
        e.preventDefault();
        return false;
    }
    formSubmitting = true;
    setTimeout(() => {
        formSubmitting = false;
    }, 1000);
});

// 页面可见性 API - 自动保存提醒
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // 页面隐藏时保存当前状态
        localStorage.setItem('lastActiveTime', Date.now());
    } else {
        // 页面重新显示时检查数据
        if (healthSystem) {
            healthSystem.updateMemberStats();
        }
    }
});

// 错误处理
window.addEventListener('error', function(e) {
    console.error('Application error:', e.error);
    // 可以在这里添加错误上报逻辑
});

// 在线/离线状态检测
window.addEventListener('online', function() {
    console.log('应用已连接到网络');
});

window.addEventListener('offline', function() {
    console.log('应用已离线');
});

// 添加CSS样式到头部
const additionalStyles = `
<style>
.bp-status {
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
}

.bp-normal { background: #c6f6d5; color: #22543d; }
.bp-elevated { background: #fef5e7; color: #744210; }
.bp-stage1 { background: #fed7d7; color: #742a2a; }
.bp-stage2 { background: #fed7d7; color: #742a2a; }
.bp-stage3 { background: #fed7d7; color: #742a2a; }

.severity-轻微 { color: #38a169; }
.severity-中等 { color: #d69e2e; }
.severity-严重 { color: #e53e3e; }
.severity-非常严重 { color: #9b2c2c; font-weight: bold; }

.toast {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 2000;
    pointer-events: none;
}
</style>
`;

document.head.insertAdjacentHTML('beforeend', additionalStyles);
