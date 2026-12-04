// SHIVA Institute of English — privacy-conscious page-view counter
(function () {
  var endpoint = 'https://script.google.com/macros/s/AKfycbw4DfLxo6JFFUsHvJKrJMdgON0GTTxwA1L9Smv6_1qY6Tiv6VoRg92a2I_FMisjMLLo/exec';
  try {
    var params = new URLSearchParams({
      action: 'visit',
      page: location.pathname + location.hash,
      referrer: document.referrer || 'Direct / unavailable'
    });
    var beacon = new Image();
    beacon.src = endpoint + '?' + params.toString();
  } catch (e) {
    // Analytics must never interfere with access to learning resources.
  }
})();