// 내기록 허브 서브탭 — /records(전체 기록) ↔ /folders(폴더) 전환
import { NavLink } from 'react-router-dom';

export default function RecordsHubTabs() {
  const base = 'pb-2 text-sm font-medium transition-colors border-b-2 -mb-px';
  const active = 'text-primary border-primary';
  const inactive = 'text-muted-foreground border-transparent hover:text-foreground';

  return (
    <div className="border-border mb-4 flex gap-6 border-b">
      <NavLink
        to="/records"
        end
        className={({ isActive }) => `${base} ${isActive ? active : inactive}`}
      >
        전체 기록
      </NavLink>
      <NavLink
        to="/folders"
        className={({ isActive }) => `${base} ${isActive ? active : inactive}`}
      >
        폴더
      </NavLink>
    </div>
  );
}
