import type {ReactNode} from 'react';
import './admin.css';
import AdminNavigation from '@/components/AdminNavigation';
export default function AdminLayout({children}:{children:ReactNode}){
 return <div className="admin-layout"><AdminNavigation/>{children}</div>
}
