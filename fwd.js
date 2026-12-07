// FitX Accounts moved to https://fitx-accounts.web.app – keep the rest of the address (path, ?query, #hash)
(function () {
  var p = location.pathname.replace(/^\/fitx-accounts-web/, '') || '/';
  if (p === '/index.html') p = '/';
  location.replace('https://fitx-accounts.web.app' + p + location.search + location.hash);
})();
