/**
 * 注塑换算计算工具函数
 */

/**
 * 数量转斤
 * @param {number} qty - 数量（个）
 * @param {number} productWeight - 产品克重（克/个）
 * @returns {number} 斤数
 */
function calculateQtyToJin(qty, productWeight) {
  if (productWeight <= 0) return 0;
  // 数量 * 产品克重 / 500 = 斤数
  return (qty * productWeight) / 500;
}

/**
 * 数量转公斤
 * @param {number} qty - 数量（个）
 * @param {number} productWeight - 产品克重（克/个）
 * @returns {number} 公斤数
 */
function calculateQtyToKg(qty, productWeight) {
  if (productWeight <= 0) return 0;
  // 数量 * 产品克重 / 1000 = 公斤数
  return (qty * productWeight) / 1000;
}

/**
 * 数量转时间
 * @param {number} qty - 数量（个）
 * @param {number} moldCount - 型腔数量（个/模）
 * @param {number} cycleTime - 生产周期（秒/模）
 * @returns {number} 时间（小时）
 */
function calculateQtyToTime(qty, moldCount, cycleTime) {
  if (moldCount <= 0 || cycleTime <= 0) return 0;
  const cyclesNeeded = Math.ceil(qty / moldCount);
  return (cyclesNeeded * cycleTime) / 3600; // 转换为小时
}

/**
 * 时间转数量
 * @param {number} hours - 时间（小时）
 * @param {number} moldCount - 型腔数量（个/模）
 * @param {number} cycleTime - 生产周期（秒/模）
 * @returns {number} 数量（个）
 */
function calculateTimeToQty(hours, moldCount, cycleTime) {
  if (moldCount <= 0 || cycleTime <= 0) return 0;
  const seconds = hours * 3600;
  const cycles = Math.floor(seconds / cycleTime);
  return cycles * moldCount;
}

/**
 * 计算每小时产量
 * @param {number} moldCount - 型腔数量（个/模）
 * @param {number} cycleTime - 生产周期（秒/模）
 * @returns {number} 每小时产量（个）
 */
function calculateHourlyQty(moldCount, cycleTime) {
  if (moldCount <= 0 || cycleTime <= 0) return 0;
  return (moldCount * 3600) / cycleTime;
}

/**
 * 计算每小时产值
 * @param {number} hourlyQty - 每小时产量（个）
 * @param {number} unitPrice - 产品单价（元/个）
 * @returns {number} 每小时产值（元）
 */
function calculateHourlyValue(hourlyQty, unitPrice) {
  return hourlyQty * unitPrice;
}

/**
 * 格式化数字
 * @param {number} num - 数字
 * @param {number} decimals - 小数位数
 * @returns {string} 格式化后的字符串
 */
function formatNumber(num, decimals = 2) {
  if (num === 0 || !num) return '0';
  return parseFloat(num.toFixed(decimals)).toString();
}

module.exports = {
  calculateQtyToJin,
  calculateQtyToKg,
  calculateQtyToTime,
  calculateTimeToQty,
  calculateHourlyQty,
  calculateHourlyValue,
  formatNumber
};
