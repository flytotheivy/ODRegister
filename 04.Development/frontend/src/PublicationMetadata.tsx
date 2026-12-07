import type {ReactNode} from 'react';
import type {Locale} from './i18n';
import {metadataMessages} from './metadataMessages';
import {selectableFormatCodes,hasRetiredFormats,natureCodes,metadataKeys,type DatasetMetadata as Metadata} from './datasetMetadata';
import {resolutionCodes,resolutionLabel} from './temporalResolutions';
import './styles/dataset-metadata.css';
type Key=keyof Metadata;
export function MetadataFields({item,index,locale,onChange,issues=[],children}:{item:Metadata;index:number;locale:Locale;onChange:(key:Key,value:unknown)=>void;issues?:Key[];children?:ReactNode}){
 const t=metadataMessages[locale],id=(k:string)=>`metadata-${index}-${k}`,bad=(k:Key)=>issues.includes(k);
 const label=(k:Key)=><label htmlFor={id(k)}>{t[k]} <small>{t.required}</small></label>;
 const note=(k:Key)=>bad(k)?<p className="metadata-error" id={id(k)+'-error'}>{t.problem}: {t[k]}</p>:null;
 const attrs=(k:Key)=>({'aria-invalid':bad(k)||undefined,'aria-describedby':bad(k)?id(k)+'-error':undefined});
 const select=(k:'data_nature'|'temporal_resolution',values:readonly string[])=><div>{label(k)}<select id={id(k)} value={k==='temporal_resolution'&&item[k]==='other'?'':item[k]||''} onChange={e=>onChange(k,e.target.value||null)} {...attrs(k)}><option value="">{t.choose}</option>{values.map(v=><option key={v} value={v}>{k==='temporal_resolution'?resolutionLabel(v,locale):t[v as keyof typeof t]}</option>)}</select>{note(k)}</div>;
 return <fieldset className="dataset-metadata draft-wide"><legend>{t.heading}</legend>
 <fieldset className="metadata-formats" aria-describedby={id('format-hint')}><legend>{t.publication_formats} <small>{t.required}</small></legend><p className="scope" id={id('format-hint')}>{t.formatHint}</p><div className="metadata-options">{selectableFormatCodes.map(code=><label key={code} className="check-label"><input id={code===selectableFormatCodes[0]?id('publication_formats'):undefined} type="checkbox" checked={item.publication_formats?.includes(code)||false} onChange={e=>{const values=selectableFormatCodes.filter(c=>c===code?e.target.checked:item.publication_formats?.includes(c));onChange('publication_formats',values.length?values:null);}} {...attrs('publication_formats')}/><span>{code==='OTHER'?t.other:code==='GEOJSON'?'GeoJSON':code}</span></label>)}</div>{hasRetiredFormats(item.publication_formats)&&<div><p className="scope">{t.retiredFormatHint}</p><button type="button" className="outline-button" onClick={()=>{const values=selectableFormatCodes.filter(code=>item.publication_formats?.includes(code));onChange('publication_formats',values.length?values:null);}}>{t.removeRetiredFormats}</button></div>}{note('publication_formats')}</fieldset>
 {item.publication_formats?.includes('OTHER')&&<div>{label('publication_format_other')}<input id={id('publication_format_other')} maxLength={100} value={item.publication_format_other||''} onChange={e=>onChange('publication_format_other',e.target.value||null)} {...attrs('publication_format_other')}/>{note('publication_format_other')}</div>}
 <div className="metadata-grid">{select('data_nature',natureCodes)}{select('temporal_resolution',resolutionCodes)}</div>
 {children}
 <fieldset className="metadata-privacy" aria-describedby={id('privacy-hint')}><legend>{t.contains_personal_data} <small>{t.required}</small></legend><p className="scope" id={id('privacy-hint')}>{t.privacyHint}</p><div className="metadata-options">{[false,true].map(v=><label key={String(v)} className="check-label"><input id={!v?id('contains_personal_data'):undefined} name={id('privacy')} type="radio" checked={item.contains_personal_data===v} onChange={()=>onChange('contains_personal_data',v)} {...attrs('contains_personal_data')}/><span>{v?t.yes:t.no}</span></label>)}</div>{note('contains_personal_data')}{item.contains_personal_data===true&&<p className="access-error" role="status">{t.blocked}</p>}</fieldset>
 </fieldset>;
}
export function MetadataSummary({item,locale}:{item:Metadata;locale:Locale}){
 const t=metadataMessages[locale];const text=(k:Key)=>{const v=item[k];if(v==null)return t.missing;if(k==='temporal_resolution')return v==='other'?t.other:resolutionLabel(String(v),locale);if(k==='contains_personal_data')return v?t.yes:t.no;if(Array.isArray(v))return v.map(x=>x==='OTHER'?t.other:x==='GEOJSON'?'GeoJSON':x).join(', ');if(['data_nature','coverage_mode'].includes(k))return t[v as keyof typeof t];return String(v);};
 return <dl className="readonly-fields metadata-summary">{metadataKeys.filter(k=>k!=='publication_format_other'||item.publication_formats?.includes('OTHER')).filter(k=>k!=='coverage_mode'&&k!=='coverage_start'&&k!=='coverage_end'||item[k]!=null).map(k=><div key={k}><dt>{t[k]}</dt><dd>{text(k)}</dd></div>)}</dl>;
}
