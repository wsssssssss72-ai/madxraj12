pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.11.338/pdf.worker.min.js';

document.addEventListener('DOMContentLoaded', function() {
    
    const elements = {
        splashScreen: document.getElementById('splashScreen'),
        apiSection: document.getElementById('apiSection'),
        loginSection: document.getElementById('loginSection'),
        batchSection: document.getElementById('batchSection'),
        subjectSection: document.getElementById('subjectSection'),
        classSection: document.getElementById('classSection'),
        linksSection: document.getElementById('linksSection'),
        apiEndpoint: document.getElementById('apiEndpoint'),
        submitApiBtn: document.getElementById('submitApi'),
        credentialLogin: document.getElementById('credentialLogin'),
        tokenLogin: document.getElementById('tokenLogin'),
        credentialFields: document.getElementById('credentialFields'),
        tokenFields: document.getElementById('tokenFields'),
        loginBtn: document.getElementById('loginBtn'),
        autoTokenBtn: document.getElementById('autoTokenBtn'),
        batchList: document.getElementById('batchList'),
        subjectList: document.getElementById('subjectList'),
        classList: document.getElementById('classList'),
        linksTextarea: document.getElementById('linksTextarea'),
        copyLinksBtn: document.getElementById('copyLinksBtn'),
        toggleViewBtn: document.getElementById('toggleViewBtn'),
        statusMessage: document.getElementById('statusMessage'),
        username: document.getElementById('username'),
        password: document.getElementById('password'),
        jwtToken: document.getElementById('jwtToken'),
        customApi: document.getElementById('customApi'),
        predefinedToken: document.getElementById('predefinedToken'),
        conversionStatus: document.getElementById('conversionStatus'),
        videoPlayer: document.getElementById('videoPlayer'),
        videoPlayerModal: new bootstrap.Modal(document.getElementById('videoPlayerModal')),
        currentBatchName: document.getElementById('currentBatchName'),
        currentSubjectName: document.getElementById('currentSubjectName'),
        themeToggle: document.getElementById('themeToggle'),
        themeIcon: document.getElementById('themeIcon'),
        playPauseBtn: document.getElementById('playPauseBtn'),
        muteBtn: document.getElementById('muteBtn'),
        fullscreenBtn: document.getElementById('fullscreenBtn'),
        downloadVideoBtn: document.getElementById('downloadVideoBtn'),
        backToApiFromLogin: document.getElementById('backToApiFromLogin'),
        backToLoginFromBatches: document.getElementById('backToLoginFromBatches'),
        backToBatches: document.getElementById('backToBatches'),
        backToSubjects: document.getElementById('backToSubjects'),
        backToClasses: document.getElementById('backToClasses'),
        copyNotification: document.getElementById('copyNotification'),
        showLecturesBtn: document.getElementById('showLectures'),
        showPdfsBtn: document.getElementById('showPdfs'),
        lecturesContainer: document.getElementById('lecturesContainer'),
        pdfsContainer: document.getElementById('pdfsContainer'),
        tabsContainer: document.getElementById('tabs-container')
    };

    let state = {
        apiBase: '', token: '', userId: '', currentBatch: null, currentSubject: null, currentClass: null,
        extractedLinks: [], currentView: 'rich', darkMode: true, currentVideoElement: null, currentHlsInstance: null, currentVideoUrl: ''
    };

    function initApp() {
        elements.splashScreen.classList.remove('hidden');
        document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
        setTimeout(() => {
            elements.splashScreen.style.opacity = '0';
            setTimeout(() => { elements.splashScreen.classList.add('hidden'); showSection('api'); }, 500);
        }, 2000);
        initEventListeners();
        loadPredefinedTokens();
        applyDarkMode(true);
    }

    function initEventListeners() {
        elements.submitApiBtn.addEventListener('click', handleApiSubmit);
        elements.apiEndpoint.addEventListener('change', () => {
            elements.customApi.style.display = elements.apiEndpoint.selectedOptions[0].dataset.api ? 'none' : 'block';
        });
        if (elements.predefinedToken) elements.predefinedToken.addEventListener('change', handleTokenSelection);
        elements.credentialLogin.addEventListener('change', toggleLoginFields);
        elements.tokenLogin.addEventListener('change', toggleLoginFields);
        elements.loginBtn.addEventListener('click', handleLogin);
        elements.autoTokenBtn.addEventListener('click', handleAutoTokenLogin);
        elements.copyLinksBtn.addEventListener('click', copyLinksToClipboard);
        elements.toggleViewBtn.addEventListener('click', toggleViewMode);
        elements.themeToggle.addEventListener('click', () => applyDarkMode(!state.darkMode));
        
        elements.backToApiFromLogin.addEventListener('click', () => showSection('api'));
        elements.backToLoginFromBatches.addEventListener('click', () => showSection('login'));
        elements.backToBatches.addEventListener('click', () => showSection('batch'));
        elements.backToSubjects.addEventListener('click', () => showSection('subject'));
        elements.backToClasses.addEventListener('click', () => showSection('class'));
        
        elements.playPauseBtn.addEventListener('click', togglePlayPause);
        elements.muteBtn.addEventListener('click', toggleMute);
        elements.fullscreenBtn.addEventListener('click', toggleFullscreen);
        elements.downloadVideoBtn.addEventListener('click', downloadVideo);
        document.getElementById('videoPlayerModal').addEventListener('hidden.bs.modal', resetVideoPlayer);

        elements.showLecturesBtn.addEventListener('click', () => {
            elements.lecturesContainer.classList.remove('hidden'); elements.pdfsContainer.classList.add('hidden');
            elements.showLecturesBtn.classList.add('active'); elements.showPdfsBtn.classList.remove('active');
        });
        elements.showPdfsBtn.addEventListener('click', () => {
            elements.lecturesContainer.classList.add('hidden'); elements.pdfsContainer.classList.remove('hidden');
            elements.showLecturesBtn.classList.remove('active'); elements.showPdfsBtn.classList.add('active');
        });
    }

    function applyDarkMode(isDark) {
        state.darkMode = isDark;
        document.body.classList.toggle('dark-mode', state.darkMode);
        elements.themeIcon.classList.toggle('bi-sun-fill', !state.darkMode);
        elements.themeIcon.classList.toggle('bi-moon-fill', state.darkMode);
    }

    function toggleLoginFields() {
        if (elements.credentialLogin.checked) {
            elements.credentialFields.classList.remove('hidden'); elements.tokenFields.classList.add('hidden');
        } else {
            elements.credentialFields.classList.add('hidden'); elements.tokenFields.classList.remove('hidden');
        }
    }

    function showStatus(msg, type) {
        elements.statusMessage.textContent = msg;
        elements.statusMessage.className = `alert alert-${type}`;
        elements.statusMessage.classList.remove('hidden');
        setTimeout(() => elements.statusMessage.classList.add('hidden'), 4000);
    }

    function showSection(section) {
        ['api', 'login', 'batch', 'subject', 'class', 'links'].forEach(s => 
            elements[s + 'Section'].classList.add('hidden'));
        if(elements[section + 'Section']) elements[section + 'Section'].classList.remove('hidden');
    }

    function toggleViewMode() {
        if (state.currentView === 'rich') {
            state.currentView = 'text';
            elements.toggleViewBtn.innerHTML = '<i class="bi bi-card-text"></i> Rich View';
            elements.lecturesContainer.classList.add('hidden'); elements.pdfsContainer.classList.add('hidden'); elements.tabsContainer.classList.add('hidden');
            elements.linksTextarea.classList.remove('hidden');
            elements.linksTextarea.value = state.extractedLinks.map(l => `${l.title}: ${l.url}${l.extraInfo ? ' ' + l.extraInfo : ''}`).join('\n\n');
        } else {
            state.currentView = 'rich';
            elements.toggleViewBtn.innerHTML = '<i class="bi bi-textarea-t"></i> Text View';
            elements.lecturesContainer.classList.remove('hidden'); elements.tabsContainer.classList.remove('hidden');
            elements.linksTextarea.classList.add('hidden');
            elements.showLecturesBtn.click();
        }
    }
    
    // --- SECURE DECRYPTION (Updated Phase 2) ---
    async function decrypt(enc) {
        if (!enc) return "";
        try {
            const response = await fetch('/api/decrypt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: enc })
            });
            const result = await response.json();
            return result.status === 'success' ? result.data : enc;
        } catch (e) {
            console.error('Decryption error:', e);
            return enc;
        }
    }

    async function handleApiSubmit() {
        let apiUrl = elements.apiEndpoint.selectedOptions[0].dataset.api || elements.customApi.value.trim();
        if (!apiUrl) return showStatus('Enter valid API endpoint', 'danger');
        try { new URL(apiUrl); state.apiBase = apiUrl; showStatus('Connected', 'success'); showSection('login'); }
        catch (e) { showStatus('Invalid URL', 'danger'); }
    }

    async function handleLogin() {
        if (elements.credentialLogin.checked) {
            const u = elements.username.value.trim(), p = elements.password.value.trim();
            if (!u || !p) return showStatus('Enter credentials', 'danger');
            showStatus('Logging in...', 'info');
            try {
                const res = await fetch(`${state.apiBase}/post/userLogin`, { 
                    method: 'POST', headers: { "Auth-Key": "appxapi", "User-Id": "-2", "Content-Type": "application/x-www-form-urlencoded" }, 
                    body: new URLSearchParams({ email: u, password: p }) 
                });
                const r = await res.json();
                if (r.status === 200) { state.token = r.data.token; state.userId = r.data.userid; await fetchBatches(); showSection('batch'); }
                else showStatus(r.message || 'Failed', 'danger');
            } catch (e) { showStatus(e.message, 'danger'); }
        } else {
             const t = elements.jwtToken.value.trim();
             if (!t) return showStatus('Enter Token', 'danger');
             state.token = t; await fetchBatches(); showSection('batch');
        }
    }

    async function handleAutoTokenLogin() {
        showStatus('Fetching Auto Token...', 'info');
        try {
            const res = await fetch('https://token-olive-five.vercel.app/');
            const txt = await res.text();
            if (!txt) throw new Error('Empty token');
            const decrypted = await decrypt(txt); // Await added for Phase 2
            state.token = decrypted.includes("Error") ? txt.trim() : decrypted;
            showStatus('Token Accepted', 'success'); await fetchBatches(); showSection('batch');
        } catch (e) { showStatus(e.message, 'danger'); }
    }

    async function fetchBatches() {
        showStatus('Fetching batches...', 'info');
        try {
            const res = await fetch(`${state.apiBase}/get/mycoursev2?userid=${state.userId}`, { headers: { "Client-Service": "Appx", "Auth-Key": "appxapi", "Authorization": state.token, "User-ID": state.userId } });
            const r = await res.json();
            if (r.data) { state.batches = r.data; renderBatches(); showStatus('Loaded', 'success'); } else throw new Error('No batches');
        } catch (e) { showStatus(e.message, 'danger'); }
    }

    function renderBatches() {
        elements.batchList.innerHTML = '';
        document.getElementById("totalBatchCount").textContent = `Total: ${state.batches.length}`;
        state.batches.forEach(b => {
            const div = document.createElement('div'); div.className = 'card-style batch-card';
            div.innerHTML = `<img src="${b.course_thumbnail}" class="card-thumbnail"><div class="card-content"><div class="card-title">${b.course_name}</div></div>`;
            div.addEventListener('click', () => { state.currentBatch = b; elements.currentBatchName.textContent = b.course_name; fetchSubjects(b.id); });
            elements.batchList.appendChild(div);
        });
    }

    async function fetchSubjects(bid) {
         showStatus('Fetching subjects...', 'info');
         try {
            const res = await fetch(`${state.apiBase}/get/allsubjectfrmlivecourseclass?courseid=${bid}&start=-1`, { headers: { "Client-Service": "Appx", "Auth-Key": "appxapi", "Authorization": state.token, "User-ID": state.userId } });
            const r = await res.json();
            elements.subjectList.innerHTML = '';
            r.data.forEach(s => {
                const div = document.createElement('div'); div.className = 'card-style subject-card';
                div.innerHTML = `<div class="card-content"><div class="card-title">${s.subject_name}</div></div>`;
                div.addEventListener('click', () => { elements.currentSubjectName.textContent = s.subject_name; fetchClasses(bid, s.subjectid); });
                elements.subjectList.appendChild(div);
            });
            showSection('subject');
         } catch(e) { showStatus(e.message, 'danger'); }
    }

    async function fetchClasses(bid, sid) {
        showStatus('Fetching topics...', 'info');
         try {
            const res = await fetch(`${state.apiBase}/get/alltopicfrmlivecourseclass?courseid=${bid}&subjectid=${sid}&start=-1`, { headers: { "Client-Service": "Appx", "Auth-Key": "appxapi", "Authorization": state.token, "User-ID": state.userId } });
            const r = await res.json();
            elements.classList.innerHTML = '';
            r.data.forEach(c => {
                const div = document.createElement('div'); div.className = 'card-style topic-card';
                div.innerHTML = `<div class="card-content"><div class="card-title">${c.topic_name}</div></div>`;
                div.addEventListener('click', () => { fetchClassContent(bid, sid, c.topicid); showSection('links'); });
                elements.classList.appendChild(div);
            });
            showSection('class');
         } catch(e) { showStatus(e.message, 'danger'); }
    }

    // --- MODIFIED FETCH CONTENT (Async Decrypt) ---
    async function fetchClassContent(bid, sid, tid) {
        showStatus('Extracting...', 'info');
        elements.lecturesContainer.innerHTML = ''; elements.pdfsContainer.innerHTML = ''; state.extractedLinks = [];
        try {
            const res = await fetch(`${state.apiBase}/get/livecourseclassbycoursesubtopconceptapiv3?courseid=${bid}&subjectid=${sid}&topicid=${tid}&conceptid=&start=-1`, { headers: { "Client-Service": "Appx", "Auth-Key": "appxapi", "Authorization": state.token, "User-ID": state.userId } });
            const r = await res.json();
            if(r.data) {
                for(const m of r.data) {
                    const title = m.Title || 'Untitled';
                    if(m.id) {
                         try {
                            const vRes = await fetch(`${state.apiBase}/get/fetchVideoDetailsById?course_id=${bid}&video_id=${m.id}&ytflag=0&folder_wise_course=0`, { headers: { "Client-Service": "Appx", "Auth-Key": "appxapi", "Authorization": state.token, "User-ID": state.userId } });
                            const vData = await vRes.json();
                            if(vData.data && vData.data.download_link) {
                                const dLink = await decrypt(vData.data.download_link); // AWAIT ADDED
                                if(dLink && !dLink.includes('Error') && !dLink.includes('.pdf')) addLinkToContainer(title, dLink, 'video');
                            }
                         } catch(e) {}
                    }
                    if(m.pdf_link) {
                        const pLink = await decrypt(m.pdf_link); // AWAIT ADDED
                        if(pLink && !pLink.includes('Error')) addLinkToContainer(title, pLink, 'pdf');
                    }
                }
                showStatus('Done', 'success');
            }
        } catch(e) { showStatus(e.message, 'danger'); }
    }

    function addLinkToContainer(title, url, type, extra='') {
        let copyUrl = url;
        if (type === 'video') {
             let cleanUrl = decodeURIComponent(url);
             if (!cleanUrl.includes("player?url")) copyUrl = `https://rwa-video-player.onrender.com/player?url=${encodeURIComponent(cleanUrl)}`;
        } else if (type === 'pdf') {
            copyUrl = `https://rwa-video-player.onrender.com/pdf-viewer?url=${encodeURIComponent(url)}`;
        }
        state.extractedLinks.push({ title, url: copyUrl, type, extraInfo: extra });

        const div = document.createElement('div'); div.className = 'link-item';
        let btnHtml = '';
        if(type === 'video') {
             btnHtml = `<button class="btn btn-sm btn-primary" onclick="playVideo('${url}','${title}')">Play</button>
                        <button class="btn btn-sm btn-secondary" onclick="copyToClipboard('${copyUrl}')">Copy</button>`;
        } else {
             btnHtml = `<button class="btn btn-sm btn-info" onclick="window.open('${copyUrl}','_blank')">View</button>
                        <button class="btn btn-sm btn-secondary" onclick="copyToClipboard('${copyUrl}')">Copy</button>`;
        }
        div.innerHTML = `<div class="link-title">${title}</div><div class="link-buttons">${btnHtml}</div>`;
        (type === 'video' ? elements.lecturesContainer : elements.pdfsContainer).appendChild(div);
    }

    window.playVideo = (url, title) => {
        elements.videoPlayer.innerHTML = ''; state.currentVideoUrl = url;
        const vid = document.createElement('video');
        vid.controls = true; vid.style.width = '100%'; vid.style.height = '100%';
        if(Hls.isSupported() && url.includes('.m3u8')) {
            const hls = new Hls(); hls.loadSource(url); hls.attachMedia(vid); state.currentHlsInstance = hls;
        } else { vid.src = url; }
        elements.videoPlayer.appendChild(vid); state.currentVideoElement = vid;
        elements.videoPlayerModal.show();
    };
    
    window.copyToClipboard = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            elements.copyNotification.classList.add('show');
            setTimeout(() => elements.copyNotification.classList.remove('show'), 2000);
        });
    };
    
    function resetVideoPlayer() {
        if(state.currentHlsInstance) state.currentHlsInstance.destroy();
        elements.videoPlayer.innerHTML = '';
    }
    
    async function loadPredefinedTokens() {
         // Token loading logic removed for brevity, can add back if needed
    }
    function handleTokenSelection() {}
    function downloadVideo() { if(state.currentVideoUrl) window.open(state.currentVideoUrl, '_blank'); }
    function togglePlayPause() { if(state.currentVideoElement) state.currentVideoElement.paused ? state.currentVideoElement.play() : state.currentVideoElement.pause(); }
    function toggleMute() { if(state.currentVideoElement) state.currentVideoElement.muted = !state.currentVideoElement.muted; }
    function toggleFullscreen() { if(state.currentVideoElement) state.currentVideoElement.requestFullscreen(); }

    initApp();
});
