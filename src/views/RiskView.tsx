import React, { useState } from 'react';
import { useRiskStore } from '../store/riskStore';
import { useTickerStore } from '../store/tickerStore';
import { Card, Slider, Label, Input } from '@fluentui/react-components';

export const RiskView: React.FC = () => {
  const { 
      riskPercentage, setRiskPercentage, 
      dailyLossLimit, setDailyLossLimit, 
      weeklyLossLimit, setWeeklyLossLimit,
      currentDailyLoss, currentWeeklyLoss,
      accountSize, isEngineLocked
  } = useRiskStore();
  
  const { bid, ask } = useTickerStore();
  
  const [slPips, setSlPips] = useState(10);
  
  // Lot size calculation: (Account * Risk%) / (SL_Pips * Pip_Value)
  // Assuming XAUUSD, 1 pip = $1 for 1 lot (standard contract is 100oz? No, usually 1 lot = $1 per pip movement depending on broker)
  // Let's assume standard forex lot calculation: RiskAmount / (SL * PipValue)
  // XAUUSD PipValue for 1 lot is usually $1 (0.01 movement) or $10 (0.1 movement). Let's assume $1 per 0.1 movement -> 10 pips = $10.
  // Actually simpler: Amount to risk = Account * Risk%
  
  const riskAmount = accountSize * (riskPercentage / 100);
  const lotSize = riskAmount / (slPips * 10); // Approximation

  return (
    <div className="h-full p-4 grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-6 space-y-4">
             <Card className="bg-neutral-800 p-4 border border-neutral-700">
                <h3 className="font-bold text-gold mb-4">Risk Settings</h3>
                
                <div className="mb-6">
                    <div className="flex justify-between mb-2">
                        <Label>Risk Per Trade</Label>
                        <span className="text-gold font-bold">{riskPercentage}%</span>
                    </div>
                    <Slider 
                        min={0.1} max={5} step={0.1} 
                        value={riskPercentage} 
                        onChange={(_, d) => setRiskPercentage(d.value)} 
                        className="w-full"
                    />
                </div>

                <div className="space-y-4">
                    <div>
                        <Label>Daily Loss Limit ($)</Label>
                        <Input type="number" value={dailyLossLimit.toString()} onChange={(_, d) => setDailyLossLimit(Number(d.value))} />
                    </div>
                    <div>
                        <Label>Weekly Loss Limit ($)</Label>
                        <Input type="number" value={weeklyLossLimit.toString()} onChange={(_, d) => setWeeklyLossLimit(Number(d.value))} />
                    </div>
                </div>
             </Card>

             <Card className="bg-neutral-800 p-4 border border-neutral-700">
                <h3 className="font-bold text-gold mb-4">Calculator</h3>
                <div className="space-y-4">
                    <div>
                        <Label>Stop Loss (Pips)</Label>
                        <Input type="number" value={slPips.toString()} onChange={(_, d) => setSlPips(Number(d.value))} />
                    </div>
                    
                    <div className="p-4 bg-neutral-900 rounded border border-neutral-700">
                        <div className="text-sm text-gray-400">Recommended Lot Size</div>
                        <div className="text-3xl text-gold font-mono">{lotSize.toFixed(2)}</div>
                        <div className="text-xs text-gray-500 mt-1">Risking ${riskAmount.toFixed(2)}</div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-xs">
                        <div>BID: {bid.toFixed(2)}</div>
                        <div>ASK: {ask.toFixed(2)}</div>
                    </div>
                </div>
             </Card>
        </div>

        <div className="col-span-12 md:col-span-6">
            <Card className="bg-neutral-800 p-4 border border-neutral-700 h-full">
                <h3 className="font-bold text-gold mb-4">Status</h3>
                
                <div className="space-y-6">
                    <div>
                        <div className="flex justify-between mb-1">
                            <span>Daily Loss</span>
                            <span>${currentDailyLoss.toFixed(2)} / ${dailyLossLimit}</span>
                        </div>
                        <div className="h-2 bg-neutral-700 rounded overflow-hidden">
                            <div 
                                className={`h-full ${currentDailyLoss >= dailyLossLimit ? 'bg-red-500' : 'bg-green-500'}`} 
                                style={{ width: `${Math.min((currentDailyLoss / dailyLossLimit) * 100, 100)}%` }}
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between mb-1">
                            <span>Weekly Loss</span>
                            <span>${currentWeeklyLoss.toFixed(2)} / ${weeklyLossLimit}</span>
                        </div>
                        <div className="h-2 bg-neutral-700 rounded overflow-hidden">
                            <div 
                                className={`h-full ${currentWeeklyLoss >= weeklyLossLimit ? 'bg-red-500' : 'bg-green-500'}`} 
                                style={{ width: `${Math.min((currentWeeklyLoss / weeklyLossLimit) * 100, 100)}%` }}
                            />
                        </div>
                    </div>

                    {isEngineLocked && (
                        <div className="p-4 bg-red-900/20 border border-red-500 text-red-500 rounded text-center font-bold">
                            ENGINE LOCKED DUE TO RISK LIMITS
                        </div>
                    )}
                </div>
            </Card>
        </div>
    </div>
  );
};
