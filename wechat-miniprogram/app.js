/**
 * 注塑换算计算器 - 全局应用逻辑
 */

App({
  onLaunch() {
    // 初始化应用
    console.log('App launched');
    
    // 检查本地存储中的方案
    this.loadSchemes();
  },

  onShow() {
    // 应用显示时触发
  },

  onHide() {
    // 应用隐藏时触发
  },

  /**
   * 从本地存储加载方案
   */
  loadSchemes() {
    try {
      const schemesStr = wx.getStorageSync('molding-schemes');
      if (schemesStr) {
        this.globalData.schemes = JSON.parse(schemesStr);
      }
    } catch (e) {
      console.error('Failed to load schemes:', e);
    }
  },

  /**
   * 保存方案到本地存储
   */
  saveSchemes(schemes) {
    try {
      wx.setStorageSync('molding-schemes', JSON.stringify(schemes));
      this.globalData.schemes = schemes;
    } catch (e) {
      console.error('Failed to save schemes:', e);
    }
  },

  /**
   * 全局数据
   */
  globalData: {
    schemes: [],
    currentScheme: null
  }
});
