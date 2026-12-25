import { useState } from 'react';
import { api } from '../api.js';

const KARATS = [24, 22, 21, 18, 14];
const ROWS = [
  ['weightTola', 'Weight (tola)'], ['weightGrams', 'Weight (grams)'], ['ratePerTola', 'Rate per tola'],
  ['purityFactor', 'Purity factor'], ['metalValue', 'Metal value'], ['jarti', 'Jarti (wastage)'],
  ['jyala', 'Jyala (making)'], ['stone', 'Stone charge'], ['otherCharges', 'Other charges'],
  ['subtotal', 'Subtotal'], ['discount', 'Discount'], ['tax', 'Tax'], ['grandTotal', 'GRAND TOTAL'],
];
const start = {
  metalType: 'gold', tola: '', aana: '', lal: '', gram: '', karat: 22,
  jartiType: 'percent', jartiValue: '', jyalaType: 'percent', jyalaValue: '',
  stone: '', otherCharges: '', discount: '', taxPercent: '0',
};

export default function Pricing() {
  const [f, setF] = useState(start);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function calc(e) {
    e.preventDefault(); setErr(''); setRes(null);
    try {
      const body = {
        metalType: f.metalType,
        weight: { tola: f.tola, aana: f.aana, lal: f.lal, gram: f.gram },
        jarti: { type: f.jartiType, value: f.jartiValue },
        jyala: { type: f.jyalaType, value: f.jyalaValue },
        stone: f.stone, otherCharges: f.otherCharges, discount: f.discount, taxPercent: f.taxPercent,
      };
      if (f.metalType === 'gold') body.karat = f.karat;
      setRes(await api('/pricing/calculate', { method: 'POST', body }));
    } catch (e2) { setErr(e2.message); }
  }

  return (
    <div>
      <h2>Price Calculator</h2>
      <p className="muted">The server picks the latest saved rate and recalculates everything. Tax is a setting: confirm the correct % with your accountant.</p>
      <form className="card" onSubmit={calc}>
        <div className="row">
          <div><label>Metal</label>
            <select value={f.metalType} onChange={set('metalType')}><option value="gold">Gold</option><option value="silver">Silver</option></select></div>
          {f.metalType === 'gold' && (
            <div><label>Purity (karat)</label>
              <select value={f.karat} onChange={set('karat')}>{KARATS.map((k) => <option key={k} value={k}>{k}K</option>)}</select></div>)}
        </div>
        <label>Weight</label>
        <div className="row">
          {['tola', 'aana', 'lal', 'gram'].map((u) => (
            <input key={u} type="number" step="any" min="0" placeholder={u} value={f[u]} onChange={set(u)} />))}
        </div>
        <div className="row">
          <div><label>Jarti</label>
            <select value={f.jartiType} onChange={set('jartiType')}><option value="percent">Percent %</option><option value="fixed">Fixed amount</option></select>
            <input type="number" step="any" min="0" placeholder="value" value={f.jartiValue} onChange={set('jartiValue')} /></div>
          <div><label>Jyala</label>
            <select value={f.jyalaType} onChange={set('jyalaType')}>
              <option value="percent">Percent %</option><option value="perGram">Per gram</option>
              <option value="perTola">Per tola</option><option value="fixed">Fixed amount</option></select>
            <input type="number" step="any" min="0" placeholder="value" value={f.jyalaValue} onChange={set('jyalaValue')} /></div>
        </div>
        <div className="row">
          <div><label>Stone charge</label><input type="number" step="any" min="0" value={f.stone} onChange={set('stone')} /></div>
          <div><label>Other charges</label><input type="number" step="any" min="0" value={f.otherCharges} onChange={set('otherCharges')} /></div>
          <div><label>Discount</label><input type="number" step="any" min="0" value={f.discount} onChange={set('discount')} /></div>
          <div><label>Tax %</label><input type="number" step="any" min="0" value={f.taxPercent} onChange={set('taxPercent')} /></div>
        </div>
        <button type="submit">Calculate</button>
        {err && <p className="error">{err}</p>}
      </form>

      {res && (
        <table className="result">
          <thead><tr><th colSpan="2">Price breakdown ({res.metalType}, rate of {new Date(res.rateDate).toLocaleDateString()})</th></tr></thead>
          <tbody>{ROWS.map(([k, label]) => (
            <tr key={k} className={k === 'grandTotal' ? 'total' : ''}><td>{label}</td><td>{res[k]}</td></tr>))}</tbody>
        </table>
      )}
    </div>
  );
}
