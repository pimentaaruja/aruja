import React, { useState } from 'react';
import { useStrategiesStore } from '../store/strategiesStore';
import { Card, Textarea, Switch } from '@fluentui/react-components';

export const StrategiesView: React.FC = () => {
  const { strategies, toggleStrategy, updateStrategy } = useStrategiesStore();
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>(strategies[0]?.id);

  const selectedStrategy = strategies.find(s => s.id === selectedStrategyId);

  return (
    <div className="h-full grid grid-cols-12 gap-4 p-4">
      {/* List */}
      <div className="col-span-12 md:col-span-3 space-y-2 overflow-auto">
        {strategies.map(strategy => (
          <div 
            key={strategy.id}
            className={`p-3 rounded cursor-pointer border ${selectedStrategyId === strategy.id ? 'border-gold bg-neutral-800' : 'border-transparent hover:bg-neutral-800'}`}
            onClick={() => setSelectedStrategyId(strategy.id)}
          >
            <div className="font-bold text-sm">{strategy.name}</div>
            <div className="text-xs text-gray-400 mt-1">{strategy.active ? 'Active' : 'Inactive'}</div>
          </div>
        ))}
      </div>

      {/* Editor */}
      <div className="col-span-12 md:col-span-9 flex flex-col gap-4">
        {selectedStrategy ? (
            <>
                <Card className="bg-neutral-800 p-4 border border-neutral-700">
                    <div className="flex justify-between mb-4">
                        <h2 className="text-xl font-bold text-gold">{selectedStrategy.name}</h2>
                        <Switch checked={selectedStrategy.active} onChange={() => toggleStrategy(selectedStrategy.id)} label={selectedStrategy.active ? "Active" : "Inactive"} />
                    </div>
                    <p className="text-gray-400 mb-4">{selectedStrategy.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="font-bold mb-2">Visual Builder</h3>
                            <div className="bg-neutral-900 p-4 rounded min-h-[200px] flex items-center justify-center text-gray-500 border border-neutral-700 border-dashed">
                                [Visual Rule Builder Placeholder]
                            </div>
                        </div>
                        <div>
                            <h3 className="font-bold mb-2">JSON Editor</h3>
                            <Textarea 
                                className="w-full h-[200px] font-mono text-xs"
                                value={JSON.stringify(selectedStrategy.rules, null, 2)}
                                onChange={(_, d) => {
                                    try {
                                        const parsed = JSON.parse(d.value);
                                        updateStrategy(selectedStrategy.id, { rules: parsed });
                                    } catch(e) {
                                        // ignore invalid json while typing
                                    }
                                }}
                            />
                        </div>
                    </div>
                </Card>

                <Card className="bg-neutral-800 p-4 border border-neutral-700 flex-1">
                    <h3 className="font-bold mb-2 text-gold">Backtest Results (2022-2025)</h3>
                    <div className="h-full bg-neutral-900 rounded p-4 flex items-center justify-center text-gray-500">
                        [Historical Backtest Chart Placeholder]
                    </div>
                </Card>
            </>
        ) : (
            <div className="text-center text-gray-500 mt-10">Select a strategy</div>
        )}
      </div>
    </div>
  );
};
