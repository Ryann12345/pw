// ============================================
// 订单列表组件
// 负责管理和渲染左侧的订单列表区域
// 包含：标签切换（待质检/已完成）、订单卡片展示、选中订单
// ============================================

/**
 * 订单列表组件类
 * 封装了订单列表的所有逻辑和渲染
 */
class OrderListComponent {
    /**
     * 构造函数
     * @param {string} containerId - 组件容器的DOM元素ID
     * @param {Function} onOrderSelect - 订单选中时的回调函数
     */
    constructor(containerId, onOrderSelect) {
        console.log(`[OrderListComponent] 正在初始化，容器ID: ${containerId}`);
        
        // 保存容器元素
        this.container = document.getElementById(containerId);
        
        // 检查容器是否存在
        if (!this.container) {
            console.error(`[OrderListComponent] 错误: 找不到容器元素，ID: ${containerId}`);
            console.error('[OrderListComponent] 请确保 HTML 中有一个元素的 id="order-list-container"');
            return;
        }
        
        console.log(`[OrderListComponent] 找到容器元素:`, this.container);
        
        // 保存回调函数（当选中订单时调用）
        this.onOrderSelect = onOrderSelect;
        
        // 当前选中的订单ID
        this.selectedOrderId = null;
        
        // 当前激活的标签页
        this.currentTab = 'pending'; // 'pending' 或 'completed'
        
        // 初始化组件
        this.init();
    }

    /**
     * 初始化组件
     * 渲染初始UI并绑定事件
     */
    init() {
        console.log('[OrderListComponent] 开始初始化组件...');
        
        try {
            // 检查 MockData 是否可用
            if (typeof MockData === 'undefined') {
                console.error('[OrderListComponent] 错误: MockData 未定义！');
                console.error('[OrderListComponent] 请确保 mockData.js 在 OrderListComponent.js 之前加载');
                return;
            }
            
            console.log('[OrderListComponent] MockData 可用，数据数量:', MockData.getAllOrders().length);
            
            // 先渲染基本结构（标签栏和列表容器）
            console.log('[OrderListComponent] 渲染基本结构...');
            this.renderBasicStructure();
            
            // 绑定标签切换事件
            console.log('[OrderListComponent] 绑定标签切换事件...');
            this.bindTabEvents();
            
            // 加载并渲染订单列表
            console.log('[OrderListComponent] 渲染订单列表...');
            this.refreshList();
            
            console.log('[OrderListComponent] ✅ 组件初始化完成！');
        } catch (error) {
            console.error('[OrderListComponent] ❌ 初始化失败:', error);
            console.error('[OrderListComponent] 错误信息:', error.message);
            console.error('[OrderListComponent] 错误堆栈:', error.stack);
        }
    }

    /**
     * 渲染基本结构
     * 创建标签栏和订单列表容器
     */
    renderBasicStructure() {
        // 获取待质检和已完成的订单数量，用于显示在标签上
        const pendingCount = MockData.getOrdersByStatus('pending').length;
        const completedCount = MockData.getOrdersByStatus('completed').length;

        // 使用模板字符串创建HTML结构
        this.container.innerHTML = `
            <!-- 标签切换栏 -->
            <div class="order-tabs">
                <!-- 待质检标签 -->
                <button class="tab-btn active" data-tab="pending">
                    待质检
                    <span class="count">${pendingCount}</span>
                </button>
                
                <!-- 已完成标签 -->
                <button class="tab-btn" data-tab="completed">
                    已完成
                    <span class="count">${completedCount}</span>
                </button>
            </div>
            
            <!-- 订单列表容器 -->
            <div class="order-list" id="order-list-content">
                <!-- 订单卡片将通过JavaScript动态渲染到这里 -->
            </div>
        `;
    }

    /**
     * 绑定标签切换事件
     * 给标签按钮添加点击事件监听
     */
    bindTabEvents() {
        // 获取所有标签按钮
        const tabButtons = this.container.querySelectorAll('.tab-btn');

        // 遍历每个标签按钮，添加点击事件
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                // 获取按钮上的 data-tab 属性值
                const tab = button.dataset.tab;
                
                // 切换到该标签页
                this.switchTab(tab);
            });
        });
    }

    /**
     * 切换标签页
     * @param {string} tab - 要切换到的标签页 ('pending' 或 'completed')
     */
    switchTab(tab) {
        // 如果已经是当前标签，不做任何操作
        if (tab === this.currentTab) {
            return;
        }

        // 更新当前标签状态
        this.currentTab = tab;

        // 更新标签按钮的激活样式
        const tabButtons = this.container.querySelectorAll('.tab-btn');
        tabButtons.forEach(button => {
            // 移除所有按钮的 active 类
            button.classList.remove('active');
            
            // 如果是当前切换到的标签，添加 active 类
            if (button.dataset.tab === tab) {
                button.classList.add('active');
            }
        });

        // 清除之前选中的订单
        this.selectedOrderId = null;

        // 刷新订单列表
        this.refreshList();
    }

    /**
     * 刷新订单列表
     * 根据当前标签页获取对应状态的订单并渲染
     */
    refreshList() {
        // 根据当前标签页获取对应状态的订单数据
        const orders = MockData.getOrdersByStatus(this.currentTab);
        
        // 获取订单列表容器元素
        const listContainer = this.container.querySelector('#order-list-content');

        // 如果没有订单，显示空状态提示
        if (orders.length === 0) {
            listContainer.innerHTML = `
                <div class="empty-list">
                    <div class="icon">📭</div>
                    <div class="text">暂无${this.currentTab === 'pending' ? '待质检' : '已完成'}的订单</div>
                </div>
            `;
            return;
        }

        // 有订单，生成订单卡片的HTML
        let html = '';
        
        // 遍历订单数组，为每个订单生成卡片HTML
        orders.forEach(order => {
            // 生成订单卡片HTML，并追加到 html 字符串中
            html += this.createOrderCardHTML(order);
        });

        // 将生成的HTML插入到容器中
        listContainer.innerHTML = html;

        // 为每个订单卡片绑定点击事件
        this.bindOrderCardEvents();
    }

    /**
     * 创建单个订单卡片的HTML
     * @param {Object} order - 订单对象
     * @returns {string} 订单卡片的HTML字符串
     */
    createOrderCardHTML(order) {
        // 判断当前订单是否被选中
        const isSelected = order.id === this.selectedOrderId;
        
        // 生成选中状态的CSS类名
        const selectedClass = isSelected ? 'selected' : '';

        // 生成评分星星
        const starsHTML = this.renderStars(order.userRating);

        // 生成状态标签文本
        const statusText = order.status === 'pending' ? '待质检' : '已完成';
        
        // 如果是已完成状态，显示违规判定结果
        let statusSubText = '';
        if (order.status === 'completed') {
            statusSubText = order.hasViolation ? '(有违规)' : '(无违规)';
        }

        // 返回订单卡片的HTML字符串
        return `
            <!-- 单个订单卡片 -->
            <div class="order-card ${selectedClass}" data-order-id="${order.id}">
                
                <!-- 订单头部：订单号和状态 -->
                <div class="order-card-header">
                    <span class="order-no">${order.orderNo}</span>
                    <span class="status-tag ${order.status}">
                        ${statusText}${statusSubText}
                    </span>
                </div>
                
                <!-- 订单内容：详细信息 -->
                <div class="order-card-content">
                    
                    <!-- 陪玩师信息行 -->
                    <div class="order-info-row">
                        <span class="order-info-label">陪玩师:</span>
                        <span class="order-info-value">${order.playmateName}</span>
                    </div>
                    
                    <!-- 游戏名称行 -->
                    <div class="order-info-row">
                        <span class="order-info-label">游戏:</span>
                        <span class="order-info-value">${order.gameName}</span>
                    </div>
                    
                    <!-- 时长和评分行 -->
                    <div class="order-info-row">
                        <span class="order-info-label">时长:</span>
                        <span class="order-info-value">${order.duration} 分钟</span>
                    </div>
                    
                    <!-- 用户评分行 -->
                    <div class="order-info-row">
                        <span class="order-info-label">评分:</span>
                        <span class="order-info-value star-rating">
                            ${starsHTML}
                            <span style="margin-left: 4px; color: #666;">${order.userRating}分</span>
                        </span>
                    </div>
                </div>
                
                <!-- 订单底部：创建时间 -->
                <div class="order-card-footer">
                    创建时间: ${order.createTime}
                </div>
            </div>
        `;
    }

    /**
     * 渲染评分星星
     * @param {number} rating - 评分（1-5）
     * @returns {string} 星星HTML
     */
    renderStars(rating) {
        let starsHTML = '';
        
        // 循环5次，生成5颗星
        for (let i = 1; i <= 5; i++) {
            // 如果当前循环次数小于等于评分，显示实心星，否则显示空心星
            if (i <= rating) {
                starsHTML += '★';  // 实心星
            } else {
                starsHTML += '<span class="empty-star">★</span>';  // 空心星
            }
        }
        
        return starsHTML;
    }

    /**
     * 绑定订单卡片的点击事件
     * 为所有订单卡片添加点击事件监听
     */
    bindOrderCardEvents() {
        // 获取所有订单卡片元素
        const orderCards = this.container.querySelectorAll('.order-card');

        // 遍历每个卡片，添加点击事件
        orderCards.forEach(card => {
            card.addEventListener('click', () => {
                // 从 data-order-id 属性获取订单ID
                const orderId = parseInt(card.dataset.orderId);
                
                // 选中该订单
                this.selectOrder(orderId);
            });
        });
    }

    /**
     * 选中某个订单
     * @param {number} orderId - 订单ID
     */
    selectOrder(orderId) {
        // 更新当前选中的订单ID
        this.selectedOrderId = orderId;

        // 更新所有订单卡片的选中样式
        const orderCards = this.container.querySelectorAll('.order-card');
        orderCards.forEach(card => {
            // 移除所有卡片的 selected 类
            card.classList.remove('selected');
            
            // 如果是当前选中的订单，添加 selected 类
            if (parseInt(card.dataset.orderId) === orderId) {
                card.classList.add('selected');
            }
        });

        // 调用回调函数，通知主应用有订单被选中
        if (this.onOrderSelect) {
            // 获取完整的订单数据
            const order = MockData.getOrderById(orderId);
            
            // 调用回调，传入订单数据
            this.onOrderSelect(order);
        }
    }

    /**
     * 更新标签上的订单数量显示
     * 在提交质检后需要调用这个方法来更新数字
     */
    updateCounts() {
        // 获取最新的订单数量
        const pendingCount = MockData.getOrdersByStatus('pending').length;
        const completedCount = MockData.getOrdersByStatus('completed').length;

        // 更新标签上的数字显示
        const tabButtons = this.container.querySelectorAll('.tab-btn');
        tabButtons.forEach(button => {
            const countSpan = button.querySelector('.count');
            if (button.dataset.tab === 'pending') {
                countSpan.textContent = pendingCount;
            } else if (button.dataset.tab === 'completed') {
                countSpan.textContent = completedCount;
            }
        });
    }
}

// 将组件类导出，方便其他文件使用
window.OrderListComponent = OrderListComponent;
