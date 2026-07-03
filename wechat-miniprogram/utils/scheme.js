/**
 * 方案管理工具函数
 */

const STORAGE_KEY = 'molding-schemes';

/**
 * 生成唯一 ID
 * @returns {string} 唯一 ID
 */
function generateId() {
  return Date.now().toString();
}

/**
 * 获取所有方案
 * @returns {Array} 方案数组
 */
function getAllSchemes() {
  try {
    const schemesStr = wx.getStorageSync(STORAGE_KEY);
    if (schemesStr) {
      return JSON.parse(schemesStr);
    }
  } catch (e) {
    console.error('Failed to get schemes:', e);
  }
  return [];
}

/**
 * 保存新方案
 * @param {Object} params - 方案参数
 * @param {string} name - 方案名称
 * @returns {Object} 新方案对象
 */
function saveScheme(params, name) {
  try {
    const schemes = getAllSchemes();
    const newScheme = {
      id: generateId(),
      name: name || `方案_${new Date().toLocaleString()}`,
      timestamp: Date.now(),
      params: {
        productWeight: params.productWeight || 0,
        cycleTime: params.cycleTime || 0,
        moldCount: params.moldCount || 0,
        unitPrice: params.unitPrice || 0
      }
    };
    
    schemes.push(newScheme);
    wx.setStorageSync(STORAGE_KEY, JSON.stringify(schemes));
    return newScheme;
  } catch (e) {
    console.error('Failed to save scheme:', e);
    return null;
  }
}

/**
 * 删除方案
 * @param {string} id - 方案 ID
 * @returns {boolean} 是否删除成功
 */
function deleteScheme(id) {
  try {
    const schemes = getAllSchemes();
    const filtered = schemes.filter(s => s.id !== id);
    wx.setStorageSync(STORAGE_KEY, JSON.stringify(filtered));
    return true;
  } catch (e) {
    console.error('Failed to delete scheme:', e);
    return false;
  }
}

/**
 * 获取方案
 * @param {string} id - 方案 ID
 * @returns {Object} 方案对象
 */
function getScheme(id) {
  const schemes = getAllSchemes();
  return schemes.find(s => s.id === id) || null;
}

/**
 * 更新方案
 * @param {string} id - 方案 ID
 * @param {Object} updates - 更新内容
 * @returns {boolean} 是否更新成功
 */
function updateScheme(id, updates) {
  try {
    const schemes = getAllSchemes();
    const index = schemes.findIndex(s => s.id === id);
    if (index !== -1) {
      schemes[index] = Object.assign(schemes[index], updates);
      wx.setStorageSync(STORAGE_KEY, JSON.stringify(schemes));
      return true;
    }
  } catch (e) {
    console.error('Failed to update scheme:', e);
  }
  return false;
}

module.exports = {
  generateId,
  getAllSchemes,
  saveScheme,
  deleteScheme,
  getScheme,
  updateScheme
};
