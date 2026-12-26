window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}
window.gtag = gtag;
// The password page's address carries a one-time code: nothing is measured there.
if (window.location.pathname.startsWith('/sifre-belirle')) window['ga-disable-G-G540MZSCVJ'] = true;
gtag('js', new Date());
gtag('config', 'G-G540MZSCVJ', { send_page_view: false });
