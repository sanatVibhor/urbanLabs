const common = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };

export const DashboardIcon = () => (
  <svg {...common}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>
);

export const StudentsIcon = () => (
  <svg {...common}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20c0-3.3 2.5-5.8 5.5-5.8s5.5 2.5 5.5 5.8" /><circle cx="17" cy="8.5" r="2.4" /><path d="M15.2 14.3c2.6.2 4.5 2.4 4.6 5.2" /></svg>
);

export const RoomsIcon = () => (
  <svg {...common}><path d="M4 21V6.5L12 3l8 3.5V21" /><path d="M4 21h16" /><path d="M9.5 21v-6h5v6" /><circle cx="13.3" cy="12" r=".6" fill="currentColor" stroke="none" /></svg>
);

export const BillingIcon = () => (
  <svg {...common}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6M9 16h3" /></svg>
);

export const MessIcon = () => (
  <svg {...common}><path d="M6 3v7a2 2 0 0 0 2 2v9" /><path d="M6 3v5M9 3v5" /><path d="M18 3c-2 0-3 2-3 5s1 4 3 4v9" /></svg>
);

export const ComplaintsIcon = () => (
  <svg {...common}><path d="M14.7 3.5 21 9.8l-3.6 3.6a5 5 0 0 1-7-7Z" /><path d="M3 21l4.6-1.3a3 3 0 0 0 1.5-.8l7-7" /><path d="M13.5 6.5l4 4" /></svg>
);

export const NoticesIcon = () => (
  <svg {...common}><path d="M3 11v3a2 2 0 0 0 2 2h1l1 4h2l-1-4h3l7 4V7l-7 4H6a2 2 0 0 0-2 2Z" /></svg>
);

export const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
);

export const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19" /></svg>
);

export const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4 6 10l6 6" /></svg>
);
