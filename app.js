// ============================================
// 主应用逻辑
// 负责整合各个组件，协调它们之间的通信
// ============================================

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
        // 订单列表组件实例
        this.orderListComponent = null;
        
        // 订单详情组件实例
        this.orderDetailComponent = null;

        // 初始化应用
        this.init();
    }

    /**
     * 初始化应用
     * 创建组件实例并建立它们之间的联系
     */
    init() {
        console.log('🎮 游戏陪玩订单质检后台 启动中...');

        // ============================================
        // 1. 创建订单详情组件
        // ============================================
        // 说明：先创建详情组件，因为列表组件选中订单时需要调用详情组件的方法
        // 
        // 参数说明：
        // - 'order-detail-container': DOM容器的ID
        // - 第二个参数是一个回调函数，当用户点击"提交质检"按钮时会调用这个函数
        this.orderDetailComponent = new OrderDetailComponent(
            'order-detail-container',
            (orderId, hasViolation) => {
                // 这个箭头函数就是回调函数
                // 当用户在详情组件中点击"提交质检"时，会执行这里的代码
                this.handleSubmit(orderId, hasViolation);
            }
        );

        // ============================================
        // 2. 创建订单列表组件
        // ============================================
        // 参数说明：
        // - 'order-list-container': DOM容器的ID
        // - 第二个参数是一个回调函数，当用户点击某个订单时会调用这个函数
        this.orderListComponent = new OrderListComponent(
            'order-list-container',
            (order) => {
                // 这个箭头函数就是回调函数
                // 当用户在列表组件中点击某个订单时，会执行这里的代码
                // 我们需要告诉详情组件显示这个订单的信息
                this.orderDetailComponent.showOrderDetail(order);
            }
        );

        console.log('✅ 应用初始化完成！');
    }

    /**
     * 处理提交质检
     * 当用户在详情组件中点击"提交质检"按钮时调用
     * 
     * @param {number} orderId - 订单ID
     * @param {boolean} hasViolation - 是否有违规
     */
    handleSubmit(orderId, hasViolation) {
        console.log(`📝 提交质检: 订单ID=${orderId}, 违规=${hasViolation}`);

        // ============================================
        // 第一步：更新数据
        // ============================================
        // 调用 MockData 中的 updateOrderInspection 方法
        // 这个方法会把订单状态从 'pending' 改为 'completed'
        // 并设置 hasViolation 字段
        const success = MockData.updateOrderInspection(orderId, hasViolation);

        if (!success) {
            // 如果更新失败（订单不存在），显示错误提示
            this.orderDetailComponent.showToast('提交失败，订单不存在');
            return;
        }

        // ============================================
        // 第二步：刷新列表组件
        // ============================================
        // 1. 刷新订单列表（因为订单状态改变了，需要从"待质检"移到"已完成"）
        this.orderListComponent.refreshList();
        
        // 2. 更新标签上的数量显示
        this.orderListComponent.updateCounts();

        // ============================================
        // 第三步：刷新详情组件
        // ============================================
        // 让详情组件重新获取最新的订单数据并渲染
        // 这样提交按钮会变成"已完成质检"的状态
        this.orderDetailComponent.refreshAfterSubmit();

        // ============================================
        // 第四步：显示成功提示
        // ============================================
        // 生成提示消息
        const violationText = hasViolation ? '有违规' : '无违规';
        const message = `✅ 质检成功！判定结果：${violationText}`;
        
        // 调用详情组件的 showToast 方法显示提示
        this.orderDetailComponent.showToast(message);

        console.log('✅ 质检提交成功！');
    }
}

// ============================================
// 页面加载完成后启动应用
// ============================================
// 
// 为什么要用 DOMContentLoaded 事件？
// 因为浏览器加载网页是有顺序的：
// 1. 先解析 HTML 结构
// 2. 然后加载外部资源（CSS、JS、图片等）
// 3. 最后触发 DOMContentLoaded 事件，表示 DOM 已经准备就绪
// 
// 我们的代码需要操作 DOM 元素（比如创建组件时需要获取容器元素）
// 所以必须确保 DOM 已经加载完成后再执行代码
//
// 当然，由于我们把 <script> 标签放在了 </body> 之前
// 理论上不写 DOMContentLoaded 也可以，但这是一个好习惯
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // 创建应用实例，启动整个应用
    window.app = new QualityInspectionApp();
});

// ============================================
// 代码结构总结
// ============================================
// 
// 整个应用的文件结构：
// 
// 📁 pc/
// ├── 📄 index.html          # 入口HTML文件，页面结构
// ├── 📄 style.css           # 所有样式
// ├── 📄 mockData.js         # 假数据和数据操作方法
// ├── 📄 OrderListComponent.js    # 订单列表组件（左侧）
// ├── 📄 OrderDetailComponent.js  # 订单详情组件（右侧）
// └── 📄 app.js              # 主应用逻辑，整合所有组件
// 
// 组件之间的关系：
// 
// ┌─────────────────────────────────────────────────────┐
// │                    QualityInspectionApp              │
// │                    (app.js - 主应用)                  │
// ├──────────────────────────┬──────────────────────────┤
// │                          │                          │
// │    OrderListComponent    │   OrderDetailComponent   │
// │    (订单列表 - 左侧)       │   (订单详情 - 右侧)       │
// │                          │                          │
// │  - 显示订单列表            │  - 显示订单详情           │
// │  - 标签切换（待/已完成）    │  - 录音播放模拟           │
// │  - 选中订单触发回调         │  - 违规标记选择           │
// │                          │  - 提交质检触发回调        │
// └──────────────────────────┴──────────────────────────┘
// 
// 数据流：
// 1. 用户点击列表中的订单 → 触发 onOrderSelect 回调
//    → 详情组件显示该订单
// 
// 2. 用户在详情组件中选择违规状态，点击提交
//    → 触发 onSubmit 回调
//    → 主应用更新数据
//    → 刷新列表和详情显示
// 
// 这种"组件 + 回调函数"的设计模式是前端开发中非常常见的
// 它让每个组件只关心自己的事情，通过回调函数来和外部通信
// 这样代码结构清晰，易于理解和维护
// ============================================
