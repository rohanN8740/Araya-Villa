'use client';

import {useMemo, useState} from 'react';

const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const dayMs=24*60*60*1000;

export default function BookingCalendar({bookings}){
  const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const occupied=useMemo(()=>{
    const nights=new Map();
    const now=Date.now();

    for(const booking of bookings){
      const active=booking.status==='confirmed'||booking.status==='blocked'||(booking.status==='pending'&&new Date(booking.expires).getTime()>now);
      if(!active||!booking.checkin||!booking.checkout)continue;

      const start=Date.parse(booking.checkin+'T00:00:00Z');
      const end=Date.parse(booking.checkout+'T00:00:00Z');
      if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)continue;

      for(let time=start;time<end;time+=dayMs){
        nights.set(new Date(time).toISOString().slice(0,10),booking);
      }
    }

    return nights;
  },[bookings]);

  const year=month.getFullYear();
  const monthIndex=month.getMonth();
  const offset=new Date(year,monthIndex,1).getDay();
  const count=new Date(year,monthIndex+1,0).getDate();
  const cells=[...Array(offset).fill(null),...Array.from({length:count},(_,i)=>i+1)];
  const today=new Date();
  const todayKey=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
  const monthName=month.toLocaleDateString('en-IN',{month:'long',year:'numeric'});

  return <section className="panel booking-calendar" aria-label="Booking calendar">
    <div className="calendar-toolbar">
      <button type="button" aria-label="Previous month" onClick={()=>setMonth(new Date(year,monthIndex-1,1))}>‹</button>
      <h3>{monthName}</h3>
      <button type="button" aria-label="Next month" onClick={()=>setMonth(new Date(year,monthIndex+1,1))}>›</button>
    </div>
    <div className="calendar-grid" role="grid" aria-label={monthName}>
      {weekdays.map(day=><div className="calendar-weekday" role="columnheader" key={day}>{day}</div>)}
      {cells.map((day,index)=>{
        if(day===null)return <div className="calendar-day calendar-day--empty" role="gridcell" key={'empty-'+index}/>;
        const key=[year,String(monthIndex+1).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
        const booking=occupied.get(key);
        const status=booking?.status;
        const label=booking?`${booking.name||'Reservation'} — ${status}`:key;
        const className=['calendar-day',key===todayKey?'calendar-day--today':'',status==='blocked'?'calendar-day--blocked':booking?'calendar-day--booked':'',index%7===0?'calendar-day--edge-start':'',index%7===6?'calendar-day--edge-end':''].filter(Boolean).join(' ');

        return <div
          className={className}
          role="gridcell"
          key={key}
          data-tooltip={booking?label:undefined}
          aria-label={label}
          tabIndex={booking?0:undefined}
        >
          <span>{day}</span>
          {booking&&<small>{status==='blocked'?'Blocked':'Booked'}</small>}
        </div>;
      })}
    </div>
    <div className="calendar-legend">
      <span><i className="calendar-legend__booked"/>Booked</span>
      <span><i className="calendar-legend__blocked"/>Blocked</span>
    </div>
    <p className="calendar-hint">Hover over a booked or blocked date to see the guest name or block reason.</p>
  </section>;
}
