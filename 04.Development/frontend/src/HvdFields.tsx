import {useEffect, useRef, useState} from 'react';
import {authFetch} from './authApi';
import {categoryLabel, hvdCategories, isPortalLink, type HvdData, type HvdKey} from './hvd';
import {hvdMessages} from './hvdMessages';
import type {Locale} from './i18n';

type Props = {
  item: HvdData;
  index: number;
  locale: Locale;
  csrf: string;
  onChange: (key: HvdKey, value: unknown) => void;
  issues: HvdKey[];
};

export function HvdFields({item, index, locale, csrf, onChange, issues}: Props) {
  const t = hvdMessages[locale];
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<{ok: boolean; text: string} | null>(null);
  const request = useRef<AbortController | null>(null);
  const current = useRef({onChange, url: item.hvd_portal_url?.trim()});
  current.current = {onChange, url: item.hvd_portal_url?.trim()};
  const id = (key: string) => `hvd-${index}-${key}`;
  useEffect(() => () => request.current?.abort(), []);
  function resetVerification() {
    request.current?.abort();
    setChecking(false);
    setResult(null);
  }
  async function verifyLink() {
    const url = item.hvd_portal_url?.trim();
    if (!url || !isPortalLink(url)) {
      setResult({ok: false, text: t.invalidLink});
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setChecking(true);
    setResult(null);
    try {
      const value = await authFetch('my-plans/hvd-link', {url}, csrf, controller.signal) as {
        url?: string; title?: string; publisher?: string;
      };
      if (controller.signal.aborted || current.current.url !== url) return;
      if (!value?.url || !isPortalLink(value.url) || !value.title) throw new Error('Invalid response');
      current.current.onChange('hvd_portal_url', value.url);
      setResult({ok: true, text: [value.title, value.publisher].filter(Boolean).join(' · ')});
    } catch {
      if (!controller.signal.aborted) setResult({ok: false, text: t.linkFailed});
    } finally {
      if (!controller.signal.aborted) setChecking(false);
    }
  }
  return <fieldset className="metadata-privacy hvd-field">
    <legend>{t.is_hvd}</legend>
    <div className="metadata-options">
      {[true, false].map(value => <label className="check-label" key={String(value)}>
        <input type="radio" name={id('status')} checked={item.is_hvd === value}
          aria-invalid={issues.includes('is_hvd') || undefined}
          onChange={() => {resetVerification(); onChange('is_hvd', value);}}/>
        {value ? t.yes : t.no}
      </label>)}
    </div>
    {item.is_hvd === true && <div className="hvd-details">
      <label htmlFor={id('category')}>{t.hvd_category}</label>
      <select id={id('category')} value={item.hvd_category ?? ''}
        aria-invalid={issues.includes('hvd_category') || undefined}
        onChange={event => onChange('hvd_category', event.target.value || null)}>
        <option value="">{t.choose}</option>
        {hvdCategories.map(code => <option key={code} value={code}>{categoryLabel(code, locale)}</option>)}
      </select>
      <label htmlFor={id('url')}>{t.hvd_portal_url}</label>
      <input id={id('url')} value={item.hvd_portal_url ?? ''} type="url" maxLength={512}
        aria-describedby={id('url-hint')} aria-invalid={issues.includes('hvd_portal_url') || undefined}
        onChange={event => {resetVerification(); onChange('hvd_portal_url', event.target.value || null);}}/>
      <p className="scope" id={id('url-hint')}>{t.linkHint}</p>
      {item.hvd_portal_url?.trim() && <button type="button" className="outline-button" disabled={checking}
        onClick={() => void verifyLink()}>{t.verify}</button>}
      {result && <p role={result.ok ? 'status' : 'alert'} className={result.ok ? 'scope' : 'access-error'}>
        {result.ok ? t.confirmed + ' · ' : ''}{result.text}
      </p>}
    </div>}
  </fieldset>;
}

export function HvdSummary({item, locale}: {item: HvdData; locale: Locale}) {
  if (item.is_hvd == null) return null;
  const t = hvdMessages[locale];
  return <dl className="readonly-fields metadata-summary">
    <dt>{t.hSummary}</dt><dd>{item.is_hvd ? t.yes : t.no}</dd>
    {item.hvd_category && <><dt>{t.hvd_category}</dt><dd>{categoryLabel(item.hvd_category, locale)}</dd></>}
    {item.hvd_portal_url && isPortalLink(item.hvd_portal_url) && <>
      <dt>{t.portal}</dt><dd><a href={item.hvd_portal_url}>{item.hvd_portal_url}</a></dd>
    </>}
  </dl>;
}
