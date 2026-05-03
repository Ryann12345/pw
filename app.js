// ============================================
// 主应用逻辑
// 负责整合各个组件，协调它们之间的通信
// ============================================

console.log('============================================');
console.log('🎮 游戏陪玩订单质检后台');
console.log('============================================');
console.log('[App] 页面开始加载...');

// 检查 DOM 是否准备好
if (document.readyState === 'loading') {
    console.log('[App] DOM 正在加载中，等待 DOMContentLoaded 事件...');
} else {
    console.log('[App] DOM 已经加载完成');
}

/**
 * 主应用类
 * 管理整个应用的状态和组件间的交互
 */
class QualityInspectionApp {
    /**
     * 构造函数
     * 初始化应用
     */
    constructor() {
        console.log('[App] 开始创建应用实例...');
        
        // 订单列表组件实例
        this.orderListComponent = null;
        
        // 订单详情组件实例
        this.orderDetailComponent = null;

        try {
            // 初始化应用
            this.init();
        } catch (error) {
            console.error('[App] ❌ 应用初始化失败:', error);
            console.error('[App] 错误信息:', error.message);
            console.error('[App] 错误堆栈:', error.stack);
            
            // 在页面上显示错误信息，方便调试
            this.showErrorOnPage(error);
        }
    }

    /**
     * 在页面上显示错误信息（方便调试）
     * @param {Error} error - 错误对象
     */
    showErrorOnPage(error) {
        const errorHTML = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: #fff2f0;
                border: 2px solid #ff4d4f;
                border-radius: 12px;
                padding: 30px;
                max-width: 600px;
                box-shadow: 0 4px 20px rgba(0,0,0,0.2);
                z-index: 9999;
                font-family: 'Microsoft YaHei', sans-serif;
            ">
                <h2 style="color: #ff4d4f; margin-bottom: 15px; font-size: 18px;">
                    ❌ 页面加载出错
                </h2>
                <div style="background: white; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <p style="color: #333; margin: 0 0 10px 0;">
                        <strong>错误信息:</strong> ${error.message}
                    </p>
                    <details style="margin-top: 10px;">
                        <summary style="cursor: pointer; color: #666; font-size: 14px;">
                            点击查看详细错误信息
                        </summary>
                        <pre style="
                            margin-top: 10px;
                            padding: 10px;
                            background: #f5f5f5;
                            border-radius: 4px;
                            font-size: 12px;
                            overflow-x: auto;
                            white-space: pre-wrap;
                        ">${error.stack || '无堆栈信息'}</pre>
                    </details>
                </div>
                <div style="color: #666; font-size: 14px; line-height: 1.6;">
                    <p><strong>请按以下步骤排查：</strong></p>
                    <ol style="margin: 10px 0 0 20px; padding: 0;">
                        <li>打开浏览器开发者工具（按 F12）</li>
                        <li>查看 Console（控制台）标签页的错误信息</li>
                        <li>检查 Network（网络）标签页，确认所有 JS 文件都加载成功</li>
                    </ol>
                </div>
            </div>
        `;
        
        // 插入到 body 中
        const errorDiv = document.createElement('div');
        errorDiv.innerHTML = errorHTML;
        document.body.appendChild(errorDiv);
    }

    /**
     * 初始化应用
     * 创建组件实例并建立它们之间的联系
     */
    init() {
        console.log('[App] 开始初始化应用...');

        // ============================================
        // 前置检查
        // ============================================
        
        console.log('[App] 执行前置检查...');
        
        // 检查 OrderDetailComponent 类是否可用
        if (typeof OrderDetailComponent === 'undefined') {
            throw new Error('OrderDetailComponent 类未定义！请检查 OrderDetailComponent.js 是否正确加载');
        }
        console.log('[App] ✓ OrderDetailComponent 类已定义');
        
        // 检查 OrderListComponent 类是否可用
        if (typeof OrderListComponent === 'undefined') {
            throw new Error('OrderListComponent 类未定义！请检查 OrderListComponent.js 是否正确加载');
        }
        console.log('[App] ✓ OrderListComponent 类已定义');
        
        // 检查 MockData 是否可用
        if (typeof MockData === 'undefined') {
            throw new Error('MockData 未定义！请检查 mockData.js 是否正确加载');
        }
        console.log('[App] ✓ MockData 已定义');
        
        // 检查 HTML 元素是否存在
        const listContainer = document.getElementById('order-list-container');
        const detailContainer = document.getElementById('order-detail-container');
        
        if (!listContainer) {
            throw new Error('找不到 id="order-list-container" 的元素！请检查 HTML 结构');
        }
        console.log('[App] ✓ 找到 order-list-container 元素');
        
        if (!detailContainer) {
            throw new Error('找不到 id="order-detail-container" 的元素！请检查 HTML 结构');
        }
        console.log('[App] ✓ 找到 order-detail-container 元素');

        // ============================================
        // 1. 创建订单详情组件
        // ============================================
        console.log('[App] 创建订单详情组件...');
        
        this.orderDetailComponent = new OrderDetailComponent(
            'order-detail-container',
            (orderId, hasViolation) => {
                console.log(`[App] 收到提交质检回调: 订单ID=${orderId}, 违规=${hasViolation}`);
                this.handleSubmit(orderId, hasViolation);
            }
        );
        
        if (!this.orderDetailComponent.container) {
            throw new Error('订单详情组件初始化失败！');
        }

        // ============================================
        // 2. 创建订单列表组件
        // ============================================
        console.log('[App] 创建订单列表组件...');
        
        this.orderListComponent = new OrderListComponent(
            'order-list-container',
            (order) => {
                console.log(`[App] 收到订单选中回调: 订单ID=${order.id}, 陪玩师=${order.playmateName}`);
                this.orderDetailComponent.showOrderDetail(order);
            }
        );
        
        if (!this.orderListComponent.container) {
            throw new Error('订单列表组件初始化失败！');
        }

        console.log('[App] ✅ 应用初始化完成！');
        console.log('============================================');
        console.log('[App] 🎉 页面加载成功！');
        console.log('[App] 请打开浏览器开发者工具 (F12) 查看 Console 日志');
        console.log('============================================');
    }

    /**
     * 处理提交质检
     * 当用户在详情组件中点击"提交质检"按钮时调用
     * 
     * @param {number} orderId - 订单ID
     * @param {boolean} hasViolation - 是否有违规
     */
    handleSubmit(orderId, hasViolation) {
        console.log(`[App] 处理提交质检: 订单ID=${orderId}, 违规=${hasViolation}`);

        try {
            // ============================================
            // 第一步：更新数据
            // ============================================
            console.log('[App] 更新订单数据...');
            
            const success = MockData.updateOrderInspection(orderId, hasViolation);

            if (!success) {
                console.error('[App] 更新订单数据失败！');
                this.orderDetailComponent.showToast('提交失败，订单不存在');
                return;
            }
            
            console.log('[App] ✓ 订单数据更新成功');

            // ============================================
            // 第二步：刷新列表组件
            // ============================================
            console.log('[App] 刷新订单列表...');
            
            this.orderListComponent.refreshList();
            this.orderListComponent.updateCounts();
            
            console.log('[App] ✓ 订单列表刷新完成');

            // ============================================
            // 第三步：刷新详情组件
            // ============================================
            console.log('[App] 刷新订单详情...');
            
            this.orderDetailComponent.refreshAfterSubmit();
            
            console.log('[App] ✓ 订单详情刷新完成');

            // ============================================
            // 第四步：显示成功提示
            // ============================================
            const violationText = hasViolation ? '有违规' : '无违规';
            const message = `✅ 质检成功！判定结果：${violationText}`;
            
            console.log(`[App] 显示成功提示: ${message}`);
            this.orderDetailComponent.showToast(message);

            console.log('[App] ✅ 质检提交成功！');
        } catch (error) {
            console.error('[App] 提交质检时出错:', error);
            this.orderDetailComponent.showToast('提交失败：' + error.message);
        }
    }
}

// ============================================
// 页面加载完成后启动应用
// ============================================

console.log('[App] 注册 DOMContentLoaded 事件监听器...');

document.addEventListener('DOMContentLoaded', () => {
    console.log('[App] 收到 DOMContentLoaded 事件');
    console.log('[App] 开始启动应用...');
    
    try {
        // 创建应用实例，启动整个应用
        window.app = new QualityInspectionApp();
    } catch (error) {
        console.error('[App] 创建应用实例时出错:', error);
        
        // 即使出错，也尝试在页面上显示
        const tempApp = {
            showErrorOnPage: QualityInspectionApp.prototype.showErrorOnPage
        };
        tempApp.showErrorOnPage(error);
    }
});

// 添加一个备用的 window.onload 事件，以防 DOMContentLoaded 不触发
window.addEventListener('load', () => {
    console.log('[App] 收到 window.load 事件');
});

console.log('[App] 脚本执行完成，等待 DOM 加载...');

// ============================================
// 调试帮助信息
// ============================================
console.log('');
console.log('============================================');
console.log('📋 调试指南');
console.log('============================================');
console.log('1. 如果你看到页面黑屏或空白：');
console.log('   - 按 F12 打开开发者工具');
console.log('   - 查看 Console 标签页的红色错误信息');
console.log('   - 查看 Network 标签页，确认所有 .js 文件都加载成功（状态码 200）');
console.log('');
console.log('2. 文件加载顺序（重要！）：');
console.log('   1. mockData.js');
console.log('   2. OrderListComponent.js');
console.log('   3. OrderDetailComponent.js');
console.log('   4. app.js');
console.log('');
console.log('3. 如果某个 JS 文件加载失败：');
console.log('   - 检查文件名拼写是否正确（区分大小写）');
console.log('   - 检查文件路径是否正确');
console.log('   - 检查 Network 标签页中的错误信息');
console.log('============================================');
