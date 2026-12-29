// Google Analytics. The Worker adds this to pages when GA_ID is set. Advertising features stay off.
const id = document.querySelector('meta[name="ga-id"]').content, layer = window.dataLayer ||= [];
function gtag() { layer.push(arguments); } // Google's script needs the arguments object itself
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('js', new Date());
gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
document.head.append(Object.assign(document.createElement('script'), { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` }));
