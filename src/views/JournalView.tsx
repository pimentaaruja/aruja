import React, { useState } from 'react';
import { useJournalStore } from '../store/journalStore';
import { Card, Button, Input, Textarea, Select } from '@fluentui/react-components';

export const JournalView: React.FC = () => {
  const { entries, addEntry } = useJournalStore();
  const [newEntry, setNewEntry] = useState({ emotion: 'Neutral', notes: '', profit: 0, tags: '' });

  const handleAdd = () => {
      addEntry({
          id: Math.random().toString(36).substr(2, 9),
          date: new Date().toISOString(),
          emotion: newEntry.emotion,
          notes: newEntry.notes,
          profit: Number(newEntry.profit),
          tags: newEntry.tags.split(',').map(t => t.trim()).filter(t => t),
      });
      setNewEntry({ emotion: 'Neutral', notes: '', profit: 0, tags: '' });
  };

  return (
    <div className="h-full grid grid-cols-12 gap-4 p-4">
        <div className="col-span-12 md:col-span-4 space-y-4">
            <Card className="bg-neutral-800 p-4 border border-neutral-700">
                <h3 className="font-bold text-gold mb-4">New Entry</h3>
                <div className="space-y-3">
                    <Input type="number" placeholder="Profit/Loss" value={newEntry.profit.toString()} onChange={(_, d) => setNewEntry({...newEntry, profit: Number(d.value)})} />
                    <Select value={newEntry.emotion} onChange={(_, d) => setNewEntry({...newEntry, emotion: d.value})}>
                        <option>Confident</option>
                        <option>Neutral</option>
                        <option>Anxious</option>
                        <option>Greedy</option>
                        <option>Fearful</option>
                    </Select>
                    <Input placeholder="Tags (comma separated)" value={newEntry.tags} onChange={(_, d) => setNewEntry({...newEntry, tags: d.value})} />
                    <Textarea placeholder="Notes" value={newEntry.notes} onChange={(_, d) => setNewEntry({...newEntry, notes: d.value})} />
                    <Button appearance="primary" className="w-full bg-gold text-black" onClick={handleAdd}>Save Entry</Button>
                </div>
            </Card>
            
            <Card className="bg-neutral-800 p-4 border border-neutral-700">
                <h3 className="font-bold text-gold mb-4">Stats</h3>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span>Total Trades</span>
                        <span>{entries.length}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Net Profit</span>
                        <span className={entries.reduce((a, b) => a + b.profit, 0) >= 0 ? 'text-green-400' : 'text-red-400'}>
                            ${entries.reduce((a, b) => a + b.profit, 0).toFixed(2)}
                        </span>
                    </div>
                </div>
            </Card>

            <Button className="w-full">Export to PDF</Button>
            <Button className="w-full">Export to Excel</Button>
        </div>

        <div className="col-span-12 md:col-span-8">
            <h2 className="text-xl font-bold mb-4 text-gold">Journal Entries</h2>
            <div className="space-y-4">
                {entries.map(entry => (
                    <div key={entry.id} className="bg-neutral-800 p-4 rounded border border-neutral-700">
                        <div className="flex justify-between mb-2">
                            <span className="text-gray-400 text-sm">{new Date(entry.date).toLocaleString()}</span>
                            <span className={`font-bold ${entry.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {entry.profit >= 0 ? '+' : ''}{entry.profit}
                            </span>
                        </div>
                        <div className="flex gap-2 mb-2">
                            <span className="bg-neutral-700 px-2 rounded text-xs">{entry.emotion}</span>
                            {entry.tags.map(t => <span key={t} className="bg-neutral-700 px-2 rounded text-xs">{t}</span>)}
                        </div>
                        <p className="text-sm">{entry.notes}</p>
                    </div>
                ))}
                {entries.length === 0 && <div className="text-center text-gray-500 mt-10">No entries yet</div>}
            </div>
        </div>
    </div>
  );
};
