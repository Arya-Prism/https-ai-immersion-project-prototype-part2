import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDownToLine,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  Eye,
  FileDown,
  Fingerprint,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  MoreHorizontal,
  ScanLine,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import './styles.css';

const STUDENTS = [
  'Aarav Sharma', 'Aditi Verma', 'Aditya Nair', 'Akanksha Reddy', 'Aman Gupta',
  'Ananya Iyer', 'Aniket Joshi', 'Anjali Menon', 'Arjun Rao', 'Avani Desai',
  'Bhavya Kapoor', 'Chaitanya Kulkarni', 'Devika Pillai', 'Dhruv Mehta', 'Diya Shah',
  'Farhan Khan', 'Gaurav Patil', 'Harini Krishnan', 'Ishaan Bose', 'Ishita Chawla',
  'Janhavi Kulkarni', 'Kabir Malhotra', 'Karthik Shetty', 'Kavya Srinivasan', 'Krish Patel',
  'Lakshmi Narayan', 'Madhav Bansal', 'Manasi Deshpande', 'Meera Sethi', 'Mohit Agarwal',
  'Nandini Rao', 'Neel Joshi', 'Nikhil Suresh', 'Nisha Thomas', 'Omkar Pawar',
  'Pallavi Ghosh', 'Parth Trivedi', 'Pranav Kulkarni', 'Prisha Malhotra', 'Rahul Choudhary',
  'Rhea Fernandes', 'Rishabh Jain', 'Rohan Mukherjee', 'Saanvi Bhat', 'Sahil Arora',
  'Sakshi Yadav', 'Sameer Qureshi', 'Shreya Banerjee', 'Siddharth Menon', 'Simran Kaur',
  'Tanmay Kulkarni', 'Tanya Roy', 'Uday Kiran', 'Vaishnavi Rao', 'Varun Nair',
  'Vedant Shah', 'Vihaan Deshmukh', 'Yashika Anand', 'Zoya Mirza', 'Ayesha Rahman',
];

const STORAGE_PREFIX = 'classvision-attendance-v1-';
const DEFAULT_STATUS = 'Present';
const TODAY = new Date().toISOString().slice(0, 10);

function hashText(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRecords(date) {
  const dateSeed = hashText(date);
  const shuffled = STUDENTS.map((name, index) => ({ name, index, key: hashText(`${date}-${name}`) }))
    .sort((a, b) => a.key - b.key);
  const lateIndexes = new Set([shuffled[54].index, shuffled[55].index]);
  const absentIndexes = new Set([shuffled[56].index, shuffled[57].index, shuffled[58].index, shuffled[59].index]);
  const reviewIndexes = new Set([shuffled[0].index, shuffled[1].index]);
  return STUDENTS.map((name, index) => {
    const roll = `26CS${String(index + 1).padStart(3, '0')}`;
    const status = absentIndexes.has(index) ? 'Absent' : lateIndexes.has(index) ? 'Late' : DEFAULT_STATUS;
    const review = reviewIndexes.has(index) && status === 'Present';
    const minute = 50 + ((index * 7 + dateSeed) % 20);
    const hour = minute >= 60 ? 9 : 8;
    const minuteDisplay = String(minute % 60).padStart(2, '0');
    const checkInTime = status === 'Absent' ? '--' : status === 'Late' ? '09:18 AM' : `${String(hour).padStart(2, '0')}:${minuteDisplay} AM`;
    const verification = status === 'Absent'
      ? '—'
      : review
        ? 'Edge-CV Zone Match'
        : index % 9 === 0
          ? 'Manual Override'
          : index % 3 === 0
            ? 'Edge-CV Zone Match'
            : 'Smart QR';
    const confidence = status === 'Absent'
      ? 'N/A'
      : review
        ? 'Low-light angle alert'
        : `${(97 + ((index * 13 + dateSeed) % 30) / 10).toFixed(1)}% · High`;
    return {
      id: roll,
      roll,
      name,
      date,
      checkInTime,
      verification,
      confidence,
      status,
      review,
    };
  });
}

function loadRecords(date) {
  try {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${date}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === 60) return parsed;
    }
  } catch (error) {
    console.warn('Attendance storage is unavailable; using in-memory demo data.', error);
  }
  return seededRecords(date);
}

function prettyDate(dateString, options = { weekday: 'short', month: 'short', day: 'numeric' }) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString('en-IN', options);
}

function dateAgo(days) {
  const value = new Date();
  value.setDate(value.getDate() - days);
  return value.toISOString().slice(0, 10);
}

function StatusPill({ status }) {
  const key = status.toLowerCase();
  const Icon = status === 'Present' ? CheckCircle2 : status === 'Late' ? Clock3 : CircleAlert;
  return <span className={`status-pill status-${key}`}><Icon size={13} strokeWidth={2.1} />{status}</span>;
}

function BrandMark() {
  return <div className="brand-lockup" aria-label="ClassVision">
    <span className="brand-symbol"><span /><i /></span>
    <span className="brand-name">Class<span>Vision</span></span>
  </div>;
}

function App() {
  const [selectedDate, setSelectedDate] = useState(TODAY);
  const [records, setRecords] = useState(() => loadRecords(TODAY));
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [scanState, setScanState] = useState('idle');
  const [scanProgress, setScanProgress] = useState(0);
  const [toast, setToast] = useState('');
  const [comparisonExpanded, setComparisonExpanded] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${selectedDate}`, JSON.stringify(records));
    } catch (error) {
      console.warn('Unable to save attendance locally.', error);
    }
  }, [records, selectedDate]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const totals = useMemo(() => records.reduce((result, row) => {
    result[row.status] += 1;
    if (row.review) result.review += 1;
    return result;
  }, { Present: 0, Absent: 0, Late: 0, review: 0 }), [records]);

  const engagement = 78 + (hashText(selectedDate) % 12);
  const attendanceRate = Math.round((totals.Present / 60) * 100);

  const filteredRecords = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return records.filter((row) => {
      const matchesSearch = !needle || row.name.toLowerCase().includes(needle) || row.roll.toLowerCase().includes(needle);
      const matchesFilter = filter === 'All'
        || (filter === 'Needs Review' ? row.review : row.status === filter);
      return matchesSearch && matchesFilter;
    });
  }, [records, query, filter]);

  const quickDates = useMemo(() => Array.from({ length: 7 }, (_, index) => dateAgo(6 - index)), []);

  function selectDate(date) {
    if (scanState === 'scanning') return;
    setSelectedDate(date);
    setRecords(loadRecords(date));
    setFilter('All');
    setQuery('');
  }

  function changeStatus(id, nextStatus) {
    setRecords((current) => current.map((row) => {
      if (row.id !== id) return row;
      const isAbsent = nextStatus === 'Absent';
      const nextTime = isAbsent
        ? '--'
        : row.checkInTime === '--'
          ? (nextStatus === 'Late' ? '09:18 AM' : '09:02 AM')
          : row.checkInTime;
      return {
        ...row,
        status: nextStatus,
        checkInTime: nextTime,
        verification: 'Manual Override',
        confidence: isAbsent ? 'N/A' : row.review ? row.confidence : 'Manual entry',
      };
    }));
  }

  function simulateScan() {
    if (scanState === 'scanning') return;
    const scanDate = TODAY;
    const sourceRecords = selectedDate === scanDate ? records : loadRecords(scanDate);
    if (selectedDate !== scanDate) {
      setSelectedDate(scanDate);
      setRecords(sourceRecords);
    }
    setScanState('scanning');
    setScanProgress(0);
    setToast('');
    const start = Date.now();
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - start) / 3000) * 100));
      setScanProgress(next);
      if (next >= 100) {
        window.clearInterval(timer);
        const ordered = [...sourceRecords].sort((a, b) => hashText(`${scanDate}-${a.id}-scan`) - hashText(`${scanDate}-${b.id}-scan`));
        const late = new Set(ordered.slice(54, 56).map((row) => row.id));
        const absent = new Set(ordered.slice(56, 60).map((row) => row.id));
        const flagged = new Set(ordered.slice(0, 2).map((row) => row.id));
        const updated = sourceRecords.map((row) => {
          const status = absent.has(row.id) ? 'Absent' : late.has(row.id) ? 'Late' : 'Present';
          const review = flagged.has(row.id) && status === 'Present';
          const time = status === 'Absent'
            ? '--'
            : status === 'Late'
              ? '09:18 AM'
              : review
                ? '09:07 AM'
                : '09:02 AM';
          return {
            ...row,
            status,
            review,
            checkInTime: time,
            verification: status === 'Absent' ? '—' : review ? 'Edge-CV Zone Match' : row.id.endsWith('1') || row.id.endsWith('4') ? 'Smart QR' : 'Edge-CV Zone Match',
            confidence: status === 'Absent' ? 'N/A' : review ? 'Low-light angle alert' : `${(98 + (hashText(row.id) % 19) / 10).toFixed(1)}% · High`,
          };
        });
        setRecords(updated);
        setScanState('complete');
        setToast(`Scan complete · 54 present · 2 need review`);
        window.setTimeout(() => setScanState('idle'), 900);
      }
    }, 50);
  }

  function exportCsv() {
    const headers = ['Roll No.', 'Student Name', 'Date', 'Check-In Time', 'Verification Method', 'Confidence / Accuracy Flag', 'Daily Status'];
    const cell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const lines = [headers, ...records.map((row) => [row.roll, row.name, row.date, row.checkInTime, row.verification, row.confidence, row.status])]
      .map((line) => line.map(cell).join(','));
    const blob = new Blob([`\ufeff${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `classvision-attendance-${selectedDate}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast(`CSV exported · ${prettyDate(selectedDate, { month: 'short', day: 'numeric', year: 'numeric' })}`);
  }

  const seats = useMemo(() => Array.from({ length: 60 }, (_, index) => {
    const key = hashText(`${selectedDate}-seat-${index}`) % 100;
    return key < 68 ? 'attentive' : key < 91 ? 'distracted' : 'empty';
  }), [selectedDate]);
  const seatCounts = seats.reduce((result, state) => ({ ...result, [state]: result[state] + 1 }), { attentive: 0, distracted: 0, empty: 0 });

  const filterItems = [
    { name: 'All', count: 60 },
    { name: 'Present', count: totals.Present },
    { name: 'Absent', count: totals.Absent },
    { name: 'Late', count: totals.Late },
    { name: 'Needs Review', count: totals.review },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <BrandMark />
        <div className="sidebar-class">
          <div className="class-avatar">A</div>
          <div><strong>B.E. Section A</strong><span>Computer Science</span></div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#attendance" onClick={() => setMobileNavOpen(false)}><LayoutDashboard size={17} />Overview</a>
          <a className="nav-link" href="#attendance" onClick={() => setMobileNavOpen(false)}><ClipboardIcon />Attendance <span className="nav-count">60</span></a>
          <a className="nav-link" href="#engagement" onClick={() => setMobileNavOpen(false)}><BarChart3 size={17} />Engagement</a>
          <a className="nav-link" href="#privacy" onClick={() => setMobileNavOpen(false)}><ShieldCheck size={17} />Privacy & trust</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-privacy-icon"><LockKeyhole size={15} /></div>
          <div><strong>Privacy by design</strong><span>No face data stored</span></div>
          <ChevronRight size={15} />
        </div>
        <div className="profile-row">
          <div className="profile-avatar">PS</div>
          <div className="profile-info"><strong>Prof. Sharma</strong><span>Faculty account</span></div>
          <MoreHorizontal size={18} />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" aria-label="Toggle navigation" onClick={() => setMobileNavOpen((open) => !open)}>
            {mobileNavOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
          <div className="breadcrumb"><span>Classes</span><ChevronRight size={14} /><strong>B.E. Section A</strong></div>
          <div className="topbar-right">
            <span className="privacy-badge"><span className="privacy-dot" /><LockKeyhole size={13} />Edge-Only <i /> Zero Raw Photo Storage</span>
            <button className="top-avatar" aria-label="Faculty profile">PS</button>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="page-intro">
            <div>
              <div className="eyebrow"><span className="live-pip" />CLASSROOM OVERVIEW <span className="eyebrow-separator">/</span> ROOM 304</div>
              <h1>Good morning, Professor <span className="sun-glyph">✳</span></h1>
              <p className="page-subtitle">B.E. Section A <span className="subtitle-dot">·</span> 60 students <span className="subtitle-dot">·</span> Daily class snapshot</p>
            </div>
            <div className="date-panel">
              <label htmlFor="class-date"><CalendarDays size={16} /><span className="date-label">CLASS DATE</span></label>
              <div className="date-input-wrap">
                <input id="class-date" type="date" value={selectedDate} max={TODAY} onChange={(event) => event.target.value && selectDate(event.target.value)} />
                <span className="date-readable">{prettyDate(selectedDate, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </section>

          <div className="date-strip" aria-label="Choose one of the last seven class days">
            <span className="date-strip-title">RECENT DAYS</span>
            <div className="date-chips">
              {quickDates.map((date, index) => (
                <button key={date} className={`date-chip ${selectedDate === date ? 'selected' : ''}`} onClick={() => selectDate(date)} aria-pressed={selectedDate === date}>
                  <span>{index === 6 ? 'Today' : prettyDate(date, { weekday: 'short' })}</span>
                  <strong>{prettyDate(date, { day: 'numeric', month: 'short' })}</strong>
                </button>
              ))}
            </div>
          </div>

          <section className="metric-grid" aria-label="Class summary">
            <article className="metric-card">
              <div className="metric-topline"><span className="metric-icon navy"><Users size={17} /></span><span className="metric-caption">CLASS STRENGTH</span><span className="metric-corner"><ArrowRight size={14} /></span></div>
              <div className="metric-value">60 <span>students</span></div>
              <div className="metric-foot"><span className="metric-mini-dot navy-dot" />B.E. Section A <span className="metric-foot-end">Room 304</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-topline"><span className="metric-icon green"><CheckCircle2 size={17} /></span><span className="metric-caption">PRESENT TODAY</span><span className="metric-trend">{attendanceRate}%</span></div>
              <div className="metric-value">{totals.Present}<span className="metric-total"> / 60</span></div>
              <div className="metric-foot"><span className="metric-mini-dot green-dot" />Checked in for this class</div>
            </article>
            <article className="metric-card">
              <div className="metric-topline"><span className="metric-icon amber"><Clock3 size={17} /></span><span className="metric-caption">ABSENT / LATE</span><span className="metric-corner"><ArrowRight size={14} /></span></div>
              <div className="metric-value">{totals.Absent + totals.Late}<span> students</span></div>
              <div className="metric-foot"><span className="metric-substat absent-sub">{totals.Absent} absent</span><span className="metric-sub-divider" /><span className="metric-substat late-sub">{totals.Late} late</span></div>
            </article>
            <article className="metric-card engagement-metric">
              <div className="metric-topline"><span className="metric-icon violet"><Eye size={17} /></span><span className="metric-caption">CLASS ENGAGEMENT</span><span className="simulated-tag">SIMULATED</span></div>
              <div className="metric-value">{engagement}<span>%</span><span className="attentive-label">Attentive</span></div>
              <div className="metric-foot"><span className="metric-mini-dot violet-dot" />Anonymized zone-based metric</div>
            </article>
          </section>

          <section className="attendance-card" id="attendance">
            <div className="attendance-heading">
              <div>
                <div className="section-kicker"><span className="section-kicker-mark" />DAILY REGISTER <span className="table-date-label">· {prettyDate(selectedDate, { month: 'long', day: 'numeric', year: 'numeric' })}</span></div>
                <h2>Attendance <span className="row-total">{filteredRecords.length} of 60</span></h2>
                <p className="section-description">A clear, quick record of who’s in class today.</p>
              </div>
              <div className="table-actions">
                <button className={`button button-scan ${scanState === 'scanning' ? 'scanning' : ''}`} onClick={simulateScan} disabled={scanState === 'scanning'}>
                  {scanState === 'scanning' ? <span className="button-spinner" /> : <ScanLine size={16} />}
                  {scanState === 'scanning' ? 'Scanning classroom…' : scanState === 'complete' ? 'Scan complete' : 'Simulate live class scan'}
                </button>
                <button className="button button-export" onClick={exportCsv}><ArrowDownToLine size={16} />Export CSV</button>
              </div>
            </div>

            <div className="table-toolbar">
              <div className="search-box"><Search size={16} /><input aria-label="Search student name or roll number" placeholder="Search students or roll no…" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>/</kbd></div>
              <div className="filter-list" aria-label="Filter attendance by status">
                {filterItems.map((item) => (
                  <button key={item.name} className={`filter-chip ${filter === item.name ? 'active' : ''} ${item.name === 'Needs Review' ? 'review-filter' : ''}`} onClick={() => setFilter(item.name)} aria-pressed={filter === item.name}>
                    {item.name === 'Needs Review' && <CircleAlert size={13} />}{item.name}<span>{item.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className={`scan-progress ${scanState === 'scanning' ? 'visible' : ''}`} aria-hidden={scanState !== 'scanning'}>
              <div className="scan-progress-top"><span><ScanLine size={15} />Scanning anonymized classroom zones</span><span>{scanProgress}%</span></div>
              <div className="progress-track"><span style={{ width: `${scanProgress}%` }} /></div>
            </div>

            <div className="table-scroll">
              <table className="attendance-table">
                <thead><tr>
                  <th className="roll-col">ROLL NO.</th>
                  <th>STUDENT NAME</th>
                  <th>DATE</th>
                  <th>CHECK-IN</th>
                  <th>VERIFICATION</th>
                  <th>CONFIDENCE / FLAG</th>
                  <th>DAILY STATUS</th>
                </tr></thead>
                <tbody>
                  {filteredRecords.map((row) => (
                    <tr key={row.id} className={row.review ? 'needs-review-row' : ''}>
                      <td className="roll-cell">{row.roll}</td>
                      <td><div className="student-cell"><span className={`student-avatar avatar-${(Number(row.roll.slice(-3)) - 1) % 6}`}>{row.name.split(' ').map((part) => part[0]).join('')}</span><span>{row.name}</span></div></td>
                      <td className="date-cell">{prettyDate(selectedDate, { day: '2-digit', month: 'short' })}</td>
                      <td className={`time-cell ${row.checkInTime === '--' ? 'time-empty' : ''}`}>{row.checkInTime === '--' ? <span className="empty-time">—</span> : row.checkInTime}</td>
                      <td><span className={`method-text ${row.verification === 'Manual Override' ? 'manual-method' : ''}`}><span className="method-dot" />{row.verification}</span></td>
                      <td>{row.review ? <span className="confidence-alert"><CircleAlert size={13} />Low-light angle alert</span> : row.confidence === 'N/A' ? <span className="confidence-na">N/A</span> : <span className="confidence-good"><Check size={13} />{row.confidence}</span>}</td>
                      <td><label className="status-select-wrap"><StatusPill status={row.status} /><ChevronDown size={12} className="status-chevron" /><select aria-label={`Set attendance status for ${row.name}`} value={row.status} onChange={(event) => changeStatus(row.id, event.target.value)}><option>Present</option><option>Absent</option><option>Late</option></select></label></td>
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && <tr><td colSpan="7" className="empty-state"><Search size={20} /><strong>No students match that search</strong><span>Try another name, roll number, or status filter.</span><button onClick={() => { setQuery(''); setFilter('All'); }}>Clear search & filters</button></td></tr>}
                </tbody>
              </table>
            </div>
            <div className="table-footer"><span>Showing <strong>{filteredRecords.length ? 1 : 0}–{filteredRecords.length}</strong> of <strong>60</strong> students</span><span><span className="review-key" />{totals.review} low-light / angle flags need a faculty look</span></div>
          </section>

          <section className="insights-grid">
            <article className="insight-card seating-card" id="engagement">
              <div className="insight-card-head">
                <div><div className="section-kicker"><span className="section-kicker-mark muted-mark" />EDGE-CV CLASSROOM VIEW <span className="simulated-inline">SIMULATED</span></div><h2>Classroom zones <span className="anonymized-mark"><LockKeyhole size={12} />ANONYMIZED</span></h2></div>
                <button className="dots-button" aria-label="Classroom view info"><MoreHorizontal size={19} /></button>
              </div>
              <div className="seat-caption"><span><span className="camera-status-dot" />Room 304 <i /> Live zone map</span><span>6 rows <i /> 10 seats</span></div>
              <div className="classroom-visual"><div className="screen-label"><span />LECTURE SCREEN<span /></div><div className="seat-grid" role="img" aria-label={`Anonymized classroom seat map: ${seatCounts.attentive} attentive, ${seatCounts.distracted} distracted, ${seatCounts.empty} empty zones`}>
                {seats.map((state, index) => <span key={index} className={`seat seat-${state}`} title={`Seat zone ${index + 1}: ${state}`}><span /></span>)}
              </div></div>
              <div className="seat-legend"><span><i className="legend-attentive" />Attentive <strong>{seatCounts.attentive}</strong></span><span><i className="legend-distracted" />Distracted <strong>{seatCounts.distracted}</strong></span><span><i className="legend-empty" />Empty seat <strong>{seatCounts.empty}</strong></span></div>
              <div className="insight-note"><Fingerprint size={14} /><span>Zone posture only — no faces, identities, or raw images captured.</span></div>
            </article>

            <article className="insight-card privacy-card" id="privacy">
              <div className="insight-card-head">
                <div><div className="section-kicker"><span className="section-kicker-mark muted-mark" />BUILT DIFFERENTLY</div><h2>Privacy-first by design</h2></div>
                <button className={`details-toggle ${comparisonExpanded ? 'open' : ''}`} onClick={() => setComparisonExpanded((expanded) => !expanded)}>{comparisonExpanded ? 'Less detail' : 'Why it matters'}<ChevronDown size={14} /></button>
              </div>
              <p className="privacy-intro">Attendance and engagement shouldn’t come at the cost of student trust.</p>
              <div className="comparison-table">
                <div className="comparison-header"><span>THE DIFFERENCE</span><span className="legacy-heading">LEGACY CAMERA</span><span className="hybrid-heading"><span className="hybrid-dot" />CLASSVISION</span></div>
                {[
                  ['Privacy & consent', '60 face photos stored', 'No raw photos stored'],
                  ['Lighting & angles', 'Faces can be missed', 'QR + zone-based fallback'],
                  ['Misidentification', 'Faces can be confused', 'Roll-linked, faculty review'],
                  ['Student comfort', 'Camera identifies people', 'Anonymous room-level trends'],
                ].map(([topic, legacy, hybrid]) => <div className="comparison-row" key={topic}><strong>{topic}</strong><span className="legacy-value"><X size={13} />{legacy}</span><span className="hybrid-value"><Check size={13} />{hybrid}</span></div>)}
              </div>
              {comparisonExpanded && <div className="detail-explainer"><ShieldCheck size={15} /><span>Attendance is a separate daily register. Engagement stays aggregate and zone-based; this prototype uses demo data and never accesses a camera.</span></div>}
              <div className="privacy-card-foot"><span className="privacy-icon-small"><LockKeyhole size={15} /></span><span><strong>Privacy Mode is on</strong><small>Edge-only processing · Zero raw photo storage</small></span><BadgeCheck size={18} className="verified-shield" /></div>
            </article>
          </section>
          <footer className="page-footer"><span><span className="footer-mark" />ClassVision <i /> Privacy-first classroom analytics</span><span>Demo prototype · Attendance is saved on this device only</span></footer>
        </div>
      </main>

      {toast && <div className="toast" role="status"><CheckCircle2 size={17} /><span>{toast}</span><button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={15} /></button></div>}
    </div>
  );
}

function ClipboardIcon() {
  return <span className="clipboard-nav-icon"><FileDown size={16} /></span>;
}

createRoot(document.getElementById('root')).render(<App />);
