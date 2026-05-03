// ============================================
// 订单详情组件
// 负责管理和渲染右侧的订单详情区域
// 包含：订单详情展示、录音播放模拟、违规标记选择、提交质检
// ============================================

/**
 * 订单详情组件类
 * 封装了订单详情的所有逻辑和渲染
 */
class OrderDetailComponent {
    /**
     * 构造函数
     * @param {string} containerId - 组件容器的DOM元素ID
     * @param {Function} onSubmit - 提交质检时的回调函数
     */
    constructor(containerId, onSubmit) {
        console.log(`[OrderDetailComponent] 正在初始化，容器ID: ${containerId}`);
        
        // 保存容器元素
        this.container = document.getElementById(containerId);
        
        // 检查容器是否存在
        if (!this.container) {
            console.error(`[OrderDetailComponent] 错误: 找不到容器元素，ID: ${containerId}`);
            console.error('[OrderDetailComponent] 请确保 HTML 中有一个元素的 id="order-detail-container"');
            return;
        }
        
        console.log(`[OrderDetailComponent] 找到容器元素:`, this.container);
        
        // 保存提交回调函数
        this.onSubmit = onSubmit;
        
        // 当前显示的订单数据
        this.currentOrder = null;
        
        // 当前选择的违规状态（null-未选择, true-有违规, false-无违规）
        this.selectedViolation = null;
        
        // 录音播放状态
        this.isPlaying = false;
        
        // 录音播放进度（0-100）
        this.playProgress = 0;
        
        // 播放定时器（用于模拟进度条推进）
        this.playTimer = null;

        // 初始化组件
        this.init();
    }

    /**
     * 初始化组件
     * 渲染空状态UI
     */
    init() {
        console.log('[OrderDetailComponent] 开始初始化组件...');
        
        try {
            // 初始状态显示"请选择订单"提示
            console.log('[OrderDetailComponent] 渲染空状态...');
            this.renderEmptyState();
            
            console.log('[OrderDetailComponent] ✅ 组件初始化完成！');
        } catch (error) {
            console.error('[OrderDetailComponent] ❌ 初始化失败:', error);
            console.error('[OrderDetailComponent] 错误信息:', error.message);
            console.error('[OrderDetailComponent] 错误堆栈:', error.stack);
        }
    }

    /**
     * 渲染空状态（未选择订单时）
     */
    renderEmptyState() {
        this.container.innerHTML = `
            <div class="empty-state">
                <div class="icon">📋</div>
                <div class="title">请选择一个订单</div>
                <div class="desc">点击左侧列表中的订单查看详情</div>
            </div>
        `;
    }

    /**
     * 显示订单详情
     * @param {Object} order - 订单对象
     */
    showOrderDetail(order) {
        // 保存当前订单数据
        this.currentOrder = order;
        
        // 重置违规选择状态
        this.selectedViolation = order.hasViolation;
        
        // 重置播放状态
        this.isPlaying = false;
        this.playProgress = 0;
        if (this.playTimer) {
            clearInterval(this.playTimer);
            this.playTimer = null;
        }

        // 渲染订单详情
        this.renderDetail();
    }

    /**
     * 渲染订单详情页面
     */
    renderDetail() {
        const order = this.currentOrder;
        
        // 生成评分星星（大号显示）
        const starsHTML = this.renderStars(order.userRating);

        // 生成违规标记的选中状态
        const noViolationClass = this.selectedViolation === false ? 'selected' : '';
        const hasViolationClass = this.selectedViolation === true ? 'selected' : '';

        // 生成播放按钮状态
        const playButtonClass = this.isPlaying ? 'playing' : '';
        const playButtonText = this.isPlaying ? '⏸' : '▶';

        // 生成提交按钮状态
        let submitButtonHTML = '';
        if (order.status === 'completed') {
            // 已完成质检
            const violationText = order.hasViolation ? '有违规' : '无违规';
            submitButtonHTML = `
                <button class="submit-btn completed" disabled>
                    ✓ 已完成质检 (${violationText})
                </button>
            `;
        } else {
            // 待质检状态
            const isDisabled = this.selectedViolation === null;
            const disabledAttr = isDisabled ? 'disabled' : '';
            submitButtonHTML = `
                <button class="submit-btn" id="submit-btn" ${disabledAttr}>
                    提交质检
                </button>
            `;
        }

        // 使用模板字符串创建完整的详情页面HTML
        this.container.innerHTML = `
            <div class="order-detail-content">
                
                <!-- 详情页头部 -->
                <div class="detail-header">
                    <h2>订单详情</h2>
                    <div class="order-no">订单号: ${order.orderNo}</div>
                </div>

                <!-- 基本信息区域 -->
                <div class="detail-section">
                    <div class="detail-section-title">基本信息</div>
                    
                    <div class="info-grid">
                        <!-- 陪玩师 -->
                        <div class="info-item">
                            <div class="label">陪玩师</div>
                            <div class="value">${order.playmateName}</div>
                        </div>
                        
                        <!-- 游戏名称 -->
                        <div class="info-item">
                            <div class="label">游戏</div>
                            <div class="value">${order.gameName}</div>
                        </div>
                        
                        <!-- 游戏时长 -->
                        <div class="info-item">
                            <div class="label">游戏时长</div>
                            <div class="value">${order.duration} 分钟</div>
                        </div>
                        
                        <!-- 用户评分 -->
                        <div class="info-item">
                            <div class="label">用户评分</div>
                            <div class="value">
                                <div class="big-rating">
                                    <span class="stars">${starsHTML}</span>
                                    <span class="score">${order.userRating}分</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 订单描述区域 -->
                <div class="detail-section">
                    <div class="detail-section-title">订单描述</div>
                    <div class="description-box">
                        ${order.description}
                    </div>
                </div>

                <!-- 录音播放区域 -->
                <div class="audio-section">
                    <div class="audio-section-title">🎧 录音播放（模拟）</div>
                    
                    <div class="audio-player">
                        <!-- 播放按钮 -->
                        <button class="play-btn ${playButtonClass}" id="play-btn">
                            ${playButtonText}
                        </button>
                        
                        <!-- 进度条容器 -->
                        <div class="progress-container">
                            <!-- 时间显示 -->
                            <div class="time-display">
                                <span id="current-time">${this.formatTime(this.playProgress)}</span>
                                <span id="total-time">${this.formatTime(order.duration * 60)}</span>
                            </div>
                            
                            <!-- 进度条 -->
                            <div class="progress-bar" id="progress-bar">
                                <div class="progress-fill" id="progress-fill" style="width: ${this.playProgress}%;"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 违规标记区域（只有待质检时显示） -->
                ${order.status === 'pending' ? `
                <div class="violation-section">
                    <div class="violation-title">请选择质检结果</div>
                    
                    <div class="violation-options">
                        <!-- 无违规按钮 -->
                        <button class="violation-btn no-violation ${noViolationClass}" data-violation="false">
                            <span class="icon">✅</span>
                            <span class="text">无违规</span>
                            <span class="sub-text">录音内容正常，无违规行为</span>
                        </button>
                        
                        <!-- 有违规按钮 -->
                        <button class="violation-btn has-violation ${hasViolationClass}" data-violation="true">
                            <span class="icon">⚠️</span>
                            <span class="text">有违规</span>
                            <span class="sub-text">存在违规行为，需进一步处理</span>
                        </button>
                    </div>
                </div>
                ` : ''}

                <!-- 提交按钮区域 -->
                <div class="action-section">
                    ${submitButtonHTML}
                </div>
            </div>
        `;

        // 绑定所有事件
        this.bindEvents();
    }

    /**
     * 渲染评分星星（大号）
     * @param {number} rating - 评分（1-5）
     * @returns {string} 星星HTML
     */
    renderStars(rating) {
        let starsHTML = '';
        
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                starsHTML += '★';  // 实心星
            } else {
                starsHTML += '<span class="empty-star">★</span>';  // 空心星
            }
        }
        
        return starsHTML;
    }

    /**
     * 将秒数格式化为 MM:SS 格式
     * @param {number} seconds - 秒数
     * @returns {string} 格式化后的时间字符串
     */
    formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        
        // 使用 padStart 补零，确保两位数
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    /**
     * 绑定所有事件
     */
    bindEvents() {
        // 1. 绑定播放按钮事件
        const playBtn = this.container.querySelector('#play-btn');
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                this.togglePlay();
            });
        }

        // 2. 绑定进度条点击事件
        const progressBar = this.container.querySelector('#progress-bar');
        if (progressBar) {
            progressBar.addEventListener('click', (e) => {
                this.handleProgressClick(e);
            });
        }

        // 3. 绑定违规选择按钮事件（只有待质检时才存在）
        const violationBtns = this.container.querySelectorAll('.violation-btn');
        violationBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 获取按钮上的 data-violation 属性值
                const violationValue = btn.dataset.violation === 'true';
                
                // 选择违规状态
                this.selectViolation(violationValue);
            });
        });

        // 4. 绑定提交按钮事件
        const submitBtn = this.container.querySelector('#submit-btn');
        if (submitBtn && !submitBtn.disabled) {
            submitBtn.addEventListener('click', () => {
                this.handleSubmit();
            });
        }
    }

    /**
     * 切换播放/暂停状态
     */
    togglePlay() {
        if (this.isPlaying) {
            // 当前正在播放，暂停
            this.pause();
        } else {
            // 当前暂停，开始播放
            this.play();
        }
    }

    /**
     * 开始播放（模拟）
     */
    play() {
        // 设置播放状态为 true
        this.isPlaying = true;

        // 更新播放按钮样式
        const playBtn = this.container.querySelector('#play-btn');
        playBtn.classList.add('playing');
        playBtn.textContent = '⏸';

        // 启动定时器，模拟进度条推进
        const totalDuration = this.currentOrder.duration * 60;  // 总秒数
        
        this.playTimer = setInterval(() => {
            // 每次增加 1 秒
            this.playProgress += (100 / totalDuration);
            
            // 如果进度超过 100%，停止
            if (this.playProgress >= 100) {
                this.playProgress = 100;
                this.pause();
            }
            
            // 更新进度条显示
            this.updateProgressDisplay();
        }, 1000);  // 每1秒更新一次
    }

    /**
     * 暂停播放
     */
    pause() {
        // 设置播放状态为 false
        this.isPlaying = false;

        // 更新播放按钮样式
        const playBtn = this.container.querySelector('#play-btn');
        playBtn.classList.remove('playing');
        playBtn.textContent = '▶';

        // 清除定时器
        if (this.playTimer) {
            clearInterval(this.playTimer);
            this.playTimer = null;
        }
    }

    /**
     * 处理进度条点击事件
     * @param {Event} e - 点击事件对象
     */
    handleProgressClick(e) {
        const progressBar = this.container.querySelector('#progress-bar');
        
        // 获取进度条的宽度
        const barWidth = progressBar.offsetWidth;
        
        // 获取点击位置相对于进度条左侧的距离
        const clickX = e.offsetX;
        
        // 计算点击位置的百分比
        const percentage = (clickX / barWidth) * 100;
        
        // 更新播放进度
        this.playProgress = percentage;
        
        // 更新显示
        this.updateProgressDisplay();
    }

    /**
     * 更新进度条显示
     */
    updateProgressDisplay() {
        const progressFill = this.container.querySelector('#progress-fill');
        const currentTimeSpan = this.container.querySelector('#current-time');
        
        if (progressFill) {
            progressFill.style.width = `${this.playProgress}%`;
        }
        
        if (currentTimeSpan && this.currentOrder) {
            const totalSeconds = this.currentOrder.duration * 60;
            const currentSeconds = (this.playProgress / 100) * totalSeconds;
            currentTimeSpan.textContent = this.formatTime(currentSeconds);
        }
    }

    /**
     * 选择违规状态
     * @param {boolean} violation - true=有违规, false=无违规
     */
    selectViolation(violation) {
        // 更新选中状态
        this.selectedViolation = violation;

        // 更新按钮样式
        const violationBtns = this.container.querySelectorAll('.violation-btn');
        violationBtns.forEach(btn => {
            // 移除所有按钮的 selected 类
            btn.classList.remove('selected');
            
            // 如果是当前选中的按钮，添加 selected 类
            const btnViolation = btn.dataset.violation === 'true';
            if (btnViolation === violation) {
                btn.classList.add('selected');
            }
        });

        // 启用提交按钮
        const submitBtn = this.container.querySelector('#submit-btn');
        if (submitBtn) {
            submitBtn.disabled = false;
        }
    }

    /**
     * 处理提交质检
     */
    handleSubmit() {
        // 检查是否选择了违规状态
        if (this.selectedViolation === null) {
            this.showToast('请先选择质检结果');
            return;
        }

        // 调用提交回调函数
        if (this.onSubmit && this.currentOrder) {
            this.onSubmit(this.currentOrder.id, this.selectedViolation);
        }
    }

    /**
     * 显示提示消息
     * @param {string} message - 提示消息内容
     */
    showToast(message) {
        // 检查是否已经有 toast 元素
        let toast = document.querySelector('.toast');
        
        // 如果没有，创建一个
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }

        // 设置消息内容
        toast.textContent = message;
        
        // 显示 toast
        toast.classList.add('show');

        // 3秒后隐藏
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    /**
     * 提交成功后刷新详情显示
     */
    refreshAfterSubmit() {
        if (this.currentOrder) {
            // 从数据中获取最新的订单信息
            const updatedOrder = MockData.getOrderById(this.currentOrder.id);
            
            // 如果找到更新后的订单，重新显示
            if (updatedOrder) {
                this.showOrderDetail(updatedOrder);
            }
        }
    }
}

// 将组件类导出，方便其他文件使用
window.OrderDetailComponent = OrderDetailComponent;
