'use client';

import { useState } from 'react';
import { projectColor } from '@/lib/content';
import { dateBounds, kinds, type Project } from '@/lib/domain';
import { jstToday, periodActivity, shiftDay, sprintWeek, type Planning } from '@/lib/planning';

const daysOfWeek = ['月', '火', '水', '木', '金', '土', '日'];
const scaleLabel = (scale: string) => scale === 'personal' ? '個人尺度' : scale;

type DayEntry = { id: string; title: string; points: number; color: string };

// One column per day. Each task is a block whose height is its points, colored by its first project.
function DayGrid({ days, today, entries }: { days: string[]; today: string; entries: Map<string, DayEntry[]> }) {
  const dailyPoints = days.map(day => (entries.get(day) ?? []).reduce((n, e) => n + e.points, 0));
  const unit = Math.min(10, 96 / Math.max(...dailyPoints, 1));
  let sum = 0;
  const description = days.map((day, i) => `${daysOfWeek[i]}：${dailyPoints[i]} pt`).join('、');
  return <div className="day-grid" role="img" aria-label={`日別の完了ポイント。${description}`}>
    {days.map((day, i) => {
      const future = day > today;
      if (!future) sum += dailyPoints[i];
      return <div key={day} className={`day-column${day === today ? ' today' : ''}`} aria-hidden="true">
        <div className="day-bars">{(entries.get(day) ?? []).map(e => <span key={e.id} title={`${e.title} ${e.points} pt`} style={{ height: e.points * unit, background: e.color }}/>)}</div>
        <div className="day-label">{daysOfWeek[i]} <span>{day.slice(-2).replace(/^0/, '')}</span></div>
        <div className="day-points">{future ? '' : dailyPoints[i] ? `+${dailyPoints[i]}` : '–'}</div>
        <div className="day-sum">{future ? '' : sum}</div>
      </div>;
    })}
    <div className="day-legend" aria-hidden="true"><span/><span>日付</span><span>当日</span><span>累計</span></div>
  </div>;
}

export default function WeeklyRecord({ planning, projects, scope, today, review, onSelect }: {
  planning: Planning; projects: Project[]; scope: string; today: string; review: boolean; onSelect: (id: string) => void;
}) {
  const [choice, setChoice] = useState('personal');
  const week = sprintWeek(today);
  const { stats, completed, scored } = periodActivity(planning, week.from, week.to, scope);
  const scales = stats.scales.filter(s => s.completed > 0);
  const selected = scales.find(s => s.scale === choice) ?? scales[0];
  const days = daysOfWeek.map((_, i) => shiftDay(week.from, i));
  const entries = new Map<string, DayEntry[]>();
  for (const t of scored) {
    if (t.scale !== selected?.scale) continue;
    const day = jstToday(new Date(t.completedAt!));
    entries.set(day, [...(entries.get(day) ?? []), { id: t.id, title: t.title, points: t.estimateAtStart!, color: t.projectIds.length ? projectColor(t.projectIds[0]) : 'var(--muted)' }]);
  }
  const total = selected?.completed ?? 0;
  const unscoredOnly = stats.completedCount > 0 && scored.length === 0;
  const next = review ? projects.filter(p => !p.archived && (!scope || scope === p.id)).flatMap(p =>
    p.milestones.filter(m => !m.done && m.kind !== 'period' && m.kind !== 'submitted' && (dateBounds(m)?.[1] ?? '') >= today)
      .map(m => ({ project: p, milestone: m }))).sort((a, b) => a.milestone.start.localeCompare(b.milestone.start)).slice(0, 3) : [];

  const range = `${week.from.replaceAll('-', '.')} 〜 ${week.to.slice(5).replace('-', '.')}`;
  const projectName = (id?: string) => projects.find(p => p.id === id)?.shortName ?? '';
  return <section className="week-record" aria-label="週の作業記録">
    <header className="week-heading">
      <h2>週の作業記録<span>{range}（日本時間）</span></h2>
      <p>{unscoredOnly ? '点数未集計' : <>完了 <b>{total}</b> pt</>}・{stats.completedCount}件{stats.unscoredCount > 0 && `（点数対象外 ${stats.unscoredCount}件）`}
        {scales.length > 1 ? <select aria-label="表示する見積もり尺度" value={selected.scale} onChange={e => setChoice(e.target.value)}>{scales.map(s => <option key={s.scale} value={s.scale}>{scaleLabel(s.scale)} · {s.completed} pt</option>)}</select>
          : <small>着手時の見積もり{selected ? `・${scaleLabel(selected.scale)}` : ''}</small>}</p>
    </header>
    <h3 className="week-subheading">日別の完了</h3>
    {unscoredOnly ? <p className="no-score">着手時の見積もりがある完了タスクはありません。</p> : <DayGrid days={days} today={today} entries={entries}/>}
    <details className="weekly-summary"><summary>今週の記録・見積もり</summary>
      <div className="weekly-metrics"><span>進行中 {stats.wip}件</span>{stats.scales.map(s => <span key={s.scale}>{scaleLabel(s.scale)}：計画 {s.planned} pt</span>)}<span>実作業 {stats.actualMinutes === null ? '未記録' : `${stats.actualMinutes}分`}</span></div>
    </details>
    {review && <div className="week-lists">
      <section><h3>完了したタスク</h3>
        {completed.length ? <table className="week-table"><thead><tr><th scope="col">完了日</th><th scope="col">タスク</th><th scope="col">プロジェクト</th><th scope="col" className="num">見積もり</th></tr></thead>
          <tbody>{completed.slice().sort((a, b) => Date.parse(b.completedAt!) - Date.parse(a.completedAt!)).map(t => <tr key={t.id}>
            <td><time dateTime={t.completedAt!}>{jstToday(new Date(t.completedAt!)).slice(5).replace('-', '/')}</time></td>
            <td><button className="text-button" onClick={() => onSelect(t.id)}>{t.title}</button></td>
            <td className="project-cell">{t.projectIds.length ? <><i style={{ background: projectColor(t.projectIds[0]) }}/>{projectName(t.projectIds[0])}</> : ''}</td>
            <td className="num">{t.estimateOrigin === 'planned' && t.estimateAtStart !== null ? `${t.estimateAtStart} pt${scales.length > 1 ? ' · ' + scaleLabel(t.scale) : ''}` : '点数対象外'}</td></tr>)}</tbody></table>
          : <p>今週完了したタスクはありません。</p>}
      </section>
      <section><h3>次の節目</h3>
        {next.length ? <table className="week-table"><thead><tr><th scope="col">日付</th><th scope="col">種別</th><th scope="col">内容</th></tr></thead>
          <tbody>{next.map(({ project, milestone: m }) => <tr key={project.id + '/' + m.id}>
            <td><time dateTime={m.start}>{m.start.length === 10 && m.start.startsWith(today.slice(0, 4)) ? m.start.slice(5).replace('-', '/') : m.start.replaceAll('-', '/')}</time></td>
            <td className="kind-cell"><span className={`kind-mark ${m.kind}`} style={{ color: projectColor(project.id) }} aria-hidden="true"/>{kinds[m.kind]}{m.confirmed ? '' : '・予定'}</td>
            <td>{m.title}<small>{project.shortName}</small></td></tr>)}</tbody></table>
          : <p>日付が決まっている節目はありません。</p>}
      </section>
    </div>}
  </section>;
}
