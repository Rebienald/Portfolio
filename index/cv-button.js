(function setupCvDownloadNotification() {
    let lastDownloadNotification = 0;
    function sendCvAlert(triggerSource) {
        if (typeof window.sendCvAlert === "function") {
            window.sendCvAlert();
        }
    }
    function bindButton() {
        const btn = document.getElementById("downloadCvBtn");
        if (btn) {
            btn.addEventListener("click", function () {
                sendCvAlert("button_click");
            });
        }
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bindButton);
    } else {
        bindButton();
    }
    document.addEventListener(
        "click",
        function (e) {
            const target = e.target.closest(
                'a[download="CV.pdf"], #downloadCvBtn, a[href*="Rebienald-Carpio"], a[href$=".pdf"]'
            );
            if (target) {
                sendCvAlert("document_capture");
            }
        },
        true
    );
})();

