import React, { useState } from 'react';
import { useSignalsStore } from '../store/signalsStore';
import { useRiskStore } from '../store/riskStore';
import { Card, CardHeader, Button, Input, Switch, Label } from '@fluentui/react-components';
import { Signal } from '../types';

export const SignalsView: React.FC = () => {
  const { activeSignals, history, parameters, updateParameters, addSignal } = useSignalsStore();
  const { isEngineLocked } = useRiskStore();
  const [newSignal, setNewSignal] = useState<Partial<Signal>>({ asset: 'XAUUSD', type: 'Long' });

  const handleAddSignal = () => {
    if (isEngineLocked) return;
    if (!newSignal.entry || !newSignal.stopLoss) return;
    
    const signal: Signal = {
        id: Math.random().toString(36).substr(2, 9),
        type: newSignal.type as 'Long' | 'Short',
        asset: newSignal.asset || 'XAUUSD',
        entry: Number(newSignal.entry),
        stopLoss: Number(newSignal.stopLoss),
        takeProfit: [Number(newSignal.entry) + (Number(newSignal.entry) - Number(newSignal.stopLoss)) * 2],
        status: 'Active',
        result: null,
        confluences: ['Manual'],
        timestamp: Date.now(),
        rr: 2
    };
    addSignal(signal);
  };

  if (isEngineLocked) {
      return (
          <div className="h-full flex items-center justify-center p-8 text-center">
              <div className="bg-red-900/20 border border-red-500 p-8 rounded-lg max-w-md">
                  <h2 className="text-2xl font-bold text-red-500 mb-4">ENGINE LOCKED</h2>
                  <p className="text-gray-300">
                      Trading is disabled because you have exceeded your daily or weekly loss limits.
                      Please review your risk settings or wait for the limits to reset.
                  </p>
              </div>
          </div>
      );
  }

  return (
    <div className="p-4 grid grid-cols-12 gap-4 h-full overflow-auto">
      {/* Engine Controls */}
      <div className="col-span-12 md:col-span-4 lg:col-span-3 space-y-4">
        <Card className="bg-neutral-800 border border-neutral-700">
          <CardHeader header={<h3 className="text-gold font-bold">Signal Engine</h3>} />
          <div className="p-4 space-y-4">
            <div className="flex justify-between items-center">
                <Label>SMC Detection</Label>
                <Switch checked={parameters.smcEnabled} onChange={(_, data) => updateParameters({ smcEnabled: data.checked })} />
            </div>
            <div className="flex justify-between items-center">
                <Label>Liquidity Sweeps</Label>
                <Switch checked={parameters.liquidityEnabled} onChange={(_, data) => updateParameters({ liquidityEnabled: data.checked })} />
            </div>
            <div className="space-y-2">
                <Label>Fib Levels</Label>
                <div className="text-xs text-gray-400">{parameters.fibLevels.join(', ')}</div>
            </div>
          </div>
        </Card>

        <Card className="bg-neutral-800 border border-neutral-700">
             <CardHeader header={<h3 className="text-gold font-bold">Manual Signal</h3>} />
             <div className="p-4 space-y-2">
                <Input placeholder="Asset" value={newSignal.asset} onChange={(_, d) => setNewSignal({...newSignal, asset: d.value})} />
                <div className="flex gap-2">
                    <Button 
                        appearance={newSignal.type === 'Long' ? 'primary' : 'outline'}
                        onClick={() => setNewSignal({...newSignal, type: 'Long'})}
                        className={newSignal.type === 'Long' ? 'bg-green-600' : ''}
                    >Long</Button>
                    <Button 
                         appearance={newSignal.type === 'Short' ? 'primary' : 'outline'}
                         onClick={() => setNewSignal({...newSignal, type: 'Short'})}
                         className={newSignal.type === 'Short' ? 'bg-red-600' : ''}
                    >Short</Button>
                </div>
                <Input type="number" placeholder="Entry" onChange={(_, d) => setNewSignal({...newSignal, entry: Number(d.value)})} />
                <Input type="number" placeholder="Stop Loss" onChange={(_, d) => setNewSignal({...newSignal, stopLoss: Number(d.value)})} />
                <Button appearance="primary" className="w-full bg-gold text-black hover:bg-yellow-400" onClick={handleAddSignal}>Create Signal</Button>
             </div>
        </Card>
      </div>

      {/* Active Signals */}
      <div className="col-span-12 md:col-span-8 lg:col-span-9">
         <h2 className="text-xl font-bold mb-4 text-gold">Active Signals</h2>
         <div className="grid gap-4">
            {activeSignals.map(signal => (
                <div key={signal.id} className="bg-neutral-800 p-4 rounded border border-neutral-700 flex justify-between items-center">
                    <div>
                        <div className="flex gap-2 items-center">
                            <span className={`font-bold ${signal.type === 'Long' ? 'text-green-400' : 'text-red-400'}`}>{signal.type}</span>
                            <span className="font-mono">{signal.asset}</span>
                            <span className="text-xs bg-gray-700 px-2 py-0.5 rounded text-gold">Active</span>
                        </div>
                        <div className="text-sm text-gray-400 mt-1">
                            Entry: {signal.entry} | SL: {signal.stopLoss} | TP: {signal.takeProfit.join(', ')}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold">{signal.rr}R</div>
                        <div className="text-xs text-gray-500">RR Ratio</div>
                    </div>
                </div>
            ))}
            {activeSignals.length === 0 && (
                <div className="text-gray-500 text-center py-10">No active signals</div>
            )}
         </div>

         <h2 className="text-xl font-bold mb-4 mt-8 text-gold">History</h2>
         
         {/* History Stats */}
         <div className="grid grid-cols-3 gap-4 mb-4">
             <div className="bg-neutral-800 p-3 rounded border border-neutral-700 text-center">
                 <div className="text-xs text-gray-500">Total Trades</div>
                 <div className="text-xl font-bold">{history.length}</div>
             </div>
             <div className="bg-neutral-800 p-3 rounded border border-neutral-700 text-center">
                 <div className="text-xs text-gray-500">Win Rate</div>
                 <div className="text-xl font-bold text-gold">
                    {history.length > 0 
                        ? ((history.filter(s => s.result === 'Win').length / history.length) * 100).toFixed(1) 
                        : 0}%
                 </div>
             </div>
             <div className="bg-neutral-800 p-3 rounded border border-neutral-700 text-center">
                 <div className="text-xs text-gray-500">PnL (R)</div>
                 <div className="text-xl font-bold">
                     {history.reduce((acc, s) => acc + (s.result === 'Win' ? s.rr : s.result === 'Loss' ? -1 : 0), 0).toFixed(1)}R
                 </div>
             </div>
         </div>

         <div className="space-y-2">
             {history.map(signal => (
                 <div key={signal.id} className="bg-neutral-900 p-3 rounded flex justify-between text-sm opacity-70">
                    <span>{signal.asset} {signal.type}</span>
                    <span>{signal.status}</span>
                 </div>
             ))}
         </div>
      </div>
    </div>
  );
};
