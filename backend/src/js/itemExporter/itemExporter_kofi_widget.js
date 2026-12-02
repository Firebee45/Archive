const kofiSupport = document.getElementById('kofiSupport');
if (kofiSupport) {
    const renderKofiWidget = () => {
        if (!window.kofiwidget2) return;
        window.kofiwidget2.init('Support me on Ko-fi', '#eb7600', 'B0S7257CGJ');
        kofiSupport.innerHTML = window.kofiwidget2.getHTML();
    };

    if (window.kofiwidget2) {
        renderKofiWidget();
    } else {
        window.addEventListener('load', renderKofiWidget, { once: true });
    }
}
