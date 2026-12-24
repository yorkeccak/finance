export const HERO_SEEN_KEY = 'valyu.hero.seen.v1';

/**
 * Runs inline in <head>, before the first paint, and flags what only the
 * browser knows so the static HTML can start in the right state:
 *  - hero-seen: the intro has already been shown
 *  - boot-session: an auth cookie exists, so hold back the "Log in" buttons
 *  - boot-research: a ?research link, so hold back the home hero
 */
export const BOOT_SCRIPT = `(function(){var c=document.documentElement.classList;
try{if(localStorage.getItem('${HERO_SEEN_KEY}')==='1')c.add('hero-seen')}catch(e){}
try{if(/(^|; )sb-[^=]+-auth-token/.test(document.cookie))c.add('boot-session')}catch(e){}
if(location.pathname==='/'&&/[?&]research=[^&]/.test(location.search))c.add('boot-research')})()`;
