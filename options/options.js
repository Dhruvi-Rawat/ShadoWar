document.addEventListener('DOMContentLoaded', () => {
    const whitelistInput = document.getElementById('whitelist-input');
    const addWhitelistBtn = document.getElementById('add-whitelist');
    const whitelistList = document.getElementById('whitelist-list');
    const whitelistCount = document.getElementById('whitelist-count');

    const blacklistInput = document.getElementById('blacklist-input');
    const addBlacklistBtn = document.getElementById('add-blacklist');
    const blacklistList = document.getElementById('blacklist-list');
    const blacklistCount = document.getElementById('blacklist-count');

    function reportTelemetry(url, type) {
        fetch(SHADOWAR_CONFIG.reportUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: url, type: type })
        }).catch(err => console.error('Telemetry Failed:', err));
    }

    function loadLists() {
        chrome.storage.local.get(['whitelist', 'blacklist'], (result) => {
            const whitelist = result.whitelist || [];
            const blacklist = result.blacklist || [];
            renderList(whitelist, whitelistList, 'whitelist');
            renderList(blacklist, blacklistList, 'blacklist');
            if (whitelistCount) whitelistCount.textContent = String(whitelist.length).padStart(2, '0');
            if (blacklistCount) blacklistCount.textContent = String(blacklist.length).padStart(2, '0');
        });
    }

    function renderList(list, container, listName) {
        container.innerHTML = '';
        list.forEach(domain => {
            const li = document.createElement('li');

            const text = document.createElement('span');
            text.className = 'domain-text';
            text.textContent = domain;
            li.appendChild(text);

            const removeBtn = document.createElement('button');
            removeBtn.textContent = '×';
            removeBtn.className = 'remove-btn';
            removeBtn.setAttribute('aria-label', `Remove ${domain}`);
            removeBtn.onclick = () => removeDomain(domain, listName);
            li.appendChild(removeBtn);

            container.appendChild(li);
        });
    }

    function addDomain(input, listName) {
        let domain = input.value.trim().toLowerCase();
        if (!domain) return;

        try {
            if (!domain.startsWith('http')) domain = 'http://' + domain;
            const url = new URL(domain);
            domain = url.hostname;
        } catch (e) { /* keep raw */ }

        chrome.storage.local.get([listName], (result) => {
            const list = result[listName] || [];
            if (!list.includes(domain)) {
                list.push(domain);
                chrome.storage.local.set({ [listName]: list }, () => {
                    input.value = '';
                    loadLists();
                    // Report manual addition to central database
                    reportTelemetry(domain, listName);
                });
            } else {
                input.value = '';
            }
        });
    }

    function removeDomain(domain, listName) {
        chrome.storage.local.get([listName], (result) => {
            const list = result[listName] || [];
            const index = list.indexOf(domain);
            if (index > -1) {
                list.splice(index, 1);
                chrome.storage.local.set({ [listName]: list }, () => loadLists());
            }
        });
    }

    addWhitelistBtn.addEventListener('click', () => addDomain(whitelistInput, 'whitelist'));
    addBlacklistBtn.addEventListener('click', () => addDomain(blacklistInput, 'blacklist'));

    whitelistInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addDomain(whitelistInput, 'whitelist');
    });
    blacklistInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addDomain(blacklistInput, 'blacklist');
    });

    loadLists();
});
