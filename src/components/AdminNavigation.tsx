'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {LayoutDashboard,PanelsTopLeft,Radio,ArrowLeft} from 'lucide-react';
const links=[{href:'/admin',label:'Overview',icon:LayoutDashboard},{href:'/admin/content',label:'Content studio',icon:PanelsTopLeft},{href:'/admin#broadcast',label:'Broadcast',icon:Radio}];
export default function AdminNavigation(){
 const path=usePathname();
 return <header className="admin-topbar"><Link href="/admin" className="admin-brand"><span className="admin-brand-mark"><Radio size={18}/></span><span><strong>THE BRIDE</strong><small>ADMINISTRATION</small></span></Link><nav aria-label="Administration navigation">{links.map(item=>{const Icon=item.icon;const active=item.href==='/admin'?path==='/admin':path.startsWith(item.href.split('#')[0]);return <Link key={item.href} href={item.href} className={active?'active':''}><Icon size={16}/>{item.label}</Link>})}</nav><Link href="/" className="admin-exit"><ArrowLeft size={15}/> Public app</Link></header>
}
