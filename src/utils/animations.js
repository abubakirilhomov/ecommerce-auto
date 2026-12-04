import { gsap } from 'gsap';

export function animateHomePage(root) {
  if (!root) return () => {};
  const context = gsap.context(() => {
    gsap.from('[data-home-animate]', { y: 24, opacity: 0, duration: 0.55, stagger: 0.1, ease: 'power2.out' });
  }, root);
  return () => context.revert();
}
