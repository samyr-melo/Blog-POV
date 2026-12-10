type IconeProps = { className?: string };

function Svg({ children, className }: IconeProps & { children: React.ReactNode }) {
  return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}
export function Busca(props: IconeProps) { return <Svg {...props}><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></Svg>; }
export function Seta(props: IconeProps) { return <Svg {...props}><path d="M5 12h14M13 6l6 6-6 6"/></Svg>; }
export function Rss(props: IconeProps) { return <Svg {...props}><path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/></Svg>; }
export function Usuario(props: IconeProps) { return <Svg {...props}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></Svg>; }
export function Link(props: IconeProps) { return <Svg {...props}><path d="M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15"/><path d="M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l1.15-1.15"/></Svg>; }
