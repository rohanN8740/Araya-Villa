'use client';

import {useEffect, useState} from 'react';
import {defaults, request, json} from './common';

export default function Home(){
  const [site,setSite]=useState(defaults);
  const [blocked,setBlocked]=useState([]);
  const [ready,setReady]=useState(false);
  const [heroVisible,setHeroVisible]=useState(true);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const [form,setForm]=useState({name:'',phone:'',email:'',checkin:'',checkout:'',adults:2,children:0,notes:''});
  const [link,setLink]=useState('');
  const [photo,setPhoto]=useState('');

  const refresh=()=>request('/availability').then(x=>{setBlocked(x);setReady(true)}).catch(()=>setReady(false));

  useEffect(()=>{
    request('/site').then(x=>setSite({...defaults,...x})).catch(()=>{});
    refresh();
    const timer=setInterval(refresh,15000);
    return ()=>clearInterval(timer);
  },[]);

  useEffect(()=>{
    const hero=document.querySelector('.hero');
    if(!hero)return;
    const observer=new IntersectionObserver(([entry])=>setHeroVisible(entry.isIntersecting),{threshold:0});
    observer.observe(hero);
    return ()=>observer.disconnect();
  },[]);

  const setField=(key,value)=>setForm(current=>({...current,[key]:value}));
  const date=day=>`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;

  async function submit(event){
    event.preventDefault();
    setBusy(true);setError('');setLink('');
    try{
      const result=await request('/bookings',json('POST',form));
      setLink(result.url);
      await refresh();
      window.location.assign(result.url);
    }catch(e){
      setError(e.message);
      refresh();
    }finally{
      setBusy(false);
    }
  }

  return <>
    <header className={`site-header ${heroVisible?'site-header--transparent':'site-header--solid'}`}>
      <a className="brand" href="#">ARAYA<span>V I L L A</span></a>
      <nav><a href="#experience">Experience</a><a href="#gallery">Gallery</a><a href="#stay">Availability</a></nav>
      <a className="button small" href="#stay">Plan your stay ↗</a>
    </header>
    <main>
      <section className="hero" style={{backgroundImage:`linear-gradient(90deg,rgba(12,25,21,.65),rgba(12,25,21,.05)),url('${site.hero}')`}}>
        <div>
          <p className="eyebrow">A PRIVATE VILLA EXPERIENCE</p>
          <h1>{site.headline}</h1>
          <p>{site.description}</p>
          <a className="button light" href="#stay">Discover your escape ↗</a>
        </div>
        <span className="herofoot">ARAYA VILLA — YOUR TIME, YOUR SPACE</span>
      </section>
      <section className="intro" id="experience">
        <div>
          <p className="eyebrow">01 / THE EXPERIENCE</p>
          <h2>Make room for<br/>the good moments.</h2>
          <p>{site.description}</p>
          <div className="amenities">{site.amenities.split('\n').filter(Boolean).map(item=><span key={item}>✳ {item}</span>)}</div>
        </div>
        <img src="/photos/pool-day.webp" alt="Araya Villa pool"/>
      </section>
      <section className="gallery" id="gallery">
        <p className="eyebrow">02 / A CLOSER LOOK</p>
        <h2>Spaces worth staying in.</h2>
        <div className="photos">{site.gallery.map((image,index)=><button key={image} onClick={()=>setPhoto(image)}>
          <img loading="lazy" src={image} alt={`Araya Villa view ${index+1}`}/>
        </button>)}</div>
      </section>
      <section className="stay" id="stay">
        <div>
          <p className="eyebrow">03 / RESERVE YOUR ESCAPE</p>
          <h2>Find your dates.</h2>
          <p>Choose your stay and send an enquiry directly to our team on WhatsApp. Dates are held for 30 minutes while we arrange confirmation.</p>
          <div className="calendar">
            <div className="calhead">
              <button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}>←</button>
              <strong>{month.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</strong>
              <button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}>→</button>
            </div>
            <div className="days">
              {['Su','Mo','Tu','We','Th','Fr','Sa'].map(day=><span key={day}>{day}</span>)}
              {Array.from({length:month.getDay()},(_,index)=><span key={'b'+index}/>)}
              {Array.from({length:new Date(month.getFullYear(),month.getMonth()+1,0).getDate()},(_,index)=>{
                const day=index+1,dateKey=date(day),unavailable=blocked.includes(dateKey);
                return <button
                  key={dateKey}
                  disabled={!ready||dateKey<new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'})}
                  className={`${unavailable?'unavailable':''} ${dateKey===form.checkin||dateKey===form.checkout?'chosen':''}`}
                  onClick={()=>{
                    if(form.checkin&&!form.checkout&&dateKey>form.checkin)setField('checkout',dateKey);
                    else if(!unavailable)setForm(current=>({...current,checkin:dateKey,checkout:''}));
                  }}
                >{day}</button>;
              })}
            </div>
            <small>Crossed dates are unavailable for overnight stays. {!ready&&'Live availability unavailable.'}</small>
          </div>
        </div>
        <form onSubmit={submit}>
          <h3>Tell us about your stay</h3>
          {[['name','Full name','text'],['phone','Phone number','tel'],['email','Email (optional)','email'],['checkin','Check-in','date'],['checkout','Check-out','date'],['adults','Adults','number'],['children','Children','number']].map(([key,label,type])=><label key={key}>{label}
            <input type={type} required={key!=='email'} value={form[key]} onChange={event=>setField(key,event.target.value)} min={type==='number'?(key==='adults'?1:0):undefined}/>
          </label>)}
          <label>Special requests<textarea value={form.notes} onChange={event=>setField('notes',event.target.value)}/></label>
          <small>By submitting, you agree that Araya Villa may use your details to respond to your stay enquiry.</small>
          <button className="button" disabled={busy||!ready}>{busy?'Saving enquiry…':'Continue to WhatsApp ↗'}</button>
          {error&&<p role="alert">{error}</p>}
          {link&&<a href={link}>Open WhatsApp again — enquiry saved</a>}
        </form>
      </section>
    </main>
    <footer><div className="brand">ARAYA<span>V I L L A</span></div><p>{site.contact}</p></footer>
    {photo&&<div className="modal" onClick={()=>setPhoto('')}><button aria-label="Close image">×</button><img src={photo} alt="Expanded villa photograph"/></div>}
  </>;
}
