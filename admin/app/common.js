export const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000';
export const defaults={
  headline:'6BHK Luxe Villa in Panchgani',
  description:'Enjoy the entire private villa in Bhose, Panchgani, with a private pool, mini theatre and game room. Close to Table Land, Mapro Garden and Mahabaleshwar.',
  hero:'/photos/villa-aerial-sunset.webp',
  gallery:['pool-day','pool-night','living-room','bedroom-1','bedroom-2','dining','garden','games-room','theatre','bathtub','bedroom-3','bedroom-4','bedroom-5','bedroom-6','bath-3','bath-4','bath-5','games-chess','games-foosball','games-hall','games-ludo','games-tt','hall','kitchen','lawn-pool','villa-pool-night','villa-sign'].map(x=>'/photos/'+x+'.webp'),
  amenities:'6 bedrooms\nPrivate pool\nMini theatre\nGame room\nDining & garden spaces',
  contact:'Araya Villa, Besides Mahadev Mandir, Dawood Estate, Cloud Mist Road, near Manama Factory, Bhose, Panchgani, Maharashtra 412805\nPhone: +91 97308 89695\nEmail: arayavilla07@gmail.com',
  whatsapp:'919730889695'
};
export async function request(path,options={}){const r=await fetch(API+path,{credentials:'include',...options,headers:{...(options.body instanceof FormData?{}:{'Content-Type':'application/json'}),...options.headers}});const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed');return data}
export const json=(method,data)=>({method,body:JSON.stringify(data)});
