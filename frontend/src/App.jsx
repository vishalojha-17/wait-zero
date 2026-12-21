import { useEffect, useState } from "react";

const businessTypes = ["Hotel", "Hospital", "Barber Shop"];
const API = "http://localhost:5000";

export default function App() {

  const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const [tab, setTab] = useState("book");
  const [services, setServices] = useState({});
  const [form, setForm] = useState({
    customerName: "", mobile: "", businessType: "Hotel", service: ""
  });
  const [ticket, setTicket] = useState(null);
  const [lookupToken, setLookupToken] = useState("");
  const [lookup, setLookup] = useState(null);
  const [message, setMessage] = useState("");
  const [queue, setQueue] = useState([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetch(`${API}/api/services`)
      .then(r => r.json())
      .then(data => {
        setServices(data);
        setForm(old => ({ ...old, service: data.Hotel?.[0] || "" }));
      })
      .catch(() => setMessage("Cannot connect to server. Start the backend first."));
  }, []);

  const changeBusiness = (businessType) => {
    setForm(old => ({
      ...old,
      businessType,
      service: services[businessType]?.[0] || ""
    }));
  };

  async function bookToken(e) {
    e.preventDefault();
    setMessage("");
    setTicket(null);
    try {
      const response = await fetch(`${API}/tickets`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(form),
});

const text = await response.text();
let data;
try {
  data = JSON.parse(text);
} catch {
  throw new Error(`Server ne JSON nahi bheja (status ${response.status}). API URL ya route check karein.`);
}

if (!response.ok) throw new Error(data.message || "Token generate nahi hua");

setTicket(data);
setForm(old => ({ ...old, customerName: "", mobile: "" }));
    } catch (err) {
      setMessage(err.message || "Booking failed.");
    }
  }

  async function findToken(e) {
    e.preventDefault();
    setLookup(null);
    setMessage("");
    try {
      const response = await fetch(`${API}/tickets/${lookupToken.trim()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setLookup(data);
    } catch (err) {
      setMessage(err.message || "Token lookup failed.");
    }
  }

  async function loadQueue() {
    try {
      const url = filter ? `${API}/tickets?businessType=${encodeURIComponent(filter)}` : `${API}/tickets`;
      const response = await fetch(url);
      setQueue(await response.json());
    } catch {
      setMessage("Could not load queue. Check the backend.");
    }
  }

  useEffect(() => {
    if (tab === "admin") loadQueue();
  }, [tab, filter]);

  async function updateStatus(id, status) {
    try {
      const response = await fetch(`${API}/tickets/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      loadQueue();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setTab("book")}>
          <span className="brand-mark">W</span>
          <span>WAIT <b>ZERO</b><small>SMART QUEUE MANAGEMENT</small></span>
        </a>
        <nav>
          <button className={tab === "book" ? "active" : ""} onClick={() => {setTab("book");setMessage("");}}>Book Token</button>
          <button className={tab === "check" ? "active" : ""} onClick={() => {setTab("check");setMessage("");}}>Check Status</button>
          <button className={tab === "admin" ? "active" : ""} onClick={() => {setTab("admin");setMessage("");}}>Admin</button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">QUEUE LESS. LIVE MORE.</p>
            <h1>Your time matters.<br/><span>Waiting doesn't.</span></h1>
            <p className="hero-copy">Book your token online and follow your queue status without standing in a long line.</p>
            <div className="pills"><span>Hotels</span><span>Hospitals</span><span>Barber Shops</span></div>
          </div>
          <div className="hero-art">
            <div className="clock"> <strong>WZ</strong><span>YOUR TURN, MADE SIMPLE</span></div>
            <div className="floating-card"><span className="dot"></span> Queue system is ready</div>
          </div>
        </section>

        {message && <div className="message">{message}</div>}

        {tab === "book" && <section className="panel">
          <div className="section-heading"><div><p className="eyebrow">GET STARTED</p><h2>Book your token</h2></div><span className="step">01 / BOOKING</span></div>
          <form onSubmit={bookToken} className="booking-form">
            <label>Choose your business
              <div className="business-grid">
                {businessTypes.map(type => <button type="button" key={type} className={`business-option ${form.businessType === type ? "chosen" : ""}`} onClick={() => changeBusiness(type)}>
                  <span className="business-icon">{type === "Hotel" ? "⌂" : type === "Hospital" ? "+" : "✂"}</span>{type}
                </button>)}
              </div>
            </label>
            <label>Your name<input required value={form.customerName} onChange={e => setForm({...form, customerName:e.target.value})} placeholder="Enter your full name"/></label>
            <label>Mobile number<input required inputMode="numeric" pattern="[0-9]{10}" maxLength="10" value={form.mobile} onChange={e => setForm({...form, mobile:e.target.value})} placeholder="10-digit mobile number"/></label>
            <label>Select service<select required value={form.service} onChange={e => setForm({...form, service:e.target.value})}>{(services[form.businessType] || []).map(s => <option key={s}>{s}</option>)}</select></label>
            <button className="primary" type="submit">Generate My Token <span>→</span></button>
          </form>
          {ticket && <div className="ticket">
            <p className="eyebrow">BOOKING CONFIRMED</p><h3>Your token number</h3><div className="token">{ticket.token}</div>
            <p>{ticket.customerName} · {ticket.businessType} · {ticket.service}</p><span className="status waiting">{ticket.status}</span>
            <p className="hint">Please save your token number to check your status later.</p>
          </div>}
        </section>}

        {tab === "check" && <section className="panel narrow">
          <p className="eyebrow">LIVE QUEUE UPDATE</p><h2>Check your token</h2>
          <form onSubmit={findToken} className="lookup-form"><input required value={lookupToken} onChange={e => setLookupToken(e.target.value)} placeholder="Enter token e.g. HT001"/><button className="primary">Check Status →</button></form>
          {lookup && <div className="ticket result"><p className="eyebrow">TOKEN DETAILS</p><div className="token">{lookup.token}</div><h3>{lookup.customerName}</h3><p>{lookup.businessType} · {lookup.service}</p><span className={`status ${lookup.status.toLowerCase()}`}>{lookup.status}</span>{lookup.status === "Waiting" && <p>You have <b>{lookup.peopleAhead}</b> customer(s) ahead of you.</p>}</div>}
        </section>}

        {tab === "admin" && <section className="panel">
          <div className="section-heading"><div><p className="eyebrow">MANAGEMENT</p><h2>Queue dashboard</h2></div><button className="refresh" onClick={loadQueue}>↻ Refresh</button></div>
          <label className="filter">Filter business<select value={filter} onChange={e => setFilter(e.target.value)}><option value="">All businesses</option>{businessTypes.map(t => <option key={t}>{t}</option>)}</select></label>
          <div className="table-wrap"><table><thead><tr><th>Token</th><th>Customer</th><th>Business / Service</th><th>Status</th><th>Update</th></tr></thead>
            <tbody>{queue.map(item => <tr key={item._id}><td><b>{item.token}</b></td><td>{item.customerName}<small>{item.mobile}</small></td><td>{item.businessType}<small>{item.service}</small></td><td><span className={`status ${item.status.toLowerCase()}`}>{item.status}</span></td><td><select value={item.status} onChange={e => updateStatus(item._id,e.target.value)}><option>Waiting</option><option>Serving</option><option>Completed</option></select></td></tr>)}
            {queue.length === 0 && <tr><td colSpan="5" className="empty">No tokens found yet.</td></tr>}</tbody></table></div>
          <p className="hint">Academic demo dashboard. Add admin login before using with real customers.</p>
        </section>}
      </main>
      <footer><b>WAIT ZERO</b><span>Smart Queue Management System · BCA Project · 2026–27</span></footer>
    </div>
  );
}
