'use client';

import {useEffect, useState} from 'react';
import {API, defaults, request, json} from './common';
import BookingCalendar from './calendar';

const fields={
  staff:{name:'',role:'',phone:'',salary:0,status:'Active'},
  maintenance:{title:'',assigned:'',due:'',cost:0,status:'Open'},
  billing:{guest:'',description:'',amount:0,paid:0,status:'Unpaid'}
};
const statuses={
  staff:['Active','On leave','Inactive'],
  maintenance:['Open','In progress','Completed'],
  billing:['Unpaid','Partial','Paid']
};
const tabs=['overview','bookings','calendar','staff','maintenance','billing','content'];
const currency=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2});

export default function Admin(){
  const [logged,setLogged]=useState(false);
  const [password,setPassword]=useState('');
  const [tab,setTab]=useState('overview');
  const [data,setData]=useState([]);
  const [bookings,setBookings]=useState([]);
  const [site,setSite]=useState(defaults);
  const [billingSummary,setBillingSummary]=useState(null);
  const [form,setForm]=useState({});
  const [id,setId]=useState('');
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [manual,setManual]=useState({name:'',phone:'',email:'',checkin:'',checkout:'',adults:1,children:0,notes:'',block:false});

  const run=async fn=>{
    setError('');
    setNotice('');
    try{await fn()}catch(e){setError(e.message)}
  };

  const load=async()=>{
    setBookings(await request('/admin/bookings'));
    if(fields[tab])setData(await request('/admin/'+tab));
    if(tab==='billing')setBillingSummary(await request('/admin/billing/summary'));
    if(tab==='content')setSite({...defaults,...await request('/site')});
  };

  useEffect(()=>{
    request('/admin/bookings').then(x=>{setBookings(x);setLogged(true)}).catch(()=>{});
  },[]);

  useEffect(()=>{
    if(logged)run(load);
    setForm(fields[tab]||{});
    setId('');
  },[tab,logged]);

  if(!logged)return <div className="login"><form onSubmit={e=>{
    e.preventDefault();
    run(async()=>{await request('/login',json('POST',{password}));setLogged(true)});
  }}>
    <p className="eyebrow">ARAYA / MANAGEMENT</p>
    <h2>Welcome back.</h2>
    <label>Owner password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
    <button className="button">Sign in</button>
    {error&&<p role="alert">{error}</p>}
    <a href={process.env.NEXT_PUBLIC_WEBSITE_URL||'http://localhost:3000'}>Return to website</a>
  </form></div>;

  return <div className="admin">
    <aside>
      <a className="brand" href="/">ARAYA<span>MANAGEMENT</span></a>
      {tabs.map(item=><button key={item} className={tab===item?'active':''} onClick={()=>setTab(item)}>{item}</button>)}
      <button onClick={()=>run(async()=>{await request('/admin/logout',json('POST',{}));setLogged(false)})}>Sign out</button>
    </aside>
    <article>
      <div className="adminhead">
        <div><p className="eyebrow">PROPERTY OPERATIONS</p><h2>{tab}</h2></div>
        <button onClick={()=>run(load)}>Refresh</button>
      </div>
      {error&&<p className="alert" role="alert">{error}</p>}
      {notice&&<p>{notice}</p>}

      {tab==='overview'&&<div className="metrics">
        {['pending','confirmed','cancelled','expired','blocked'].map(status=><div key={status}>
          <small>{status}</small><h2>{bookings.filter(b=>b.status===status).length}</h2>
        </div>)}
      </div>}

      {tab==='calendar'&&<BookingCalendar bookings={bookings}/>}

      {tab==='billing'&&<section className="billing-summary" aria-label="Billing performance">
        <h3>Financial overview</h3>
        {billingSummary
          ?<div className="billing-summary__cards">
            <div className="billing-summary__card"><small>Total billed</small><strong>{currency.format(billingSummary.billed)}</strong><small>{billingSummary.invoiceCount} invoices</small></div>
            <div className="billing-summary__card"><small>Revenue collected</small><strong>{currency.format(billingSummary.collected)}</strong><small>Payments recorded</small></div>
            <div className="billing-summary__card"><small>Outstanding</small><strong>{currency.format(billingSummary.outstanding)}</strong><small>Remaining balances</small></div>
            <div className="billing-summary__card"><small>Collection rate</small><strong>{billingSummary.billed?`${(billingSummary.collected/billingSummary.billed*100).toFixed(1)}%`:'0.0%'}</strong><small>Collected vs. billed</small></div>
          </div>
          :<p>{error?'Billing totals could not be loaded.':'Loading billing totals…'}</p>}
        <p className="billing-summary__note">Net profit is not calculated because operating expenses are not tracked in the billing records.</p>
      </section>}

      {tab==='bookings'&&<>
        <form className="panel" onSubmit={e=>{
          e.preventDefault();
          run(async()=>{await request('/admin/bookings',json('POST',manual));await load();setNotice('Reservation saved')});
        }}>
          <h3>Manual reservation / date block</h3>
          <div className="formgrid">{Object.entries(manual).filter(([key])=>key!=='block').map(([key,value])=><label key={key}>{key}
            <input type={key.includes('check')?'date':typeof value==='number'?'number':'text'} value={value} onChange={e=>setManual({...manual,[key]:e.target.value})}/>
          </label>)}</div>
          <label><input type="checkbox" checked={manual.block} onChange={e=>setManual({...manual,block:e.target.checked})}/> Block dates (enter a reason as guest name)</label>
          <button className="button">Save reservation</button>
        </form>
        <div className="records">{bookings.map(booking=><div className="panel" key={booking._id}>
          <strong>{booking.name} · {booking.status}</strong>
          <p>{booking.checkin} → {booking.checkout} | {booking.adults} adults, {booking.children} children</p>
          <p>{booking.phone} · {booking.email} · {booking.notes}</p>
          {booking.status==='pending'&&<button onClick={()=>run(async()=>{await request('/admin/bookings/'+booking._id,json('PATCH',{status:'confirmed'}));await load()})}>Confirm</button>}
          {['pending','confirmed','blocked'].includes(booking.status)&&<button onClick={()=>run(async()=>{await request('/admin/bookings/'+booking._id,json('PATCH',{status:'cancelled'}));await load()})}>Cancel / release</button>}
        </div>)}</div>
      </>}

      {fields[tab]&&<>
        <form className="panel" onSubmit={e=>{
          e.preventDefault();
          run(async()=>{
            await request('/admin/'+tab+(id?'/'+id:''),json(id?'PUT':'POST',form));
            setForm(fields[tab]);setId('');await load();setNotice('Saved');
          });
        }}>
          <h3>{id?'Edit':'Add'} {tab} record</h3>
          <div className="formgrid">{Object.entries(fields[tab]).map(([key,value])=><label key={key}>{key}
            {key==='status'
              ?<select value={form[key]??value} onChange={e=>setForm({...form,[key]:e.target.value})}>{statuses[tab].map(status=><option key={status}>{status}</option>)}</select>
              :<input type={typeof value==='number'?'number':key==='due'?'date':'text'} min={typeof value==='number'?0:undefined} step="any" value={form[key]??value} onChange={e=>setForm({...form,[key]:e.target.value})}/>}
          </label>)}</div>
          <button className="button">Save record</button>
        </form>
        {data.map(record=><div className="panel" key={record._id}>
          {Object.entries(record).filter(([key])=>key!=='_id').map(([key,value])=><p key={key}><strong>{key}:</strong> {value}</p>)}
          <button onClick={()=>{setId(record._id);setForm(Object.fromEntries(Object.keys(fields[tab]).map(key=>[key,record[key]])))}}>Edit</button>
          <button onClick={()=>{if(confirm('Delete this record?'))run(async()=>{await request('/admin/'+tab+'/'+record._id,{method:'DELETE'});await load()})}}>Delete</button>
          {tab==='billing'&&<a href={API+'/admin/invoice/'+record._id}>Download invoice</a>}
        </div>)}
      </>}

      {tab==='content'&&<form className="panel" onSubmit={e=>{
        e.preventDefault();
        run(async()=>{await request('/admin/site',json('PUT',site));setNotice('Website published')});
      }}>
        {['headline','description','amenities','contact','whatsapp','hero'].map(key=><label key={key}>{key}
          <textarea value={site[key]} onChange={e=>setSite({...site,[key]:e.target.value})}/>
        </label>)}
        <label>Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
          const file=e.target.files[0];
          if(file)run(async()=>{
            const body=new FormData();body.append('image',file);
            const result=await request('/admin/upload',{method:'POST',body});
            setSite(current=>({...current,gallery:[...current.gallery,result.url]}));setNotice('Uploaded; publish to save');
          });
        }}/></label>
        <div className="media">{site.gallery.map((image,index)=><div key={index}>
          <img src={image} alt="Villa gallery"/>
          <button type="button" onClick={()=>setSite({...site,hero:image})}>Set hero</button>
          <button type="button" onClick={()=>setSite({...site,gallery:site.gallery.filter((_,i)=>i!==index)})}>Remove</button>
          <button type="button" disabled={!index} onClick={()=>{
            const gallery=[...site.gallery];[gallery[index-1],gallery[index]]=[gallery[index],gallery[index-1]];setSite({...site,gallery});
          }}>Move up</button>
        </div>)}</div>
        <button className="button">Publish website</button>
      </form>}
    </article>
  </div>;
}
