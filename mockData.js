// ============================================
// 假数据文件 - 包含所有订单的模拟数据
// 为了让页面一打开就能看到效果，我们准备了一些假数据
// ============================================

/**
 * 订单数据数组
 * 每个订单对象包含以下属性：
 * - id: 订单唯一标识
 * - orderNo: 订单号（显示给用户看的）
 * - playmateName: 陪玩师名字
 * - gameName: 游戏名称
 * - duration: 游戏时长（分钟）
 * - userRating: 用户评分（1-5星）
 * - status: 订单状态（pending-待质检, completed-已完成）
 * - hasViolation: 是否有违规（null-未判定, true-有违规, false-无违规）
 * - createTime: 订单创建时间
 * - audioUrl: 录音文件地址（这里用假的）
 * - description: 订单描述
 */
const orderData = [
    // 待质检的订单
    {
        id: 1,
        orderNo: "YW202605010001",
        playmateName: "小草莓",
        gameName: "王者荣耀",
        duration: 120,
        userRating: 5,
        status: "pending",
        hasViolation: null,
        createTime: "2026-05-01 14:30:00",
        audioUrl: "audio/order_1.mp3",
        description: "用户要求陪玩上分，全程沟通顺畅"
    },
    {
        id: 2,
        orderNo: "YW202605010002",
        playmateName: "电竞小王子",
        gameName: "英雄联盟",
        duration: 90,
        userRating: 4,
        status: "pending",
        hasViolation: null,
        createTime: "2026-05-01 16:00:00",
        audioUrl: "audio/order_2.mp3",
        description: "用户反馈陪玩师技术不错，但话有点少"
    },
    {
        id: 3,
        orderNo: "YW202605010003",
        playmateName: "可爱小橘",
        gameName: "和平精英",
        duration: 180,
        userRating: 5,
        status: "pending",
        hasViolation: null,
        createTime: "2026-05-01 19:00:00",
        audioUrl: "audio/order_3.mp3",
        description: "三小时的吃鸡陪玩，用户非常满意"
    },
    {
        id: 4,
        orderNo: "YW202605010004",
        playmateName: "大神带你飞",
        gameName: "原神",
        duration: 60,
        userRating: 3,
        status: "pending",
        hasViolation: null,
        createTime: "2026-05-01 21:00:00",
        audioUrl: "audio/order_4.mp3",
        description: "用户觉得陪玩师对游戏不太熟悉"
    },
    
    // 已完成质检的订单
    {
        id: 5,
        orderNo: "YW202604300001",
        playmateName: "甜心宝贝",
        gameName: "王者荣耀",
        duration: 150,
        userRating: 5,
        status: "completed",
        hasViolation: false,
        createTime: "2026-04-30 14:00:00",
        audioUrl: "audio/order_5.mp3",
        description: "用户非常满意，强烈推荐"
    },
    {
        id: 6,
        orderNo: "YW202604300002",
        playmateName: "职业选手",
        gameName: "英雄联盟",
        duration: 120,
        userRating: 2,
        status: "completed",
        hasViolation: true,
        createTime: "2026-04-30 18:00:00",
        audioUrl: "audio/order_6.mp3",
        description: "用户投诉陪玩师态度不好，有辱骂行为"
    },
    {
        id: 7,
        orderNo: "YW202604290001",
        playmateName: "软萌少女",
        gameName: "和平精英",
        duration: 90,
        userRating: 4,
        status: "completed",
        hasViolation: false,
        createTime: "2026-04-29 20:00:00",
        audioUrl: "audio/order_7.mp3",
        description: "整体体验良好，陪玩师很有耐心"
    }
];

/**
 * 获取所有订单
 * @returns {Array} 订单数组
 */
function getAllOrders() {
    return orderData;
}

/**
 * 根据ID获取单个订单
 * @param {number} id - 订单ID
 * @returns {Object|null} 订单对象，如果找不到返回null
 */
function getOrderById(id) {
    return orderData.find(order => order.id === id) || null;
}

/**
 * 根据状态获取订单列表
 * @param {string} status - 订单状态 ('pending' 或 'completed')
 * @returns {Array} 符合条件的订单数组
 */
function getOrdersByStatus(status) {
    return orderData.filter(order => order.status === status);
}

/**
 * 更新订单的质检状态
 * @param {number} orderId - 订单ID
 * @param {boolean|null} hasViolation - 是否有违规
 */
function updateOrderInspection(orderId, hasViolation) {
    const order = getOrderById(orderId);
    if (order) {
        order.hasViolation = hasViolation;
        order.status = "completed";
        return true;
    }
    return false;
}

// 将函数导出，方便其他文件使用
// 注意：这里使用简单的全局变量方式，不使用ES6模块，让新手更容易理解
window.MockData = {
    getAllOrders,
    getOrderById,
    getOrdersByStatus,
    updateOrderInspection
};
