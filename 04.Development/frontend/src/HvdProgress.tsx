import {useEffect, useState, type FormEvent} from 'react';
import {authFetch} from './authApi';
import {categoryLabel, hvdCategories, isPortalLink, type HvdCategory} from './hvd';
import {hvdMessages} from './hvdMessages';
import type {Locale} from './i18n';

type Row = {dataset_id: string; institution_name: string; dataset_title: string; category: HvdCategory; portal_url: string|null};
type Result = {datasets: number; institutions: number; unclassified: number; total: number; page: number; has_more: boolean; items: Row[]};
const whole=(value: unknown) => Number.isSafeInteger(value) && Number(value)>=0;
function progressResult(value: unknown): Result {
  const result=value as Result;
  if (!result || ![result.datasets,result.institutions,result.unclassified,result.total,result.page].every(whole)
    || result.page<1 || typeof result.has_more!=='boolean' || !Array.isArray(result.items)
    || !result.items.every(row=>row && typeof row.dataset_id==='string' && typeof row.institution_name==='string'
      && typeof row.dataset_title==='string' && hvdCategories.includes(row.category)
      && (row.portal_url===null || typeof row.portal_url==='string' && isPortalLink(row.portal_url)))) throw new Error('Invalid HVD progress');
  return result;
}
const institutionFilters = ['institution_type', 'institution_level', 'institution_region', 'type_missing', 'level_missing', 'region_missing'];

export default function HvdProgress({year, locale, scope}: {year: number; locale: Locale; scope: URLSearchParams}) {
  const t = hvdMessages[locale];
  const [query, setQuery] = useState({q: '', category: '', link: 'all', page: 1});
  const [result, setResult] = useState<Result | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const scopeKey = new URLSearchParams(institutionFilters.flatMap(key => {
    const value = scope.get(key);
    return value == null ? [] : [[key, value]];
  })).toString();

  useEffect(() => {
    setResult(null);
    setFailed(false);
    const params = new URLSearchParams(scopeKey);
    for (const [key, value] of Object.entries(query)) {
      if (value !== '') params.set(key, String(value));
    }
    const controller = new AbortController();
    void authFetch(`admin/monitoring/${year}/hvd?${params}`, undefined, undefined, controller.signal)
      .then(value => {if (!controller.signal.aborted) setResult(progressResult(value));})
      .catch(() => {if (!controller.signal.aborted) setFailed(true);});
    return () => controller.abort();
  }, [year, scopeKey, query, attempt]);

  function filter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setQuery({q: String(form.get('q') ?? ''), category: String(form.get('category') ?? ''),
      link: String(form.get('link') ?? 'all'), page: 1});
  }

  return <section className="monitoring-section" aria-labelledby="hvd-progress-title">
    <h2 id="hvd-progress-title">{t.title}</h2>
    <p className="scope">{t.scope}</p>
    <form className="review-filters" onSubmit={filter}>
      <label>{t.search}<input name="q" type="search" maxLength={300}/></label>
      <label>{t.hvd_category}<select name="category"><option value="">{t.all}</option>
        {hvdCategories.map(code => <option key={code} value={code}>{categoryLabel(code, locale)}</option>)}
      </select></label>
      <label>{t.portal}<select name="link"><option value="all">{t.all}</option>
        <option value="provided">{t.provided}</option><option value="missing">{t.missing}</option>
      </select></label>
      <button className="outline-button">{t.filter}</button>
    </form>
    {failed ? <p role="alert">{t.unavailable} <button className="outline-button" onClick={() => setAttempt(attempt + 1)}>{t.retry}</button></p>
      : !result ? <p role="status">{t.loading}</p>
      : <>
        <dl className="plan-status">
          <div><dt>{t.datasets}</dt><dd>{result.datasets}</dd></div>
          <div><dt>{t.institutions}</dt><dd>{result.institutions}</dd></div>
          <div><dt>{t.unclassified}</dt><dd>{result.unclassified}</dd></div>
        </dl>
        {result.items.length === 0 ? <p>{t.empty}</p> : <div className="table-wrap">
          <table className="registry-table">
            <thead><tr>{[t.organization, t.dataset, t.hvd_category, t.portal].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>{result.items.map(row => <tr key={row.dataset_id}>
              <td>{row.institution_name}</td><td>{row.dataset_title}</td><td>{categoryLabel(row.category, locale)}</td>
              <td>{row.portal_url && isPortalLink(row.portal_url) ? <a href={row.portal_url}>{t.provided}</a> : t.missing}</td>
            </tr>)}</tbody>
          </table>
        </div>}
        <p role="status">{t.results} {result.total} · {t.page} {result.page}</p>
        {result.page > 1 && <button className="outline-button" onClick={() => setQuery({...query, page: query.page - 1})}>{t.previous}</button>}
        {result.has_more && <button className="outline-button" onClick={() => setQuery({...query, page: query.page + 1})}>{t.next}</button>}
      </>}
  </section>;
}
