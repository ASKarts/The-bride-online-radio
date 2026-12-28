import Link from 'next/link';
import {ArrowRight,CalendarDays,HeartHandshake,Info,Megaphone,Radio,Settings,Users,Sparkles} from 'lucide-react';

const groups=[
  {title:'Listen & discover',description:'Stay connected to broadcasts and ministry updates.',items:[
    {href:'/schedule',title:'Programme schedule',description:'Browse the weekly broadcast timetable.',Icon:CalendarDays},
    {href:'/events',title:'Ministry events',description:'Explore upcoming gatherings and event details.',Icon:Users},
    {href:'/announcements',title:'News & announcements',description:'Read published updates from the ministry.',Icon:Megaphone},
  ]},
  {title:'Community & care',description:'Connect, share encouragement and request prayer.',items:[
    {href:'/community',title:'Community & testimonies',description:'Submit a testimony or encouragement for review.',Icon:Users},
    {href:'/prayer',title:'Prayer request',description:'Send a request privately to the prayer team.',Icon:HeartHandshake},
  ]},
  {title:'The ministry',description:'Learn about the church and ways to support its work.',items:[
    {href:'/about',title:'About the ministry',description:'Read about The Bride of Christ and its leadership.',Icon:Info},
    {href:'/giving',title:'Giving',description:'View official giving information when published.',Icon:HeartHandshake},
  ]},
  ...(process.env.OPENAI_API_KEY?[{title:'Tools',description:'Explore available digital ministry tools.',items:[{href:'/phos',title:'PHOS',description:'A thoughtful AI companion for Christian questions.',Icon:Sparkles}]}]:[]),
  {title:'Your account',description:'Manage access to your personal account.',items:[
    {href:'/profile',title:'Your profile',description:'Manage your profile and account access.',Icon:Settings},
  ]},
];

export default function MorePage(){
  return <main className="br-inner-page br-more-page">
    <div className="br-page-heading">
      <p className="br-eyebrow">EXPLORE THE BRIDE</p>
      <h1>Everything in <em>one place.</em></h1>
      <p>Find broadcasts, ministry updates, community spaces and ways to connect.</p>
    </div>
    {groups.map(group=><section className="br-more-group" key={group.title}>
      <div className="br-more-group-heading"><div><h2>{group.title}</h2><p>{group.description}</p></div></div>
      <div className="br-more-grid">{group.items.map(({href,title,description,Icon})=>
        <Link href={href} key={href} className="br-more-card">
          <span className="br-more-icon"><Icon size={20}/></span>
          <div><h3>{title}</h3><p>{description}</p></div>
          <ArrowRight className="br-more-arrow" size={17}/>
        </Link>
      )}</div>
    </section>)}
  </main>;
}
