document.addEventListener("DOMContentLoaded", () => {
    // Check if page contains any password fields
    const hasPasswordField = document.querySelector('input[type="password"]') !== null;
    
    if (hasPasswordField) {
        chrome.runtime.sendMessage({ 
            action: "password_field_found", 
            url: window.location.href 
        });
    }

    // Also observe dynamically added fields
    const observer = new MutationObserver(() => {
        if (document.querySelector('input[type="password"]')) {
            chrome.runtime.sendMessage({ 
                action: "password_field_found", 
                url: window.location.href 
            });
            observer.disconnect(); // Fire once and stop
        }
    });

    observer.observe(document.body, { childList: true, subtree: true });
});