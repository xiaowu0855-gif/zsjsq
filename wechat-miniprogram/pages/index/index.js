/**
 * 注塑换算计算器 - 主页面逻辑
 */

const calculator = require('../../utils/calculator');
const scheme = require('../../utils/scheme');

Page({
  data: {
    // 基础参数
    productWeight: 0,
    cycleTime: 0,
    moldCount: 0,
    unitPrice: 0,

    // 换算输入值
    qtyInput: '',
    timeInput: '',

    // 换算结果
    qtyToJinResult: '0.00',
    qtyToKgResult: '0.000',
    qtyToTimeResult: '0.00',
    timeToQtyResult: '0',

    // 产能汇总
    hourlyQty: '0',
    hourlyValue: '0.00',

    // 方案管理
    schemes: [],
    showSchemeDropdown: false
  },

  onLoad() {
    // 页面加载时初始化
    this.loadSchemes();
  },

  onShow() {
    // 页面显示时刷新方案列表
    this.loadSchemes();
  },

  /**
   * 加载所有方案
   */
  loadSchemes() {
    const schemes = scheme.getAllSchemes();
    this.setData({ schemes });
  },

  /**
   * 切换方案下拉菜单
   */
  toggleSchemeDropdown() {
    this.setData({
      showSchemeDropdown: !this.data.showSchemeDropdown
    });
  },

  /**
   * 加载方案
   */
  loadScheme(e) {
    const schemeId = e.currentTarget.dataset.id;
    const selectedScheme = scheme.getScheme(schemeId);

    if (selectedScheme) {
      this.setData({
        productWeight: selectedScheme.params.productWeight,
        cycleTime: selectedScheme.params.cycleTime,
        moldCount: selectedScheme.params.moldCount,
        unitPrice: selectedScheme.params.unitPrice,
        showSchemeDropdown: false
      });

      // 重新计算产能
      this.calculateCapacity();

      wx.showToast({
        title: '方案已加载',
        icon: 'success',
        duration: 1500
      });
    }
  },

  /**
   * 删除方案
   */
  deleteScheme(e) {
    e.stopPropagation();
    const schemeId = e.currentTarget.dataset.id;

    wx.showModal({
      title: '删除方案',
      content: '确定要删除这个方案吗？',
      success: (res) => {
        if (res.confirm) {
          scheme.deleteScheme(schemeId);
          this.loadSchemes();
          wx.showToast({
            title: '方案已删除',
            icon: 'success',
            duration: 1500
          });
        }
      }
    });
  },

  /**
   * 保存方案
   */
  saveScheme() {
    wx.showModal({
      title: '保存方案',
      content: '请输入方案名称',
      editable: true,
      placeholderText: `方案_${new Date().toLocaleString()}`,
      success: (res) => {
        if (res.confirm && res.content) {
          const newScheme = scheme.saveScheme(
            {
              productWeight: this.data.productWeight,
              cycleTime: this.data.cycleTime,
              moldCount: this.data.moldCount,
              unitPrice: this.data.unitPrice
            },
            res.content
          );

          if (newScheme) {
            this.loadSchemes();
            wx.showToast({
              title: '方案已保存',
              icon: 'success',
              duration: 1500
            });
          }
        }
      }
    });
  },

  /**
   * 一键清空
   */
  clearAll() {
    wx.showModal({
      title: '清空数据',
      content: '确定要清空所有数据吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            productWeight: 0,
            cycleTime: 0,
            moldCount: 0,
            unitPrice: 0,
            qtyInput: '',
            timeInput: '',
            qtyToJinResult: '0.00',
            qtyToKgResult: '0.000',
            qtyToTimeResult: '0.00',
            timeToQtyResult: '0',
            hourlyQty: '0',
            hourlyValue: '0.00'
          });

          wx.showToast({
            title: '数据已清空',
            icon: 'success',
            duration: 1500
          });
        }
      }
    });
  },

  /**
   * 产品克重输入
   */
  onProductWeightInput(e) {
    this.setData({
      productWeight: Number(e.detail.value) || 0
    });
    this.calculateResults();
  },

  /**
   * 生产周期输入
   */
  onCycleTimeInput(e) {
    this.setData({
      cycleTime: Number(e.detail.value) || 0
    });
    this.calculateCapacity();
    this.calculateResults();
  },

  /**
   * 型腔数量输入
   */
  onMoldCountInput(e) {
    this.setData({
      moldCount: Number(e.detail.value) || 0
    });
    this.calculateCapacity();
    this.calculateResults();
  },

  /**
   * 产品单价输入
   */
  onUnitPriceInput(e) {
    const value = e.detail.value;
    this.setData({
      unitPrice: value ? parseFloat(value) : 0
    });
    this.calculateCapacity();
  },

  /**
   * 数量输入
   */
  onQtyInput(e) {
    this.setData({
      qtyInput: e.detail.value
    });
    this.calculateResults();
  },

  /**
   * 时间输入
   */
  onTimeInput(e) {
    this.setData({
      timeInput: e.detail.value
    });
    this.calculateResults();
  },

  /**
   * 计算所有换算结果
   */
  calculateResults() {
    const { productWeight, cycleTime, moldCount, qtyInput, timeInput } = this.data;

    // 数量 → 斤
    const qtyToJin = qtyInput
      ? calculator.calculateQtyToJin(Number(qtyInput), productWeight)
      : 0;

    // 数量 → 公斤
    const qtyToKg = qtyInput
      ? calculator.calculateQtyToKg(Number(qtyInput), productWeight)
      : 0;

    // 数量 → 时间
    const qtyToTime = qtyInput
      ? calculator.calculateQtyToTime(Number(qtyInput), moldCount, cycleTime)
      : 0;

    // 时间 → 数量
    const timeToQty = timeInput
      ? calculator.calculateTimeToQty(Number(timeInput), moldCount, cycleTime)
      : 0;

    this.setData({
      qtyToJinResult: qtyToJin.toFixed(2),
      qtyToKgResult: qtyToKg.toFixed(3),
      qtyToTimeResult: qtyToTime.toFixed(2),
      timeToQtyResult: timeToQty.toFixed(0)
    });
  },

  /**
   * 计算产能汇总
   */
  calculateCapacity() {
    const { moldCount, cycleTime, unitPrice } = this.data;

    // 每小时产量
    const hourlyQty = calculator.calculateHourlyQty(moldCount, cycleTime);

    // 每小时产值
    const hourlyValue = calculator.calculateHourlyValue(hourlyQty, unitPrice);

    this.setData({
      hourlyQty: hourlyQty.toFixed(0),
      hourlyValue: hourlyValue.toFixed(2)
    });
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    return {
      title: '注塑换算计算器',
      desc: '快速换算重量、数量与时间，为你的注塑业务提效',
      path: '/pages/index/index'
    };
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    return {
      title: '注塑换算计算器 - 分享给有需要的人'
    };
  }
});
