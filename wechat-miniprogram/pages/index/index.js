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
    weightInput: '',
    qtyInput: '',
    timeInput: '',
    gramInput: '',

    // 换算结果
    weightToQtyResult: '0',
    qtyToWeightResult: '0',
    qtyToTimeResult: '0',
    timeToQtyResult: '0',
    gramToKgResult: '0',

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
            weightInput: '',
            qtyInput: '',
            timeInput: '',
            gramInput: '',
            weightToQtyResult: '0',
            qtyToWeightResult: '0.00',
            qtyToTimeResult: '0.00',
            timeToQtyResult: '0',
            gramToKgResult: '0',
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
   * 重量输入
   */
  onWeightInput(e) {
    this.setData({
      weightInput: e.detail.value
    });
    this.calculateResults();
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
   * 克数输入
   */
  onGramInput(e) {
    this.setData({
      gramInput: e.detail.value
    });
    this.calculateResults();
  },

  /**
   * 计算所有换算结果
   */
  calculateResults() {
    const { productWeight, cycleTime, moldCount, weightInput, qtyInput, timeInput, gramInput } = this.data;

    // 重量 → 数量
    const weightToQty = weightInput
      ? calculator.calculateWeightToQty(Number(weightInput), productWeight)
      : 0;

    // 数量 → 重量
    const qtyToWeight = qtyInput
      ? calculator.calculateQtyToWeight(Number(qtyInput), productWeight)
      : 0;

    // 数量 → 时间
    const qtyToTime = qtyInput
      ? calculator.calculateQtyToTime(Number(qtyInput), moldCount, cycleTime)
      : 0;

    // 时间 → 数量
    const timeToQty = timeInput
      ? calculator.calculateTimeToQty(Number(timeInput), moldCount, cycleTime)
      : 0;

    // 克 → 公斤
    const gramToKg = gramInput
      ? calculator.calculateGramToKg(Number(gramInput))
      : 0;

    this.setData({
      weightToQtyResult: weightToQty.toFixed(0),
      qtyToWeightResult: qtyToWeight.toFixed(2),
      qtyToTimeResult: qtyToTime.toFixed(2),
      timeToQtyResult: timeToQty.toFixed(0),
      gramToKgResult: gramToKg.toFixed(3)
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
  }
});
