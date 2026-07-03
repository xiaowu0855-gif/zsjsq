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
  const [qtyInput, setQtyInput] = useState('');
  const [timeInput, setTimeInput] = useState('');

  // 换算结果
  const [qtyToJinResult, setQtyToJinResult] = useState(0);
  const [qtyToKgResult, setQtyToKgResult] = useState(0);
  const [qtyToTimeResult, setQtyToTimeResult] = useState(0);
  const [timeToQtyResult, setTimeToQtyResult] = useState(0);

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
  const calculateQtyToJin = (qty: number) => {
    // 数量 * 产品克重 / 500 = 斤数
    if (productWeight <= 0) return 0;
    return (qty * productWeight) / 500;
  };

  const calculateQtyToKg = (qty: number) => {
    // 数量 * 产品克重 / 1000 = 公斤数
    if (productWeight <= 0) return 0;
    return (qty * productWeight) / 1000;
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

  // 实时计算
  useEffect(() => {
    if (qtyInput) {
      const qty = Number(qtyInput);
      setQtyToJinResult(calculateQtyToJin(qty));
      setQtyToKgResult(calculateQtyToKg(qty));
      setQtyToTimeResult(calculateQtyToTime(qty));
    } else {
      setQtyToJinResult(0);
      setQtyToKgResult(0);
      setQtyToTimeResult(0);
    }

    if (timeInput) {
      const hours = Number(timeInput);
      setTimeToQtyResult(calculateTimeToQty(hours));
    } else {
      setTimeToQtyResult(0);
    }
  }, [qtyInput, timeInput, productWeight, moldCount, cycleTime]);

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
      setQtyInput('');
      setTimeInput('');
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 pb-6">
      {/* 顶部标题栏 */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-foreground mb-1">注塑换算计算器</h1>
        <p className="text-xs text-muted-foreground">快速换算重量、数量与时间</p>
      </div>

      {/* 基础参数卡片 */}
      <div className="card-industrial p-4 mb-4">
        <div className="card-title-with-bar mb-3">
          <div className="card-title-bar"></div>
          <h2 className="text-base font-bold text-foreground">基础参数</h2>
        </div>

        <div className="input-pair mb-2">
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

        <div className="input-pair mb-3">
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
                className="btn-outline flex items-center gap-1 text-xs px-3 py-1.5"
              >
                <span>方案</span>
                <ChevronDown size={14} />
              </button>
              {showSchemeDropdown && (
                <div className="absolute top-full left-0 mt-1 bg-card border border-border rounded-md shadow-lg z-10 min-w-max">
                  {schemes.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-muted-foreground">暂无方案</div>
                  ) : (
                    schemes.map((scheme) => (
                      <div
                        key={scheme.id}
                        className="px-3 py-2 text-xs hover:bg-muted cursor-pointer flex justify-between items-center gap-2 border-b last:border-b-0"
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
            <button onClick={saveScheme} className="btn-primary text-xs px-3 py-1.5">
              保存
            </button>
          </div>
          <button
            onClick={clearAll}
            className="btn-outline flex items-center gap-1 text-xs px-3 py-1.5"
          >
            <RotateCcw size={12} />
            一键清空
          </button>
        </div>
      </div>

      {/* 换算计算区域 */}
      <div className="mb-4">
        <h2 className="text-base font-bold text-foreground mb-2">换算计算</h2>
        
        {/* 数量 → 斤/公斤 */}
        <div className="card-industrial p-3 mb-2">
          <div className="card-title-with-bar mb-2">
            <div className="card-title-bar"></div>
            <h3 className="text-xs font-semibold text-primary">数量 → 斤/公斤</h3>
          </div>
          <div className="space-y-1.5">
            <input
              type="number"
              className="input-field w-full text-xs"
              placeholder="输入个数"
              value={qtyInput}
              onChange={(e) => setQtyInput(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <div className="text-center py-2 px-2 bg-secondary/10 rounded-md">
                <div className="text-base font-bold text-secondary">
                  {qtyInput ? qtyToJinResult.toFixed(2) : '0'}
                </div>
                <div className="text-xs text-muted-foreground">斤</div>
              </div>
              <div className="text-center py-2 px-2 bg-secondary/10 rounded-md">
                <div className="text-base font-bold text-secondary">
                  {qtyInput ? qtyToKgResult.toFixed(3) : '0'}
                </div>
                <div className="text-xs text-muted-foreground">公斤</div>
              </div>
            </div>
          </div>
        </div>

        {/* 数量 → 时间 */}
        <div className="card-industrial p-3 mb-2">
          <div className="card-title-with-bar mb-2">
            <div className="card-title-bar"></div>
            <h3 className="text-xs font-semibold text-primary">数量 → 时间</h3>
          </div>
          <div className="space-y-1.5">
            <input
              type="number"
              className="input-field w-full text-xs"
              placeholder="输入个数"
              value={qtyInput}
              onChange={(e) => setQtyInput(e.target.value)}
            />
            <div className="text-center py-2 px-2 bg-secondary/10 rounded-md">
              <div className="text-base font-bold text-secondary">
                {qtyInput ? qtyToTimeResult.toFixed(2) : '0'}
              </div>
              <div className="text-xs text-muted-foreground">小时</div>
            </div>
          </div>
        </div>

        {/* 时间 → 数量 */}
        <div className="card-industrial p-3">
          <div className="card-title-with-bar mb-2">
            <div className="card-title-bar"></div>
            <h3 className="text-xs font-semibold text-primary">时间 → 数量</h3>
          </div>
          <div className="space-y-1.5">
            <input
              type="number"
              className="input-field w-full text-xs"
              placeholder="输入小时数"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
            />
            <div className="text-center py-2 px-2 bg-secondary/10 rounded-md">
              <div className="text-base font-bold text-secondary">
                {timeInput ? timeToQtyResult.toFixed(0) : '0'}
              </div>
              <div className="text-xs text-muted-foreground">个</div>
            </div>
          </div>
        </div>
      </div>

      {/* 产能汇总卡片 */}
      <div className="capacity-summary mt-4">
        <h3 className="text-base font-bold text-foreground mb-3">产能汇总</h3>
        <div className="grid grid-cols-2 gap-6">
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
