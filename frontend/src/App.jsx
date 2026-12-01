
import React, { useEffect, useState } from 'react';
import {
  Activity, ShieldAlert, ShieldCheck, Database,
  RefreshCw, PlusCircle, ArrowUpRight, TrendingUp,
  AlertTriangle, BarChart3
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const money = n =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(n || 0);

function EventTable({ events }) {
  if (!events.length) {
    return <p className="muted pad">No events recorded yet. Submit a sample event to begin.</p>;
  }

  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th>EVENT</th>
            <th>SOURCE</th>
            <th>RISK</th>
            <th>SCORE</th>
            <th>WHY FLAGGED</th>
          </tr>
        </thead>
        <tbody>
          {events.map(x => (
            <tr key={x.id}>
              <td>
                <b>{x.event_type}</b>
                <small>
                  #{x.id} · {new Date(x.created_at).toLocaleString()}
                </small>
              </td>
              <td>{x.source}</td>
              <td>
                <span className={'pill ' + (x.risk_level || '').toLowerCase()}>
                  {x.risk_level}
                </span>
              </td>
              <td>{((x.risk_score || 0) * 100).toFixed(0)}%</td>
              <td className="explain">{x.explanation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [metrics, setMetrics] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    event_type: 'payment_velocity',
    source: 'web-portal',
    amount: 85000,
    frequency: 12,
    deviation: 5
  });

  async function load() {
    setLoading(true);
    setError('');

    try {
      const [m, e] = await Promise.all([
        fetch(API + '/api/metrics'),
        fetch(API + '/api/events?limit=30')
      ]);

      if (!m.ok || !e.ok) {
        throw new Error('API unavailable. Check the backend.');
      }

      setMetrics(await m.json());
      setEvents(await e.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');

    try {
      const r = await fetch(API + '/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
          frequency: Number(form.frequency),
          deviation: Number(form.deviation)
        })
      });

      if (!r.ok) {
        const data = await r.json();
        throw new Error(data.detail || 'Could not create event');
      }

      await load();
      setActiveTab('events');
    } catch (err) {
      setError(err.message);
    }
  }

  const cards = [
    ['Total events', metrics?.total_events ?? '—', Database],
    ['High risk', metrics?.high_risk ?? '—', ShieldAlert],
    ['Medium risk', metrics?.medium_risk ?? '—', Activity],
    [
      'Average score',
      metrics ? `${(metrics.average_risk * 100).toFixed(1)}%` : '—',
      ShieldCheck
    ]
  ];

  const highRisk = events.filter(
    e => (e.risk_level || '').toLowerCase() === 'high'
  );

  const mediumRisk = events.filter(
    e => (e.risk_level || '').toLowerCase() === 'medium'
  );

  const lowRisk = events.filter(
    e => (e.risk_level || '').toLowerCase() === 'low'
  );

  function navLink(tab, Icon, label) {
    return (
      <a
        href={'#' + tab}
        className={activeTab === tab ? 'active' : ''}
        onClick={e => {
          e.preventDefault();
          setActiveTab(tab);
        }}
        style={{ cursor: 'pointer' }}
      >
        <Icon size={17} /> {label}
      </a>
    );
  }

  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <div className="mark">SF</div>
          <div>
            <b>SignalForge</b>
            <small>AI INTELLIGENCE</small>
          </div>
        </div>

        <nav>
          {navLink('overview', Activity, 'Overview')}
          {navLink('events', Database, 'Event stream')}
          {navLink('insights', ShieldCheck, 'Risk insights')}
        </nav>

        <div className="sidefoot">
          PORTFOLIO EDITION<br />
          v1.0.0
        </div>
      </aside>

      <main>
        <header>
          <div>
            <p className="eyebrow">OPERATIONS / RISK MONITORING</p>
            <h1>
              {activeTab === 'overview' && 'Intelligence overview'}
              {activeTab === 'events' && 'Event stream'}
              {activeTab === 'insights' && 'Risk insights'}
            </h1>
            <p className="muted">
              {activeTab === 'overview' &&
                'Monitor unusual activity and investigate explainable risk signals.'}
              {activeTab === 'events' &&
                'Review recorded events, sources and their risk classifications.'}
              {activeTab === 'insights' &&
                'Understand risk distribution and investigate flagged activity.'}
            </p>
          </div>

          <button className="ghost" onClick={load} disabled={loading}>
            <RefreshCw size={16} /> Refresh
          </button>
        </header>

        {error && <div className="alert">{error}</div>}

        {loading && !metrics && (
          <p className="muted pad">Connecting to SignalForge API...</p>
        )}

        {!loading && error && !metrics && (
          <button className="primary" onClick={load}>Retry connection</button>
        )}

        {activeTab === 'overview' && (
          <>
            <section className="stats">
              {cards.map(([label, value, Icon]) => (
                <article className="stat" key={label}>
                  <div className="stat-top">
                    <span>{label}</span>
                    <Icon size={18} />
                  </div>
                  <strong>{value}</strong>
                  <small>
                    {label === 'Average score'
                      ? 'Across recorded events'
                      : 'Live from connected API'}
                  </small>
                </article>
              ))}
            </section>

            <section className="content">
              <article className="panel">
                <div className="panelhead">
                  <div>
                    <h2>Recent event stream</h2>
                    <p>Latest scored operational events</p>
                  </div>
                  <span className="live">● LIVE DATA</span>
                </div>

                {loading ? (
                  <p className="muted pad">Loading events...</p>
                ) : (
                  <EventTable events={events.slice(0, 5)} />
                )}

                <button
                  className="ghost"
                  onClick={() => setActiveTab('events')}
                >
                  View all events <ArrowUpRight size={16} />
                </button>
              </article>

              <article className="panel formpanel">
                <div className="panelhead">
                  <div>
                    <h2>Score an event</h2>
                    <p>Run explainable risk rules</p>
                  </div>
                  <PlusCircle size={19} />
                </div>

                <form onSubmit={submit}>
                  <label>
                    Event type
                    <input
                      value={form.event_type}
                      onChange={e => setForm({ ...form, event_type: e.target.value })}
                      required
                      minLength="2"
                    />
                  </label>

                  <label>
                    Source
                    <input
                      value={form.source}
                      onChange={e => setForm({ ...form, source: e.target.value })}
                      required
                    />
                  </label>

                  <label>
                    Transaction / event amount (₹)
                    <input
                      type="number"
                      min="0"
                      value={form.amount}
                      onChange={e => setForm({ ...form, amount: e.target.value })}
                    />
                  </label>

                  <label>
                    Frequency
                    <input
                      type="number"
                      min="0"
                      value={form.frequency}
                      onChange={e => setForm({ ...form, frequency: e.target.value })}
                    />
                  </label>

                  <label>
                    Baseline deviation
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={form.deviation}
                      onChange={e => setForm({ ...form, deviation: e.target.value })}
                    />
                  </label>

                  <button className="primary" disabled={loading}>
                    Analyze event <ArrowUpRight size={16} />
                  </button>
                </form>

                <p className="disclaimer">
                  Demo scoring only. Signals require human review; this is not a fraud determination.
                </p>
              </article>
            </section>
          </>
        )}

        {activeTab === 'events' && (
          <section className="panel">
            <div className="panelhead">
              <div>
                <h2>All recorded events</h2>
                <p>{events.length} events loaded from the API</p>
              </div>
              <span className="live">● LIVE DATA</span>
            </div>

            {loading ? (
              <p className="muted pad">Loading events...</p>
            ) : (
              <EventTable events={events} />
            )}
          </section>
        )}

        {activeTab === 'insights' && (
          <>
            <section className="stats">
              <article className="stat">
                <div className="stat-top">
                  <span>High risk events</span>
                  <ShieldAlert size={18} />
                </div>
                <strong>{highRisk.length}</strong>
                <small>Require priority review</small>
              </article>

              <article className="stat">
                <div className="stat-top">
                  <span>Medium risk events</span>
                  <Activity size={18} />
                </div>
                <strong>{mediumRisk.length}</strong>
                <small>Require further investigation</small>
              </article>

              <article className="stat">
                <div className="stat-top">
                  <span>Low risk events</span>
                  <ShieldCheck size={18} />
                </div>
                <strong>{lowRisk.length}</strong>
                <small>Lower observed risk</small>
              </article>

              <article className="stat">
                <div className="stat-top">
                  <span>Average risk score</span>
                  <TrendingUp size={18} />
                </div>
                <strong>
                  {metrics
                    ? `${(metrics.average_risk * 100).toFixed(1)}%`
                    : '—'}
                </strong>
                <small>Across recorded events</small>
              </article>
            </section>

            <section className="content">
              <article className="panel">
                <div className="panelhead">
                  <div>
                    <h2>Risk distribution</h2>
                    <p>Classification of loaded events</p>
                  </div>
                  <BarChart3 size={19} />
                </div>

                {[
                  ['High', highRisk.length],
                  ['Medium', mediumRisk.length],
                  ['Low', lowRisk.length]
                ].map(([name, count]) => (
                  <div key={name} style={{ margin: '22px 0' }}>
                    <div className="stat-top">
                      <b>{name} risk</b>
                      <span>{count} events</span>
                    </div>
                    <div style={{
                      height: '9px',
                      background: '#263449',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      marginTop: '9px'
                    }}>
                      <div style={{
                        height: '100%',
                        width: events.length
                          ? `${(count / events.length) * 100}%`
                          : '0%',
                        background: name === 'High'
                          ? '#ef6464'
                          : name === 'Medium'
                            ? '#e6b85c'
                            : '#43b58a',
                        borderRadius: '8px'
                      }} />
                    </div>
                  </div>
                ))}
              </article>

              <article className="panel">
                <div className="panelhead">
                  <div>
                    <h2>Priority investigation</h2>
                    <p>Events classified as high risk</p>
                  </div>
                  <AlertTriangle size={19} />
                </div>

                {highRisk.length === 0 ? (
                  <p className="muted pad">
                    No high-risk events in the currently loaded records.
                  </p>
                ) : (
                  <EventTable events={highRisk} />
                )}
              </article>
            </section>
          </>
        )}

        <footer>
          SignalForge AI · Explainable operational intelligence
          <span>API: {API}</span>
        </footer>
      </main>
    </div>
  );
}
