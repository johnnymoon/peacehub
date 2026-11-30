import React from 'react';import {FileText,FolderKanban,Building2,Users,ArrowUpRight,Clock3} from 'lucide-react';
export function Stat({label,value,icon:Icon,accent}){return <div className="stat"><div className={`staticon ${accent||''}`}><Icon size={20}/></div><div><small>{label}</small><strong>{value??'—'}</strong></div><ArrowUpRight className="statarrow" size={17}/></div>}
export const icons={FileText,FolderKanban,Building2,Users,Clock3};
export function Empty({title='Nothing here yet',detail='New contributions will appear here.'}){return <div className="empty"><div className="emptyicon"><FileText/></div><b>{title}</b><p>{detail}</p></div>}
export function SectionTitle({title,sub,action}){return <div className="sectiontitle"><div><h3>{title}</h3>{sub&&<p>{sub}</p>}</div>{action}</div>}
