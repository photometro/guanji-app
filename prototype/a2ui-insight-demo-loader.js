(function () {
  var frame = document.getElementById('guanjiApp');

  function showOriginalInsightScreen() {
    var appWindow;
    var appDocument;
    try {
      appWindow = frame.contentWindow;
      appDocument = frame.contentDocument;
    } catch (_) {
      return;
    }
    if (!appDocument || !appDocument.getElementById('screen-analysis')) return;
    var insightTab = appDocument.querySelector('.tab[data-screen="analysis"]');
    if (!insightTab) return;

    // Show the original app screen without invoking the tab click handler,
    // which may start an AI request in a user's configured local profile.
    appDocument.querySelectorAll('.screen').forEach(function (screen) {
      screen.classList.toggle('hidden', screen.id !== 'screen-analysis');
    });
    appDocument.querySelectorAll('.tab').forEach(function (tab) {
      tab.classList.toggle('active', tab === insightTab);
    });
    var slide = appDocument.getElementById('tabSlide');
    if (typeof appWindow.moveTabSlide === 'function') appWindow.moveTabSlide(insightTab, slide);
    appDocument.getElementById('screen-analysis').scrollTop = 0;
    appWindow.dispatchEvent(new Event('resize'));
  }

  frame.addEventListener('load', showOriginalInsightScreen, { once: true });
})();
