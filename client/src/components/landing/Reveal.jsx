import { useInView } from './hooks.js';

// Fades and slides its children up the first time they scroll into view. Without JavaScript, or with reduced
// motion, the content is simply shown (see .lp-reveal in landing.css).
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, seen] = useInView();
  return (
    <Tag ref={ref} className={`lp-reveal${seen ? ' in' : ''} ${className}`.trim()} style={delay ? { transitionDelay: `${delay}ms` } : undefined} {...rest}>
      {children}
    </Tag>
  );
}
