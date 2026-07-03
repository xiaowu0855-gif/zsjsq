import { useState, useEffect } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';

/**
 * 注塑换算计算器 - 工业风格设计
 * 功能：基础参数设置、多种单位换算、产能汇总、方案保存/加载
 */

interface Scheme {
  id: string;
  name: string;
  timestamp: number;
  params: {
    productWeight: number;
    cycleTime: number;
    moldCount: number;
    unitPrice: number;
  };
}

export default function Home() {
  // 基础参数
  const [productWeight, setProductWeight] = useState(0);
  const [cycleTime, setCycleTime] = useState(0);
  const [moldCount, setMoldCount] = useState(0);
  const [unitPrice, setUnitPrice] = useState<number | string>('');

  // 换算输入值
  const [weightInput, setWeightInput] = useState('');
  const [qtyInput, setQtyInput] = useState('');
  const [timeInput, setTimeInput] = useState('');
  const [gramInput, setGramInput] = useState('');

  // 产能汇总
  const [hourlyQty, setHourlyQty] = useState(0);
  const [hourlyValue, setHourlyValue] = useState(0);

  // 方案管理
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [showSchemeDropdown, setShowSchemeDropdown] = useState(false);

  // 初始化：从本地存储加载方案
  useEffect(() => {
    const saved = localStorage.getItem('molding-schemes');
    if (saved) {
      try {
        setSchemes(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load schemes:', e);
      }
    }
  }, []);

  // 自动计算产能汇总
  useEffect(() => {
    if (moldCount > 0 && cycleTime > 0) {
      // 每小时产量 = (型腔数 * 3600) / 周期时间
      const qtyPerHour = (moldCount * 3600) / cycleTime;
      setHourlyQty(qtyPerHour);

      // 每小时产值 = 每小时产量 * 单价
      const priceNum = typeof unitPrice === 'string' ? parseFloat(unitPrice) || 0 : unitPrice;
      const hourlyVal = qtyPerHour * priceNum;
      setHourlyValue(hourlyVal);
    } else {
      setHourlyQty(0);
      setHourlyValue(0);
    }
  }, [moldCount, cycleTime, unitPrice]);

  // 换算函数
  const calculateWeightToQty = (weight: number) => {
    if (productWeight <= 0) return 0;
    return weight / productWeight;
  };

  const calculateQtyToWeight = (qty: number) => {
    return qty * productWeight;
  };

  const calculateQtyToTime = (qty: number) => {
    if (moldCount <= 0 || cycleTime <= 0) return 0;
    const cyclesNeeded = Math.ceil(qty / moldCount);
    return (cyclesNeeded * cycleTime) / 3600; // 转换为小时
  };

  const calculateTimeToQty = (hours: number) => {
    if (moldCount <= 0 || cycleTime <= 0) return 0;
    const seconds = hours * 3600;
    const cycles = Math.floor(seconds / cycleTime);
    return cycles * moldCount;
  };

  const calculateGramToKg = (gram: number) => {
    return gram / 1000;
  };

  // 保存方案
  const saveScheme = () => {
    const name = prompt('请输入方案名称：', `方案_${new Date().toLocaleString()}`);
    if (!name) return;

    const priceNum = typeof unitPrice === 'string' ? parseFloat(unitPrice) || 0 : unitPrice;
    const newScheme: Scheme = {
      id: Date.now().toString(),
      name,
      timestamp: Date.now(),
      params: {
        productWeight,
        cycleTime,
        moldCount,
        unitPrice: priceNum,
      },
    };

    const updated = [...schemes, newScheme];
    setSchemes(updated);
    localStorage.setItem('molding-schemes', JSON.stringify(updated));
    alert('方案已保存！');
  };

  // 加载方案
  const loadScheme = (scheme: Scheme) => {
    setProductWeight(scheme.params.productWeight);
    setCycleTime(scheme.params.cycleTime);
    setMoldCount(scheme.params.moldCount);
    setUnitPrice(scheme.params.unitPrice);
    setShowSchemeDropdown(false);
  };

  // 删除方案
  const deleteScheme = (id: string) => {
    const updated = schemes.filter(s => s.id !== id);
    setSchemes(updated);
    localStorage.setItem('molding-schemes', JSON.stringify(updated));
  };

  // 一键清空
  const clearAll = () => {
    if (confirm('确定要清空所有数据吗？')) {
      setProductWeight(0);
      setCycleTime(0);
      setMoldCount(0);
      setUnitPrice('');
      setWeightInput('');
      setQtyInput('');
      setTimeInput('');
      setGramInput('');
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 pb-8">
      {/* 顶部标题栏 */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-1">注塑换算计算器</h1>
        <p className="text-sm text-muted-foreground">快速换算重量、数量与时间</p>
      </div>

      {/* 基础参数卡片 */}
      <div className="card-industrial p-4 mb-4">
        <div className="card-title-with-bar mb-4">
          <div className="card-title-bar"></div>
          <h2 className="text-base font-bold text-foreground">基础参数</h2>
        </div>

        <div className="input-pair mb-4">
          <div className="input-container">
            <label className="input-label">产品克重(克/个)</label>
            <input
              type="number"
              className="input-field"
              placeholder="0"
              value={productWeight || ''}
              onChange={(e) => setProductWeight(Number(e.target.value) || 0)}
            />
          </div>
          <div className="input-container">
            <label className="input-label">生产周期(秒/模)</label>
            <input
              type="number"
              className="input-field"
              placeholder="0"
              value={cycleTime || ''}
              onChange={(e) => setCycleTime(Number(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="input-pair mb-4">
          <div className="input-container">
            <label className="input-label">型腔数量(个/模)</label>
            <input
              type="number"
              className="input-field"
              placeholder="0"
              value={moldCount || ''}
              onChange={(e) => setMoldCount(Number(e.target.value) || 0)}
            />
          </div>
          <div className="input-container">
            <label className="input-label">产品单价(元/个)</label>
            <input
              type="number"
              step="0.01"
              className="input-field"
              placeholder="0.00"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value ? parseFloat(e.target.value) : '')}
            />
          </div>
        </div>

        {/* 快速操作按钮 */}
        <div className="quick-actions">
          <div className="flex gap-2">
            <div className="relative">
              <button
                onClick={() => setShowSchemeDropdown(!showSchemeDropdown)}
                className="btn-outline flex items-center gap-1"
              >
                <span>方案</span>
                <ChevronDown size={16} />
              </button>
              {showSchemeDropdown && (
                <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-md shadow-lg z-10 min-w-max">
                  {schemes.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">暂无方案</div>
                  ) : (
                    schemes.map((scheme) => (
                      <div
                        key={scheme.id}
                        className="px-3 py-2 text-sm hover:bg-muted cursor-pointer flex justify-between items-center gap-2 border-b last:border-b-0"
                      >
                        <span onClick={() => loadScheme(scheme)} className="flex-1">
                          {scheme.name}
                        </span>
                        <button
                          onClick={() => deleteScheme(scheme.id)}
                          className="text-destructive hover:text-destructive/80 text-xs"
                        >
                          删除
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            <button onClick={saveScheme} className="btn-primary">
              保存
            </button>
          </div>
          <button
            onClick={clearAll}
            className="btn-outline flex items-center gap-1 text-xs"
          >
            <RotateCcw size={14} />
            一键清空
          </button>
        </div>
      </div>

      {/* 换算计算区域 - 两列布局 */}
      <div className="mb-4">
        <h2 className="text-base font-bold text-foreground mb-3">换算计算</h2>
        <div className="grid grid-cols-2 gap-4">
          {/* 左列 */}
          <div>
            {/* 重量 → 数量 */}
            <div className="card-industrial p-4 mb-3">
              <div className="card-title-with-bar mb-3">
                <div className="card-title-bar"></div>
                <h3 className="text-sm font-semibold text-primary">重量 → 数量</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <input
                    type="number"
                    className="input-field"
                    placeholder="输入克数"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                  />
                </div>
                <span className="text-sm font-semibold text-foreground">克 =</span>
                <div className="result-display flex-1">
                  <span className="result-value">
                    {weightInput ? calculateWeightToQty(Number(weightInput)).toFixed(0) : '0'}
                  </span>
                  <span className="result-unit">个</span>
                </div>
              </div>
            </div>

            {/* 数量 → 时间 */}
            <div className="card-industrial p-4">
              <div className="card-title-with-bar mb-3">
                <div className="card-title-bar"></div>
                <h3 className="text-sm font-semibold text-primary">数量 → 时间</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <input
                    type="number"
                    className="input-field"
                    placeholder="输入个数"
                    value={qtyInput}
                    onChange={(e) => setQtyInput(e.target.value)}
                  />
                </div>
                <span className="text-sm font-semibold text-foreground">个 =</span>
                <div className="result-display flex-1">
                  <span className="result-value">
                    {qtyInput ? calculateQtyToTime(Number(qtyInput)).toFixed(2) : '0'}
                  </span>
                  <span className="result-unit">小时</span>
                </div>
              </div>
            </div>
          </div>

          {/* 右列 */}
          <div>
            {/* 数量 → 重量 */}
            <div className="card-industrial p-4 mb-3">
              <div className="card-title-with-bar mb-3">
                <div className="card-title-bar"></div>
                <h3 className="text-sm font-semibold text-primary">数量 → 重量</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <input
                    type="number"
                    className="input-field"
                    placeholder="输入个数"
                    value={qtyInput}
                    onChange={(e) => setQtyInput(e.target.value)}
                  />
                </div>
                <span className="text-sm font-semibold text-foreground">个 =</span>
                <div className="result-display flex-1">
                  <span className="result-value">
                    {qtyInput ? calculateQtyToWeight(Number(qtyInput)).toFixed(2) : '0'}
                  </span>
                  <span className="result-unit">克</span>
                </div>
              </div>
            </div>

            {/* 克 → 公斤 */}
            <div className="card-industrial p-4">
              <div className="card-title-with-bar mb-3">
                <div className="card-title-bar"></div>
                <h3 className="text-sm font-semibold text-primary">克 → 公斤</h3>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <input
                    type="number"
                    className="input-field"
                    placeholder="输入克数"
                    value={gramInput}
                    onChange={(e) => setGramInput(e.target.value)}
                  />
                </div>
                <span className="text-sm font-semibold text-foreground">克 =</span>
                <div className="result-display flex-1">
                  <span className="result-value">
                    {gramInput ? calculateGramToKg(Number(gramInput)).toFixed(3) : '0'}
                  </span>
                  <span className="result-unit">kg</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 时间 → 数量（单独一行） */}
      <div className="card-industrial p-4 mb-4">
        <div className="card-title-with-bar mb-3">
          <div className="card-title-bar"></div>
          <h3 className="text-sm font-semibold text-primary">时间 → 数量</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <input
              type="number"
              className="input-field"
              placeholder="输入小时数"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
            />
          </div>
          <span className="text-sm font-semibold text-foreground">小时 =</span>
          <div className="result-display flex-1">
            <span className="result-value">
              {timeInput ? calculateTimeToQty(Number(timeInput)).toFixed(0) : '0'}
            </span>
            <span className="result-unit">个</span>
          </div>
        </div>
      </div>

      {/* 产能汇总卡片 */}
      <div className="capacity-summary">
        <h3 className="text-sm font-bold text-foreground mb-4">产能汇总</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="capacity-item">
            <div className="capacity-label">每小时产量</div>
            <div className="capacity-value">{hourlyQty.toFixed(0)}</div>
            <div className="capacity-unit">个</div>
          </div>
          <div className="capacity-item">
            <div className="capacity-label">每小时产值</div>
            <div className="capacity-value">¥{typeof hourlyValue === 'number' ? hourlyValue.toFixed(2) : '0.00'}</div>
            <div className="capacity-unit">元</div>
          </div>
        </div>
      </div>
    </div>
  );
}
