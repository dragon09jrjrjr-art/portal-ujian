/**
 * ==========================================================
 * PORTAL TEST V1.1
 * scripts.html
 * - Anti-Cheat System (fullscreen, tab tracking, hotkey block)
 * - Exam Iframe Handler
 * - CRUD Lengkap: Kelas, Mapel, Test, Jadwal, Pengaturan
 * - Form Generator & AI Generator Integration
 * - Score Viewer
 * ==========================================================
 */

/* ==========================================================
   DATE & TIME UTILITIES
========================================================== */
const DATE_UTIL = {
    toInput(dateStr) {
        if (!dateStr) return "";
        const parts = String(dateStr).split("/");
        if (parts.length === 3) return `${parts[2]}-${parts[1].padStart(2,'0')}-${parts[0].padStart(2,'0')}`;
        const d = new Date(dateStr);
        if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
        return dateStr;
    },
    toSpreadsheet(dateStr) {
        if (!dateStr) return "";
        const parts = String(dateStr).split("-");
        if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
        return dateStr;
    }
};

const TIME_UTIL = {
    normalize(timeStr) {
        if (!timeStr) return "";
        if (!isNaN(timeStr) && Number(timeStr) > 0 && Number(timeStr) < 1) {
            const totalMinutes = Math.round(Number(timeStr) * 24 * 60);
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}`;
        }
        const parts = String(timeStr).split(":");
        if (parts.length >= 2) return `${parts[0].padStart(2,'0')}:${parts[1].padStart(2,'0')}`;
        return timeStr;
    }
};

/* ==========================================================
   PORTAL ACCESS MODE
========================================================== */
const PORTAL_ACCESS = {
    mode: "all",
    lastLocation: null,

    normalize(value) {
        const raw = String(value || "").trim().toLowerCase();
        if (["siswa", "student", "murid", "peserta"].includes(raw)) return "siswa";
        if (["guru", "teacher", "pengajar"].includes(raw)) return "guru";
        if (["admin", "administrator"].includes(raw)) return "admin";
        if (["petugas", "admin-guru", "adminguru", "admin_guru", "guru-admin", "guru_admin", "staff"].includes(raw)) return "petugas";
        if (["all", "semua", "semuanya", "umum"].includes(raw)) return "all";
        return "all";
    },

    readValue(location) {
        const parameter = (location && location.parameter) || {};
        const parameters = (location && location.parameters) || {};
        const keys = ["portal", "mode", "p", "role"];
        for (const key of keys) {
            if (parameter[key]) return parameter[key];
            if (parameters[key] && parameters[key].length) return parameters[key][0];
        }
        try {
            const query = new URLSearchParams(window.location.search || "");
            for (const key of keys) {
                const value = query.get(key);
                if (value) return value;
            }
        } catch (e) {}
        if (document.body) {
            const serverMode = document.body.getAttribute("data-initial-portal");
            if (serverMode && !serverMode.includes("<?")) return serverMode;
        }
        return "";
    },

    setVisible(id, visible) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("d-none", !visible);
    },

    apply(mode) {
        this.mode = this.normalize(mode);
        document.body.setAttribute("data-portal-mode", this.mode);

        const isStudentOnly = this.mode === "siswa";
        const isTeacherOnly = this.mode === "guru";
        const isAdminOnly = this.mode === "admin";
        const isStaffOnly = ["petugas", "admin", "guru"].includes(this.mode);
        const showStudent = !isStaffOnly;
        const showAdmin = !isStudentOnly && !isTeacherOnly;
        const showTeacher = !isStudentOnly && !isAdminOnly;
        const showTeacherBack = this.mode === "all";
        const showAdminBack = this.mode === "all" || this.mode === "petugas";

        this.setVisible("loginPinGroup", showStudent);
        this.setVisible("btnLogin", showStudent);
        this.setVisible("loginRoleDivider", this.mode === "all");
        this.setVisible("loginRoleActions", this.mode === "all");
        this.setVisible("btnOpenAdmin", showAdmin);
        this.setVisible("loginAdminCol", showAdmin);
        this.setVisible("btnOpenTeacher", showTeacher);
        this.setVisible("loginTeacherCol", showTeacher);

        this.setVisible("btnTeacherOpenAdmin", showAdmin);
        this.setVisible("teacherOpenAdminCol", showAdmin);
        this.setVisible("btnBackTeacher", showTeacherBack);
        this.setVisible("teacherBackCol", showTeacherBack);
        this.setVisible("teacherAuthNavRow", showAdmin || showTeacherBack);

        this.setVisible("btnBackPortal", showAdminBack);

        const title = document.getElementById("loginPortalTitle");
        if (title) {
            if (isStudentOnly) title.textContent = "PORTAL SISWA";
            else if (isAdminOnly) title.textContent = "PORTAL ADMIN";
            else if (isTeacherOnly) title.textContent = "PORTAL GURU";
            else if (this.mode === "petugas") title.textContent = "PORTAL ADMIN & GURU";
            else title.textContent = "PORTAL TEST";
        }
    },

    init(callback) {
        const initialValue = this.readValue(null);
        this.apply(initialValue);
        if (callback) callback();

        try {
            if (typeof google !== "undefined" && google && google.script && google.script.url && google.script.url.getLocation) {
                google.script.url.getLocation(location => {
                    this.lastLocation = location || null;
                    const resolvedValue = this.readValue(location);
                    const nextMode = this.normalize(resolvedValue);
                    if (nextMode !== this.mode) {
                        this.apply(resolvedValue);
                        if (callback) callback();
                    }
                });
            }
        } catch (e) {}
    }
};

/* ==========================================================
   UI ENGINE
========================================================== */
const UI = {
    loading(show = true) {
        document.getElementById("loading").classList.toggle("d-none", !show);
    },

    show(page) {
        ["loginPage","portalPage","teacherLoginPage","teacherPage","adminLoginPage","adminPage"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        });
        const pageEl = document.getElementById(page);
        if (pageEl) {
            pageEl.style.display = ["loginPage", "teacherLoginPage", "adminLoginPage"].includes(page) ? "flex" : "block";
        }
    },

    toast(message) {
        document.getElementById("toastMessage").textContent = message;
        new bootstrap.Toast(document.getElementById("appToast")).show();
    },

    _elevateStackedBackdrop(modalEl) {
        if (!modalEl) return;
        modalEl.classList.add("modal-stacked");
        modalEl.style.zIndex = "10060";
        const elevateBackdrop = () => {
            const backdrops = document.querySelectorAll(".modal-backdrop");
            if (backdrops.length > 1) {
                backdrops[backdrops.length - 1].classList.add("modal-stacked-backdrop");
            } else if (backdrops.length === 1 && document.querySelectorAll(".modal.show").length > 1) {
                backdrops[0].classList.add("modal-stacked-backdrop");
            }
            modalEl.style.zIndex = "10060";
        };
        elevateBackdrop();
        setTimeout(elevateBackdrop, 25);
        setTimeout(elevateBackdrop, 120);

        if (!modalEl.dataset.stackBound) {
            modalEl.dataset.stackBound = "1";
            modalEl.addEventListener("hidden.bs.modal", () => {
                document.querySelectorAll(".modal-backdrop.modal-stacked-backdrop").forEach(b => b.classList.remove("modal-stacked-backdrop"));
                if (document.querySelectorAll(".modal.show").length > 0) {
                    document.body.classList.add("modal-open");
                }
            });
        }
    },

    showConfirm(options, onConfirm) {
        const opts = typeof options === "string" ? { message: options } : (options || {});
        const modalEl = document.getElementById("confirmActionModal");
        const headerEl = document.getElementById("confirmActionHeader");
        const titleEl = document.getElementById("confirmActionTitle");
        const msgEl = document.getElementById("confirmActionMessage");
        const phraseWrap = document.getElementById("confirmActionPhraseWrap");
        const phraseLabel = document.getElementById("confirmActionPhraseLabel");
        const phraseInput = document.getElementById("confirmActionPhraseInput");
        const phraseError = document.getElementById("confirmActionPhraseError");
        const okBtn = document.getElementById("confirmActionOk");

        const isDanger = opts.variant === "danger";
        headerEl.className = "modal-header border-0 " + (isDanger ? "bg-danger text-white" : "cbt-modal-header");
        const closeBtn = headerEl.querySelector(".btn-close");
        if (closeBtn) closeBtn.classList.toggle("btn-close-white", isDanger);

        titleEl.innerHTML = `<i class="bi ${isDanger ? "bi-exclamation-triangle-fill" : "bi-question-circle-fill"} me-2"></i>${UTIL.escapeHtml(opts.title || "Konfirmasi Tindakan")}`;
        msgEl.textContent = opts.message || "Apakah Anda yakin ingin melanjutkan tindakan ini?";
        okBtn.className = "btn fw-bold px-4 " + (isDanger ? "btn-danger" : (opts.confirmClass || "btn-primary"));
        okBtn.textContent = opts.confirmText || "Ya, Lanjutkan";

        const requiredPhrase = String(opts.requirePhrase || "").trim();
        if (requiredPhrase) {
            phraseWrap.classList.remove("d-none");
            phraseLabel.textContent = `Ketik "${requiredPhrase}" untuk konfirmasi:`;
            phraseInput.value = "";
            phraseInput.placeholder = requiredPhrase;
            phraseInput.classList.remove("is-invalid");
            phraseError.textContent = `Harus mengetik "${requiredPhrase}" dengan benar.`;
        } else {
            phraseWrap.classList.add("d-none");
            phraseInput.value = "";
            phraseInput.classList.remove("is-invalid");
        }

        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        okBtn.onclick = () => {
            if (requiredPhrase && phraseInput.value.trim().toUpperCase() !== requiredPhrase.toUpperCase()) {
                phraseInput.classList.add("is-invalid");
                phraseInput.focus();
                return;
            }
            modal.hide();
            if (typeof onConfirm === "function") {
                onConfirm(requiredPhrase ? phraseInput.value.trim().toUpperCase() : true);
            }
        };

        modal.show();
        this._elevateStackedBackdrop(modalEl);
        if (requiredPhrase) setTimeout(() => phraseInput.focus(), 180);
    },

    showPrompt(options, onSubmit) {
        const opts = options || {};
        const modalEl = document.getElementById("promptInputModal");
        const titleEl = document.getElementById("promptInputTitle");
        const labelEl = document.getElementById("promptInputLabel");
        const inputEl = document.getElementById("promptInputValue");
        const errEl = document.getElementById("promptInputError");
        const okBtn = document.getElementById("promptInputOk");

        titleEl.innerHTML = `<i class="bi bi-link-45deg me-2"></i>${UTIL.escapeHtml(opts.title || "Masukkan Data")}`;
        labelEl.textContent = opts.label || "Nilai:";
        inputEl.value = opts.value || "";
        inputEl.placeholder = opts.placeholder || ("https:" + "/" + "/...");
        inputEl.classList.remove("is-invalid");
        errEl.textContent = opts.errorText || "Kolom ini wajib diisi.";

        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        const submitHandler = () => {
            const val = inputEl.value.trim();
            if (opts.required !== false && !val) {
                inputEl.classList.add("is-invalid");
                inputEl.focus();
                return;
            }
            modal.hide();
            if (typeof onSubmit === "function") onSubmit(val);
        };

        okBtn.onclick = submitHandler;
        inputEl.onkeydown = e => {
            if (e.key === "Enter") {
                e.preventDefault();
                submitHandler();
            }
        };

        modal.show();
        this._elevateStackedBackdrop(modalEl);
        setTimeout(() => { inputEl.focus(); inputEl.select(); }, 180);
    },

    setActiveMenu(menuId) {
        ["menuDashboard","menuMonitorSchedules","menuMonitorQuestions","menuClasses","menuSubjects","menuTests","menuSchedules","menuTeachers","menuViolations","menuScores","menuChecklist","menuSettings","menuFormKop","menuAI","menuGuide"].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.classList.toggle("active", id === menuId);
        });
    },

    normalizeLogoUrl(value) {
        const raw = String(value || "").trim();
        if (!raw) return "";
        if (/^data:image\//i.test(raw)) return raw;

        const driveIdMatch =
            raw.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i) ||
            raw.match(/[?&]id=([^&#]+)/i);

        if (driveIdMatch && driveIdMatch[1]) {
            return "https:" + "//drive.google.com/thumbnail?id=" + encodeURIComponent(driveIdMatch[1]) + "&sz=w240";
        }

        if (/^[a-zA-Z0-9_-]{25,}$/.test(raw)) {
            return "https:" + "//drive.google.com/thumbnail?id=" + encodeURIComponent(raw) + "&sz=w240";
        }

        if (/^\/\//.test(raw)) return "https:" + raw;
        if (/^https?:\/\//i.test(raw)) return raw;
        return "";
    },

    createFallbackLogo(schoolName) {
        const words = String(schoolName || "PORTAL TEST")
            .trim()
            .split(/\s+/)
            .filter(Boolean);
        const initials = (words.length >= 2 ? words[0][0] + words[1][0] : (words[0] || "PT").slice(0, 2))
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "") || "PT";
        const svg = [
            '<svg xmlns="' + 'http:' + '//www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">',
            '<rect width="240" height="240" rx="38" fill="#0f766e"/>',
            '<circle cx="190" cy="48" r="34" fill="#f59e0b" opacity=".9"/>',
            '<path d="M36 174h168v20H36zM52 52h136v96H52z" fill="#ffffff" opacity=".18"/>',
            '<text x="120" y="138" text-anchor="middle" font-family="Arial, sans-serif" font-size="76" font-weight="700" fill="#ffffff">',
            initials,
            '</text>',
            '</svg>'
        ].join("");
        return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    },

    applySchoolInfo(info = {}) {
        const schoolName = String(info.schoolName || info["Nama Sekolah"] || "").trim() || "PORTAL TEST";
        if (info.maxViolations !== undefined && info.maxViolations !== null && info.maxViolations !== "") {
            const mv = parseInt(info.maxViolations, 10);
            if (!isNaN(mv) && mv >= 0) ANTI_CHEAT.maxViolations = mv;
        }
        const rawLogo = String(info.logo || info.Logo || "").trim();
        const logoUrl = UI.normalizeLogoUrl(rawLogo) || (rawLogo ? UI.createFallbackLogo(schoolName) : "");

        ["schoolName", "portalSchoolName"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = schoolName;
        });

        const logoTargets = ["schoolLogo", "portalSchoolLogo", "teacherSchoolLogo", "adminSchoolLogo"]
            .map(id => document.getElementById(id))
            .filter(Boolean);

        if (!logoUrl) {
            document.body.classList.remove("has-school-logo");
            logoTargets.forEach(img => {
                img.classList.add("d-none");
                img.removeAttribute("src");
            });
            return;
        }

        let failed = 0;
        document.body.classList.add("has-school-logo");
        logoTargets.forEach(img => {
            img.onload = () => {
                img.classList.remove("d-none");
                document.body.classList.add("has-school-logo");
            };
            img.onerror = () => {
                failed += 1;
                img.classList.add("d-none");
                img.removeAttribute("src");
                if (failed >= logoTargets.length) {
                    document.body.classList.remove("has-school-logo");
                }
            };
            img.classList.add("d-none");
            img.src = logoUrl;
        });
    }
};

/* ==========================================================
   API WRAPPER
========================================================== */
const API = {
    _mem: {},
    _inflight: {},
    _ttlMs: 300000,
    getMem(key) {
        const entry = this._mem[key];
        if (!entry) return null;
        if (Date.now() - entry.ts > this._ttlMs) { delete this._mem[key]; return null; }
        return entry.res;
    },
    setMem(key, res) {
        if (res && res.success) this._mem[key] = { ts: Date.now(), res: res };
    },
    clearMem(keys) {
        if (!keys) { this._mem = {}; return; }
        keys.forEach(k => delete this._mem[k]);
    },
    cachedCall(cacheKey, invokeFn, cb) {
        const hit = this.getMem(cacheKey);
        if (hit) { cb(hit); return; }
        if (this._inflight[cacheKey]) {
            this._inflight[cacheKey].push(cb);
            return;
        }
        this._inflight[cacheKey] = [cb];
        invokeFn(res => {
            this.setMem(cacheKey, res);
            const waiters = this._inflight[cacheKey] || [];
            delete this._inflight[cacheKey];
            waiters.forEach(fn => fn(res));
        });
    },
    adminToken() { return sessionStorage.getItem("adminToken") || ""; },
    teacherToken() { return sessionStorage.getItem("teacherToken") || ""; },
    portalToken() { return sessionStorage.getItem("portalToken") || localStorage.getItem("portalToken") || ""; },
    isAuthError(message) {
        return /sesi tidak valid|sudah habis|silakan login ulang/i.test(String(message || ""));
    },
    clearAuthSession() {
        ["portalLogin","portalToken","studentName","portalSelectedClass","adminLogin","adminToken","teacherLogin","teacherToken","teacherId","teacherName"].forEach(key => {
            sessionStorage.removeItem(key);
            try { localStorage.removeItem(key); } catch (e) {}
        });
        setTimeout(() => UI.showInitialPage(), 0);
    },
    runner(cb, opts) {
        const skipAuthClear = !!(opts && opts.skipAuthClear);
        const done = result => {
            if (!skipAuthClear && result && result.success === false && API.isAuthError(result.message)) {
                API.clearAuthSession();
            }
            if (cb) cb(result);
        };
        const fail = error => {
            UI.loading(false);
            const message = error && error.message ? error.message : "Gagal menghubungi server Apps Script.";
            const result = { success: false, message: "Gagal menghubungi server: " + message, data: null };
            if (cb) cb(result);
            else UI.toast(result.message);
        };
        if (typeof google !== "undefined" && google && google.script && google.script.run) {
            return google.script.run.withSuccessHandler(done).withFailureHandler(fail);
        }
        const gasApiUrl = "https://script.google.com/macros/s/AKfycbz5MEJHXHERYOEasar8_NTRL1OLdRAGmkIfRJokqX3AtYuhS-7gJP9O75e5k7GfXORSDA/exec";
        return new Proxy({}, {
            get(_target, prop) {
                return function(...args) {
                    fetch(gasApiUrl, {
                        method: "POST",
                        headers: { "Content-Type": "text/plain;charset=utf-8" },
                        body: JSON.stringify({ action: String(prop), args: args }),
                        redirect: "follow"
                    })
                    .then(r => {
                        if (!r.ok) throw new Error("HTTP " + r.status);
                        return r.text();
                    })
                    .then(txt => {
                        let parsed = null;
                        try { parsed = JSON.parse(txt); } catch (e) { throw new Error("Respons server bukan JSON valid."); }
                        done(parsed);
                    })
                    .catch(err => fail(err));
                };
            }
        });
    },

    getSchool(cb)               { API.runner(cb).apiGetSchool(); },
    logoutSession(token, cb)    { API.runner(cb || function() {}).apiLogoutSession(token); },
    getClientKey() {
        try {
            let ck = localStorage.getItem("PORTAL_CLIENT_KEY");
            if (!ck) {
                ck = "C" + Math.random().toString(36).slice(2) + Date.now().toString(36);
                localStorage.setItem("PORTAL_CLIENT_KEY", ck);
            }
            return ck;
        } catch (e) { return "client"; }
    },
    loginPortal(pw, cb)         { API.runner(cb).apiLoginPortal(pw, API.getClientKey()); },
    loginAdmin(u, p, cb)        { API.runner(cb).apiLoginAdmin(u, p); },
    loginTeacher(u, p, cb)      { API.runner(cb).apiLoginTeacher(u, p); },
    teacherLoad(id, cb)         { API.runner(cb).apiTeacherLoad(API.teacherToken()); },
    teacherGetQuestions(testId, cb) {
        API.runner(cb).apiTeacherGetQuestions(API.teacherToken(), testId);
    },
    saveTeacherFormLink(teacherId, scheduleId, url, cb) {
        API.runner(cb).apiSaveTeacherFormLink(API.teacherToken(), scheduleId, url);
    },
    saveTeacherApiKey(apiKey, cb) {
        API.runner(cb).apiSaveTeacherApiKey(API.teacherToken(), apiKey);
    },
    teacherGenerateQuestionsAI(testId, materi, jumlah, tipe, detailTeks, levelSoal, autoGenerateImages, cb) {
        if (typeof levelSoal === "function") { cb = levelSoal; levelSoal = "Campuran"; autoGenerateImages = true; }
        else if (typeof autoGenerateImages === "function") { cb = autoGenerateImages; autoGenerateImages = true; }
        API.runner(cb).apiTeacherGenerateQuestionsAI(API.teacherToken(), testId, materi, jumlah, tipe, detailTeks, levelSoal || "Campuran", autoGenerateImages !== false);
    },
    portalLoad(cb)              { API.runner(cb).apiPortalLoad(API.portalToken()); },
    getTodayExams(cid, cb)      { API.runner(cb).apiGetTodayExams(API.portalToken(), cid); },
    getExamQuestions(testId, classId, cb) {
        API.runner(cb).apiGetExamQuestions(API.portalToken(), testId, classId);
    },
    submitNativeExam(payload, cb) {
        API.runner(cb, { skipAuthClear: true }).apiSubmitNativeExam(API.portalToken(), payload);
    },
    dashboard(cb)               { API.cachedCall("dashboard", c => API.runner(c).apiDashboard(API.adminToken()), cb); },
    getScheduleMonitor(cb)      { API.cachedCall("scheduleMonitor", c => API.runner(c).apiGetScheduleMonitor(API.adminToken()), cb); },
    getQuestionMonitor(cb)      { API.cachedCall("questionMonitor", c => API.runner(c).apiGetQuestionMonitor(API.adminToken()), cb); },

    getClasses(cb)              { API.cachedCall("classes", c => API.runner(c).apiGetClasses(API.adminToken()), cb); },
    saveClass(d, cb)            { API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]); API.runner(cb).apiSaveClass(API.adminToken(), d); },
    updateClass(id, d, cb)      { API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]); API.runner(cb).apiUpdateClass(API.adminToken(), id, d); },
    deleteClass(id, cb)         { API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]); API.runner(cb).apiDeleteClass(API.adminToken(), id); },

    getSubjects(cb)             { API.cachedCall("subjects", c => API.runner(c).apiGetSubjects(API.adminToken()), cb); },
    saveSubject(d, cb)          { API.clearMem(["dashboard","subjects","testsBundle"]); API.runner(cb).apiSaveSubject(API.adminToken(), d); },
    saveBatchSubjects(items, cb) { API.clearMem(["dashboard","subjects","testsBundle"]); API.runner(cb).apiSaveBatchSubjects(API.adminToken(), items); },
    seedStandardSubjects(cb)    { API.clearMem(["dashboard","subjects","testsBundle"]); API.runner(cb).apiSeedStandardSubjects(API.adminToken()); },
    mergeDuplicateSubjects(cb)  { API.clearMem(["dashboard","subjects","testsBundle","schedulesBundle"]); API.runner(cb).apiMergeDuplicateSubjects(API.adminToken()); },
    updateSubject(id, d, cb)    { API.clearMem(["dashboard","subjects","testsBundle"]); API.runner(cb).apiUpdateSubject(API.adminToken(), id, d); },
    deleteSubject(id, cb)       { API.clearMem(["dashboard","subjects","testsBundle"]); API.runner(cb).apiDeleteSubject(API.adminToken(), id); },

    getTests(cb)                { API.cachedCall("tests", c => API.runner(c).apiGetTests(API.adminToken()), cb); },
    getTestsBundle(cb)          {
        API.cachedCall("testsBundle", c => {
            API.runner(res => {
                if (res && res.success && res.data) {
                    API.setMem("classes", { success: true, data: res.data.classes || [] });
                    API.setMem("subjects", { success: true, data: res.data.subjects || [] });
                    API.setMem("tests", { success: true, data: res.data.tests || [] });
                }
                c(res);
            }).apiGetTestsBundle(API.adminToken());
        }, cb);
    },
    saveTest(d, cb)             { API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]); API.runner(cb).apiSaveTest(API.adminToken(), d); },
    updateTest(id, d, cb)       { API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]); API.runner(cb).apiUpdateTest(API.adminToken(), id, d); },
    deleteTest(id, cb)          { API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]); API.runner(cb).apiDeleteTest(API.adminToken(), id); },
    cleanupUnusedQuestions(cb)  { API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]); API.runner(cb).apiCleanupUnusedQuestions(API.adminToken()); },
    trimTestQuestions(testId, keepCount, cb) { API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]); API.runner(cb).apiTrimTestQuestions(API.adminToken(), testId, keepCount); },
    convertAllFormsToQuiz(cb)   { API.runner(cb).apiConvertAllFormsToQuiz(API.adminToken()); },
    searchMaterialReferences(query, testId, filterMode, cb) { API.runner(cb).apiSearchMaterialReferences(API.adminToken(), query, testId, filterMode); },
    teacherSearchMaterialReferences(query, testId, filterMode, cb) { API.runner(cb).apiTeacherSearchMaterialReferences(API.teacherToken(), query, testId, filterMode); },
    teacherTrimTestQuestions(testId, keepCount, cb) { API.runner(cb).apiTeacherTrimTestQuestions(API.teacherToken(), testId, keepCount); },

    getSchedules(cb)            { API.runner(cb).apiGetSchedules(API.adminToken()); },
    getSchedulesBundle(cb)      {
        API.cachedCall("schedulesBundle", c => {
            API.runner(res => {
                if (res && res.success && res.data) {
                    API.setMem("classes", { success: true, data: res.data.classes || [] });
                    API.setMem("tests", { success: true, data: res.data.tests || [] });
                }
                c(res);
            }).apiGetSchedulesBundle(API.adminToken());
        }, cb);
    },
    saveSchedule(d, cb)         { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiSaveSchedule(API.adminToken(), d); },
    saveBatchSchedules(d, cb)   { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiSaveBatchSchedules(API.adminToken(), d); },
    saveDayChecklistSchedules(d, cb) { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiSaveDayChecklistSchedules(API.adminToken(), d); },
    saveWizardSchedules(d, cb)  { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiSaveWizardSchedules(API.adminToken(), d); },
    updateSchedule(id, d, cb)   { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiUpdateSchedule(API.adminToken(), id, d); },
    deleteSchedule(id, cb)      { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiDeleteSchedule(API.adminToken(), id); },
    updateScheduleDayDate(hariKe, tanggal, cb) { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiUpdateScheduleDayDate(API.adminToken(), hariKe, tanggal); },
    toggleScheduleDayStatus(hariKe, status, cb) { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiToggleScheduleDayStatus(API.adminToken(), hariKe, status); },
    toggleScheduleStatus(id, status, cb) { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiToggleScheduleStatus(API.adminToken(), id, status); },
    updateScheduleDayAndClass(payload, cb) { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiUpdateScheduleDayAndClass(API.adminToken(), payload); },
    unlockScheduleFormLink(id, cb) { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiUnlockScheduleFormLink(API.adminToken(), id); },
    saveAdminScheduleFormLink(id, url, cb) { API.clearMem(["dashboard","schedulesBundle"]); API.runner(cb).apiSaveAdminScheduleFormLink(API.adminToken(), id, url); },

    getTeachers(cb)             { API.cachedCall("teachers", c => API.runner(c).apiGetTeachers(API.adminToken()), cb); },
    saveTeacher(d, cb)          { API.clearMem(["teachers","dashboard"]); API.runner(cb).apiSaveTeacher(API.adminToken(), d); },
    updateTeacher(id, d, cb)    { API.clearMem(["teachers","dashboard"]); API.runner(cb).apiUpdateTeacher(API.adminToken(), id, d); },
    deleteTeacher(id, cb)       { API.clearMem(["teachers","dashboard"]); API.runner(cb).apiDeleteTeacher(API.adminToken(), id); },

    getSettings(cb)             { API.cachedCall("settings", c => API.runner(c).apiGetSettings(API.adminToken()), cb); },
    saveSettings(d, cb)         { API.clearMem(["settings"]); API.runner(cb).apiSaveSettings(API.adminToken(), d); },
    setApiKeyMode(mode, cb)     { API.clearMem(["settings"]); API.runner(cb).apiSetApiKeyMode(API.adminToken(), mode); },
    hashAllApiKeys(cb)          { API.clearMem(["settings"]); API.runner(cb).apiHashAllApiKeys(API.adminToken()); },
    getViolationSummary(filterDate, cb) {
        if (typeof filterDate === "function") {
            cb = filterDate;
            filterDate = "";
        }
        API.runner(cb).apiGetViolationSummary(API.adminToken(), filterDate);
    },
    clearViolationLogs(rowNumbers, cb) {
        API.runner(cb).apiClearViolationLogs(API.adminToken(), rowNumbers);
    },
    resetExamData(options, cb) {
        API.runner(cb).apiResetExamData(API.adminToken(), options);
    },

    generateForm(testId, cb)    { API.clearMem(["tests","testsBundle","schedulesBundle"]); API.runner(cb).apiGenerateForm(API.adminToken(), testId); },
    initTemplate(cb)            { API.runner(cb).apiInitializeTemplateSheet(API.adminToken()); },
    getTestScores(testId, cb)   { API.runner(cb).apiGetTestScores(API.adminToken(), testId); },
    getDailyScoreRecap(filterDate, cb) { API.runner(cb).apiGetDailyScoreRecap(API.adminToken(), filterDate || ""); },
    exportDailyScoreRecapExcel(filterDate, cb) { API.runner(cb).apiExportDailyScoreRecapExcel(API.adminToken(), filterDate || ""); },
    repairResponseSheets(cb)  { API.clearMem(["dashboard"]); API.runner(cb).apiRepairResponseSheets(API.adminToken()); },
    regradeResponseSheets(filterDate, cb) { API.clearMem(["dashboard"]); API.runner(cb).apiRegradeResponseSheets(API.adminToken(), filterDate || ""); },
    getStudentChecklistData(forceRefresh, cb) {
        if (typeof forceRefresh === "function") { cb = forceRefresh; forceRefresh = false; }
        API.runner(cb).apiGetStudentChecklistData(API.adminToken(), !!forceRefresh);
    },
    saveStudentRoster(rosterRows, cb) { API.runner(cb).apiSaveStudentRoster(API.adminToken(), rosterRows || []); },
    resolveStudentNameAlias(resolutions, cb) { API.runner(cb).apiResolveStudentNameAlias(API.adminToken(), resolutions || []); },
    syncChecklistSpreadsheet(cb) { API.runner(cb).apiSyncChecklistSpreadsheet(API.adminToken()); },
    resetChecklistDays(cb) { API.runner(cb).apiResetChecklistDays(API.adminToken()); },
    generateQuestionsAI(testId, materi, jumlah, tipe, detailTeks, levelSoal, autoGenerateImages, cb) {
        if (typeof levelSoal === "function") { cb = levelSoal; levelSoal = "Campuran"; autoGenerateImages = true; }
        else if (typeof autoGenerateImages === "function") { cb = autoGenerateImages; autoGenerateImages = true; }
        API.runner(cb).apiGenerateQuestionsAI(API.adminToken(), testId, materi, jumlah, tipe, detailTeks, levelSoal || "Campuran", autoGenerateImages !== false);
    },
    logCheating(name, exam, type, cb) {
        API.runner(cb).apiLogCheating(API.portalToken(), name, exam, type);
    },

    verifyNewTabPassword(password, cb) {
        API.runner(cb).apiVerifyNewTabPassword(API.portalToken(), password);
    },
    getQuestions(testId, cb) {
        API.runner(cb).apiGetQuestions(API.adminToken(), testId);
    },
    updateQuestion(rowIndex, d, cb) { API.runner(cb).apiUpdateQuestion(API.adminToken(), rowIndex, d); },
    getTestDocuments(testId, cb) { API.runner(cb).apiGetTestDocuments(API.adminToken(), testId); },
    generateExamDocuments(testId, cb) { API.runner(cb).apiGenerateExamDocuments(API.adminToken(), testId); },
    deleteQuestion(rowIndex, cb) {
        API.runner(cb).apiDeleteQuestion(API.adminToken(), rowIndex);
    },
    regenerateSingleQuestion(rowIndex, testId, materi, tipe, detailTeks, levelSoal, cb) {
        if (typeof levelSoal === "function") { cb = levelSoal; levelSoal = "Campuran"; }
        API.runner(cb).apiRegenerateSingleQuestion(API.adminToken(), rowIndex, testId, materi, tipe, detailTeks, levelSoal || "Campuran");
    },
    generateQuestionImage(testId, rowIndex, promptText, cb) {
        API.runner(cb).apiGenerateQuestionImage(API.adminToken(), testId, rowIndex, promptText);
    },
    uploadQuestionImage(testId, rowIndex, payload, cb) {
        API.runner(cb).apiUploadQuestionImage(API.adminToken(), testId, rowIndex, payload);
    },
    teacherGenerateQuestionImage(testId, rowIndex, promptText, cb) {
        API.runner(cb).apiTeacherGenerateQuestionImage(API.teacherToken(), testId, rowIndex, promptText);
    },
    teacherUploadQuestionImage(testId, rowIndex, payload, cb) {
        API.runner(cb).apiTeacherUploadQuestionImage(API.teacherToken(), testId, rowIndex, payload);
    },
    teacherUpdateQuestion(testId, rowIndex, d, cb) {
        API.runner(cb).apiTeacherUpdateQuestion(API.teacherToken(), testId, rowIndex, d);
    },
    teacherDeleteQuestion(testId, rowIndex, cb) {
        API.runner(cb).apiTeacherDeleteQuestion(API.teacherToken(), testId, rowIndex);
    },
    teacherRegenerateSingleQuestion(rowIndex, testId, materi, tipe, detailTeks, levelSoal, cb) {
        if (typeof levelSoal === "function") { cb = levelSoal; levelSoal = "Campuran"; }
        API.runner(cb).apiTeacherRegenerateSingleQuestion(API.teacherToken(), rowIndex, testId, materi, tipe, detailTeks, levelSoal || "Campuran");
    },
    saveFormKopSettings(d, cb) { API.clearMem(["settings"]); API.runner(cb).apiSaveFormKopSettings(API.adminToken(), d); },
    uploadKopImage(d, cb)      { API.runner(cb).apiUploadKopImage(API.adminToken(), d); },
    createKopTemplate(cb)      { API.clearMem(["settings"]); API.runner(cb).apiCreateKopTemplate(API.adminToken()); }
};

/* ==========================================================
   UTIL
========================================================== */
const UTIL = {
    clearExams() {
        UI._portalClassExams = [];
        const subjectGroup = document.getElementById("portalSubjectGroup");
        if (subjectGroup) subjectGroup.classList.add("d-none");
        const subjectHelper = document.getElementById("portalSubjectHelper");
        if (subjectHelper) subjectHelper.textContent = "Otomatis menampilkan mapel aktif sesuai jadwal kelas terpilih.";
        const examListTitle = document.getElementById("portalExamListTitle");
        if (examListTitle) examListTitle.textContent = "Daftar Ujian Hari Ini";
        const examList = document.getElementById("examList");
        if (examList) {
            examList.innerHTML = `
                <div class="text-center py-5 text-secondary">
                    <i class="bi bi-arrow-left-circle fs-1 text-primary opacity-50 d-block mb-2"></i>
                    <div class="fw-semibold">Silakan pilih Kelas terlebih dahulu</div>
                    <div class="small">Jadwal mapel aktif sesuai kelas akan tampil otomatis di sini.</div>
                </div>`;
        }
    },
    resetPortal() {
        const cmbClass = document.getElementById("cmbClass");
        if (cmbClass) cmbClass.value = "";
        const studentName = document.getElementById("txtStudentName");
        if (studentName) {
            let savedName = sessionStorage.getItem("studentName") || "";
            if (!savedName) {
                try { savedName = localStorage.getItem("studentName") || ""; } catch (e) {}
            }
            studentName.value = savedName;
            if (savedName) sessionStorage.setItem("studentName", savedName);
            studentName.classList.remove("is-invalid");
            if (!studentName.dataset.persistBound) {
                studentName.dataset.persistBound = "1";
                studentName.addEventListener("input", () => {
                    const v = studentName.value.trim();
                    if (v) {
                        sessionStorage.setItem("studentName", v);
                        try { localStorage.setItem("studentName", v); } catch (e) {}
                    } else {
                        sessionStorage.removeItem("studentName");
                        try { localStorage.removeItem("studentName"); } catch (e) {}
                    }
                    if (Array.isArray(UI._portalClassExams) && UI._portalClassExams.length) {
                        UI.filterPortalExamsBySubject();
                    }
                });
            }
        }
        this.clearExams();
    },
    getStudentName() {
        const input = document.getElementById("txtStudentName");
        const name = input ? input.value.trim() : "";
        if (name) {
            sessionStorage.setItem("studentName", name);
            try { localStorage.setItem("studentName", name); } catch (e) {}
        }
        return name;
    },
    _todayStorageKey() {
        const d = new Date();
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    },
    _doneKey(testId, classId, studentName) {
        const sName = String(studentName || this.getStudentName() || "").trim().toLowerCase();
        return this._todayStorageKey() + "||" + String(testId || "") + "||" + String(classId || "") + "||" + sName;
    },
    markExamDone(testId, classId, info) {
        try {
            const raw = localStorage.getItem("PORTAL_DONE_EXAMS_V1");
            const map = raw ? JSON.parse(raw) : {};
            const key = this._doneKey(testId, classId, info && info.studentName);
            map[key] = Object.assign({ ts: Date.now() }, info || {});
            localStorage.setItem("PORTAL_DONE_EXAMS_V1", JSON.stringify(map));
        } catch (e) {}
    },
    getExamDoneInfo(testId, classId, studentName) {
        try {
            const raw = localStorage.getItem("PORTAL_DONE_EXAMS_V1");
            if (!raw) return null;
            const map = JSON.parse(raw);
            const key = this._doneKey(testId, classId, studentName);
            return map[key] || null;
        } catch (e) {
            return null;
        }
    },
    _draftKey(testId, classId, studentName) {
        return "PORTAL_DRAFT_" + this._todayStorageKey() + "_" + String(testId || "") + "_" + String(classId || "") + "_" + String(studentName || "").trim().toLowerCase().slice(0, 40);
    },
    saveExamDraft(testId, classId, studentName, draftObj) {
        try {
            const key = this._draftKey(testId, classId, studentName);
            localStorage.setItem(key, JSON.stringify(Object.assign({ ts: Date.now() }, draftObj || {})));
        } catch (e) {}
    },
    loadExamDraft(testId, classId, studentName) {
        try {
            const raw = localStorage.getItem(this._draftKey(testId, classId, studentName));
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || (parsed.ts && Date.now() - parsed.ts > 12 * 3600 * 1000)) return null;
            return parsed;
        } catch (e) {
            return null;
        }
    },
    clearExamDraft(testId, classId, studentName) {
        try {
            localStorage.removeItem(this._draftKey(testId, classId, studentName));
        } catch (e) {}
    },
    formatDurationHMS(totalSeconds) {
        const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        return `${h} jam ${m} menit ${sec} detik`;
    },
    getPortalCache(key, maxAgeMs = 180000) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || parsed.date !== this._todayStorageKey()) return null;
            if (Date.now() - (parsed.ts || 0) > maxAgeMs) return null;
            return parsed.data;
        } catch (e) {
            return null;
        }
    },
    setPortalCache(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify({
                date: this._todayStorageKey(),
                ts: Date.now(),
                data: data
            }));
        } catch (e) {}
    },
    clearPortalLocalCaches() {
        try {
            Object.keys(localStorage).forEach(k => {
                if (k === "PORTAL_LOAD_CACHE_V1" || k.indexOf("PORTAL_EXAMS_CACHE_V1_") === 0) {
                    localStorage.removeItem(k);
                }
            });
        } catch (e) {}
    },
    escapeHtml(value) {
        const text = value === null || value === undefined ? "" : String(value);
        return text.replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#039;"
        }[char]));
    },
    safeHttpUrl(value) {
        const raw = String(value || "").trim();
        if (!raw) return "#";
        return /^https?:\/\//i.test(raw) ? raw : "#";
    },
    resolveExamImageUrls(value) {
        const raw = String(value || "").trim();
        if (!raw) return null;
        if (/^data:image\//i.test(raw)) {
            return { primary: raw, fallback1: "", fallback2: "" };
        }
        const driveMatch =
            raw.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i) ||
            raw.match(/lh3\.googleusercontent\.com\/d\/([^/?#=]+)/i) ||
            raw.match(/[?&]id=([^&#]+)/i);
        const fileId = driveMatch && driveMatch[1]
            ? driveMatch[1]
            : (/^[a-zA-Z0-9_-]{25,}$/.test(raw) ? raw : "");
        if (fileId) {
            const encId = encodeURIComponent(fileId);
            return {
                primary: "https:" + "//drive.google.com/thumbnail?id=" + encId + "&sz=w1000",
                fallback1: "https:" + "//lh3.googleusercontent.com/d/" + encId + "=w1000",
                fallback2: "https:" + "//drive.google.com/uc?export=view&id=" + encId
            };
        }
        const safe = this.safeHttpUrl(raw);
        return safe !== "#" ? { primary: safe, fallback1: "", fallback2: "" } : null;
    },
    withPortalMode(baseUrl, mode) {
        const cleanBase = String(baseUrl || "").trim();
        if (!cleanBase) return "";
        try {
            const url = new URL(cleanBase, window.location.href);
            url.hash = "";
            url.searchParams.set("portal", mode);
            return url.toString();
        } catch (e) {
            const withoutHash = cleanBase.split("#")[0];
            const separator = withoutHash.includes("?") ? "&" : "?";
            return `${withoutHash}${separator}portal=${encodeURIComponent(mode)}`;
        }
    },
    svgToPngDataUrl(svgCode, width = 640, height = 380) {
        return new Promise((resolve, reject) => {
            try {
                const svgBlob = new Blob([String(svgCode || "")], { type: "image/svg+xml;charset=utf-8" });
                const blobUrl = URL.createObjectURL(svgBlob);
                const img = new Image();
                img.onload = () => {
                    try {
                        const canvas = document.createElement("canvas");
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext("2d");
                        ctx.fillStyle = "#ffffff";
                        ctx.fillRect(0, 0, width, height);
                        ctx.drawImage(img, 0, 0, width, height);
                        URL.revokeObjectURL(blobUrl);
                        resolve(canvas.toDataURL("image/png"));
                    } catch (eDraw) {
                        URL.revokeObjectURL(blobUrl);
                        reject(eDraw);
                    }
                };
                img.onerror = err => {
                    URL.revokeObjectURL(blobUrl);
                    reject(err || new Error("Gagal merender ilustrasi SVG"));
                };
                img.src = blobUrl;
            } catch (e) {
                reject(e);
            }
        });
    },
    saveSvgQuestionImage(item, isTeacher, cb) {
        const uploadFn = isTeacher ? API.teacherUploadQuestionImage : API.uploadQuestionImage;
        UTIL.svgToPngDataUrl(item.svgCode).then(dataUrl => {
            uploadFn(item.testId, item.rowIndex, {
                fileName: item.fileName || "gambar-soal.png",
                mimeType: "image/png",
                dataUrl: dataUrl
            }, cb);
        }).catch(() => {
            const b64 = btoa(unescape(encodeURIComponent(String(item.svgCode || ""))));
            uploadFn(item.testId, item.rowIndex, {
                fileName: (item.fileName || "gambar-soal").replace(/\.png$/i, "") + ".svg",
                mimeType: "image/svg+xml",
                base64: b64
            }, cb);
        });
    },
    processPendingAiImages(pendingImages, isTeacher, onDone) {
        const list = Array.isArray(pendingImages) ? pendingImages : [];
        if (!list.length) { if (onDone) onDone(0); return; }
        let idx = 0;
        let savedCount = 0;
        const next = () => {
            if (idx >= list.length) { if (onDone) onDone(savedCount); return; }
            const item = list[idx++];
            UTIL.saveSvgQuestionImage(item, isTeacher, res => {
                if (res && res.success) savedCount++;
                next();
            });
        };
        next();
    },
    processAllAiImages(options) {
        const opts = options || {};
        const pending = Array.isArray(opts.pendingImages) ? opts.pendingImages : [];
        const remaining = Array.isArray(opts.remainingTasks) ? opts.remainingTasks : [];
        const isTeacher = !!opts.isTeacher;
        const onProgress = typeof opts.onProgress === "function" ? opts.onProgress : null;
        const onDone = typeof opts.onDone === "function" ? opts.onDone : null;
        const total = pending.length + remaining.length;
        if (!total) { if (onDone) onDone(0); return; }

        let savedCount = 0;
        let failedCount = 0;
        let lastError = "";
        let processed = 0;
        const genImgApi = isTeacher ? API.teacherGenerateQuestionImage : API.generateQuestionImage;

        const runRemaining = (rIdx, retried = false) => {
            if (rIdx >= remaining.length) {
                if (onDone) onDone(savedCount, { failedCount: failedCount, lastError: lastError });
                return;
            }
            const task = remaining[rIdx];
            if (onProgress) onProgress(processed + 1, total);
            genImgApi(task.testId, task.rowIndex, task.promptText, res => {
                if (res && res.success && res.data) {
                    if (res.data.mode === "SVG_PENDING") {
                        UTIL.saveSvgQuestionImage(res.data, isTeacher, svgRes => {
                            if (svgRes && svgRes.success) {
                                savedCount++;
                            } else {
                                failedCount++;
                                if (svgRes && svgRes.message) lastError = svgRes.message;
                            }
                            processed++;
                            setTimeout(() => runRemaining(rIdx + 1, false), 350);
                        });
                        return;
                    }
                    if (res.data.url || res.data.mode === "DIRECT_DRIVE") savedCount++;
                    processed++;
                    setTimeout(() => runRemaining(rIdx + 1, false), 350);
                    return;
                }
                if (res && res.message) lastError = res.message;
                if (!retried) {
                    setTimeout(() => runRemaining(rIdx, true), 1200);
                    return;
                }
                failedCount++;
                processed++;
                setTimeout(() => runRemaining(rIdx + 1, false), 350);
            });
        };

        const runPending = (pIdx) => {
            if (pIdx >= pending.length) {
                runRemaining(0);
                return;
            }
            if (onProgress) onProgress(processed + 1, total);
            UTIL.saveSvgQuestionImage(pending[pIdx], isTeacher, res => {
                if (res && res.success) {
                    savedCount++;
                } else {
                    failedCount++;
                    if (res && res.message) lastError = res.message;
                }
                processed++;
                runPending(pIdx + 1);
            });
        };

        runPending(0);
    },
    copyText(text, message) {
        const value = String(text || "").trim();
        if (!value) { UI.toast("Belum ada teks yang bisa disalin."); return; }
        const done = () => UI.toast(message || "Berhasil disalin.");
        const fallback = () => {
            const area = document.createElement("textarea");
            area.value = value;
            area.setAttribute("readonly", "readonly");
            area.style.position = "fixed";
            area.style.left = "-9999px";
            area.style.top = "0";
            document.body.appendChild(area);
            area.focus();
            area.select();
            try {
                document.execCommand("copy");
                done();
            } catch (e) {
                UI.toast("Gagal menyalin otomatis. Silakan salin manual.");
            }
            document.body.removeChild(area);
        };
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(value).then(done).catch(fallback);
        } else {
            fallback();
        }
    },
    splitValues(value) {
        return String(value || "")
            .split(/[,\n;]/)
            .map(item => item.trim())
            .filter(Boolean);
    },
    isMobile() {
        const hasTouch = (navigator.maxTouchPoints || 0) > 0 || ("ontouchstart" in window);
        return hasTouch ||
            window.matchMedia("(max-width: 900px), (pointer: coarse)").matches ||
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },
    bindTap(element, handler) {
        if (!element) return;
        element.addEventListener("click", function(event) {
            handler.call(this, event);
        });
    },
    bindTableSearch(inputId, tbodySelector) {
        const inp = document.getElementById(inputId);
        if (!inp) return;
        inp.oninput = function() {
            const q = String(this.value || "").trim().toLowerCase();
            document.querySelectorAll(tbodySelector + " tr").forEach(row => {
                if (row.querySelector("td[colspan]")) return;
                const text = (row.textContent || "").toLowerCase();
                row.style.display = (!q || text.indexOf(q) !== -1) ? "" : "none";
            });
        };
    }
};

/* ==========================================================
   ANTI-CHEAT SYSTEM
========================================================== */
const ANTI_CHEAT = {
    _lastViolationTime: 0,
    _lastServerLogTime: 0,
    active: false,
    violations: 0,
    maxViolations: 3,
    locked: false,
    externalGraceUntil: 0,
    examName: "",
    studentName: "",

    _boundVisibilityChange: null,
    _boundBlur: null,

    start(examName) {
        this.stop();
        this.active = true;
        this.violations = 0;
        this.locked = false;
        this.externalGraceUntil = 0;
        this.examName = examName;

        const isMobile = UTIL.isMobile();
        this._boundVisibilityChange = this._onVisibilityChange.bind(this);
        this._boundBlur = this._onBlur.bind(this);

        // visibilitychange aman di desktop maupun mobile (tidak terpicu keyboard virtual HP)
        document.addEventListener("visibilitychange", this._boundVisibilityChange);
        // Blokir long-press / klik kanan / seleksi teks / salin pada soal di desktop maupun mobile (kecuali input/textarea)
        document.addEventListener("contextmenu", this._blockContextMenu);
        document.addEventListener("selectstart", this._blockSelect);
        document.addEventListener("copy", this._blockCopy);

        if (isMobile) {
            return;
        }

        // Block hotkeys
        document.addEventListener("keydown", this._blockHotkeys);
        // Blur detection is intentionally desktop-only so mobile keyboards stay usable.
        window.addEventListener("blur", this._boundBlur);
    },

    allowExternalFallback() {
        this.externalGraceUntil = Date.now() + 30000;
        API.logCheating(this.studentName || "Siswa", this.examName, "Info: Membuka Link Alternatif Tab Baru", () => {});
    },

    stop() {
        this.active = false;
        this.locked = false;
        this.violations = 0;
        this.externalGraceUntil = 0;
        document.removeEventListener("contextmenu", this._blockContextMenu);
        document.removeEventListener("selectstart", this._blockSelect);
        document.removeEventListener("copy", this._blockCopy);
        document.removeEventListener("keydown", this._blockHotkeys);
        
        if (this._boundVisibilityChange) {
            document.removeEventListener("visibilitychange", this._boundVisibilityChange);
        }
        if (this._boundBlur) {
            window.removeEventListener("blur", this._boundBlur);
        }
        document.getElementById("antiCheatOverlay").style.display = "none";
        const resumeBtn = document.getElementById("btnResumeExam");
        const exitAcBtn = document.getElementById("btnExitFromAntiCheat");
        if (resumeBtn) resumeBtn.classList.remove("d-none");
        if (exitAcBtn) exitAcBtn.classList.add("d-none");
    },

    _isEditableTarget(e) {
        const t = e && e.target;
        return Boolean(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable));
    },
    _blockContextMenu(e) {
        if (!ANTI_CHEAT._isEditableTarget(e)) e.preventDefault();
    },
    _blockSelect(e) {
        if (!ANTI_CHEAT._isEditableTarget(e)) e.preventDefault();
    },
    _blockCopy(e) {
        if (!ANTI_CHEAT._isEditableTarget(e)) e.preventDefault();
    },

    _blockHotkeys(e) {
        const blocked = (
            (e.ctrlKey && ["c","v","u","s","a","p"].includes(e.key.toLowerCase())) ||
            e.key === "F12" || e.key === "F11" ||
            (e.ctrlKey && e.shiftKey && ["i","j","c"].includes(e.key.toLowerCase()))
        );
        if (blocked) e.preventDefault();
    },

    _onVisibilityChange() {
        if (!ANTI_CHEAT.active || ANTI_CHEAT.locked) return;
        if (Date.now() < ANTI_CHEAT.externalGraceUntil) return;
        if (document.visibilityState === "hidden") {
            ANTI_CHEAT._registerViolation("Berpindah Tab/Aplikasi");
        }
    },

    _onBlur() {
        if (!ANTI_CHEAT.active || ANTI_CHEAT.locked) return;
        if (Date.now() < ANTI_CHEAT.externalGraceUntil) return;
        if (document.activeElement && document.activeElement.id === "examIframe") return;
        ANTI_CHEAT._registerViolation("Keluar dari Jendela Ujian");
    },

    _registerViolation(type) {
        const now = Date.now();
        if (now - this._lastViolationTime < 1500) return;
        this._lastViolationTime = now;
        this.violations++;
        document.getElementById("cheatCount").textContent = this.violations;
        document.getElementById("cheatWarningBadge").classList.remove("d-none");
        document.getElementById("antiCheatCountDisplay").textContent = this.violations;

        // Throttle log ke server minimal 5 detik agar 200 siswa tidak membebani server
        if (now - this._lastServerLogTime >= 5000) {
            this._lastServerLogTime = now;
            API.logCheating(this.studentName || "Siswa", this.examName, type, () => {});
        }

        const resumeBtn = document.getElementById("btnResumeExam");
        const exitAcBtn = document.getElementById("btnExitFromAntiCheat");
        const warnMsg = document.getElementById("antiCheatWarningMsg");
        const maxV = Number(this.maxViolations);
        if (maxV > 0 && this.violations >= maxV) {
            this.locked = true;
            if (resumeBtn) resumeBtn.classList.add("d-none");
            if (exitAcBtn) exitAcBtn.classList.remove("d-none");
            if (warnMsg) warnMsg.textContent = `Batas maksimal pelanggaran (${maxV}x) tercapai. Ujian dikunci otomatis. Silakan keluar dan hubungi pengawas.`;
        } else if (maxV === 0) {
            this.locked = false;
            if (resumeBtn) resumeBtn.classList.remove("d-none");
            if (exitAcBtn) exitAcBtn.classList.add("d-none");
            if (warnMsg) warnMsg.textContent = `Peringatan pelanggaran ke-${this.violations} (${type}): Harap fokus mengerjakan ujian dan tidak meninggalkan halaman ini.`;
        } else {
            if (resumeBtn) resumeBtn.classList.remove("d-none");
            if (exitAcBtn) exitAcBtn.classList.add("d-none");
            if (warnMsg) warnMsg.textContent = `Peringatan ${this.violations} dari ${maxV}: Harap fokus mengerjakan ujian dan tidak meninggalkan halaman ini.`;
        }

        document.getElementById("antiCheatOverlay").style.display = "flex";
    },

    resume() {
        if (this.locked) return;
        document.getElementById("antiCheatOverlay").style.display = "none";
    }
};

/* ==========================================================
   EXAM IFRAME & NATIVE FALLBACK HANDLER
========================================================== */
const EXAM = {
    currentExam: null,

    toEmbeddedFormUrl(url) {
        const clean = UTIL.safeHttpUrl(url);
        if (clean === "#") return "#";
        try {
            const parsed = new URL(clean);
            if (/docs\.google\.com/i.test(parsed.hostname) && /\/forms\//i.test(parsed.pathname)) {
                parsed.pathname = parsed.pathname.replace(/\/forms\/u\/\d+\//i, "/forms/");
                if (/\/edit$/i.test(parsed.pathname)) {
                    parsed.pathname = parsed.pathname.replace(/\/edit$/i, "/viewform");
                }
                parsed.searchParams.set("embedded", "true");
                return parsed.toString();
            }
        } catch (e) {}
        return clean;
    },

    toExternalFormUrl(url) {
        const clean = UTIL.safeHttpUrl(url);
        if (clean === "#") return "#";
        try {
            const parsed = new URL(clean);
            if (/docs\.google\.com/i.test(parsed.hostname) && /\/forms\//i.test(parsed.pathname)) {
                parsed.pathname = parsed.pathname.replace(/\/forms\/u\/\d+\//i, "/forms/");
                if (/\/edit$/i.test(parsed.pathname)) {
                    parsed.pathname = parsed.pathname.replace(/\/edit$/i, "/viewform");
                }
                parsed.searchParams.delete("embedded");
                return parsed.toString();
            }
        } catch (e) {}
        return clean;
    },

    open(examMetaOrUrl, examName, studentName) {
        const meta = (examMetaOrUrl && typeof examMetaOrUrl === "object")
            ? examMetaOrUrl
            : { formUrl: examMetaOrUrl, testName: examName };
        const rawUrl = meta.formUrl || "";
        const hasQuestions = Boolean(meta.hasQuestions);
        const safeUrl = rawUrl ? UTIL.safeHttpUrl(rawUrl) : "#";
        const useNativeDirectly = hasQuestions;

        if (safeUrl === "#" && !hasQuestions) {
            UI.toast("Link ujian siswa dan bank soal belum tersedia.");
            return;
        }
        if (meta.testId && UTIL.getExamDoneInfo(meta.testId, meta.classId, studentName)) {
            UI.toast("Ujian ini sudah Anda kerjakan dan tidak dapat dibuka ulang.");
            return;
        }

        this.currentExam = {
            testId: meta.testId || "",
            classId: meta.classId || "",
            className: meta.className || "",
            examName: examName || meta.examName || meta.testName || "Ujian",
            studentName: studentName || "",
            externalUrl: safeUrl !== "#" ? this.toExternalFormUrl(safeUrl) : "",
            embeddedUrl: safeUrl !== "#" ? this.toEmbeddedFormUrl(safeUrl) : "",
            hasQuestions: hasQuestions,
            startedAt: Date.now()
        };

        if (this._elapsedTimerId) clearInterval(this._elapsedTimerId);
        const updateElapsedBadge = () => {
            const el = document.getElementById("examElapsedTimer");
            if (!el || !this.currentExam) return;
            const sec = Math.max(0, Math.floor((Date.now() - (this.currentExam.startedAt || Date.now())) / 1000));
            const h = Math.floor(sec / 3600);
            const m = Math.floor((sec % 3600) / 60);
            const s = sec % 60;
            el.innerHTML = `<i class="bi bi-stopwatch me-1"></i>${h}j ${m}m ${s}d`;
        };
        updateElapsedBadge();
        this._elapsedTimerId = setInterval(updateElapsedBadge, 1000);

        ANTI_CHEAT.examName = this.currentExam.examName;
        ANTI_CHEAT.studentName = this.currentExam.studentName;

        document.getElementById("examIframeTitle").textContent = this.currentExam.examName;
        document.getElementById("examIframeContainer").style.display = "flex";
        document.body.classList.add("exam-open");
        document.getElementById("cheatWarningBadge").classList.add("d-none");
        document.getElementById("cheatCount").textContent = "0";
        document.getElementById("btnResumeExam").style.display = "";
        const exitOverlay = document.getElementById("examExitConfirmOverlay");
        if (exitOverlay) exitOverlay.classList.add("d-none");
        const submitOverlay = document.getElementById("examSubmitConfirmOverlay");
        if (submitOverlay) submitOverlay.classList.add("d-none");
        const newTabOverlay = document.getElementById("examNewTabPasswordOverlay");
        if (newTabOverlay) newTabOverlay.classList.add("d-none");

        const extBtn = document.getElementById("btnOpenExamExternal");
        const copyBtn = document.getElementById("btnCopyExamLink");
        const nativeBtn = document.getElementById("btnSwitchNativeExam");
        const banner = document.getElementById("examFallbackBanner");

        if (this.currentExam.externalUrl) {
            if (extBtn) extBtn.classList.remove("d-none");
            if (copyBtn) copyBtn.classList.remove("d-none");
            if (banner) banner.classList.remove("d-none");
        } else {
            if (extBtn) extBtn.classList.add("d-none");
            if (copyBtn) copyBtn.classList.add("d-none");
            if (banner) banner.classList.add("d-none");
        }
        if (nativeBtn) {
            nativeBtn.classList.toggle("d-none", !hasQuestions || useNativeDirectly);
            nativeBtn.innerHTML = '<i class="bi bi-window-stack"></i> Mode Portal';
        }

        if (useNativeDirectly) {
            this.openNativeMode();
        } else {
            this.showIframeMode();
        }

        ANTI_CHEAT.start(this.currentExam.examName);

        if (UTIL.isMobile()) {
            return;
        }

        const container = document.getElementById("examIframeContainer");
        try {
            if (container.requestFullscreen) Promise.resolve(container.requestFullscreen()).catch(() => {});
            else if (container.webkitRequestFullscreen) container.webkitRequestFullscreen();
        } catch (e) {}
    },

    showIframeMode() {
        const iframe = document.getElementById("examIframe");
        const nativeWrap = document.getElementById("nativeExamContainer");
        const nativeBtn = document.getElementById("btnSwitchNativeExam");
        if (nativeWrap) nativeWrap.classList.add("d-none");
        if (iframe && this.currentExam) {
            iframe.classList.remove("d-none");
            iframe.src = this.currentExam.embeddedUrl;
        }
        if (nativeBtn && this.currentExam && this.currentExam.hasQuestions) {
            nativeBtn.innerHTML = '<i class="bi bi-window-stack"></i> Mode Portal';
            nativeBtn.classList.remove("d-none");
        }
    },

    openNativeMode() {
        const cur = this.currentExam;
        if (!cur || !cur.testId) {
            UI.toast("Bank soal ujian ini tidak tersedia untuk mode portal.");
            return;
        }
        const iframe = document.getElementById("examIframe");
        const nativeWrap = document.getElementById("nativeExamContainer");
        const nativeBtn = document.getElementById("btnSwitchNativeExam");
        const banner = document.getElementById("examFallbackBanner");

        if (iframe) { iframe.src = ""; iframe.classList.add("d-none"); }
        if (banner) banner.classList.add("d-none");
        if (nativeBtn) {
            nativeBtn.classList.toggle("d-none", !cur.embeddedUrl);
            nativeBtn.innerHTML = '<i class="bi bi-google"></i> Kembali ke Form';
        }
        if (!nativeWrap) return;
        nativeWrap.classList.remove("d-none");
        nativeWrap.innerHTML = `
            <div class="native-exam-wrap text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat soal ujian mode portal...</div>
            </div>`;

        API.getExamQuestions(cur.testId, cur.classId, res => {
            if (!res || !res.success || !Array.isArray(res.data) || !res.data.length) {
                nativeWrap.innerHTML = `
                    <div class="native-exam-wrap">
                        <div class="alert alert-warning shadow-sm">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i>
                            ${UTIL.escapeHtml((res && res.message) || "Soal tidak ditemukan untuk ujian ini.")}
                        </div>
                    </div>`;
                return;
            }
            this.renderNativeQuestions(res.data);
        });
    },

    renderNativeQuestions(questions) {
        const cur = this.currentExam || {};
        const nativeWrap = document.getElementById("nativeExamContainer");
        if (!nativeWrap) return;

        let html = `
            <div class="native-exam-wrap">
                <div class="card border-0 shadow-sm rounded-4 mb-3">
                    <div class="card-body p-3 p-md-4">
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                            <div>
                                <span class="badge bg-primary-subtle text-primary border border-primary-subtle mb-1">Mode Alternatif Portal GAS</span>
                                <span id="nativeDraftStatus" class="badge bg-success-subtle text-success border border-success-subtle mb-1 ms-1"><i class="bi bi-cloud-check me-1"></i>Auto-Save Aktif</span>
                                <h5 class="fw-bold mb-1">${UTIL.escapeHtml(cur.examName || "Ujian")}</h5>
                                <div class="small text-secondary">Peserta: <strong>${UTIL.escapeHtml(cur.studentName || "-")}</strong> • Kelas: <strong>${UTIL.escapeHtml(cur.className || cur.classId || "-")}</strong></div>
                            </div>
                            <span class="badge bg-info text-dark fs-6">${questions.length} Soal</span>
                        </div>
                        <div class="mt-3">
                            <label class="form-label small fw-semibold text-secondary mb-1">Nomor Peserta (Opsional)</label>
                            <input type="text" id="nativeExamNoPeserta" class="form-control form-control-sm" style="max-width:260px;" placeholder="Masukkan nomor peserta jika ada">
                        </div>
                    </div>
                </div>`;

        questions.forEach((q, idx) => {
            const tipe = String(q.tipe || "Pilihan Ganda");
            const tipeUpper = tipe.toUpperCase();
            const imgUrls = UTIL.resolveExamImageUrls(q.gambar);
            const imgHtml = imgUrls
                ? `<div class="my-2 text-center"><img src="${UTIL.escapeHtml(imgUrls.primary)}" data-fb1="${UTIL.escapeHtml(imgUrls.fallback1)}" data-fb2="${UTIL.escapeHtml(imgUrls.fallback2)}" data-fb-step="0" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="Gambar soal" style="max-height:280px; max-width:100%; border-radius:10px; border:1px solid #cbd5e1;" onerror="var s=Number(this.dataset.fbStep||0);if(s===0&&this.dataset.fb1){this.dataset.fbStep='1';this.src=this.dataset.fb1;}else if(s<=1&&this.dataset.fb2){this.dataset.fbStep='2';this.src=this.dataset.fb2;}else{this.style.display='none';}"></div>`
                : "";

            let bodyHtml = "";
            if (tipeUpper === "PILIHAN GANDA" || tipeUpper === "BENAR/SALAH" || tipeUpper === "BENAR SALAH") {
                const opts = tipeUpper.indexOf("BENAR") !== -1
                    ? [["A", q.opsiA || "Benar"], ["B", q.opsiB || "Salah"]]
                    : [["A", q.opsiA], ["B", q.opsiB], ["C", q.opsiC], ["D", q.opsiD], ["E", q.opsiE]].filter(o => o[1]);
                bodyHtml = opts.map(([letter, text]) => `
                    <label class="native-opt-label">
                        <input class="form-check-input mt-1 native-q-radio" type="radio" name="native_q_${idx}" value="${letter}">
                        <span><strong>${letter}.</strong> ${UTIL.escapeHtml(text)}</span>
                    </label>`).join("");
            } else if (tipeUpper === "PILIHAN GANDA KOMPLEKS") {
                const opts = [["A", q.opsiA], ["B", q.opsiB], ["C", q.opsiC], ["D", q.opsiD], ["E", q.opsiE]].filter(o => o[1]);
                bodyHtml = `<div class="small text-muted mb-2">Bisa memilih lebih dari satu jawaban:</div>` + opts.map(([letter, text]) => `
                    <label class="native-opt-label">
                        <input class="form-check-input mt-1 native-q-check" type="checkbox" name="native_q_${idx}" value="${letter}">
                        <span><strong>${letter}.</strong> ${UTIL.escapeHtml(text)}</span>
                    </label>`).join("");
            } else if (tipeUpper === "MENJODOHKAN") {
                const parts = String(q.pertanyaan || "").split("|").map(s => s.trim()).filter(Boolean);
                const rows = parts.slice(1);
                const cols = [["A", q.opsiA], ["B", q.opsiB], ["C", q.opsiC], ["D", q.opsiD], ["E", q.opsiE]].filter(o => o[1]);
                bodyHtml = rows.map((rowLabel, rIdx) => `
                    <div class="row g-2 align-items-center mb-2">
                        <div class="col-md-6 small fw-semibold">${UTIL.escapeHtml(rowLabel)}</div>
                        <div class="col-md-6">
                            <select class="form-select form-select-sm native-q-match" data-q="${idx}" data-row="${rIdx + 1}">
                                <option value="">-- Pilih Pasangan --</option>
                                ${cols.map(([letter, text]) => `<option value="${letter}">${letter}. ${UTIL.escapeHtml(text)}</option>`).join("")}
                            </select>
                        </div>
                    </div>`).join("");
            } else {
                bodyHtml = `<textarea class="form-control native-q-essay" data-q="${idx}" rows="4" placeholder="Tulis jawaban esai Anda di sini..."></textarea>`;
            }

            const titleText = tipeUpper === "MENJODOHKAN"
                ? (String(q.pertanyaan || "").split("|")[0] || q.pertanyaan)
                : q.pertanyaan;

            html += `
                <div class="native-q-card notranslate" translate="no" data-q-index="${idx}" data-q-type="${UTIL.escapeHtml(tipe)}">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="badge bg-primary">Soal No. ${idx + 1}</span>
                    </div>
                    <div class="fw-semibold mb-2">${UTIL.escapeHtml(titleText)}</div>
                    ${imgHtml}
                    <div class="mt-2">${bodyHtml}</div>
                </div>`;
        });

        html += `
                <div class="card border-0 shadow-sm rounded-4 mt-3">
                    <div class="card-body p-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div class="small text-secondary">Periksa kembali seluruh jawaban sebelum mengirim.</div>
                        <button type="button" id="btnSubmitNativeExam" class="btn btn-success btn-lg fw-bold px-4">
                            <i class="bi bi-send-check-fill me-1"></i> Kirim Jawaban Ujian
                        </button>
                    </div>
                </div>
            </div>`;

        nativeWrap.innerHTML = html;

        const collectNativeAnswers = () => questions.map((q, idx) => {
            const tipeUpper = String(q.tipe || "Pilihan Ganda").toUpperCase();
            if (tipeUpper === "PILIHAN GANDA" || tipeUpper === "BENAR/SALAH" || tipeUpper === "BENAR SALAH") {
                const checked = nativeWrap.querySelector(`input[name="native_q_${idx}"]:checked`);
                return checked ? checked.value : "";
            }
            if (tipeUpper === "PILIHAN GANDA KOMPLEKS") {
                return Array.from(nativeWrap.querySelectorAll(`input[name="native_q_${idx}"]:checked`))
                    .map(el => el.value)
                    .join(", ");
            }
            if (tipeUpper === "MENJODOHKAN") {
                return Array.from(nativeWrap.querySelectorAll(`.native-q-match[data-q="${idx}"]`))
                    .map(sel => `${sel.dataset.row}:${sel.value || "-"}`)
                    .join(", ");
            }
            const essay = nativeWrap.querySelector(`.native-q-essay[data-q="${idx}"]`);
            return essay ? essay.value.trim() : "";
        });

        // Pulihkan draft jawaban tersimpan di HP jika sebelumnya sempat refresh/tertutup
        const savedDraft = UTIL.loadExamDraft(cur.testId, cur.classId, cur.studentName);
        if (savedDraft) {
            if (savedDraft.startedAt && cur) {
                cur.startedAt = savedDraft.startedAt;
            }
            const noPesertaInp = document.getElementById("nativeExamNoPeserta");
            if (noPesertaInp && savedDraft.noPeserta) noPesertaInp.value = savedDraft.noPeserta;
            if (Array.isArray(savedDraft.answers)) {
                questions.forEach((q, idx) => {
                    const ans = String(savedDraft.answers[idx] || "");
                    if (!ans) return;
                    const tipeUpper = String(q.tipe || "Pilihan Ganda").toUpperCase();
                    if (tipeUpper === "PILIHAN GANDA" || tipeUpper === "BENAR/SALAH" || tipeUpper === "BENAR SALAH") {
                        const safeVal = (window.CSS && CSS.escape) ? CSS.escape(ans) : ans.replace(/"/g, '\\"');
                        const rad = nativeWrap.querySelector(`input[name="native_q_${idx}"][value="${safeVal}"]`);
                        if (rad) rad.checked = true;
                    } else if (tipeUpper === "PILIHAN GANDA KOMPLEKS") {
                        const vals = ans.split(",").map(s => s.trim()).filter(Boolean);
                        vals.forEach(v => {
                            const safeV = (window.CSS && CSS.escape) ? CSS.escape(v) : v.replace(/"/g, '\\"');
                            const chk = nativeWrap.querySelector(`input[name="native_q_${idx}"][value="${safeV}"]`);
                            if (chk) chk.checked = true;
                        });
                    } else if (tipeUpper === "MENJODOHKAN") {
                        ans.split(",").map(s => s.trim()).forEach(pair => {
                            const parts = pair.split(":");
                            if (parts.length === 2 && parts[1] && parts[1] !== "-") {
                                const sel = nativeWrap.querySelector(`.native-q-match[data-q="${idx}"][data-row="${parts[0].trim()}"]`);
                                if (sel) sel.value = parts[1].trim();
                            }
                        });
                    } else {
                        const essay = nativeWrap.querySelector(`.native-q-essay[data-q="${idx}"]`);
                        if (essay) essay.value = ans;
                    }
                });
            }
            const draftBadge = document.getElementById("nativeDraftStatus");
            if (draftBadge) draftBadge.innerHTML = `<i class="bi bi-cloud-check-fill me-1"></i>Draft Jawaban Dipulihkan`;
        }

        let draftSaveTimer = null;
        const persistDraft = () => {
            const noPesertaInp = document.getElementById("nativeExamNoPeserta");
            UTIL.saveExamDraft(cur.testId, cur.classId, cur.studentName, {
                startedAt: cur.startedAt || Date.now(),
                noPeserta: noPesertaInp ? noPesertaInp.value.trim() : "",
                answers: collectNativeAnswers()
            });
            const draftBadge = document.getElementById("nativeDraftStatus");
            if (draftBadge) draftBadge.innerHTML = `<i class="bi bi-check2-circle me-1"></i>Tersimpan di HP`;
        };
        nativeWrap.onchange = () => persistDraft();
        nativeWrap.oninput = () => {
            clearTimeout(draftSaveTimer);
            draftSaveTimer = setTimeout(persistDraft, 350);
        };

        document.getElementById("btnSubmitNativeExam").onclick = () => {
            const answers = collectNativeAnswers();
            const answeredCount = answers.filter(a => String(a || "").trim() !== "").length;
            const totalCount = questions.length;

            const startSubmitProcess = () => {
                const noPesertaEl = document.getElementById("nativeExamNoPeserta");
                const durSec = Math.max(1, Math.round((Date.now() - ((cur && cur.startedAt) || Date.now())) / 1000));
                const payload = {
                    testId: cur.testId,
                    classId: cur.classId,
                    studentName: cur.studentName,
                    kelasName: cur.className,
                    noPeserta: noPesertaEl ? noPesertaEl.value.trim() : "",
                    durationSeconds: durSec,
                    durationText: UTIL.formatDurationHMS(durSec),
                    answers: answers
                };
                const doSubmit = (attempt = 1) => {
                    UI.loading(true);
                    API.submitNativeExam(payload, res => {
                        const errMsg = String((res && res.message) || "");
                        const isRetryable = !res || (!res.success && /sibuk|lock|timeout|server|coba lagi|gagal menghubungi|network|quota/i.test(errMsg));
                        if (isRetryable && attempt < 4) {
                            const waitMs = (attempt * 1200) + Math.floor(Math.random() * 1300);
                            UI.toast(`Antrean padat, mencoba kirim ulang (${attempt + 1}/4)... Jawaban aman di HP.`);
                            setTimeout(() => doSubmit(attempt + 1), waitMs);
                            return;
                        }
                        UI.loading(false);
                        if (!res || !res.success) {
                            UI.toast((errMsg || "Gagal mengirim jawaban.") + " Jawaban Anda tetap tersimpan di HP, silakan klik Kirim lagi.");
                            return;
                        }
                        const info = res.data || {};
                        UTIL.clearExamDraft(cur.testId, cur.classId, cur.studentName);
                        UTIL.markExamDone(cur.testId, cur.classId, {
                            score: info.score,
                            hasEssay: Boolean(info.hasEssay),
                            studentName: cur.studentName
                        });
                        UI.toast("Jawaban berhasil dikirim! Kembali ke halaman pilih mapel...");
                        EXAM.close();
                        UI.filterPortalExamsBySubject();
                    });
                };
                doSubmit(1);
            };

            const subOverlay = document.getElementById("examSubmitConfirmOverlay");
            const subSummary = document.getElementById("examSubmitConfirmSummary");
            const btnCancelSub = document.getElementById("btnCancelSubmitExam");
            const btnConfirmSub = document.getElementById("btnConfirmSubmitExam");

            if (subOverlay && btnCancelSub && btnConfirmSub) {
                if (subSummary) {
                    subSummary.innerHTML = `Terjawab <strong>${answeredCount}</strong> dari <strong>${totalCount}</strong> soal.<br>Yakin ingin mengirim jawaban ujian sekarang? Jawaban tidak dapat diubah setelah dikirim.`;
                }
                btnCancelSub.onclick = () => subOverlay.classList.add("d-none");
                btnConfirmSub.onclick = () => {
                    subOverlay.classList.add("d-none");
                    startSubmitProcess();
                };
                subOverlay.classList.remove("d-none");
            } else if (window.confirm(`Terjawab ${answeredCount} dari ${totalCount} soal. Yakin ingin mengirim jawaban ujian sekarang?`)) {
                startSubmitProcess();
            }
        };
    },

    close() {
        if (this._elapsedTimerId) {
            clearInterval(this._elapsedTimerId);
            this._elapsedTimerId = null;
        }
        const exitOverlay = document.getElementById("examExitConfirmOverlay");
        if (exitOverlay) exitOverlay.classList.add("d-none");
        const submitOverlay = document.getElementById("examSubmitConfirmOverlay");
        if (submitOverlay) submitOverlay.classList.add("d-none");
        ANTI_CHEAT.stop();
        document.getElementById("examIframeContainer").style.display = "none";
        document.getElementById("examIframe").src = "";
        const nativeWrap = document.getElementById("nativeExamContainer");
        if (nativeWrap) { nativeWrap.innerHTML = ""; nativeWrap.classList.add("d-none"); }
        this.currentExam = null;
        document.body.classList.remove("exam-open");
        if (document.fullscreenElement && document.exitFullscreen) {
            try { Promise.resolve(document.exitFullscreen()).catch(() => {}); } catch (e) {}
        }
    }
};

/* ==========================================================
   PORTAL SISWA
========================================================== */
Object.assign(UI, {
    renderClasses(classes) {
        const cmb = document.getElementById("cmbClass");
        const list = Array.isArray(classes) ? classes : [];
        if (!list.length) {
            cmb.innerHTML = `<option value="">-- Belum ada kelas dengan jadwal aktif hari ini --</option>`;
            return;
        }
        cmb.innerHTML = `<option value="">-- Pilih Kelas (Jadwal Aktif) --</option>` +
            list.map(item => `<option value="${UTIL.escapeHtml(item.ID)}">${UTIL.escapeHtml(item.Nama)}</option>`).join("");
    },

    renderExams(exams) {
        const container = document.getElementById("examList");
        container.innerHTML = "";
        if (!exams || exams.length === 0) {
            container.innerHTML = `
                <div class="alert alert-warning border-0 rounded-3 shadow-sm py-4 text-center">
                    <i class="bi bi-info-circle-fill fs-3 d-block mb-2"></i>
                    Tidak ada ujian yang dijadwalkan untuk kelas Anda hari ini.
                </div>`;
            return;
        }

        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const fallbackNowTime = pad(now.getHours()) + ":" + pad(now.getMinutes());

        container.innerHTML = exams.map(exam => {
            const startTime = TIME_UTIL.normalize(exam.startTime);
            const endTime = TIME_UTIL.normalize(exam.endTime);
            let status = exam.status || "aktif";
            if (!exam.status) {
                if (startTime && fallbackNowTime < startTime) status = "belum";
                else if (endTime && fallbackNowTime > endTime) status = "selesai";
            }

            let btnHtml = "";
            let badgeHtml = "";
            const tipeText = exam.type === "Susulan" ? "Susulan" : "Utama";
            const badgeTipeColor = exam.type === "Susulan" ? "background-color: #6b21a8;" : "background-color: #64748b;";
            const hasNative = Boolean(exam.hasQuestions);
            const canStart = Boolean(exam.formUrl) || hasNative;

            if (status === "belum") {
                btnHtml = `
                    <button class="btn btn-secondary w-100 mt-3" disabled>
                        BELUM DIMULAI <i class="bi bi-hourglass-split ms-1"></i>
                    </button>`;
                badgeHtml = `<span class="badge bg-warning text-dark"><i class="bi bi-clock-fill"></i> Belum Mulai</span>`;
            } else if (status === "selesai") {
                btnHtml = `
                    <button class="btn btn-danger-subtle text-danger w-100 mt-3" disabled>
                        WAKTU HABIS <i class="bi bi-x-circle-fill ms-1"></i>
                    </button>`;
                badgeHtml = `<span class="badge bg-danger"><i class="bi bi-x-circle-fill"></i> Sudah Selesai</span>`;
            } else if (!canStart) {
                btnHtml = `
                    <button class="btn btn-warning-subtle text-dark w-100 mt-3" disabled>
                        LINK UJIAN BELUM DIISI <i class="bi bi-exclamation-circle-fill ms-1"></i>
                    </button>`;
                badgeHtml = `<span class="badge bg-warning text-dark"><i class="bi bi-link-45deg"></i> Menunggu Link</span>`;
            } else {
                const doneInfo = UTIL.getExamDoneInfo(exam.id, exam.classId);
                const modeLabel = exam.formUrl ? tipeText : `${tipeText} • Mode Portal`;
                if (doneInfo) {
                    btnHtml = `
                        <button class="btn btn-success w-100 mt-3 fw-semibold" type="button" disabled style="cursor: not-allowed; opacity: 0.9;">
                            <i class="bi bi-check-circle-fill me-1"></i> SUDAH DIKERJAKAN
                        </button>`;
                    badgeHtml = `<span class="badge bg-success"><i class="bi bi-check-all"></i> Sudah Dikerjakan</span>`;
                } else {
                    btnHtml = `
                        <button class="btn btn-primary w-100 mt-3 btnExam"
                            data-url="${UTIL.escapeHtml(exam.formUrl || "")}"
                            data-test-id="${UTIL.escapeHtml(exam.id || "")}"
                            data-class-id="${UTIL.escapeHtml(exam.classId || "")}"
                            data-class-name="${UTIL.escapeHtml(exam.className || "")}"
                            data-has-questions="${hasNative ? "1" : "0"}"
                            type="button"
                            data-name="${UTIL.escapeHtml((exam.testName || "") + " (" + tipeText + ")")}">
                            MULAI UJIAN (${UTIL.escapeHtml(modeLabel)}) <i class="bi bi-arrow-right-short fs-5"></i>
                        </button>`;
                    badgeHtml = `<span class="badge bg-success"><i class="bi bi-play-circle-fill"></i> Aktif</span>`;
                }
            }

            const isDoneCard = status === "aktif" && canStart && !!UTIL.getExamDoneInfo(exam.id, exam.classId);
            return `
                <div class="exam-card ${isDoneCard ? "exam-card-done" : ""}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <div class="exam-title">${UTIL.escapeHtml(exam.subjectName || "Mata Pelajaran")}</div>
                            <div class="exam-subtitle">${UTIL.escapeHtml(exam.testName || "")}</div>
                        </div>
                        <div class="text-end">
                            <span class="badge-status badge-status-active mb-1 d-inline-block">
                                <i class="bi bi-clock-fill"></i> ${exam.duration ? UTIL.escapeHtml(exam.duration) + " Menit" : "-"}
                            </span>
                            <div class="d-flex gap-1 justify-content-end align-items-center mt-1">
                                <span class="badge text-white" style="${badgeTipeColor}">${UTIL.escapeHtml(tipeText)}</span>
                                ${badgeHtml}
                            </div>
                        </div>
                    </div>
                    <div class="exam-meta">
                        <div class="exam-meta-item"><i class="bi bi-calendar-event"></i> Hari Ini</div>
                        <div class="exam-meta-item"><i class="bi bi-hourglass-split"></i> ${UTIL.escapeHtml(startTime)} s.d ${UTIL.escapeHtml(endTime)}</div>
                    </div>
                    ${btnHtml}
                </div>`;
        }).join("");

        document.querySelectorAll(".btnExam").forEach(btn => {
            UTIL.bindTap(btn, function() {
                const url = this.dataset.url || "";
                const name = this.dataset.name;
                const studentName = UTIL.getStudentName();
                if (!studentName) {
                    const input = document.getElementById("txtStudentName");
                    if (input) {
                        input.classList.add("is-invalid");
                        input.focus();
                    }
                    UI.toast("Nama lengkap harus diisi sebelum mulai ujian.");
                    return;
                }
                EXAM.open({
                    formUrl: url,
                    testId: this.dataset.testId || "",
                    classId: this.dataset.classId || "",
                    className: this.dataset.className || "",
                    hasQuestions: this.dataset.hasQuestions === "1",
                    examName: name
                }, name, studentName);
            });
        });
    },

    loadPortal(forceRefresh = false) {
        const applyPortalData = (data) => {
            UI.applySchoolInfo((data && data.school) || {});
            UI.renderClasses((data && data.classes) || []);
            UTIL.resetPortal();
            UI.show("portalPage");
            try {
                const savedClass = localStorage.getItem("portalSelectedClass") || "";
                const cmb = document.getElementById("cmbClass");
                if (savedClass && cmb && Array.from(cmb.options).some(o => o.value === savedClass)) {
                    cmb.value = savedClass;
                    UI.loadTodayExams(savedClass, forceRefresh);
                }
            } catch (e) {}
        };

        if (!forceRefresh) {
            const cachedPortal = UTIL.getPortalCache("PORTAL_LOAD_CACHE_V1", 180000);
            if (cachedPortal && Array.isArray(cachedPortal.classes)) {
                applyPortalData(cachedPortal);
                return;
            }
        }

        UI.loading(true);
        API.portalLoad(result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            UTIL.setPortalCache("PORTAL_LOAD_CACHE_V1", result.data || {});
            applyPortalData(result.data || {});
        });
    },

    loginPortal() {
        const password = document.getElementById("txtPassword").value.trim();
        if (!password) { UI.toast("PIN Portal harus diisi."); return; }
        UI.loading(true);
        API.loginPortal(password, result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            sessionStorage.setItem("portalLogin", "1");
            sessionStorage.setItem("portalToken", result.data.token);
            try {
                localStorage.setItem("portalLogin", "1");
                localStorage.setItem("portalToken", result.data.token);
            } catch (e) {}
            UI.loadPortal();
        });
    },

    logoutPortal() {
        const token = API.portalToken();
        if (token) API.logoutSession(token);
        ["portalLogin", "portalToken", "studentName", "portalSelectedClass"].forEach(k => {
            sessionStorage.removeItem(k);
            try { localStorage.removeItem(k); } catch (e) {}
        });
        UTIL.clearPortalLocalCaches();
        document.getElementById("txtPassword").value = "";
        const studentName = document.getElementById("txtStudentName");
        if (studentName) {
            studentName.value = "";
            studentName.classList.remove("is-invalid");
        }
        UTIL.resetPortal();
        UI.showInitialPage();
    },

    filterPortalExamsBySubject() {
        const allExams = Array.isArray(UI._portalClassExams) ? UI._portalClassExams : [];
        UI.renderExams(allExams);
    },

    loadTodayExams(classId, forceRefresh = false) {
        if (!classId) {
            try { localStorage.removeItem("portalSelectedClass"); } catch (e) {}
            UTIL.clearExams();
            return;
        }
        try { localStorage.setItem("portalSelectedClass", String(classId)); } catch (e) {}
        const cmbClass = document.getElementById("cmbClass");
        const selectedClassName = (cmbClass && cmbClass.selectedOptions && cmbClass.selectedOptions[0])
            ? cmbClass.selectedOptions[0].textContent.trim()
            : "";

        const applyExamsData = (exams) => {
            UI._portalClassExams = exams;

            const examListTitle = document.getElementById("portalExamListTitle");
            if (examListTitle) {
                examListTitle.textContent = selectedClassName
                    ? `Mapel Aktif Terjadwal — ${selectedClassName}`
                    : "Daftar Ujian Hari Ini";
            }

            const subjectGroup = document.getElementById("portalSubjectGroup");
            const subjectHelper = document.getElementById("portalSubjectHelper");
            if (subjectGroup) {
                const uniqueSubjects = [];
                exams.forEach(ex => {
                    const sid = String(ex.subjectId || "").trim();
                    const sname = String(ex.subjectName || "").trim();
                    if (!sid || !sname) return;
                    if (!uniqueSubjects.some(u => u.id === sid)) {
                        uniqueSubjects.push({ id: sid, name: sname });
                    }
                });

                subjectGroup.classList.remove("d-none");
                if (subjectHelper) {
                    subjectHelper.textContent = uniqueSubjects.length
                        ? `${uniqueSubjects.length} mapel aktif dijadwalkan untuk ${selectedClassName || "kelas ini"}.`
                        : `Belum ada mapel aktif pada jadwal ${selectedClassName || "kelas ini"} hari ini.`;
                }
            }

            UI.filterPortalExamsBySubject();
        };

        if (!forceRefresh) {
            const cachedExams = UTIL.getPortalCache("PORTAL_EXAMS_CACHE_V1_" + classId, 180000);
            if (Array.isArray(cachedExams)) {
                const now = new Date();
                const nowHHMM = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
                const hasNewlyStarted = cachedExams.some(ex => ex.status === "belum" && ex.startTime && nowHHMM >= TIME_UTIL.normalize(ex.startTime));
                if (!hasNewlyStarted) {
                    applyExamsData(cachedExams);
                    return;
                }
            }
        }

        UI.loading(true);
        API.getTodayExams(classId, result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            const exams = Array.isArray(result.data) ? result.data : [];
            UTIL.setPortalCache("PORTAL_EXAMS_CACHE_V1_" + classId, exams);
            applyExamsData(exams);
        });
    }
});

/* ==========================================================
   GURU AUTHENTICATION & LINK FORM
========================================================== */
Object.assign(UI, {
    loginTeacher() {
        const username = document.getElementById("txtTeacherUser").value.trim();
        const password = document.getElementById("txtTeacherPassword").value.trim();
        if (!username || !password) { UI.toast("Username dan Password guru harus diisi."); return; }
        UI.loading(true);
        API.loginTeacher(username, password, result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            sessionStorage.setItem("teacherLogin", "1");
            sessionStorage.setItem("teacherToken", result.data.token);
            sessionStorage.setItem("teacherId", result.data.id);
            sessionStorage.setItem("teacherName", result.data.name);
            UI.show("teacherPage");
            UI.loadTeacherAssignments();
        });
    },

    logoutTeacher() {
        const token = sessionStorage.getItem("teacherToken");
        if (token) API.logoutSession(token);
        sessionStorage.removeItem("teacherLogin");
        sessionStorage.removeItem("teacherToken");
        sessionStorage.removeItem("teacherId");
        sessionStorage.removeItem("teacherName");
        document.getElementById("txtTeacherUser").value = "";
        document.getElementById("txtTeacherPassword").value = "";
        UI.showInitialPage();
    },

    loadTeacherAssignments() {
        const teacherId = sessionStorage.getItem("teacherId");
        const teacherToken = sessionStorage.getItem("teacherToken");
        if (!teacherId || !teacherToken) { UI.show("teacherLoginPage"); return; }
        UI.loading(true);
        API.teacherLoad(teacherId, result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }

            const teacher = result.data.teacher || {};
            const tasks = result.data.tasks || [];
            const assignedTests = result.data.assignedTests || [];
            const apiKeyMode = result.data.apiKeyMode || "TERPUSAT";
            const hasTeacherApiKey = !!result.data.hasTeacherApiKey;
            const teacherApiKeyHash = result.data.teacherApiKeyHash || "";
            const hasCentralApiKey = !!result.data.hasCentralApiKey;

            document.getElementById("teacherWelcome").textContent = `Halo, ${teacher.name || "Guru"}. Kelola link ujian & API Key Gemini akun Anda.`;

            const modeBadge = apiKeyMode === "PER_GURU"
                ? `<span class="badge bg-primary"><i class="bi bi-person-lock me-1"></i>Mode: Masing-masing Guru</span>`
                : `<span class="badge bg-success"><i class="bi bi-building-lock me-1"></i>Mode: Terpusat (Admin)</span>`;

            const keyStatusHtml = hasTeacherApiKey
                ? `<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-shield-lock-fill me-1"></i>Tersimpan &amp; Ter-hash SHA-256</span> ${teacherApiKeyHash ? `<code class="small ms-1">${UTIL.escapeHtml(teacherApiKeyHash.slice(0, 24))}...</code>` : ""}`
                : `<span class="badge bg-warning-subtle text-dark border border-warning-subtle">Belum diisi</span>`;

            let html = `
                <div class="row g-3 mb-4">
                    <div class="col-lg-6">
                        <div class="card border-0 shadow-sm rounded-4 h-100">
                            <div class="card-body p-4">
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                                    <h5 class="fw-bold mb-0"><i class="bi bi-key-fill text-primary me-2"></i>Gemini API Key Akun Guru</h5>
                                    ${modeBadge}
                                </div>
                                <p class="text-secondary small mb-3">
                                    ${apiKeyMode === "PER_GURU"
                                        ? "Admin mengaktifkan mode <strong>Masing-masing Guru</strong>. Silakan isi Gemini API Key pribadi Anda agar dapat membuat soal AI."
                                        : "Admin saat ini mengaktifkan mode <strong>Terpusat</strong> (memakai API Key sekolah). Anda tetap dapat menyimpan API Key pribadi Anda di sini sebagai cadangan."}
                                </p>
                                <div class="mb-2">${keyStatusHtml}</div>
                                <div class="input-group mb-2">
                                    <textarea class="form-control form-control-sm" id="txtTeacherGeminiKey" rows="2" placeholder="Masukkan 1 atau beberapa API Key Gemini (pisahkan dengan Enter atau koma)..." style="font-family:monospace;">${hasTeacherApiKey ? "********" : ""}</textarea>
                                    <button type="button" class="btn btn-primary fw-semibold" id="btnSaveTeacherApiKey">
                                        <i class="bi bi-shield-check me-1"></i> Simpan Key
                                    </button>
                                </div>
                                <div class="form-text small">Bisa isi banyak API Key (1 baris = 1 key). Jika key ke-1 kuotanya habis, otomatis lanjut ke key ke-2 dst. Disimpan terenkripsi di Vault server.</div>
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="card border-0 shadow-sm rounded-4 h-100" style="background: linear-gradient(135deg, #0b2545 0%, #1d4ed8 100%); color: white;">
                            <div class="card-body p-4">
                                <h5 class="fw-bold text-white mb-1"><i class="bi bi-stars text-warning me-2"></i>AI Generator Soal (Guru)</h5>
                                <p class="text-white-50 small mb-3">Buat soal otomatis untuk Bank Soal / Test sesuai mata pelajaran Anda.</p>
                                ${assignedTests.length ? `
                                    <div class="mb-2">
                                        <select class="form-select form-select-sm" id="teacherAiTestSelect">
                                            ${assignedTests.map(t => `<option value="${UTIL.escapeHtml(t.testId)}">${UTIL.escapeHtml(t.testName)} • ${UTIL.escapeHtml(t.subjectName)}${t.kelas ? " • " + UTIL.escapeHtml(t.kelas) : ""}${t.paket ? " • " + UTIL.escapeHtml(t.paket) : ""} (${UTIL.escapeHtml(t.testId)})</option>`).join("")}
                                        </select>
                                    </div>
                                    <div class="row g-2 mb-2">
                                        <div class="col-12 position-relative">
                                            <div class="input-group input-group-sm">
                                                <input type="text" class="form-control form-control-sm" id="teacherAiMateri" placeholder="Ketik topik / cari otomatis dari Google Doc referensi...">
                                                <button type="button" class="btn btn-light fw-semibold" id="btnSearchRefTeacher" title="Cari judul materi dari Google Doc Referensi"><i class="bi bi-journal-text"></i> Cari Doc</button>
                                            </div>
                                            <div id="teacherAiMateriSuggestions" class="list-group shadow position-absolute w-100 d-none text-start" style="z-index:1060; max-height:230px; overflow-y:auto;"></div>
                                        </div>
                                        <div class="col-12">
                                            <textarea class="form-control form-control-sm" id="teacherAiDetailTeks" rows="2" placeholder="Opsional: Tempel detail sub-tema, tujuan pembelajaran, atau teks bacaan referensi..."></textarea>
                                        </div>
                                        <div class="col-12">
                                            <label class="text-white-50 small d-block mb-1">Tipe Soal <span class="opacity-75">(Centang yang diinginkan)</span></label>
                                            <div class="d-flex flex-wrap gap-2 p-2 rounded-2" style="background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2);">
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiTipe" type="checkbox" value="Pilihan Ganda" id="chkTPG" checked><label class="form-check-label text-white small" for="chkTPG">PG</label></div>
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiTipe" type="checkbox" value="Pilihan Ganda Kompleks" id="chkTPGK" checked><label class="form-check-label text-white small" for="chkTPGK">PG Kompleks</label></div>
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiTipe" type="checkbox" value="Benar/Salah" id="chkTBS" checked><label class="form-check-label text-white small" for="chkTBS">Benar/Salah</label></div>
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiTipe" type="checkbox" value="Menjodohkan" id="chkTJodoh" checked><label class="form-check-label text-white small" for="chkTJodoh">Menjodohkan</label></div>
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiTipe" type="checkbox" value="Esai" id="chkTEsai" checked><label class="form-check-label text-white small" for="chkTEsai">Esai</label></div>
                                            </div>
                                        </div>
                                        <div class="col-8">
                                            <label class="text-white-50 small d-block mb-1">Level Soal <span class="opacity-75">(Centang yang dipadukan)</span></label>
                                            <div class="d-flex flex-wrap gap-2 p-2 rounded-2" style="background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2);">
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiLevel" type="checkbox" value="Ringan" id="chkTLvlRingan" checked><label class="form-check-label text-white small" for="chkTLvlRingan">Ringan</label></div>
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiLevel" type="checkbox" value="Mudah" id="chkTLvlMudah" checked><label class="form-check-label text-white small" for="chkTLvlMudah">Mudah</label></div>
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiLevel" type="checkbox" value="Sedang" id="chkTLvlSedang" checked><label class="form-check-label text-white small" for="chkTLvlSedang">Sedang</label></div>
                                                <div class="form-check form-check-inline m-0"><input class="form-check-input chkTeacherAiLevel" type="checkbox" value="Sulit" id="chkTLvlSulit" checked><label class="form-check-label text-white small" for="chkTLvlSulit">Sulit</label></div>
                                            </div>
                                        </div>
                                        <div class="col-4">
                                            <label class="text-white-50 small d-block mb-1">Jumlah</label>
                                            <input type="number" class="form-control form-control-sm" id="teacherAiJumlah" value="25" min="1" max="30" title="Jumlah Soal" placeholder="Jumlah">
                                            <div class="d-flex gap-1 mt-1">
                                                <button type="button" class="btn btn-outline-light btn-xs py-0 px-2 small fw-semibold ai-qty-preset" data-target="teacherAiJumlah" data-val="20">20</button>
                                                <button type="button" class="btn btn-light text-dark btn-xs py-0 px-2 small fw-semibold ai-qty-preset" data-target="teacherAiJumlah" data-val="25">25</button>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="form-check form-switch mt-2">
                                        <input class="form-check-input" type="checkbox" role="switch" id="teacherAiAutoImage" checked>
                                        <label class="form-check-label text-white small" for="teacherAiAutoImage">Otomatis buat gambar AI (disimpan ke folder <code>Gambar Soal</code> bila soal perlu gambar)</label>
                                    </div>
                                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2">
                                        <small class="text-white-50">${apiKeyMode === "PER_GURU" ? (hasTeacherApiKey ? "Siap (Key Guru)" : "Isi API Key Guru dulu") : (hasCentralApiKey ? "Siap (Key Terpusat)" : "Key Pusat belum diisi")}</small>
                                        <div class="d-flex gap-2">
                                            <button type="button" class="btn btn-outline-light btn-sm fw-semibold" id="btnTeacherPreviewQ">
                                                <i class="bi bi-eye me-1"></i> Lihat Soal
                                            </button>
                                            <button type="button" class="btn btn-warning btn-sm fw-bold text-dark" id="btnTeacherRunAI">
                                                <i class="bi bi-stars me-1"></i> Generate Soal
                                            </button>
                                        </div>
                                    </div>
                                    <div id="teacherAiStatus" class="mt-2 small"></div>
                                ` : `<div class="alert alert-light text-dark small mb-0">Belum ada Bank Soal / Test aktif untuk mapel Anda. Hubungi Admin untuk membuat ID Test terlebih dahulu.</div>`}
                            </div>
                        </div>
                    </div>
                </div>`;

            if (!tasks.length) {
                html += `
                    <div class="alert alert-info border-0 shadow-sm">
                        Belum ada jadwal yang cocok dengan mapel dan kelas yang ditugaskan.
                    </div>`;
            } else {
                const sortedTasks = tasks.slice().sort((a, b) => {
                    const aHas = !!String(a.scheduleFormUrl || a.formUrl || "").trim();
                    const bHas = !!String(b.scheduleFormUrl || b.formUrl || "").trim();
                    if (aHas !== bHas) return aHas ? 1 : -1;
                    return 0;
                });
                html += `<div class="row g-3">`;
            sortedTasks.forEach((item, index) => {
                const inputId = `teacherFormLink_${index}`;
                const locked = item.locked;
                const linkValue = UTIL.escapeHtml(item.scheduleFormUrl || item.formUrl || "");
                html += `
                    <div class="col-lg-6">
                        <div class="card border-0 shadow-sm rounded-4 h-100">
                            <div class="card-body p-4">
                                <div class="d-flex justify-content-between gap-2 align-items-start mb-3">
                                    <div>
                                        <h5 class="fw-bold mb-1">${UTIL.escapeHtml(item.subjectName)}</h5>
                                        <div class="text-secondary">${UTIL.escapeHtml(item.testName)}</div>
                                    </div>
                                    <span class="badge ${locked ? 'bg-danger' : 'bg-success'}">${locked ? 'Terkunci' : 'Terbuka'}</span>
                                </div>
                                <div class="d-flex flex-wrap gap-2 mb-3">
                                    <span class="badge bg-light text-dark border"><i class="bi bi-door-open"></i> ${UTIL.escapeHtml(item.className)}</span>
                                    <span class="badge bg-light text-dark border"><i class="bi bi-calendar3"></i> ${UTIL.escapeHtml(item.date)}</span>
                                    <span class="badge bg-light text-dark border"><i class="bi bi-clock"></i> ${UTIL.escapeHtml(item.startTime)} - ${UTIL.escapeHtml(item.endTime)}</span>
                                    <span class="badge bg-light text-dark border">${UTIL.escapeHtml(item.type)}</span>
                                </div>
                                <label class="form-label fw-semibold">Link Ujian Siswa</label>
                                <input id="${inputId}" type="url" class="form-control" value="${linkValue}" placeholder="https:&#47;&#47;docs.google.com/forms/d/e/.../viewform" ${locked ? "disabled" : ""}>
                                ${locked ? `<div class="form-text text-danger">Link sudah dikunci setelah disimpan. Admin dapat membuka ulang jika perlu.</div>` : `<div class="form-text">Gunakan link Responden (<code>/viewform</code>, hindari <code>/edit</code>) &amp; nonaktifkan "Batasi 1 tanggapan" agar terbuka lancar di aplikasi. Setelah disimpan, link terkunci otomatis.</div>`}
                                <div class="d-flex justify-content-between align-items-center mt-3">
                                    <small class="text-secondary">${item.filledBy ? `Diisi oleh ${UTIL.escapeHtml(item.filledBy)} ${UTIL.escapeHtml(item.filledAt || "")}` : "Belum dikunci oleh guru"}</small>
                                    <button type="button" class="btn btn-primary btnSaveTeacherLink" data-schedule-id="${UTIL.escapeHtml(item.scheduleId)}" data-input-id="${inputId}" ${locked ? "disabled" : ""}>
                                        <i class="bi bi-save"></i> Simpan
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>`;
            });
                html += `</div>`;
            }
            document.getElementById("teacherContent").innerHTML = html;

            const toggleTKeyBtn = document.getElementById("btnToggleTeacherApiKey");
            if (toggleTKeyBtn) {
                toggleTKeyBtn.onclick = () => {
                    const inp = document.getElementById("txtTeacherGeminiKey");
                    if (!inp) return;
                    const show = inp.type === "password";
                    inp.type = show ? "text" : "password";
                    toggleTKeyBtn.innerHTML = show ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
                };
            }

            const saveKeyBtn = document.getElementById("btnSaveTeacherApiKey");
            if (saveKeyBtn) {
                saveKeyBtn.onclick = () => {
                    const keyVal = document.getElementById("txtTeacherGeminiKey").value.trim();
                    UI.loading(true);
                    API.saveTeacherApiKey(keyVal, res => {
                        UI.loading(false);
                        UI.toast(res.message);
                        if (res.success) UI.loadTeacherAssignments();
                    });
                };
            }

            const teacherPreviewBtn = document.getElementById("btnTeacherPreviewQ");
            if (teacherPreviewBtn) {
                teacherPreviewBtn.onclick = () => {
                    const sel = document.getElementById("teacherAiTestSelect");
                    const testId = sel ? sel.value : "";
                    const testName = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : testId;
                    if (!testId) { UI.toast("Pilih Test terlebih dahulu."); return; }
                    UI.loadTeacherQuestionsPreview(testId, testName);
                };
            }

            UI.bindMaterialRefAutocomplete({
                inputId: "teacherAiMateri",
                detailId: "teacherAiDetailTeks",
                testSelectId: "teacherAiTestSelect",
                btnId: "btnSearchRefTeacher",
                dropdownId: "teacherAiMateriSuggestions",
                isTeacher: true
            });

            const teacherAiBtn = document.getElementById("btnTeacherRunAI");
            if (teacherAiBtn) {
                teacherAiBtn.onclick = () => {
                    const sel = document.getElementById("teacherAiTestSelect");
                    const testId = sel ? sel.value : "";
                    const testLabel = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : testId;
                    const materi = document.getElementById("teacherAiMateri").value.trim();
                    const detailTeks = document.getElementById("teacherAiDetailTeks") ? document.getElementById("teacherAiDetailTeks").value.trim() : "";
                    const selectedLevels = [];
                    document.querySelectorAll(".chkTeacherAiLevel:checked").forEach(cb => selectedLevels.push(cb.value));
                    if (selectedLevels.length === 0) { UI.toast("Pilih minimal 1 level kesulitan soal dengan mencentang kotaknya."); return; }
                    const levelSoal = selectedLevels.length === 4 ? "Campuran" : selectedLevels.join(", ");
                    const jumlah = document.getElementById("teacherAiJumlah").value;
                    const autoImages = document.getElementById("teacherAiAutoImage") ? document.getElementById("teacherAiAutoImage").checked : true;
                    if (!testId || !materi) { UI.toast("Pilih Test dan isi Materi soal."); return; }
                    UI._testMateriHints = UI._testMateriHints || {};
                    UI._testMateriHints[testId] = materi;
                    const selectedTypes = [];
                    document.querySelectorAll(".chkTeacherAiTipe:checked").forEach(cb => selectedTypes.push(cb.value));
                    if (!selectedTypes.length) { UI.toast("Centang minimal 1 tipe soal."); return; }
                    const tipeStr = selectedTypes.length === 5 ? "Campuran / Variasi" : selectedTypes.join(", ");
                    const statusEl = document.getElementById("teacherAiStatus");
                    const runBtn = document.getElementById("btnTeacherRunAI");
                    if (runBtn) runBtn.disabled = true;
                    statusEl.innerHTML = '<span class="text-warning"><i class="bi bi-hourglass-split me-1"></i>Menghasilkan soal level ' + UTIL.escapeHtml(levelSoal) + (autoImages ? ' + gambar AI bila perlu' : '') + ' via Gemini AI...</span>';
                    API.teacherGenerateQuestionsAI(testId, materi, jumlah, tipeStr, detailTeks, levelSoal, autoImages, res => {
                        if (runBtn) runBtn.disabled = false;
                        if (!res.success) {
                            statusEl.innerHTML = '<div class="alert alert-danger py-1 px-2 mb-0">' + UTIL.escapeHtml(res.message) + '</div>';
                            return;
                        }
                        const showTeacherDone = (extraCnt) => {
                            const totalImg = Number((res.data && res.data.directImageCount) || 0) + (extraCnt || 0);
                            const imgNote = totalImg ? ` (${totalImg} gambar soal tersimpan di folder Gambar Soal)` : "";
                            statusEl.innerHTML = `<div class="alert alert-success py-1 px-2 mb-0 d-flex flex-wrap justify-content-between align-items-center gap-2"><span><i class="bi bi-check-circle-fill me-1"></i>${UTIL.escapeHtml(res.message + imgNote)}</span><button type="button" id="btnTeacherOpenAfterAI" class="btn btn-sm btn-warning fw-bold text-dark py-0 px-2">Lihat &amp; Edit Soal</button></div>`;
                            const openBtn = document.getElementById("btnTeacherOpenAfterAI");
                            if (openBtn) openBtn.onclick = () => UI.loadTeacherQuestionsPreview(testId, testLabel);
                            UI.toast(res.message + imgNote);
                            UI.loadTeacherQuestionsPreview(testId, testLabel);
                        };
                        const pending = (res.data && res.data.pendingImages) || [];
                        const remainingTasks = (res.data && res.data.remainingImageTasks) || [];
                        if (pending.length || remainingTasks.length) {
                            UTIL.processAllAiImages({
                                pendingImages: pending,
                                remainingTasks: remainingTasks,
                                isTeacher: true,
                                onProgress: (cur, tot) => {
                                    statusEl.innerHTML = `<span class="text-info"><i class="bi bi-images me-1"></i>Membuat &amp; menyimpan gambar soal otomatis (${cur}/${tot}) ke folder Gambar Soal...</span>`;
                                },
                                onDone: savedCnt => showTeacherDone(savedCnt)
                            });
                            return;
                        }
                        showTeacherDone(0);
                    });
                };
            }

            document.querySelectorAll(".btnSaveTeacherLink").forEach(btn => {
                btn.onclick = function() {
                    const scheduleId = this.dataset.scheduleId;
                    const input = document.getElementById(this.dataset.inputId);
                    const url = input ? input.value.trim() : "";
                    if (!url) { UI.toast("Link ujian siswa harus diisi."); return; }
                    UI.showConfirm({
                        title: "Simpan & Kunci Link Ujian",
                        message: "Simpan link ujian dan kunci agar tidak bisa diubah lagi oleh guru?",
                        confirmText: "Simpan & Kunci"
                    }, () => {
                        UI.loading(true);
                        API.saveTeacherFormLink(teacherId, scheduleId, url, res => {
                            UI.loading(false);
                            UI.toast(res.message);
                            if (res.success) UI.loadTeacherAssignments();
                        });
                    });
                };
            });
        });
    },

    loadTeacherQuestionsPreview(testId, testName) {
        document.getElementById("reviewModalTitle").innerHTML = `<i class="bi bi-eye-fill text-warning me-2"></i>Kelola &amp; Pratinjau Soal Guru: ${UTIL.escapeHtml(testName || testId)}`;
        document.getElementById("reviewModalSubTitle").textContent = `ID Test: ${testId} • Periksa, edit teks/gambar, regenerate, atau hapus soal pada sheet SOAL`;
        document.getElementById("reviewModalBody").innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat daftar soal...</div>
            </div>`;
        const reviewModal = bootstrap.Modal.getOrCreateInstance(document.getElementById("reviewModal"));
        reviewModal.show();

        API.teacherGetQuestions(testId, result => {
            if (!result || !result.success) {
                document.getElementById("reviewModalBody").innerHTML = `<div class="alert alert-danger">${UTIL.escapeHtml((result && result.message) || "Gagal memuat soal.")}</div>`;
                return;
            }
            const questions = result.data || [];
            if (!questions.length) {
                document.getElementById("reviewModalBody").innerHTML = `
                    <div class="alert alert-warning text-center py-4 mb-0">
                        Belum ada soal untuk Test ID <strong>"${UTIL.escapeHtml(testId)}"</strong> di sheet SOAL.
                    </div>`;
                return;
            }
            const missingVisualQs = questions.filter(q => {
                if (String(q.gambar || "").trim()) return false;
                const txt = String(q.pertanyaan || "");
                return /\b(gambar|ilustrasi|diagram|grafik|kurva|peta|denah|bagan|skema|foto|poster|infografis|kartun|komik|rambu|simbol|struktur|anatomi|rangkaian|siklus|bangun datar|bangun ruang|segitiga|lingkaran|kubus|balok|picture|image|photo|illustration|chart|graph|map|figure|notice|sign|caption|look at|observe|study|perhatikan|amati)\b/i.test(txt);
            });
            let html = `<div class="mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2"><span class="fw-bold"><i class="bi bi-list-check text-primary me-1"></i>Total ${questions.length} Butir Soal</span><div class="d-flex flex-wrap gap-2 align-items-center">${missingVisualQs.length ? `<button type="button" id="btnTeacherAutoFillImgs" class="btn btn-sm btn-primary fw-semibold"><i class="bi bi-images me-1"></i>Lengkapi ${missingVisualQs.length} Gambar Hilang</button>` : ""}<button type="button" id="btnTeacherTrimQ" class="btn btn-sm btn-outline-danger fw-semibold"><i class="bi bi-scissors me-1"></i>Batasi / Pangkas Soal</button><span class="badge bg-info text-dark">Mode Kelola Soal Guru</span></div></div><div class="table-responsive"><table class="table table-hover align-middle border"><thead class="table-light"><tr><th width="50">No</th><th>Pertanyaan</th><th width="130">Tipe</th><th>Kunci</th><th width="65">Poin</th><th width="150" class="text-center">Aksi</th></tr></thead><tbody>`;
            questions.forEach((q, i) => {
                let opts = "";
                if (["Pilihan Ganda", "Pilihan Ganda Kompleks"].includes(q.tipe)) {
                    opts = `<div class="small text-secondary mt-1">A: ${UTIL.escapeHtml(q.opsiA || "-")} | B: ${UTIL.escapeHtml(q.opsiB || "-")} | C: ${UTIL.escapeHtml(q.opsiC || "-")} | D: ${UTIL.escapeHtml(q.opsiD || "-")}</div>`;
                } else if (q.tipe === "Menjodohkan") {
                    opts = `<div class="small text-secondary mt-1"><strong>Format Kisi:</strong> ${UTIL.escapeHtml((q.pertanyaan || "").split("|").slice(1).join(" | "))}</div>`;
                }
                const imgBadge = q.gambar ? `<div class="mt-2"><img src="${UTIL.escapeHtml(UI.normalizeLogoUrl(q.gambar) || q.gambar)}" alt="Gambar Soal" style="max-height:70px; max-width:140px; object-fit:contain; border-radius:6px; border:1px solid #cbd5e1;" onerror="this.style.display='none'"> <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle ms-1"><i class="bi bi-image"></i> Ada Gambar</span></div>` : "";
                const metaInfo = (q.indikator || q.levelKognitif) ? `<div class="mt-1 small text-muted">${q.levelKognitif ? `<span class="badge bg-light text-dark border me-1">${UTIL.escapeHtml(q.levelKognitif)}</span>` : ""}${q.indikator ? UTIL.escapeHtml(q.indikator) : ""}</div>` : "";
                html += `<tr><td class="fw-bold text-center">${i + 1}</td><td><div class="fw-semibold">${UTIL.escapeHtml((q.pertanyaan || "").split("|")[0])}</div>${imgBadge}${opts}${metaInfo}</td><td><span class="badge bg-secondary">${UTIL.escapeHtml(q.tipe)}</span></td><td><code class="fw-bold text-success">${UTIL.escapeHtml(q.kunci)}</code></td><td>${Number(q.poin || 10)}</td><td class="text-center"><div class="btn-group btn-group-sm"><button class="btn btn-outline-warning text-dark btnTeacherEditQ" data-row="${q.rowIndex}" title="Edit Soal &amp; Gambar"><i class="bi bi-pencil-square"></i> Edit / Gambar</button><button class="btn btn-outline-primary btnTeacherRegenQ" data-row="${q.rowIndex}" data-type="${UTIL.escapeHtml(q.tipe)}" data-level="${UTIL.escapeHtml(q.levelKognitif || "Campuran")}" title="Ganti Soal via AI"><i class="bi bi-arrow-clockwise"></i></button><button class="btn btn-outline-danger btnTeacherDelQ" data-row="${q.rowIndex}" title="Hapus Soal"><i class="bi bi-trash"></i></button></div></td></tr>`;
            });
            html += `</tbody></table></div>`;
            const reviewBody = document.getElementById("reviewModalBody");
            reviewBody.innerHTML = html;

            const tAutoImgBtn = document.getElementById("btnTeacherAutoFillImgs");
            if (tAutoImgBtn) {
                tAutoImgBtn.onclick = () => {
                    const tasks = missingVisualQs.map(q => ({
                        testId: testId,
                        rowIndex: q.rowIndex,
                        promptText: String(q.pertanyaan || "").slice(0, 260)
                    }));
                    tAutoImgBtn.disabled = true;
                    UTIL.processAllAiImages({
                        pendingImages: [],
                        remainingTasks: tasks,
                        isTeacher: true,
                        onProgress: (cur, tot) => {
                            tAutoImgBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Membuat Gambar (${cur}/${tot})...`;
                        },
                        onDone: (savedCnt, info) => {
                            if (savedCnt > 0) {
                                UI.toast(`${savedCnt} gambar soal berhasil dibuat & disimpan.`);
                            } else if (info && info.lastError) {
                                UI.toast(`Gagal membuat gambar: ${info.lastError}`);
                            } else {
                                UI.toast("0 gambar soal berhasil dibuat.");
                            }
                            UI.loadTeacherQuestionsPreview(testId, testName);
                        }
                    });
                };
            }

            const tTrimBtn = document.getElementById("btnTeacherTrimQ");
            if (tTrimBtn) {
                tTrimBtn.onclick = () => {
                    UI.showPrompt({
                        title: "Batasi / Pangkas Jumlah Soal",
                        label: `Saat ini ada ${questions.length} soal. Sisakan berapa soal yang aktif? (Kelebihannya akan dihapus):`,
                        value: String(Math.min(25, questions.length)),
                        placeholder: "Contoh: 25",
                        errorText: "Masukkan angka jumlah soal yang valid."
                    }, val => {
                        const keep = parseInt(val, 10);
                        if (isNaN(keep) || keep < 0) { UI.toast("Jumlah soal harus berupa angka >= 0."); return; }
                        UI.loading(true);
                        API.teacherTrimTestQuestions(testId, keep, res => {
                            UI.loading(false);
                            UI.toast((res && res.message) || "Selesai memangkas soal.");
                            if (res && res.success) UI.loadTeacherQuestionsPreview(testId, testName);
                        });
                    });
                };
            }

            reviewBody.querySelectorAll(".btnTeacherEditQ").forEach(btn => {
                btn.onclick = function() {
                    const row = this.dataset.row;
                    const qObj = questions.find(item => String(item.rowIndex) === String(row));
                    if (qObj) UI.openEditQuestionModal(qObj, testId, testName, { isTeacher: true });
                };
            });

            reviewBody.querySelectorAll(".btnTeacherRegenQ").forEach(btn => {
                btn.onclick = function() {
                    const rowIndex = this.dataset.row;
                    const tipe = this.dataset.type;
                    const levelKognitif = this.dataset.level || "Campuran";
                    const materiHint = (UI._testMateriHints && UI._testMateriHints[testId]) || testName || "";
                    UI.showConfirm({
                        title: "Regenerate Soal via AI",
                        message: `Ganti nomor ini? AI Gemini akan membuatkan 1 soal baru tipe "${tipe}" sesuai Mapel & Tema ujian ini.`,
                        confirmText: "Ganti Soal"
                    }, () => {
                        UI.loading(true);
                        API.teacherRegenerateSingleQuestion(rowIndex, testId, materiHint, tipe, "", levelKognitif, res => {
                            UI.loading(false);
                            UI.toast(res.message);
                            if (res.success) UI.loadTeacherQuestionsPreview(testId, testName);
                        });
                    });
                };
            });

            reviewBody.querySelectorAll(".btnTeacherDelQ").forEach(btn => {
                btn.onclick = function() {
                    const rowIndex = this.dataset.row;
                    UI.showConfirm({
                        title: "Hapus Butir Soal",
                        message: "Hapus soal ini dari sheet SOAL?",
                        confirmText: "Hapus Soal",
                        variant: "danger"
                    }, () => {
                        UI.loading(true);
                        API.teacherDeleteQuestion(testId, rowIndex, res => {
                            UI.loading(false);
                            UI.toast(res.message);
                            if (res.success) UI.loadTeacherQuestionsPreview(testId, testName);
                        });
                    });
                };
            });
        });
    }
});

/* ==========================================================
   ADMIN AUTHENTICATION
========================================================== */
Object.assign(UI, {
    loginAdmin() {
        const username = document.getElementById("txtAdminUser").value.trim();
        const password = document.getElementById("txtAdminPassword").value.trim();
        if (!username || !password) { UI.toast("Username dan Password harus diisi."); return; }
        UI.loading(true);
        API.loginAdmin(username, password, result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            sessionStorage.setItem("adminLogin", "1");
            sessionStorage.setItem("adminToken", result.data.token);
            UI.show("adminPage");
            UI.loadDashboard();
        });
    },

    logoutAdmin() {
        const token = sessionStorage.getItem("adminToken");
        if (token) API.logoutSession(token);
        sessionStorage.removeItem("adminLogin");
        sessionStorage.removeItem("adminToken");
        document.getElementById("txtAdminUser").value = "";
        document.getElementById("txtAdminPassword").value = "";
        UI.showInitialPage();
    },

    loadDashboard() {
        UI.loading(true);
        UI.setActiveMenu("menuDashboard");
        API.dashboard(result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }

            const updatedAt = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
            document.getElementById("pageTitle").textContent = "Dashboard";
            document.getElementById("adminContent").innerHTML = `
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="small text-muted">Ringkasan cepat sistem ujian • Diperbarui ${UTIL.escapeHtml(updatedAt)}</div>
                    <button type="button" id="btnRefreshDashboard" class="btn btn-sm btn-outline-primary"><i class="bi bi-arrow-clockwise"></i> Refresh</button>
                </div>

                <div class="row g-3 mb-4">
                    <div class="col-xl-3 col-md-6 col-sm-6">
                        <div class="dashboard-card bg-blue shadow-sm">
                            <div class="small opacity-75">Total Kelas</div>
                            <div class="dashboard-number">${result.data.classes}</div>
                        </div>
                    </div>
                    <div class="col-xl-3 col-md-6 col-sm-6">
                        <div class="dashboard-card bg-green shadow-sm">
                            <div class="small opacity-75">Mata Pelajaran</div>
                            <div class="dashboard-number">${result.data.subjects}</div>
                        </div>
                    </div>
                    <div class="col-xl-3 col-md-6 col-sm-6">
                        <div class="dashboard-card bg-orange shadow-sm">
                            <div class="small opacity-75">Test Soal</div>
                            <div class="dashboard-number">${result.data.tests}</div>
                        </div>
                    </div>
                    <div class="col-xl-3 col-md-6 col-sm-6">
                        <div class="dashboard-card bg-red shadow-sm">
                            <div class="small opacity-75">Jadwal Ujian</div>
                            <div class="dashboard-number">${result.data.schedules}</div>
                        </div>
                    </div>
                </div>

                <div class="row g-3 mb-4">
                    <div class="col-md-6">
                        <div class="card border-0 shadow-sm rounded-4" style="background: linear-gradient(135deg, #0284c7, #1d4ed8); color: white;">
                            <div class="card-body p-4 d-flex align-items-center justify-content-between">
                                <div>
                                    <h6 class="fw-bold mb-1 opacity-75 text-white">Ujian Aktif Saat Ini</h6>
                                    <h2 class="fw-bold mb-0 text-white">${result.data.totalActive} Kelas</h2>
                                </div>
                                <i class="bi bi-play-circle-fill fs-1 opacity-50"></i>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="card border-0 shadow-sm rounded-4" style="background: linear-gradient(135deg, #0ea5e9, #0284c7); color: white;">
                            <div class="card-body p-4 d-flex align-items-center justify-content-between">
                                <div>
                                    <h6 class="fw-bold mb-1 opacity-75 text-white">Total Ujian Akan Dilakukan</h6>
                                    <h2 class="fw-bold mb-0 text-white">${result.data.totalScheduled} Ujian</h2>
                                </div>
                                <i class="bi bi-calendar-check-fill fs-1 opacity-50"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row g-3">
                    <div class="col-md-6">
                        <div class="card border-0 shadow-sm rounded-4 h-100">
                            <div class="card-body p-4 d-flex flex-column justify-content-between">
                                <div>
                                    <h6 class="fw-bold text-dark mb-1"><i class="bi bi-activity text-danger me-2"></i>Monitoring Jadwal Kelas</h6>
                                    <p class="text-muted small mb-3">Pantau jadwal ujian yang sedang berlangsung, belum mulai, maupun selesai per kelas.</p>
                                </div>
                                <div>
                                    <button type="button" id="btnShortcutMonitorSched" class="btn btn-sm btn-primary fw-semibold">
                                        <i class="bi bi-box-arrow-in-right me-1"></i>Buka Monitoring Jadwal
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <div class="card border-0 shadow-sm rounded-4 h-100">
                            <div class="card-body p-4 d-flex flex-column justify-content-between">
                                <div>
                                    <h6 class="fw-bold text-dark mb-1"><i class="bi bi-layers text-primary me-2"></i>Monitor Kelas &amp; Mapel yang Sudah Ada Soal</h6>
                                    <p class="text-muted small mb-3">Cek kesiapan bank soal per kelas &amp; mapel, jumlah butir soal, status Google Form, dan pembersihan soal sisa.</p>
                                </div>
                                <div>
                                    <button type="button" id="btnShortcutMonitorQ" class="btn btn-sm btn-outline-primary fw-semibold">
                                        <i class="bi bi-box-arrow-in-right me-1"></i>Buka Monitor Bank Soal
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;

            const refDashBtn = document.getElementById("btnRefreshDashboard");
            if (refDashBtn) refDashBtn.onclick = () => { API.clearMem(["dashboard"]); UI.loadDashboard(); };
            const scSched = document.getElementById("btnShortcutMonitorSched");
            if (scSched) scSched.onclick = () => UI.loadScheduleMonitor();
            const scQ = document.getElementById("btnShortcutMonitorQ");
            if (scQ) scQ.onclick = () => UI.loadQuestionMonitor();
        });
    },

    loadScheduleMonitor() {
        UI.loading(true);
        UI.setActiveMenu("menuMonitorSchedules");
        document.getElementById("pageTitle").textContent = "Monitoring Jadwal Kelas";
        API.getScheduleMonitor(result => {
            UI.loading(false);
            if (!result || !result.success) { UI.toast((result && result.message) || "Gagal memuat monitoring jadwal."); return; }
            const items = result.data.monitorList || [];
            const updatedAt = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

            let listHtml = "";
            if (!items.length) {
                listHtml = `<tr><td colspan="6" class="text-center py-4 text-secondary"><i class="bi bi-info-circle me-1"></i> Tidak ada jadwal ujian aktif atau akan datang.</td></tr>`;
            } else {
                items.forEach(item => {
                    let statusBadge = "";
                    if (item.status === "Aktif") {
                        statusBadge = `<span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2"><i class="bi bi-play-circle-fill me-1"></i> Sedang Berlangsung</span>`;
                    } else if (item.status === "Belum Mulai") {
                        statusBadge = `<span class="badge bg-warning-subtle text-dark border border-warning-subtle px-3 py-2"><i class="bi bi-hourglass-split me-1"></i> Belum Mulai</span>`;
                    } else {
                        statusBadge = `<span class="badge bg-secondary-subtle text-secondary border border-secondary px-3 py-2"><i class="bi bi-check-circle-fill me-1"></i> Selesai</span>`;
                    }
                    const tipeBadge = item.type === "Susulan"
                        ? `<span class="badge" style="background-color: #6b21a8; color: #fff;"><i class="bi bi-clock-history"></i> Susulan</span>`
                        : `<span class="badge bg-secondary text-white">Utama</span>`;

                    listHtml += `<tr data-status="${UTIL.escapeHtml(item.status)}">
                        <td class="fw-bold">${UTIL.escapeHtml(item.className)}</td>
                        <td>${UTIL.escapeHtml(item.testName)}</td>
                        <td><code>${UTIL.escapeHtml(item.date)}</code></td>
                        <td><code>${UTIL.escapeHtml(item.time)}</code></td>
                        <td>${tipeBadge}</td>
                        <td>${statusBadge}</td>
                    </tr>`;
                });
            }

            document.getElementById("adminContent").innerHTML = `
                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-body p-4">
                        <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                            <div>
                                <h5 class="fw-bold m-0 text-dark"><i class="bi bi-activity text-danger me-2"></i>Monitoring Jadwal Kelas</h5>
                                <div class="small text-muted mt-1">
                                    Aktif sekarang: <strong class="text-success">${result.data.totalActive || 0} kelas</strong> &bull;
                                    Akan/sedang berjalan: <strong class="text-primary">${result.data.totalScheduled || 0} ujian</strong> &bull;
                                    Diperbarui ${UTIL.escapeHtml(updatedAt)}
                                </div>
                            </div>
                            <div class="d-flex flex-wrap align-items-center gap-2">
                                <input type="search" id="searchSchedMonitor" class="form-control form-control-sm" style="width:190px;" placeholder="Cari kelas / test...">
                                <select id="filterSchedMonitorStatus" class="form-select form-select-sm" style="width:165px;">
                                    <option value="all">Semua Status</option>
                                    <option value="Aktif">Sedang Berlangsung</option>
                                    <option value="Belum Mulai">Belum Mulai</option>
                                    <option value="Selesai">Selesai</option>
                                </select>
                                <button type="button" id="btnRefreshSchedMonitor" class="btn btn-sm btn-outline-primary"><i class="bi bi-arrow-clockwise"></i> Refresh</button>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle">
                                <thead class="table-light">
                                    <tr>
                                        <th>Kelas</th>
                                        <th>Nama Test / Ujian</th>
                                        <th>Tanggal Ujian</th>
                                        <th>Jam Pelaksanaan</th>
                                        <th>Tipe</th>
                                        <th>Status Monitoring</th>
                                    </tr>
                                </thead>
                                <tbody id="tbodySchedMonitor">${listHtml}</tbody>
                            </table>
                        </div>
                    </div>
                </div>`;

            const applySchedFilter = () => {
                const q = (document.getElementById("searchSchedMonitor")?.value || "").trim().toLowerCase();
                const st = document.getElementById("filterSchedMonitorStatus")?.value || "all";
                document.querySelectorAll("#tbodySchedMonitor tr").forEach(tr => {
                    const rowSt = tr.getAttribute("data-status");
                    if (rowSt === null) return;
                    const textOk = !q || tr.textContent.toLowerCase().includes(q);
                    const stOk = st === "all" || rowSt === st;
                    tr.style.display = textOk && stOk ? "" : "none";
                });
            };
            document.getElementById("searchSchedMonitor")?.addEventListener("input", applySchedFilter);
            document.getElementById("filterSchedMonitorStatus")?.addEventListener("change", applySchedFilter);
            document.getElementById("btnRefreshSchedMonitor").onclick = () => {
                API.clearMem(["scheduleMonitor", "dashboard"]);
                UI.loadScheduleMonitor();
            };
        });
    },

    loadQuestionMonitor() {
        UI.loading(true);
        UI.setActiveMenu("menuMonitorQuestions");
        document.getElementById("pageTitle").textContent = "Monitor Kelas & Mapel Bank Soal";
        API.getQuestionMonitor(result => {
            UI.loading(false);
            if (!result || !result.success) { UI.toast((result && result.message) || "Gagal memuat monitor bank soal."); return; }

            const classQMonitor = result.data.classQuestionMonitor || [];
            const testQMonitor = result.data.testQuestionMonitor || [];
            const totalQuestions = Number(result.data.totalQuestions || 0);
            const classesReadyCount = Number(result.data.classesWithQuestionsCount || 0);
            const testsReadyCount = Number(result.data.testsWithQuestionsCount || 0);

            let classMonitorRows = "";
            if (!classQMonitor.length) {
                classMonitorRows = `<tr><td colspan="4" class="text-center py-4 text-secondary">Belum ada data kelas maupun bank soal yang terdaftar.</td></tr>`;
            } else {
                classQMonitor.forEach(cItem => {
                    const readyHtml = cItem.readyTests.length
                        ? cItem.readyTests.map(t => `
                            <button type="button" class="btn btn-xs btn-outline-success me-1 mb-1 btnDashReviewQ" data-id="${UTIL.escapeHtml(t.testId)}" data-name="${UTIL.escapeHtml(t.testName)}" title="Klik untuk melihat/review soal">
                                <i class="bi bi-check-circle-fill me-1"></i><strong>${UTIL.escapeHtml(t.subjectName)}</strong> (${UTIL.escapeHtml(t.testName)}) &bull; <span class="fw-bold">${t.questionCount} soal</span>${t.hasForm ? ' <i class="bi bi-file-earmark-check text-primary ms-1" title="Google Form sudah dibuat"></i>' : ''}
                            </button>`).join("")
                        : `<span class="text-muted small fst-italic">Belum ada mapel dengan soal</span>`;

                    const emptyHtml = cItem.emptyTests.length
                        ? `<div class="mt-1 small text-warning-emphasis">${cItem.emptyTests.map(t => `<span class="badge bg-warning-subtle text-dark border border-warning-subtle me-1 mb-1">${UTIL.escapeHtml(t.subjectName)} (${UTIL.escapeHtml(t.testId)} • 0 soal)</span>`).join("")}</div>`
                        : "";

                    const statusBadge = cItem.hasQuestions
                        ? `<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1"><i class="bi bi-check2-circle me-1"></i>Sudah Ada Soal (${cItem.readySubjects.length} Mapel)</span>`
                        : `<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-2 py-1"><i class="bi bi-dash-circle me-1"></i>Belum Ada Soal</span>`;

                    classMonitorRows += `<tr data-has-q="${cItem.hasQuestions ? "1" : "0"}">
                        <td class="fw-bold text-dark">
                            ${UTIL.escapeHtml(cItem.className)}
                            ${!cItem.isRegistered ? '<div><span class="badge bg-light text-secondary border" style="font-size:10px;">Label di Test</span></div>' : ""}
                        </td>
                        <td>${readyHtml}${emptyHtml}</td>
                        <td class="text-center fw-bold ${cItem.totalQuestions > 0 ? "text-primary" : "text-muted"}">${cItem.totalQuestions}</td>
                        <td>${statusBadge}</td>
                    </tr>`;
                });
            }

            let testMonitorRows = "";
            if (!testQMonitor.length) {
                testMonitorRows = `<tr><td colspan="8" class="text-center py-4 text-secondary">Belum ada Bank Soal / Test yang dibuat.</td></tr>`;
            } else {
                testQMonitor.forEach(t => {
                    const hasQ = t.questionCount > 0;
                    const formBadge = t.hasForm
                        ? `<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-check-lg"></i> Ada Form</span>`
                        : `<span class="badge bg-light text-secondary border">Belum</span>`;
                    const statusBadge = hasQ
                        ? `<span class="badge bg-success-subtle text-success border border-success-subtle">Ada Soal (${t.questionCount})</span>`
                        : `<span class="badge bg-warning-subtle text-dark border border-warning-subtle">0 Soal</span>`;

                    testMonitorRows += `<tr data-has-q="${hasQ ? "1" : "0"}">
                        <td><code class="fw-bold">${UTIL.escapeHtml(t.testId)}</code></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(t.subjectName)}</td>
                        <td>${UTIL.escapeHtml(t.testName)}${t.paket ? ` <span class="badge bg-info-subtle text-info-emphasis border">${UTIL.escapeHtml(t.paket)}</span>` : ""}</td>
                        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle">${UTIL.escapeHtml(t.classLabel)}</span></td>
                        <td class="text-center fw-bold ${hasQ ? "text-success" : "text-muted"}">${t.questionCount}</td>
                        <td>${formBadge}</td>
                        <td>${statusBadge}</td>
                        <td class="text-center">
                            <button type="button" class="btn btn-xs btn-outline-primary btnDashReviewQ" data-id="${UTIL.escapeHtml(t.testId)}" data-name="${UTIL.escapeHtml(t.testName)}"><i class="bi bi-eye"></i> Lihat</button>
                        </td>
                    </tr>`;
                });
            }

            document.getElementById("adminContent").innerHTML = `
                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-body p-4">
                        <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                            <div>
                                <h5 class="fw-bold m-0 text-dark"><i class="bi bi-journal-check text-primary me-2"></i>Monitor Kelas &amp; Mapel yang Sudah Ada Soal</h5>
                                <div class="d-flex flex-wrap gap-2 mt-2 align-items-center">
                                    <span class="badge bg-success-subtle text-success border border-success-subtle">${classesReadyCount} Kelas Sudah Ada Soal</span>
                                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${testsReadyCount} / ${result.data.tests} Bank Soal Terisi</span>
                                    <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${totalQuestions} Total Butir Soal</span>
                                    ${(Number(result.data.orphanQuestionsCount || 0) > 0 || Number(result.data.unusedResponseSheetsCount || 0) > 0) ? `
                                        ${Number(result.data.orphanQuestionsCount || 0) > 0 ? `<span class="badge bg-danger-subtle text-danger border border-danger-subtle">${Number(result.data.orphanQuestionsCount)} Soal Tidak Terpakai</span>` : ""}
                                        ${Number(result.data.unusedResponseSheetsCount || 0) > 0 ? `<span class="badge bg-warning-subtle text-dark border border-warning-subtle">${Number(result.data.unusedResponseSheetsCount)} Sheet/Form Tidak Terpakai</span>` : ""}
                                        <button type="button" id="btnCleanupUnusedQuestions" class="btn btn-xs btn-danger py-0 px-2 fw-semibold">
                                            <i class="bi bi-trash3 me-1"></i>Bersihkan Data Tidak Terpakai
                                        </button>
                                    ` : ""}
                                </div>
                            </div>
                            <div class="d-flex flex-wrap gap-2 align-items-center">
                                <input type="search" id="searchDashQuestionMonitor" class="form-control form-control-sm" style="width:190px;" placeholder="Cari kelas / mapel...">
                                <select id="filterDashQuestionStatus" class="form-select form-select-sm" style="width:165px;">
                                    <option value="all">Semua Status</option>
                                    <option value="ready">Sudah Ada Soal</option>
                                    <option value="empty">Belum Ada Soal</option>
                                </select>
                                <div class="btn-group btn-group-sm" role="group">
                                    <button type="button" id="btnTabMonitorClass" class="btn btn-primary fw-semibold">Per Kelas</button>
                                    <button type="button" id="btnTabMonitorSubject" class="btn btn-outline-primary fw-semibold">Per Mapel</button>
                                </div>
                                <button type="button" id="btnRefreshQMonitor" class="btn btn-sm btn-outline-primary"><i class="bi bi-arrow-clockwise"></i> Refresh</button>
                            </div>
                        </div>

                        <div id="dashMonitorClassWrap" class="table-responsive">
                            <table class="table table-hover align-middle">
                                <thead class="table-light">
                                    <tr>
                                        <th width="170">Kelas</th>
                                        <th>Mata Pelajaran &amp; Soal yang Sudah Dibuat</th>
                                        <th width="100" class="text-center">Total Soal</th>
                                        <th width="200">Status</th>
                                    </tr>
                                </thead>
                                <tbody id="tbodyDashClassMonitor">${classMonitorRows}</tbody>
                            </table>
                        </div>

                        <div id="dashMonitorSubjectWrap" class="table-responsive d-none">
                            <table class="table table-hover align-middle">
                                <thead class="table-light">
                                    <tr>
                                        <th width="90">ID Test</th>
                                        <th>Mata Pelajaran</th>
                                        <th>Nama Test</th>
                                        <th>Kelas</th>
                                        <th width="100" class="text-center">Jumlah Soal</th>
                                        <th width="110">Google Form</th>
                                        <th width="120">Status</th>
                                        <th width="85" class="text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody id="tbodyDashSubjectMonitor">${testMonitorRows}</tbody>
                            </table>
                        </div>
                    </div>
                </div>`;

            const refQBtn = document.getElementById("btnRefreshQMonitor");
            if (refQBtn) refQBtn.onclick = () => { API.clearMem(["questionMonitor", "dashboard"]); UI.loadQuestionMonitor(); };

            const cleanupBtn = document.getElementById("btnCleanupUnusedQuestions");
            if (cleanupBtn) {
                cleanupBtn.onclick = () => {
                    const cnt = Number(result.data.orphanQuestionsCount || 0);
                    const shCnt = Number(result.data.unusedResponseSheetsCount || 0);
                    UI.showConfirm({
                        title: "Bersihkan Soal, Form & Sheet Tidak Terpakai",
                        message: `Hapus ${cnt} butir soal sisa, ${shCnt} sheet respon tidak terpakai beserta Google Form & gambarnya di Drive? Data milik Bank Soal yang masih aktif tidak akan tersentuh.`,
                        confirmText: "Bersihkan Sekarang",
                        variant: "danger"
                    }, () => {
                        UI.loading(true);
                        API.cleanupUnusedQuestions(res => {
                            UI.loading(false);
                            UI.toast((res && res.message) || "Pembersihan soal selesai.");
                            if (res && res.success) {
                                API.clearMem(["questionMonitor", "dashboard"]);
                                UI.loadQuestionMonitor();
                            }
                        });
                    });
                };
            }

            const tabClassBtn = document.getElementById("btnTabMonitorClass");
            const tabSubjectBtn = document.getElementById("btnTabMonitorSubject");
            const classWrap = document.getElementById("dashMonitorClassWrap");
            const subjectWrap = document.getElementById("dashMonitorSubjectWrap");
            if (tabClassBtn && tabSubjectBtn && classWrap && subjectWrap) {
                tabClassBtn.onclick = () => {
                    classWrap.classList.remove("d-none");
                    subjectWrap.classList.add("d-none");
                    tabClassBtn.className = "btn btn-primary fw-semibold";
                    tabSubjectBtn.className = "btn btn-outline-primary fw-semibold";
                };
                tabSubjectBtn.onclick = () => {
                    subjectWrap.classList.remove("d-none");
                    classWrap.classList.add("d-none");
                    tabSubjectBtn.className = "btn btn-primary fw-semibold";
                    tabClassBtn.className = "btn btn-outline-primary fw-semibold";
                };
            }

            const applyMonitorFilters = () => {
                const q = (document.getElementById("searchDashQuestionMonitor")?.value || "").trim().toLowerCase();
                const st = document.getElementById("filterDashQuestionStatus")?.value || "all";
                ["#tbodyDashClassMonitor", "#tbodyDashSubjectMonitor"].forEach(tbodySel => {
                    document.querySelectorAll(`${tbodySel} tr`).forEach(tr => {
                        const hasQ = tr.getAttribute("data-has-q");
                        if (hasQ === null) return;
                        const textOk = !q || tr.textContent.toLowerCase().includes(q);
                        const statusOk = st === "all" || (st === "ready" && hasQ === "1") || (st === "empty" && hasQ === "0");
                        tr.style.display = textOk && statusOk ? "" : "none";
                    });
                });
            };
            const searchMon = document.getElementById("searchDashQuestionMonitor");
            const filterMon = document.getElementById("filterDashQuestionStatus");
            if (searchMon) searchMon.addEventListener("input", applyMonitorFilters);
            if (filterMon) filterMon.addEventListener("change", applyMonitorFilters);

            document.querySelectorAll(".btnDashReviewQ").forEach(btn => {
                btn.onclick = function() {
                    UI.loadQuestionsReview(this.dataset.id, this.dataset.name);
                };
            });
        });
    },

    loadViolations(filterDate) {
        UI.loading(true);
        UI.setActiveMenu("menuViolations");
        const activeDateInput = filterDate !== undefined ? filterDate : (document.getElementById("violationDateFilter") ? document.getElementById("violationDateFilter").value : "");
        API.getViolationSummary(activeDateInput, result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }

            const data = result.data || {};
            const summary = data.summary || [];
            const records = data.records || data.recent || [];
            const totalViolations = data.totalViolations || 0;
            const totalStudents = data.totalStudents || 0;
            const totalExams = data.totalExams || 0;
            const totalAllViolations = data.totalAllViolations || totalViolations;
            const filterDateText = data.filterDate || "-";
            const filterDateInput = data.filterDateInput || "";

            const csvEscape = (value) => `"${String(value === null || value === undefined ? "" : value).replace(/"/g, '""')}"`;

            const exportViolations = () => {
                if (!records.length) { UI.toast("Tidak ada data pelanggaran untuk diexport."); return; }
                const csvRows = [
                    "No,Tanggal Aktif,Tanggal & Waktu,Nama Lengkap,Ujian,Pelanggaran,Baris Sheet"
                ];
                records.forEach((item, index) => {
                    csvRows.push([
                        index + 1,
                        csvEscape(item.logDate || filterDateText),
                        csvEscape(item.time || ""),
                        csvEscape(item.studentName || ""),
                        csvEscape(item.examName || ""),
                        csvEscape(item.type || ""),
                        item.rowNumber || ""
                    ].join(","));
                });
                const safeDate = String(filterDateText).replace(/[^0-9]/g, "-") || "tanggal-aktif";
                const encodedUri = "data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + csvRows.join("\n"));
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", `Pelanggaran_${safeDate}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            };

            const renderTypeBadges = (types) => {
                if (!types || !types.length) return `<span class="text-secondary">-</span>`;
                return types.map(item => `
                    <span class="badge bg-light text-dark border me-1 mb-1">
                        ${UTIL.escapeHtml(item.type || "-")} <span class="text-danger">${item.count}</span>
                    </span>`).join("");
            };

            const renderExamBadges = (exams, fallback) => {
                if (!exams || !exams.length) return UTIL.escapeHtml(fallback || "-");
                return exams.map(item => `
                    <span class="badge bg-light text-dark border me-1 mb-1">
                        ${UTIL.escapeHtml(item.examName || "-")} <span class="text-primary">${item.count}x</span>
                    </span>`).join("");
            };

            let summaryHtml = "";
            if (!summary.length) {
                summaryHtml = `
                    <tr>
                        <td colspan="7" class="text-center py-4 text-secondary">
                            <i class="bi bi-check-circle me-1"></i> Belum ada pelanggaran pada tanggal aktif ini.
                        </td>
                    </tr>`;
            } else {
                summary.forEach((item, index) => {
                    const badgeClass = item.count >= 3 ? "bg-danger" : (item.count >= 2 ? "bg-warning text-dark" : "bg-secondary");
                    summaryHtml += `
                        <tr>
                            <td class="text-secondary">${index + 1}</td>
                            <td class="fw-semibold">${UTIL.escapeHtml(item.studentName)}</td>
                            <td>${renderExamBadges(item.exams, item.examName)}</td>
                            <td><span class="badge ${badgeClass}">${item.count}x</span></td>
                            <td><code>${UTIL.escapeHtml(item.lastTime || "-")}</code></td>
                            <td>${UTIL.escapeHtml(item.lastType || "-")}</td>
                            <td>${renderTypeBadges(item.types)}</td>
                        </tr>`;
                });
            }

            let recentHtml = "";
            if (!records.length) {
                recentHtml = `
                    <tr>
                        <td colspan="6" class="text-center py-4 text-secondary">
                            Belum ada riwayat pelanggaran pada tanggal aktif ini.
                        </td>
                    </tr>`;
            } else {
                records.forEach((item, index) => {
                    recentHtml += `
                        <tr>
                            <td class="text-center">
                                <input class="form-check-input chkViolationRow" type="checkbox" value="${item.rowNumber}">
                            </td>
                            <td class="text-secondary">${index + 1}</td>
                            <td><code>${UTIL.escapeHtml(item.time || "-")}</code></td>
                            <td class="fw-semibold">${UTIL.escapeHtml(item.studentName)}</td>
                            <td>${UTIL.escapeHtml(item.examName)}</td>
                            <td><span class="badge bg-danger-subtle text-danger border border-danger-subtle">${UTIL.escapeHtml(item.type || "-")}</span></td>
                        </tr>`;
                });
            }

            document.getElementById("pageTitle").textContent = "Pelanggaran";
            document.getElementById("adminContent").innerHTML = `
                <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-4">
                    <div>
                        <h4 class="m-0 fw-bold">Monitoring Pelanggaran</h4>
                        <div class="text-secondary small">Rekap otomatis dari sheet LOG_AKTIVITAS berdasarkan tanggal aktif.</div>
                        <div class="small fw-semibold text-primary mt-1"><i class="bi bi-calendar-day me-1"></i> Tanggal aktif: ${UTIL.escapeHtml(filterDateText)}</div>
                    </div>
                    <div class="d-flex flex-wrap gap-2 align-items-center">
                        <input id="violationDateFilter" type="date" class="form-control" style="max-width: 170px;" value="${UTIL.escapeHtml(filterDateInput)}">
                        <button id="btnViolationToday" class="btn btn-outline-secondary">
                            <i class="bi bi-calendar-check"></i> Hari Ini
                        </button>
                        <button id="btnRefreshViolations" class="btn btn-outline-primary">
                            <i class="bi bi-arrow-clockwise"></i> Refresh
                        </button>
                        <button id="btnExportViolations" class="btn btn-outline-success" ${records.length ? "" : "disabled"}>
                            <i class="bi bi-download"></i> Export
                        </button>
                        <button id="btnClearSelectedViolations" class="btn btn-outline-danger" disabled>
                            <i class="bi bi-trash"></i> Clear Terpilih
                        </button>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-body p-4">
                        <div class="d-flex flex-wrap gap-2 justify-content-between align-items-start mb-3">
                            <div>
                                <h5 class="fw-bold m-0 text-dark"><i class="bi bi-arrow-counterclockwise text-danger me-2"></i>Reset Data</h5>
                                <div class="text-secondary small">Pilih data yang ingin dikosongkan. Tindakan ini tidak menghapus data kelas, mapel, test, atau guru.</div>
                            </div>
                            <button id="btnRunViolationReset" class="btn btn-danger" disabled>
                                <i class="bi bi-trash3"></i> Reset Data
                            </button>
                        </div>
                        <div class="row g-3">
                            <div class="col-xl-3 col-md-6">
                                <div class="form-check p-3 border rounded-3 h-100">
                                    <input class="form-check-input" type="checkbox" id="chkResetAll">
                                    <label class="form-check-label fw-bold" for="chkResetAll">Reset Semua</label>
                                    <div class="small text-secondary mt-1">Centang semua pilihan reset di bawah.</div>
                                </div>
                            </div>
                            <div class="col-xl-3 col-md-6">
                                <div class="form-check p-3 border rounded-3 h-100">
                                    <input class="form-check-input chkResetData" type="checkbox" id="chkResetLinks" data-label="Reset link ujian siswa">
                                    <label class="form-check-label fw-bold" for="chkResetLinks">Reset Link</label>
                                    <div class="small text-secondary mt-1">Kosongkan link ujian siswa dan buka kunci link di jadwal.</div>
                                </div>
                            </div>
                            <div class="col-xl-3 col-md-6">
                                <div class="form-check p-3 border rounded-3 h-100">
                                    <input class="form-check-input chkResetData" type="checkbox" id="chkResetSchedules" data-label="Reset jadwal ujian">
                                    <label class="form-check-label fw-bold" for="chkResetSchedules">Reset Jadwal</label>
                                    <div class="small text-secondary mt-1">Hapus semua baris jadwal ujian.</div>
                                </div>
                            </div>
                            <div class="col-xl-3 col-md-6">
                                <div class="form-check p-3 border rounded-3 h-100">
                                    <input class="form-check-input chkResetData" type="checkbox" id="chkResetLogs" data-label="Reset log pelanggaran">
                                    <label class="form-check-label fw-bold" for="chkResetLogs">Reset Log</label>
                                    <div class="small text-secondary mt-1">Hapus semua catatan pelanggaran.</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row g-3 mb-4">
                    <div class="col-xl-4 col-md-6">
                        <div class="dashboard-card bg-red shadow-sm">
                            <div class="small opacity-75">Pelanggaran Tanggal Aktif</div>
                            <div class="dashboard-number">${totalViolations}</div>
                            <div class="small opacity-75">Semua log: ${totalAllViolations}</div>
                        </div>
                    </div>
                    <div class="col-xl-4 col-md-6">
                        <div class="dashboard-card bg-orange shadow-sm">
                            <div class="small opacity-75">Siswa Terdeteksi</div>
                            <div class="dashboard-number">${totalStudents}</div>
                        </div>
                    </div>
                    <div class="col-xl-4 col-md-12">
                        <div class="dashboard-card bg-blue shadow-sm">
                            <div class="small opacity-75">Ujian Terdampak</div>
                            <div class="dashboard-number">${totalExams}</div>
                        </div>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="fw-bold m-0 text-dark"><i class="bi bi-shield-exclamation text-danger me-2"></i>Rekap Per Siswa</h5>
                            <span class="badge bg-light text-secondary border">${summary.length} rekap</span>
                        </div>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle">
                                <thead class="table-light">
                                    <tr>
                                        <th width="60">No</th>
                                        <th>Nama Lengkap</th>
                                        <th>Ujian</th>
                                        <th width="110">Jumlah</th>
                                        <th width="170">Terakhir</th>
                                        <th>Jenis Terakhir</th>
                                        <th>Detail Jenis</th>
                                    </tr>
                                </thead>
                                <tbody>${summaryHtml}</tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4">
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="fw-bold m-0 text-dark"><i class="bi bi-clock-history text-primary me-2"></i>Riwayat Tanggal Aktif</h5>
                            <span class="badge bg-light text-secondary border">${records.length} catatan</span>
                        </div>
                        <div class="alert alert-light border small text-secondary">
                            Centang data yang ingin dihapus, lalu klik <strong>Clear Terpilih</strong>. Export mengikuti data tanggal aktif yang sedang tampil.
                        </div>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle">
                                <thead class="table-light">
                                    <tr>
                                        <th width="50" class="text-center">
                                            <input id="chkViolationSelectAll" class="form-check-input" type="checkbox" ${records.length ? "" : "disabled"}>
                                        </th>
                                        <th width="60">No</th>
                                        <th width="180">Waktu</th>
                                        <th>Nama Lengkap</th>
                                        <th>Ujian</th>
                                        <th>Pelanggaran</th>
                                    </tr>
                                </thead>
                                <tbody>${recentHtml}</tbody>
                            </table>
                        </div>
                    </div>
                </div>`;

            document.getElementById("btnRefreshViolations").onclick = () => UI.loadViolations();
            document.getElementById("btnViolationToday").onclick = () => UI.loadViolations("");
            document.getElementById("violationDateFilter").onchange = function() { UI.loadViolations(this.value); };
            document.getElementById("btnExportViolations").onclick = exportViolations;

            const resetAll = document.getElementById("chkResetAll");
            const resetChecks = Array.from(document.querySelectorAll(".chkResetData"));
            const resetBtn = document.getElementById("btnRunViolationReset");
            const updateResetState = () => {
                const selectedCount = resetChecks.filter(chk => chk.checked).length;
                resetBtn.disabled = selectedCount === 0;
                if (resetAll) {
                    resetAll.checked = selectedCount === resetChecks.length && resetChecks.length > 0;
                    resetAll.indeterminate = selectedCount > 0 && selectedCount < resetChecks.length;
                }
            };

            if (resetAll) {
                resetAll.onchange = function() {
                    resetChecks.forEach(chk => { chk.checked = this.checked; });
                    updateResetState();
                };
            }

            resetChecks.forEach(chk => {
                chk.onchange = updateResetState;
            });

            resetBtn.onclick = () => {
                const options = {
                    resetAll: resetAll ? resetAll.checked && !resetAll.indeterminate : false,
                    resetLinks: document.getElementById("chkResetLinks").checked,
                    resetSchedules: document.getElementById("chkResetSchedules").checked,
                    resetLogs: document.getElementById("chkResetLogs").checked
                };

                if (!options.resetLinks && !options.resetSchedules && !options.resetLogs) {
                    UI.toast("Centang minimal satu data yang akan direset.");
                    return;
                }

                const selectedLabels = resetChecks
                    .filter(chk => chk.checked)
                    .map(chk => chk.dataset.label || chk.id);
                const detail = selectedLabels.map(label => `- ${label}`).join("\n");

                UI.showConfirm({
                    title: "Reset Data Ujian",
                    message: `Reset data berikut?\n${detail}\n\nData yang sudah direset tidak bisa dikembalikan otomatis.`,
                    confirmText: "Reset Data Sekarang",
                    variant: "danger",
                    requirePhrase: "RESET"
                }, confirmPhrase => {
                    options.confirmPhrase = confirmPhrase;
                    UI.loading(true);
                    API.resetExamData(options, res => {
                        UI.loading(false);
                        UI.toast(res.message);
                        if (res.success) UI.loadViolations(filterDateInput);
                    });
                });
            };

            const selectAll = document.getElementById("chkViolationSelectAll");
            const clearBtn = document.getElementById("btnClearSelectedViolations");
            const rowChecks = Array.from(document.querySelectorAll(".chkViolationRow"));
            const updateClearState = () => {
                const selectedCount = rowChecks.filter(chk => chk.checked).length;
                clearBtn.disabled = selectedCount === 0;
                clearBtn.innerHTML = `<i class="bi bi-trash"></i> Clear Terpilih${selectedCount ? ` (${selectedCount})` : ""}`;
                if (selectAll) {
                    selectAll.checked = rowChecks.length > 0 && selectedCount === rowChecks.length;
                    selectAll.indeterminate = selectedCount > 0 && selectedCount < rowChecks.length;
                }
            };

            if (selectAll) {
                selectAll.onchange = function() {
                    rowChecks.forEach(chk => { chk.checked = this.checked; });
                    updateClearState();
                };
            }

            rowChecks.forEach(chk => {
                chk.onchange = updateClearState;
            });

            clearBtn.onclick = () => {
                const selectedRows = rowChecks
                    .filter(chk => chk.checked)
                    .map(chk => Number(chk.value))
                    .filter(Boolean);

                if (!selectedRows.length) { UI.toast("Centang minimal satu data pelanggaran."); return; }
                UI.showConfirm({
                    title: "Hapus Log Pelanggaran",
                    message: `Hapus ${selectedRows.length} data pelanggaran yang dicentang?`,
                    confirmText: "Hapus Terpilih",
                    variant: "danger"
                }, () => {
                    UI.loading(true);
                    API.clearViolationLogs(selectedRows, res => {
                        UI.loading(false);
                        UI.toast(res.message);
                        if (res.success) UI.loadViolations(filterDateInput);
                    });
                });
            };
        });
    }
});

/* ==========================================================
   DYNAMIC FORM ENGINE
========================================================== */
let currentModule = "";
let currentEditId = null;
let formBootstrapModal = null;
let deleteBootstrapModal = null;
let deleteTargetId = null;

const FORM_METADATA = {
    class: {
        title: "Kelas", idKey: "ID",
        fields: {
            "ID": { label: "ID Kelas", type: "text", required: false, placeholder: "Contoh: CLS001 (kosongkan = otomatis)" },
            "Nama Kelas": { label: "Nama Kelas", type: "text", required: true, placeholder: "Contoh: Kelas 10-A" },
            "Status": { label: "Status", type: "select", options: ["Active","Inactive"], required: true }
        }
    },
    subject: {
        title: "Mata Pelajaran", idKey: "ID",
        fields: {
            "ID": { label: "ID Mapel", type: "text", required: false, placeholder: "Contoh: MAP001 (kosongkan = otomatis)" },
            "Nama Mapel": { label: "Nama Mata Pelajaran", type: "text", required: true, placeholder: "Contoh: Matematika Wajib" },
            "Status": { label: "Status", type: "select", options: ["Aktif","Nonaktif"], required: true }
        }
    },
    teacher: {
        title: "Guru", idKey: "ID Guru",
        fields: {
            "ID Guru": { label: "ID Guru", type: "text", required: false, placeholder: "Contoh: GURU001 (kosongkan = otomatis)" },
            "Nama Guru": { label: "Nama Guru", type: "text", required: true, placeholder: "Nama lengkap guru" },
            "Username": { label: "Username Login", type: "text", required: true, placeholder: "Contoh: guru_matematika" },
            "Password": { label: "Password Login", type: "password", required: false, placeholder: "Wajib saat tambah; biarkan ******** saat edit jika tetap" },
            "ID Mapel": { label: "Mapel Ditugaskan", type: "checkbox-dynamic", fetchOptions: API.getSubjects, valueField: "ID", labelField: "Nama Mapel", required: true, helper: "Guru bisa ditugaskan ke lebih dari satu mapel." },
            "ID Kelas": { label: "Kelas Ditugaskan", type: "checkbox-dynamic", fetchOptions: API.getClasses, valueField: "ID", labelField: "Nama Kelas", required: true, helper: "Guru bisa ditugaskan ke lebih dari satu kelas." },
            "Gemini API Key": { label: "Gemini API Key Guru (Opsional)", type: "password", required: false, placeholder: "AIza... (Otomatis di-hash SHA-256 & disimpan di Vault)" },
            "Status": { label: "Status", type: "select", options: ["Aktif","Nonaktif"], required: true }
        }
    },
    test: {
        title: "Test / Bank Soal", idKey: "ID Test",
        helperBanner: "Pilih Kelas terlebih dahulu, lalu pilih Mata Pelajaran yang belum memiliki Bank Soal. Penulisan Nama Test tetap otomatis berformat Nama Mapel - Kelas.",
        fields: {
            "ID Test": { label: "ID Test / Kode Soal", type: "text", required: false, placeholder: "Contoh: TST001 (kosongkan = otomatis)" },
            "Kelas": { label: "Kelas / Tingkat Sasaran", type: "text-presets", fetchOptions: API.getClasses, valueField: "Nama Kelas", presets: ["Kelas 1-3", "Kelas 4-5", "Kelas 4-6", "Kelas 7-10", "Kelas 11-12", "Semua Kelas"], required: true, placeholder: "Pilih atau ketik Kelas terlebih dahulu (misal: Kelas 11)" },
            "ID Mapel": { label: "Mata Pelajaran", type: "select-dynamic", fetchOptions: API.getSubjects, valueField: "ID", labelField: "Nama Mapel", required: true },
            "Nama Test": { label: "Nama Test / Judul Soal (Otomatis Mapel + Kelas)", type: "text", required: true, placeholder: "Terisi otomatis: Nama Mapel - Kelas" },
            "Paket": { label: "Paket Soal", type: "text-presets", presets: ["Paket Utama", "Paket A", "Paket B", "Paket C", "Susulan", "Remedial"], required: true, placeholder: "Contoh: Paket A, Paket Utama, atau Susulan" },
            "Durasi": { label: "Durasi (Menit)", type: "number", required: false, placeholder: "Contoh: 90" },
            "Link Google Form": { label: "Link Master/Admin", type: "url", required: false, placeholder: "Otomatis terisi saat klik Buat Form (boleh dikosongkan)" },
            "Status": { label: "Status", type: "select", options: ["Aktif","Nonaktif"], required: true }
        }
    },
    schedule: {
        title: "Jadwal Ujian", idKey: "ID",
        fields: {
            "ID": { label: "ID Jadwal", type: "text", required: false, placeholder: "Contoh: JDW001 (kosongkan = otomatis)" },
            "Hari Ke": { label: "Hari Ke- (Kelompok)", type: "number", required: false, placeholder: "Contoh: 1, 2, 3" },
            "Tanggal": { label: "Tanggal Ujian", type: "date", required: true },
            "Jam Mulai": { label: "Jam Mulai", type: "time", required: true },
            "Jam Selesai": { label: "Jam Selesai", type: "time", required: true },
            "ID Kelas": { label: "Kelas Peserta", type: "select-dynamic", fetchOptions: API.getClasses, valueField: "ID", labelField: "Nama Kelas", extraTopOption: { value: "__ALL__", label: "★ Semua Kelas Aktif (Buat Jadwal untuk Semua Kelas)" }, required: true },
            "ID Test": { label: "Bank Soal / Test", type: "select-dynamic", fetchOptions: API.getTests, valueField: "ID Test", labelField: "Nama Test", labelFormatter: item => `${item["Nama Test"]}${item.Kelas ? " • " + item.Kelas : ""}${item.Paket ? " • " + item.Paket : ""} (${item["ID Test"]})`, required: true },
            "Tipe Ujian": { label: "Tipe Ujian", type: "select", options: ["Utama","Susulan"], required: true },
            "Link Google Form": { label: "Link Ujian Siswa", type: "url", required: false, placeholder: "Kosongkan untuk mewarisi link master Test, atau tempel link /viewform" },
            "Link Terkunci": { label: "Status Kunci Link", type: "select", options: ["TIDAK","YA"], required: false },
            "Status": { label: "Status Jadwal", type: "select", options: ["AKTIF","NONAKTIF"], required: true }
        }
    }
};

Object.assign(UI, {
    openFormModal(moduleName, editData = null) {
        currentModule = moduleName;
        currentEditId = editData ? editData[FORM_METADATA[moduleName].idKey] : null;
        const metadata = FORM_METADATA[moduleName];
        document.getElementById("formTitle").textContent = (currentEditId ? "Ubah " : "Tambah ") + metadata.title;
        const form = document.getElementById("dynamicForm");
        const afterRenderHooks = [];
        let formHtml = metadata.helperBanner ? `<div class="alert alert-info small py-2 mb-3"><i class="bi bi-info-circle-fill me-1"></i>${UTIL.escapeHtml(metadata.helperBanner)}</div>` : "";

        Object.keys(metadata.fields).forEach(key => {
            const field = metadata.fields[key];
            const isId = (key === metadata.idKey);
            const disabledAttr = (isId && currentEditId) ? "disabled" : "";
            let val = (editData && editData[key] !== undefined) ? editData[key] : "";
            if (!editData && moduleName === "test") {
                if (key === "Status") val = "Aktif";
                else if (key === "Paket") val = "Paket Utama";
            }
            if (field.type === "date" && editData) val = DATE_UTIL.toInput(val);
            else if (field.type === "time" && editData) val = TIME_UTIL.normalize(val);

            const escKey = UTIL.escapeHtml(key);
            let inputHtml = "";
            if (field.type === "select") {
                inputHtml = `<select class="form-select" id="form_${escKey}" ${disabledAttr}>
                    <option value="">-- Pilih --</option>
                    ${field.options.map(opt => `<option value="${UTIL.escapeHtml(opt)}" ${String(opt) === String(val) ? "selected" : ""}>${UTIL.escapeHtml(opt)}</option>`).join("")}
                </select>`;
            } else if (field.type === "select-dynamic") {
                inputHtml = `<select class="form-select" id="form_${escKey}" ${disabledAttr}><option value="">-- Memuat... --</option></select>`;
                afterRenderHooks.push(() => {
                    const select = document.getElementById(`form_${key}`);
                    if (!select) return;
                    field.fetchOptions(res => {
                        if (!res || !res.success) { select.innerHTML = `<option value="">Gagal memuat</option>`; return; }
                        const extraOpt = (!currentEditId && field.extraTopOption && field.extraTopOption.value)
                            ? `<option value="${UTIL.escapeHtml(field.extraTopOption.value)}">${UTIL.escapeHtml(field.extraTopOption.label || field.extraTopOption.value)}</option>`
                            : "";
                        select.innerHTML = `<option value="">-- Pilih ${UTIL.escapeHtml(field.label)} --</option>` + extraOpt +
                            res.data.map(item => {
                                const ov = item[field.valueField];
                                const rawLbl = item[field.labelField] || ov || "";
                                const ol = typeof field.labelFormatter === "function" ? field.labelFormatter(item) : rawLbl;
                                return `<option value="${UTIL.escapeHtml(ov)}" data-label="${UTIL.escapeHtml(rawLbl)}" ${String(ov) === String(val) ? "selected" : ""}>${UTIL.escapeHtml(ol)}</option>`;
                            }).join("");
                        if (typeof select._onOptionsLoaded === "function") select._onOptionsLoaded();
                    });
                });
            } else if (field.type === "text-presets") {
                const safeKey = key.replace(/[^A-Za-z0-9_-]/g, "_");
                const presetButtons = (field.presets || []).map(p =>
                    `<button type="button" class="btn btn-xs btn-outline-secondary py-0 px-2 small preset-chip" data-target="form_${escKey}" data-val="${UTIL.escapeHtml(p)}">${UTIL.escapeHtml(p)}</button>`
                ).join("");
                inputHtml = `
                    <input type="text" class="form-control" id="form_${escKey}" placeholder="${UTIL.escapeHtml(field.placeholder || '')}" value="${UTIL.escapeHtml(val)}" ${disabledAttr}>
                    <div class="d-flex flex-wrap gap-1 mt-2 align-items-center" id="presets_${safeKey}">
                        <span class="small text-muted me-1">Pilihan cepat:</span>
                        ${presetButtons}
                        <span class="dynamic-preset-chips d-inline-flex flex-wrap gap-1"></span>
                    </div>`;
                afterRenderHooks.push(() => {
                    const wrap = document.getElementById(`presets_${safeKey}`);
                    if (!wrap) return;
                    const bindChips = () => {
                        wrap.querySelectorAll(".preset-chip").forEach(btn => {
                            btn.onclick = () => {
                                const targetEl = document.getElementById(btn.dataset.target);
                                if (targetEl) {
                                    targetEl.value = btn.dataset.val;
                                    targetEl.classList.remove("is-invalid");
                                    targetEl.dispatchEvent(new Event("input", { bubbles: true }));
                                }
                            };
                        });
                    };
                    bindChips();
                    if (typeof field.fetchOptions === "function") {
                        field.fetchOptions(res => {
                            if (!res || !res.success || !Array.isArray(res.data)) return;
                            const dynContainer = wrap.querySelector(".dynamic-preset-chips");
                            if (!dynContainer) return;
                            const valKey = field.valueField || "Nama Kelas";
                            dynContainer.innerHTML = res.data.slice(0, 14).map(item => {
                                const label = item[valKey] || item.ID || "";
                                return label ? `<button type="button" class="btn btn-xs btn-outline-primary py-0 px-2 small preset-chip" data-target="form_${escKey}" data-val="${UTIL.escapeHtml(label)}">${UTIL.escapeHtml(label)}</button>` : "";
                            }).join("");
                            bindChips();
                        });
                    }
                });
            } else if (field.type === "checkbox-dynamic") {
                const selectedValues = UTIL.splitValues(val).map(item => item.toLowerCase());
                inputHtml = `
                    <div class="multi-check-group dynamic-input" id="form_${escKey}">
                        <div class="text-secondary small">Memuat pilihan...</div>
                    </div>
                    ${field.helper ? `<div class="form-text">${UTIL.escapeHtml(field.helper)}</div>` : ""}`;
                afterRenderHooks.push(() => {
                    const container = document.getElementById(`form_${key}`);
                    if (!container) return;
                    field.fetchOptions(res => {
                        if (!res || !res.success) {
                            container.innerHTML = `<div class="text-danger small">Gagal memuat pilihan.</div>`;
                            return;
                        }

                        const options = (res.data || []).filter(item => {
                            const status = String(item.Status || "").trim().toUpperCase();
                            return !status || ["ACTIVE","AKTIF"].includes(status);
                        });

                        if (!options.length) {
                            container.innerHTML = `<div class="text-secondary small">Belum ada pilihan aktif.</div>`;
                            return;
                        }

                        container.innerHTML = options.map((item, index) => {
                            const optionValue = String(item[field.valueField] || "").trim();
                            const optionLabel = item[field.labelField] || optionValue;
                            const checkboxId = `chk_${moduleName}_${key.replace(/[^A-Za-z0-9_-]/g, "_")}_${index}`;
                            const checked = selectedValues.includes(optionValue.toLowerCase()) ? "checked" : "";
                            return `
                                <label class="multi-check-item" for="${checkboxId}">
                                    <input class="form-check-input multi-check-option" type="checkbox" id="${checkboxId}" value="${UTIL.escapeHtml(optionValue)}" ${checked}>
                                    <span>
                                        <span class="fw-semibold">${UTIL.escapeHtml(optionLabel)}</span>
                                        <small class="text-secondary d-block">${UTIL.escapeHtml(optionValue)}</small>
                                    </span>
                                </label>`;
                        }).join("");
                    });
                });
            } else if (moduleName === "test" && key === "Nama Test") {
                inputHtml = `
                    <div class="input-group">
                        <input type="text" class="form-control" id="form_${escKey}" placeholder="${UTIL.escapeHtml(field.placeholder || '')}" value="${UTIL.escapeHtml(val)}" ${disabledAttr}>
                        <button type="button" class="btn btn-outline-primary fw-semibold" id="btnAutoTestName" title="Isi otomatis kombinasi Nama Mapel + Kelas">
                            <i class="bi bi-magic me-1"></i>Auto
                        </button>
                    </div>
                    <div class="form-text small">Terisi otomatis tanpa diketik saat memilih <strong>Mata Pelajaran</strong> &amp; <strong>Kelas</strong>.</div>`;
            } else {
                inputHtml = `<input type="${UTIL.escapeHtml(field.type)}" class="form-control" id="form_${escKey}" placeholder="${UTIL.escapeHtml(field.placeholder || '')}" value="${UTIL.escapeHtml(val)}" ${disabledAttr}>`;
            }

            formHtml += `
                <div class="mb-3">
                    <label class="form-label fw-semibold">${UTIL.escapeHtml(field.label)} ${field.required ? '<span class="text-danger">*</span>' : '<span class="text-muted">(Opsional)</span>'}</label>
                    ${inputHtml}
                </div>`;
        });

        form.innerHTML = formHtml;

        if (moduleName === "test") {
            const mapelEl = document.getElementById("form_ID Mapel");
            const kelasEl = document.getElementById("form_Kelas");
            const namaEl = document.getElementById("form_Nama Test");
            const autoBtn = document.getElementById("btnAutoTestName");
            if (namaEl) {
                namaEl.dataset.manualEdited = (editData && String(namaEl.value || "").trim()) ? "1" : "0";
                namaEl.addEventListener("input", e => {
                    if (e && e.isTrusted) {
                        namaEl.dataset.manualEdited = namaEl.value.trim() ? "1" : "0";
                    }
                });
            }

            let allSubjectChoices = [];
            let existingTestsList = [];
            let usedByClassMap = new Map();
            let mapelInfoEl = null;
            if (mapelEl && mapelEl.parentElement) {
                mapelInfoEl = document.createElement("div");
                mapelInfoEl.id = "testMapelFilterInfo";
                mapelInfoEl.className = "form-text small text-secondary";
                mapelEl.parentElement.appendChild(mapelInfoEl);
            }

            const normalizeKelasCmp = v => String(v || "").toLowerCase().replace(/\s+/g, " ").trim();

            const rebuildUsedByClassMap = () => {
                usedByClassMap = new Map();
                const editingTestId = editData ? String(editData["ID Test"] || "").trim() : "";
                existingTestsList.forEach(t => {
                    if (editingTestId && String(t["ID Test"] || "").trim() === editingTestId) return;
                    const kNorm = normalizeKelasCmp(t.Kelas);
                    const mid = String(t["ID Mapel"] || "").trim();
                    if (!kNorm || !mid) return;
                    if (!usedByClassMap.has(kNorm)) usedByClassMap.set(kNorm, new Set());
                    usedByClassMap.get(kNorm).add(mid);
                });
            };

            const syncTestAutoName = (forceSync = false) => {
                if (!namaEl) return;
                if (!forceSync && namaEl.dataset.manualEdited === "1" && namaEl.value.trim()) return;
                let mapelLabel = "";
                if (mapelEl && mapelEl.value) {
                    const opt = mapelEl.selectedOptions && mapelEl.selectedOptions[0];
                    mapelLabel = opt ? String(opt.dataset.label || opt.textContent || "").trim() : "";
                    if (mapelLabel.startsWith("--")) mapelLabel = "";
                }
                const kelasVal = kelasEl ? String(kelasEl.value || "").trim() : "";
                const combined = [mapelLabel, kelasVal].filter(Boolean).join(" - ");
                if (combined || forceSync) {
                    namaEl.value = combined;
                    if (combined) namaEl.classList.remove("is-invalid");
                }
            };

            const filterAvailableSubjectsForClass = () => {
                if (!mapelEl || !allSubjectChoices.length) return;
                const kelasNorm = normalizeKelasCmp(kelasEl ? kelasEl.value : "");
                const editingMapelId = editData ? String(editData["ID Mapel"] || "").trim() : "";
                const prevSelected = mapelEl.value || editingMapelId || "";
                const usedMapelIds = kelasNorm ? (usedByClassMap.get(kelasNorm) || new Set()) : new Set();

                const available = (!currentEditId && kelasNorm)
                    ? allSubjectChoices.filter(opt => !usedMapelIds.has(opt.value))
                    : allSubjectChoices;

                if (!available.length && !currentEditId && kelasNorm) {
                    mapelEl.innerHTML = `<option value="">-- Semua mapel sudah memiliki Bank Soal untuk kelas ini --</option>`;
                } else {
                    mapelEl.innerHTML = `<option value="">-- Pilih Mata Pelajaran --</option>` +
                        available.map(opt => `<option value="${UTIL.escapeHtml(opt.value)}" data-label="${UTIL.escapeHtml(opt.label)}" ${String(opt.value) === String(prevSelected) ? "selected" : ""}>${UTIL.escapeHtml(opt.text)}</option>`).join("");
                }

                if (mapelInfoEl) {
                    if (!currentEditId && kelasNorm) {
                        const usedCnt = allSubjectChoices.length - available.length;
                        mapelInfoEl.textContent = `Menampilkan ${available.length} mapel yang belum ada Bank Soal untuk "${kelasEl.value.trim()}"${usedCnt > 0 ? ` (${usedCnt} mapel sudah terdaftar disembunyikan)` : ""}.`;
                    } else if (!currentEditId) {
                        mapelInfoEl.textContent = "Pilih Kelas di atas terlebih dahulu untuk menyaring mapel yang belum dibuatkan Bank Soal.";
                    } else {
                        mapelInfoEl.textContent = "";
                    }
                }
            };

            const applyTestsList = testsArr => {
                existingTestsList = Array.isArray(testsArr) ? testsArr : [];
                rebuildUsedByClassMap();
                filterAvailableSubjectsForClass();
                syncTestAutoName(false);
            };

            if (mapelEl) {
                mapelEl._onOptionsLoaded = () => {
                    allSubjectChoices = Array.from(mapelEl.options)
                        .filter(o => o.value)
                        .map(o => ({
                            value: o.value,
                            label: o.dataset.label || o.textContent || o.value,
                            text: o.textContent || o.value
                        }));
                    filterAvailableSubjectsForClass();
                    syncTestAutoName(false);
                };
                mapelEl.addEventListener("change", () => syncTestAutoName(false));
            }
            if (kelasEl) {
                const onClassChange = () => {
                    filterAvailableSubjectsForClass();
                    syncTestAutoName(false);
                };
                kelasEl.addEventListener("input", onClassChange);
                kelasEl.addEventListener("change", onClassChange);
            }
            if (autoBtn) {
                autoBtn.onclick = () => {
                    if (namaEl) namaEl.dataset.manualEdited = "0";
                    syncTestAutoName(true);
                };
            }

            const memTests = API.getMem("tests");
            const memSubjects = API.getMem("subjects");
            const memClasses = API.getMem("classes");
            if (!memTests || !memSubjects || !memClasses) {
                API.getTestsBundle(bundleRes => {
                    afterRenderHooks.forEach(fn => fn());
                    if (bundleRes && bundleRes.success && bundleRes.data) {
                        applyTestsList(bundleRes.data.tests || []);
                    }
                });
            } else {
                afterRenderHooks.forEach(fn => fn());
                applyTestsList(memTests.data || []);
            }
        } else {
            afterRenderHooks.forEach(fn => fn());
        }

        if (!formBootstrapModal) formBootstrapModal = new bootstrap.Modal(document.getElementById("formModal"));
        formBootstrapModal.show();
    },

    saveForm() {
        const metadata = FORM_METADATA[currentModule];
        if (currentModule === "test") {
            const namaEl = document.getElementById("form_Nama Test");
            const mapelEl = document.getElementById("form_ID Mapel");
            const kelasEl = document.getElementById("form_Kelas");
            if (namaEl && !String(namaEl.value || "").trim()) {
                const opt = mapelEl && mapelEl.selectedOptions && mapelEl.selectedOptions[0];
                const mapelLabel = (opt && mapelEl.value) ? String(opt.dataset.label || opt.textContent || "").trim() : "";
                const kelasVal = kelasEl ? String(kelasEl.value || "").trim() : "";
                const combined = [mapelLabel, kelasVal].filter(Boolean).join(" - ");
                if (combined) namaEl.value = combined;
            }
        }
        const data = {};
        let isValid = true;

        Object.keys(metadata.fields).forEach(key => {
            const el = document.getElementById(`form_${key}`);
            if (!el) return;
            const field = metadata.fields[key];
            let val = "";

            if (field.type === "checkbox-dynamic") {
                val = Array.from(el.querySelectorAll(".multi-check-option:checked"))
                    .map(chk => chk.value.trim())
                    .filter(Boolean)
                    .join(",");
            } else {
                val = (el.value || "").trim();
            }

            const isTeacherCreatePass = (currentModule === "teacher" && !currentEditId && key === "Password");
            if ((field.required || isTeacherCreatePass) && val === "") {
                isValid = false; el.classList.add("is-invalid");
            } else { el.classList.remove("is-invalid"); }
            if (field.type === "date") val = DATE_UTIL.toSpreadsheet(val);
            data[key] = val;
        });

        if (!isValid) { UI.toast("Mohon lengkapi semua kolom wajib."); return; }
        if (currentEditId) data[metadata.idKey] = currentEditId;

        UI.loading(true);
        const saveCallback = res => {
            UI.loading(false);
            UI.toast(res.message);
            if (res.success) { formBootstrapModal.hide(); UI.refreshActiveModule(); }
        };

        if (currentEditId) {
            if (currentModule === "class") API.updateClass(currentEditId, data, saveCallback);
            else if (currentModule === "subject") API.updateSubject(currentEditId, data, saveCallback);
            else if (currentModule === "teacher") API.updateTeacher(currentEditId, data, saveCallback);
            else if (currentModule === "test") API.updateTest(currentEditId, data, saveCallback);
            else if (currentModule === "schedule") API.updateSchedule(currentEditId, data, saveCallback);
        } else {
            if (currentModule === "class") API.saveClass(data, saveCallback);
            else if (currentModule === "subject") API.saveSubject(data, saveCallback);
            else if (currentModule === "teacher") API.saveTeacher(data, saveCallback);
            else if (currentModule === "test") API.saveTest(data, saveCallback);
            else if (currentModule === "schedule") API.saveSchedule(data, saveCallback);
        }
    },

    openDeleteModal(moduleName, id) {
        currentModule = moduleName; deleteTargetId = id;
        if (!deleteBootstrapModal) deleteBootstrapModal = new bootstrap.Modal(document.getElementById("deleteModal"));
        deleteBootstrapModal.show();
    },

    confirmDelete() {
        if (!deleteTargetId) return;
        UI.loading(true);
        const cb = res => {
            UI.loading(false); UI.toast(res.message);
            if (res.success) { deleteBootstrapModal.hide(); UI.refreshActiveModule(); }
        };
        if (currentModule === "class") API.deleteClass(deleteTargetId, cb);
        else if (currentModule === "subject") API.deleteSubject(deleteTargetId, cb);
        else if (currentModule === "teacher") API.deleteTeacher(deleteTargetId, cb);
        else if (currentModule === "test") API.deleteTest(deleteTargetId, cb);
        else if (currentModule === "schedule") API.deleteSchedule(deleteTargetId, cb);
    },

    refreshActiveModule() {
        const title = document.getElementById("pageTitle").textContent;
        if (title === "Kelas") UI.loadClasses();
        else if (title === "Mata Pelajaran") UI.loadSubjects();
        else if (title === "Test") UI.loadTests();
        else if (title === "Jadwal") UI.loadSchedules();
        else if (title === "Guru") UI.loadTeachers();
        else if (title === "Pelanggaran") UI.loadViolations();
        else if (title === "Dashboard") UI.loadDashboard();
    }
});

/* ==========================================================
   CRUD: KELAS
========================================================== */
Object.assign(UI, {
    loadClasses() {
        UI.loading(true); UI.setActiveMenu("menuClasses");
        API.getClasses(result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            let html = `
                <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                    <h4 class="m-0 fw-bold">Data Kelas</h4>
                    <div class="d-flex gap-2">
                        <input type="search" id="searchClasses" class="form-control form-control-sm" style="width:220px;" placeholder="Cari kelas...">
                        <button id="btnCreateClass" class="btn btn-primary"><i class="bi bi-plus-lg"></i> Tambah Kelas</button>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover table-striped">
                        <thead><tr><th width="120">ID</th><th>Nama Kelas</th><th width="150">Status</th><th width="200" class="text-center">Aksi</th></tr></thead>
                        <tbody id="tbodyClasses">`;

            if (!result.data.length) {
                html += `<tr><td colspan="4" class="text-center py-4 text-secondary">Belum ada data kelas.</td></tr>`;
            } else {
                result.data.forEach(item => {
                    const isActive = ["ACTIVE","AKTIF"].includes(String(item.Status).toUpperCase());
                    html += `<tr>
                        <td><code class="fw-bold text-dark">${UTIL.escapeHtml(item.ID)}</code></td>
                        <td>${UTIL.escapeHtml(item["Nama Kelas"])}</td>
                        <td><span class="badge-status ${isActive ? 'badge-status-active' : 'badge-status-inactive'}">
                            <i class="bi bi-${isActive ? 'check' : 'x'}-circle-fill"></i> ${isActive ? 'Aktif' : 'Nonaktif'}
                        </span></td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-outline-primary btnEditClass me-1" data-id="${UTIL.escapeHtml(item.ID)}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger btnDeleteClass" data-id="${UTIL.escapeHtml(item.ID)}"><i class="bi bi-trash"></i> Hapus</button>
                        </td></tr>`;
                });
            }
            html += `</tbody></table></div>`;
            document.getElementById("pageTitle").textContent = "Kelas";
            document.getElementById("adminContent").innerHTML = html;
            UTIL.bindTableSearch("searchClasses", "#tbodyClasses");
            document.getElementById("btnCreateClass").onclick = () => UI.openFormModal("class");
            document.querySelectorAll(".btnEditClass").forEach(btn => {
                btn.onclick = function() { UI.openFormModal("class", result.data.find(i => String(i.ID) === String(this.dataset.id))); };
            });
            document.querySelectorAll(".btnDeleteClass").forEach(btn => {
                btn.onclick = function() { UI.openDeleteModal("class", this.dataset.id); };
            });
        });
    }
});

/* ==========================================================
   CRUD: MATA PELAJARAN
========================================================== */
Object.assign(UI, {
    loadSubjects() {
        UI.loading(true); UI.setActiveMenu("menuSubjects");
        API.getSubjects(result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            let html = `
                <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                    <h4 class="m-0 fw-bold">Mata Pelajaran</h4>
                    <div class="d-flex flex-wrap gap-2">
                        <input type="search" id="searchSubjects" class="form-control form-control-sm" style="width:220px;" placeholder="Cari mapel...">
                        <button id="btnSeedStandardSubjects" class="btn btn-outline-success"><i class="bi bi-collection"></i> 19 Mapel Standar</button>
                        <button id="btnMergeDuplicateSubjects" class="btn btn-outline-warning text-dark fw-semibold"><i class="bi bi-intersect"></i> Gabungkan Mapel Duplikat</button>
                        <button id="btnBatchSubjects" class="btn btn-outline-primary"><i class="bi bi-list-check"></i> Tambah Massal</button>
                        <button id="btnCreateSubject" class="btn btn-primary"><i class="bi bi-plus-lg"></i> Tambah Mapel</button>
                    </div>
                </div>
                <div id="batchSubjectsCard" class="card border-0 shadow-sm rounded-4 mb-3 d-none">
                    <div class="card-body p-3">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <strong class="text-primary"><i class="bi bi-list-check me-1"></i>Tambah Mata Pelajaran Massal</strong>
                            <button type="button" class="btn-close btn-sm" id="btnCloseBatchSubjects"></button>
                        </div>
                        <div class="small text-secondary mb-2">Masukkan 1 mapel per baris dengan format: <code>KODE [Tab atau |] NAMA MAPEL</code> (atau <code>NO [Tab] KODE [Tab] NAMA MAPEL</code>).</div>
                        <textarea id="txtBatchSubjects" class="form-control font-monospace small mb-2" rows="6" placeholder="PAI&#9;Pendidikan Agama Islam&#10;MTK&#9;Matematika"></textarea>
                        <div class="d-flex justify-content-end gap-2">
                            <button type="button" class="btn btn-sm btn-secondary" id="btnCancelBatchSubjects">Batal</button>
                            <button type="button" class="btn btn-sm btn-primary fw-bold" id="btnSubmitBatchSubjects"><i class="bi bi-save me-1"></i> Simpan Semua Mapel</button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover table-striped">
                        <thead><tr><th>ID</th><th>Nama Mata Pelajaran</th><th>Status</th><th class="text-center">Aksi</th></tr></thead>
                        <tbody id="tbodySubjects">`;
            if (!result.data.length) {
                html += `<tr><td colspan="4" class="text-center py-4 text-secondary">Belum ada data.</td></tr>`;
            } else {
                result.data.forEach(item => {
                    const isActive = ["ACTIVE","AKTIF"].includes(String(item.Status).toUpperCase());
                    html += `<tr>
                        <td><code class="fw-bold text-dark">${UTIL.escapeHtml(item.ID)}</code></td>
                        <td>${UTIL.escapeHtml(item["Nama Mapel"])}</td>
                        <td><span class="badge-status ${isActive ? 'badge-status-active' : 'badge-status-inactive'}">
                            <i class="bi bi-${isActive ? 'check' : 'x'}-circle-fill"></i> ${isActive ? 'Aktif' : 'Nonaktif'}
                        </span></td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-outline-primary btnEditSubject me-1" data-id="${UTIL.escapeHtml(item.ID)}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger btnDeleteSubject" data-id="${UTIL.escapeHtml(item.ID)}"><i class="bi bi-trash"></i> Hapus</button>
                        </td></tr>`;
                });
            }
            html += `</tbody></table></div>`;
            document.getElementById("pageTitle").textContent = "Mata Pelajaran";
            document.getElementById("adminContent").innerHTML = html;
            UTIL.bindTableSearch("searchSubjects", "#tbodySubjects");
            document.getElementById("btnCreateSubject").onclick = () => UI.openFormModal("subject");
            document.getElementById("btnSeedStandardSubjects").onclick = () => {
                UI.loading(true);
                API.seedStandardSubjects(res => {
                    UI.loading(false);
                    UI.toast(res.message);
                    if (res.success) UI.loadSubjects();
                });
            };
            const mergeSubBtn = document.getElementById("btnMergeDuplicateSubjects");
            if (mergeSubBtn) {
                mergeSubBtn.onclick = () => {
                    UI.showConfirm({
                        title: "Gabungkan Mata Pelajaran Duplikat",
                        message: "Mapel yang sama atau bersinonim (misalnya IPA dengan Ilmu Pengetahuan Alam, IPS dengan Ilmu Pengetahuan Sosial) akan digabungkan menjadi satu, dan seluruh Bank Soal/Guru terkait otomatis diperbarui.",
                        confirmText: "Gabungkan Sekarang",
                        confirmClass: "btn-warning text-dark"
                    }, () => {
                        UI.loading(true);
                        API.mergeDuplicateSubjects(res => {
                            UI.loading(false);
                            UI.toast((res && res.message) || "Selesai menggabungkan mapel.");
                            if (res && res.success) UI.loadSubjects();
                        });
                    });
                };
            }
            const batchCard = document.getElementById("batchSubjectsCard");
            document.getElementById("btnBatchSubjects").onclick = () => batchCard.classList.toggle("d-none");
            document.getElementById("btnCloseBatchSubjects").onclick = () => batchCard.classList.add("d-none");
            document.getElementById("btnCancelBatchSubjects").onclick = () => batchCard.classList.add("d-none");
            document.getElementById("btnSubmitBatchSubjects").onclick = () => {
                const raw = document.getElementById("txtBatchSubjects").value || "";
                const items = [];
                raw.split(/\r?\n/).forEach(line => {
                    const clean = line.trim();
                    if (!clean) return;
                    let parts = clean.split(/\t+|\s*\|\s*/).map(s => s.trim()).filter(Boolean);
                    if (parts.length >= 3 && /^\d+$/.test(parts[0])) parts = parts.slice(1);
                    if (parts.length < 2) {
                        const m = clean.match(/^(?:\d+\s+)?([A-Za-z0-9_-]+)\s+(.+)$/);
                        if (m) parts = [m[1], m[2]];
                    }
                    if (parts.length >= 2) {
                        items.push({ ID: parts[0], "Nama Mapel": parts.slice(1).join(" "), Status: "Aktif" });
                    }
                });
                if (!items.length) {
                    UI.toast("Format belum terbaca. Gunakan format: KODE [Tab atau |] NAMA MAPEL per baris.");
                    return;
                }
                UI.loading(true);
                API.saveBatchSubjects(items, res => {
                    UI.loading(false);
                    UI.toast(res.message);
                    if (res.success) UI.loadSubjects();
                });
            };
            document.querySelectorAll(".btnEditSubject").forEach(btn => {
                btn.onclick = function() { UI.openFormModal("subject", result.data.find(i => String(i.ID) === String(this.dataset.id))); };
            });
            document.querySelectorAll(".btnDeleteSubject").forEach(btn => {
                btn.onclick = function() { UI.openDeleteModal("subject", this.dataset.id); };
            });
        });
    }
});

/* ==========================================================
   CRUD: GURU
========================================================== */
Object.assign(UI, {
    loadTeachers() {
        UI.loading(true); UI.setActiveMenu("menuTeachers");
        API.getTeachers(result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }

            let html = `
                <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                    <div>
                        <h4 class="m-0 fw-bold">Data Guru</h4>
                        <div class="text-secondary small">Satu guru bisa ditugaskan ke beberapa mapel dan beberapa kelas.</div>
                    </div>
                    <div class="d-flex gap-2">
                        <input type="search" id="searchTeachers" class="form-control form-control-sm" style="width:220px;" placeholder="Cari nama / username guru...">
                        <button id="btnCreateTeacher" class="btn btn-primary"><i class="bi bi-plus-lg"></i> Tambah Guru</button>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover table-striped align-middle">
                        <thead><tr>
                            <th>ID</th><th>Nama Guru</th><th>Username</th><th>ID Mapel</th><th>ID Kelas</th><th>API Key AI</th><th>Status</th><th class="text-center">Aksi</th>
                        </tr></thead>
                        <tbody id="tbodyTeachers">`;

            if (!result.data.length) {
                html += `<tr><td colspan="8" class="text-center py-4 text-secondary">Belum ada akun guru.</td></tr>`;
            } else {
                result.data.forEach(item => {
                    const isActive = ["ACTIVE","AKTIF"].includes(String(item.Status || "").toUpperCase());
                    const renderAssignmentBadges = value => {
                        const ids = UTIL.splitValues(value);
                        if (!ids.length) return `<span class="text-muted">-</span>`;
                        return ids.map(id => `<span class="badge bg-light text-dark border me-1 mb-1">${UTIL.escapeHtml(id)}</span>`).join("");
                    };
                    html += `<tr>
                        <td><code class="fw-bold text-dark">${UTIL.escapeHtml(item["ID Guru"])}</code></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(item["Nama Guru"])}</td>
                        <td>${UTIL.escapeHtml(item.Username)}</td>
                        <td>${renderAssignmentBadges(item["ID Mapel"])}</td>
                        <td>${renderAssignmentBadges(item["ID Kelas"])}</td>
                        <td>${item["Gemini API Key"] ? `<span class="badge bg-success-subtle text-success border border-success-subtle" title="${UTIL.escapeHtml(item["Gemini API Key Hash"] || "")}"><i class="bi bi-shield-lock-fill me-1"></i>Ter-hash</span>` : `<span class="badge bg-light text-secondary border">Belum diisi</span>`}</td>
                        <td><span class="badge-status ${isActive ? 'badge-status-active' : 'badge-status-inactive'}">
                            <i class="bi bi-${isActive ? 'check' : 'x'}-circle-fill"></i> ${isActive ? 'Aktif' : 'Nonaktif'}
                        </span></td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-outline-primary btnEditTeacher me-1" data-id="${UTIL.escapeHtml(item["ID Guru"])}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger btnDeleteTeacher" data-id="${UTIL.escapeHtml(item["ID Guru"])}"><i class="bi bi-trash"></i> Hapus</button>
                        </td>
                    </tr>`;
                });
            }

            html += `</tbody></table></div>`;
            document.getElementById("pageTitle").textContent = "Guru";
            document.getElementById("adminContent").innerHTML = html;
            UTIL.bindTableSearch("searchTeachers", "#tbodyTeachers");
            document.getElementById("btnCreateTeacher").onclick = () => UI.openFormModal("teacher");
            document.querySelectorAll(".btnEditTeacher").forEach(btn => {
                btn.onclick = function() {
                    UI.openFormModal("teacher", result.data.find(i => String(i["ID Guru"]) === String(this.dataset.id)));
                };
            });
            document.querySelectorAll(".btnDeleteTeacher").forEach(btn => {
                btn.onclick = function() { UI.openDeleteModal("teacher", this.dataset.id); };
            });
        });
    }
});

/* ==========================================================
   CRUD: TEST / BANK SOAL (termasuk AI Soal, Buat Form & Jadwal)
========================================================== */
Object.assign(UI, {
    bindMaterialRefAutocomplete(opts) {
        const inputEl = document.getElementById(opts.inputId);
        const detailEl = opts.detailId ? document.getElementById(opts.detailId) : null;
        const testInputEl = opts.testInputId ? document.getElementById(opts.testInputId) : null;
        const testSelectEl = opts.testSelectId ? document.getElementById(opts.testSelectId) : null;
        const btnEl = opts.btnId ? document.getElementById(opts.btnId) : null;
        const dropEl = document.getElementById(opts.dropdownId);
        if (!inputEl || !dropEl) return;

        let debounceTimer = null;
        let lastReqSeq = 0;
        let currentFilterMode = "both";

        const getTestId = () => {
            const v1 = testInputEl ? testInputEl.value.trim() : "";
            const v2 = testSelectEl ? testSelectEl.value.trim() : "";
            return v1 || v2 || "";
        };

        const hideDrop = () => {
            dropEl.classList.add("d-none");
        };

        const runSearch = (explicit) => {
            const rawVal = inputEl.value.trim();
            const isAutoFilled = inputEl.dataset.autoFilled === "1";
            const q = isAutoFilled ? "" : rawVal;
            const currentTestId = getTestId();
            if (!explicit && q.length < 2) {
                hideDrop();
                return;
            }
            const reqSeq = ++lastReqSeq;
            dropEl.innerHTML = `<div class="list-group-item small text-secondary py-2"><span class="spinner-border spinner-border-sm me-2"></span>Mencari materi di Google Doc sesuai Bank Soal...</div>`;
            dropEl.classList.remove("d-none");

            const apiFn = opts.isTeacher ? API.teacherSearchMaterialReferences : API.searchMaterialReferences;
            apiFn(q, currentTestId, currentFilterMode, res => {
                if (reqSeq !== lastReqSeq) return;
                if (!res || !res.success) {
                    dropEl.innerHTML = `<div class="list-group-item small text-danger py-2">${UTIL.escapeHtml((res && res.message) || "Gagal membaca referensi.")}</div>`;
                    return;
                }
                const data = res.data || {};
                if (!data.configured) {
                    dropEl.innerHTML = `<div class="list-group-item small text-warning-emphasis bg-warning-subtle py-2">
                        <i class="bi bi-info-circle me-1"></i>Link Referensi Materi belum diatur. Isi di menu <strong>Admin → Pengaturan</strong>.
                    </div>`;
                    return;
                }
                const ctx = data.context || {};
                const ctxLabel = [ctx.subjectName, ctx.className || ctx.kelas].filter(Boolean).join(" • ");
                const headerBar = `
                    <div class="list-group-item bg-primary-subtle text-primary-emphasis py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <span class="small fw-bold"><i class="bi bi-funnel-fill me-1"></i>${ctxLabel ? "Acuan: " + UTIL.escapeHtml(ctxLabel) : "Referensi Google Doc"}</span>
                        <select class="form-select form-select-sm ref-filter-mode-select" style="width:auto; font-size:11px; padding:2px 24px 2px 8px;">
                            <option value="both" ${currentFilterMode === "both" ? "selected" : ""}>Mapel &amp; Kelas</option>
                            <option value="mapel" ${currentFilterMode === "mapel" ? "selected" : ""}>Berdasarkan Mapel</option>
                            <option value="kelas" ${currentFilterMode === "kelas" ? "selected" : ""}>Berdasarkan Kelas</option>
                            <option value="all" ${currentFilterMode === "all" ? "selected" : ""}>Semua Materi</option>
                        </select>
                    </div>`;

                const bindModeSelect = () => {
                    const modeSel = dropEl.querySelector(".ref-filter-mode-select");
                    if (modeSel) {
                        modeSel.onclick = e => e.stopPropagation();
                        modeSel.onchange = e => {
                            e.stopPropagation();
                            currentFilterMode = modeSel.value || "both";
                            runSearch(true);
                        };
                    }
                };

                const items = data.items || [];
                if (!items.length) {
                    dropEl.innerHTML = headerBar + `<div class="list-group-item small text-secondary py-2">Tidak ditemukan judul materi untuk filter ini. Coba ganti pilihan ke <strong>Berdasarkan Mapel</strong> / <strong>Berdasarkan Kelas</strong> / <strong>Semua Materi</strong>.</div>`;
                    bindModeSelect();
                    return;
                }
                dropEl.innerHTML = headerBar + items.map((it, idx) => {
                    const docTag = it.contextPath || it.sourceName || "";
                    return `
                    <button type="button" class="list-group-item list-group-item-action py-2 text-start mat-ref-item" data-idx="${idx}">
                        ${docTag ? `<div class="mb-1"><span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(docTag)}</span></div>` : ""}
                        <div class="fw-bold small text-dark">${UTIL.escapeHtml(it.title || "")}</div>
                        ${it.snippet ? `<div class="text-secondary mt-1" style="font-size:11px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${UTIL.escapeHtml(it.snippet)}</div>` : ""}
                    </button>`;
                }).join("");
                bindModeSelect();

                dropEl.querySelectorAll(".mat-ref-item").forEach(btn => {
                    btn.onclick = () => {
                        const chosen = items[Number(btn.dataset.idx)];
                        if (!chosen) return;
                        inputEl.value = chosen.title || "";
                        inputEl.dataset.autoFilled = "0";
                        if (detailEl && chosen.snippet && !detailEl.value.trim()) {
                            detailEl.value = chosen.snippet;
                        }
                        hideDrop();
                        UI.toast("Judul materi dipilih dari Google Doc referensi.");
                    };
                });
            });
        };

        inputEl.addEventListener("input", () => {
            inputEl.dataset.autoFilled = "0";
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => runSearch(false), 450);
        });
        inputEl.addEventListener("focus", () => {
            if (getTestId() && (!inputEl.value.trim() || inputEl.dataset.autoFilled === "1")) {
                runSearch(true);
            }
        });
        if (btnEl) {
            btnEl.onclick = () => runSearch(true);
        }
        document.addEventListener("click", e => {
            if (!dropEl.contains(e.target) && e.target !== inputEl && e.target !== btnEl) {
                hideDrop();
            }
        });
    },

    populateAiTestDropdown(selectId, testInputId, materiInputId, presetTestObj = null) {
        const sel = document.getElementById(selectId);
        const inpTest = document.getElementById(testInputId);
        const inpMateri = document.getElementById(materiInputId);
        if (!sel) return;

        API.getSubjects(subRes => {
            const subjects = (subRes && subRes.success && Array.isArray(subRes.data)) ? subRes.data : [];
            API.getTests(tstRes => {
                if (!tstRes || !tstRes.success || !Array.isArray(tstRes.data)) {
                    sel.innerHTML = `<option value="">Gagal memuat daftar Test</option>`;
                    return;
                }
                const tests = tstRes.data;
                sel.innerHTML = `<option value="">-- Pilih Bank Soal / Test (Opsional) --</option>` +
                    tests.map(t => {
                        const mapelObj = subjects.find(m => String(m.ID) === String(t["ID Mapel"]));
                        const mapelNama = mapelObj ? mapelObj["Nama Mapel"] : (t["ID Mapel"] || "");
                        const label = `${t["ID Test"]} — ${t["Nama Test"]}${mapelNama ? " (" + mapelNama + ")" : ""}${t.Kelas ? " • " + t.Kelas : ""}${t.Paket ? " • " + t.Paket : ""}`;
                        return `<option value="${UTIL.escapeHtml(t["ID Test"])}">${UTIL.escapeHtml(label)}</option>`;
                    }).join("");

                const applySelection = (testIdVal) => {
                    const t = tests.find(item => String(item["ID Test"]) === String(testIdVal));
                    if (!t) return;
                    if (inpTest) inpTest.value = t["ID Test"];
                    if (inpMateri) {
                        const mapelObj = subjects.find(m => String(m.ID) === String(t["ID Mapel"]));
                        const mapelNama = mapelObj ? mapelObj["Nama Mapel"] : "";
                        const autoMateri = [t["Nama Test"], mapelNama, t.Kelas, t.Paket].filter(Boolean).join(" - ");
                        if (!inpMateri.value.trim() || inpMateri.dataset.autoFilled === "1") {
                            inpMateri.value = autoMateri;
                            inpMateri.dataset.autoFilled = "1";
                        }
                    }
                };

                sel.onchange = () => applySelection(sel.value);

                if (presetTestObj && presetTestObj["ID Test"]) {
                    sel.value = presetTestObj["ID Test"];
                    applySelection(presetTestObj["ID Test"]);
                }
            });
        });
    },

    openAIModalForTest(testObj) {
        const aiTestInput = document.getElementById("aiTestId");
        const aiMateriInput = document.getElementById("aiMateri");
        const aiDetailInput = document.getElementById("aiDetailTeks");
        const aiResult = document.getElementById("aiResult");
        if (aiResult) aiResult.innerHTML = "";
        if (aiTestInput) aiTestInput.value = testObj ? (testObj["ID Test"] || "") : "";
        if (aiMateriInput) {
            aiMateriInput.value = "";
            aiMateriInput.dataset.autoFilled = "1";
        }
        if (aiDetailInput) aiDetailInput.value = "";
        UI.populateAiTestDropdown("aiTestSelect", "aiTestId", "aiMateri", testObj);
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById("aiModal"));
        modal.show();
    },

    loadTests() {
        UI.loading(true); UI.setActiveMenu("menuTests");
        API.getTestsBundle(bundleRes => {
            UI.loading(false);
            if (!bundleRes || !bundleRes.success) { UI.toast((bundleRes && bundleRes.message) || "Gagal memuat data Test"); return; }
            const subRes = { success: true, data: bundleRes.data.subjects || [] };
            const result = { success: true, data: bundleRes.data.tests || [] };
            (() => {
                const rawTests = (result.data || []).map((item, idx) => Object.assign({}, item, { _origIdx: idx }));
                const getMapelName = item => {
                    const m = subRes.data.find(s => String(s.ID) === String(item["ID Mapel"]));
                    return m ? String(m["Nama Mapel"] || item["ID Mapel"] || "") : String(item["ID Mapel"] || "");
                };

                let html = `
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div>
                            <h4 class="m-0 fw-bold">Bank Soal / Test Ujian</h4>
                            <div class="text-secondary small">Buat paket soal berdasarkan Mapel, Kelas, dan Paket tanpa perlu jadwal dulu — jadwalkan bersama kapan saja nanti di menu Jadwal.</div>
                        </div>
                        <div class="d-flex flex-wrap gap-2 align-items-center">
                            <input type="search" id="searchTests" class="form-control form-control-sm" style="width:190px;" placeholder="Cari test / mapel / kelas...">
                            <select id="sortTestsBy" class="form-select form-select-sm" style="width:auto;" title="Urutkan Bank Soal">
                                <option value="newest" selected>Urutkan: Terakhir Input</option>
                                <option value="no_link">Urutkan: Belum Ada Link Form</option>
                                <option value="name_asc">Urutkan: Nama Test (A-Z)</option>
                                <option value="class_asc">Urutkan: Kelas / Tingkat</option>
                                <option value="subject_asc">Urutkan: Mata Pelajaran (A-Z)</option>
                                <option value="oldest">Urutkan: Terlama Input</option>
                            </select>
                            <button id="btnInitTemplate" class="btn btn-outline-success">
                                <i class="bi bi-file-earmark-spreadsheet"></i> Buat Template Soal
                            </button>
                            <button id="btnGoBatchSchedule" class="btn btn-outline-primary fw-semibold">
                                <i class="bi bi-calendar-plus"></i> Jadwalkan Bersama
                            </button>
                            <button id="btnCleanupDuplicateForms" class="btn btn-outline-danger fw-semibold" title="Hapus Google Form duplikat &amp; soal/sheet tidak terpakai di Drive">
                                <i class="bi bi-trash3"></i> Bersihkan Duplikat Form
                            </button>
                            <button id="btnConvertAllFormsQuiz" class="btn btn-outline-warning text-dark fw-semibold" title="Ubah semua Google Form yang sudah ada menjadi Mode Quiz + Poin tanpa mengubah link">
                                <i class="bi bi-check2-circle"></i> Aktifkan Quiz Semua Form
                            </button>
                            <button id="btnCreateTest" class="btn btn-primary">
                                <i class="bi bi-plus-lg"></i> Tambah Test / Soal
                            </button>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-hover table-striped align-middle">
                            <thead><tr>
                                <th>ID</th><th>Nama Test / Soal</th><th>Mata Pelajaran</th><th>Kelas / Tingkat</th><th>Paket</th><th>Durasi</th><th>Status</th>
                                <th class="text-center" width="340">Aksi</th>
                            </tr></thead>
                            <tbody id="tbodyTests"></tbody>
                        </table>
                    </div>
                    <div id="testsPaginationWrap" class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2"></div>`;

                document.getElementById("pageTitle").textContent = "Test";
                document.getElementById("adminContent").innerHTML = html;

                const PAGE_SIZE = 10;
                let currentPage = 1;

                const bindRowActions = () => {
                    document.querySelectorAll(".btnOpenAIForTest").forEach(btn => {
                        btn.onclick = function() {
                            const testObj = result.data.find(i => String(i["ID Test"]) === String(this.dataset.id));
                            UI.openAIModalForTest(testObj || { "ID Test": this.dataset.id });
                        };
                    });
                    document.querySelectorAll(".btnScheduleTest").forEach(btn => {
                        btn.onclick = function() { UI.openBatchScheduleModal(this.dataset.id); };
                    });
                    document.querySelectorAll(".btnReviewQuestions").forEach(btn => {
                        btn.onclick = function() { UI.loadQuestionsReview(this.dataset.id, this.dataset.name); };
                    });
                    document.querySelectorAll(".btnGenerateForm").forEach(btn => {
                        btn.onclick = function() {
                            const testId = this.dataset.id;
                            const testName = this.dataset.name;
                            UI.showConfirm({
                                title: "Buat Google Form Kuis",
                                message: `Buat Google Form Kuis untuk "${testName}"?\n\nPastikan soal sudah diperiksa/direview di sheet SOAL dengan ID Test = "${testId}".`,
                                confirmText: "Buat Form Sekarang",
                                confirmClass: "btn-success"
                            }, () => {
                                UI.loading(true);
                                API.generateForm(testId, res => {
                                    UI.loading(false);
                                    UI.toast(res.message);
                                    if (res.success) UI.loadTests();
                                });
                            });
                        };
                    });
                    document.querySelectorAll(".btnViewScores").forEach(btn => {
                        btn.onclick = function() { UI.loadScores(this.dataset.id, this.dataset.name); };
                    });
                    document.querySelectorAll(".btnViewDocs").forEach(btn => {
                        btn.onclick = function() { UI.openExamDocsModal(this.dataset.id, this.dataset.name); };
                    });
                    document.querySelectorAll(".btnEditTest").forEach(btn => {
                        btn.onclick = function() { UI.openFormModal("test", result.data.find(i => String(i["ID Test"]) === String(this.dataset.id))); };
                    });
                    document.querySelectorAll(".btnDeleteTest").forEach(btn => {
                        btn.onclick = function() { UI.openDeleteModal("test", this.dataset.id); };
                    });
                };

                const renderTestsTable = () => {
                    const tbody = document.getElementById("tbodyTests");
                    const pagWrap = document.getElementById("testsPaginationWrap");
                    if (!tbody) return;
                    const q = (document.getElementById("searchTests")?.value || "").trim().toLowerCase();
                    const sortVal = document.getElementById("sortTestsBy")?.value || "newest";

                    let filtered = rawTests.filter(item => {
                        if (!q) return true;
                        const hay = [
                            item["ID Test"],
                            item["Nama Test"],
                            getMapelName(item),
                            item["Kelas"],
                            item["Paket"],
                            item["Status"]
                        ].join(" ").toLowerCase();
                        return hay.indexOf(q) !== -1;
                    });

                    filtered = filtered.slice().sort((a, b) => {
                        if (sortVal === "newest") {
                            return b._origIdx - a._origIdx;
                        }
                        if (sortVal === "oldest") {
                            return a._origIdx - b._origIdx;
                        }
                        if (sortVal === "no_link") {
                            const aHas = !!String(a["Link Google Form"] || "").trim();
                            const bHas = !!String(b["Link Google Form"] || "").trim();
                            if (aHas !== bHas) return aHas ? 1 : -1;
                            return b._origIdx - a._origIdx;
                        }
                        if (sortVal === "name_asc") {
                            return String(a["Nama Test"] || "").localeCompare(String(b["Nama Test"] || ""), "id", { numeric: true });
                        }
                        if (sortVal === "class_asc") {
                            const cmp = String(a["Kelas"] || "").localeCompare(String(b["Kelas"] || ""), "id", { numeric: true });
                            return cmp !== 0 ? cmp : (b._origIdx - a._origIdx);
                        }
                        if (sortVal === "subject_asc") {
                            const cmp = getMapelName(a).localeCompare(getMapelName(b), "id", { numeric: true });
                            return cmp !== 0 ? cmp : (b._origIdx - a._origIdx);
                        }
                        return b._origIdx - a._origIdx;
                    });

                    const totalItems = filtered.length;
                    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
                    if (currentPage > totalPages) currentPage = totalPages;
                    if (currentPage < 1) currentPage = 1;

                    const startIdx = (currentPage - 1) * PAGE_SIZE;
                    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

                    if (!pageItems.length) {
                        tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4 text-secondary">${rawTests.length ? "Tidak ada Bank Soal yang sesuai pencarian." : "Belum ada data Bank Soal / Test."}</td></tr>`;
                    } else {
                        tbody.innerHTML = pageItems.map(item => {
                            const mapel = subRes.data.find(m => String(m.ID) === String(item["ID Mapel"]));
                            const mapelName = mapel ? UTIL.escapeHtml(mapel["Nama Mapel"]) : `<span class="text-muted">${UTIL.escapeHtml(item["ID Mapel"])}</span>`;
                            const kelasLabel = item["Kelas"] ? `<span class="badge bg-primary-subtle text-primary border border-primary-subtle">${UTIL.escapeHtml(item["Kelas"])}</span>` : `<span class="text-muted small">-</span>`;
                            const paketLabel = item["Paket"] ? `<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(item["Paket"])}</span>` : `<span class="badge bg-light text-secondary border">Paket Utama</span>`;
                            const isActive = !item.Status || ["AKTIF","ACTIVE"].includes(String(item.Status).toUpperCase());
                            const hasForm = !!item["Link Google Form"];
                            return `<tr>
                                <td><code class="fw-bold text-dark">${UTIL.escapeHtml(item["ID Test"])}</code></td>
                                <td>
                                    <div class="fw-bold">${UTIL.escapeHtml(item["Nama Test"])}</div>
                                    ${hasForm ? `<small><a href="${UTIL.escapeHtml(item["Link Google Form"])}" target="_blank" class="text-primary text-decoration-none"><i class="bi bi-link-45deg"></i> Link Master Form</a></small>` : '<small class="text-muted">Belum ada form</small>'}
                                </td>
                                <td>${mapelName}</td>
                                <td>${kelasLabel}</td>
                                <td>${paketLabel}</td>
                                <td>${UTIL.escapeHtml(item.Durasi || "-")} Menit</td>
                                <td><span class="badge-status ${isActive ? 'badge-status-active' : 'badge-status-inactive'}">
                                    <i class="bi bi-${isActive ? 'check' : 'x'}-circle-fill"></i> ${isActive ? 'Aktif' : 'Nonaktif'}
                                </span></td>
                                <td class="text-center">
                                    <div class="d-flex flex-wrap justify-content-center gap-1">
                                        <button class="btn btn-sm btn-primary btnOpenAIForTest" data-id="${UTIL.escapeHtml(item["ID Test"])}" title="Buat Soal dengan AI Gemini">
                                            <i class="bi bi-stars"></i> AI Soal
                                        </button>
                                        <button class="btn btn-sm btn-warning text-dark btnReviewQuestions" data-id="${UTIL.escapeHtml(item["ID Test"])}" data-name="${UTIL.escapeHtml(item["Nama Test"])}" title="Review & Edit Soal Ujian">
                                            <i class="bi bi-eye-fill"></i> Review
                                        </button>
                                        <button class="btn btn-sm ${hasForm ? 'btn-outline-success' : 'btn-success'} btnGenerateForm" data-id="${UTIL.escapeHtml(item["ID Test"])}" data-name="${UTIL.escapeHtml(item["Nama Test"])}" title="${hasForm ? 'Perbarui isi Google Form yang sudah ada dengan soal terbaru (link tetap sama) & perbarui 5 Dokumen' : 'Finalisasi: Buat Google Form & 5 Dokumen di Folder Spreadsheet'}">
                                            <i class="bi bi-${hasForm ? 'arrow-repeat' : 'magic'}"></i> ${hasForm ? 'Update Form' : 'Form'}
                                        </button>
                                        <button class="btn btn-sm btn-secondary btnViewDocs" data-id="${UTIL.escapeHtml(item["ID Test"])}" data-name="${UTIL.escapeHtml(item["Nama Test"])}" title="Buka 5 Dokumen Perangkat Ujian">
                                            <i class="bi bi-file-earmark-text-fill"></i> Dokumen
                                        </button>
                                        <button class="btn btn-sm btn-outline-success btnScheduleTest" data-id="${UTIL.escapeHtml(item["ID Test"])}" title="Jadwalkan Ujian Ini Bersama Beberapa Kelas">
                                            <i class="bi bi-calendar-plus"></i> Jadwal
                                        </button>
                                        <button class="btn btn-sm btn-info text-white btnViewScores" data-id="${UTIL.escapeHtml(item["ID Test"])}" data-name="${UTIL.escapeHtml(item["Nama Test"])}" title="Lihat Nilai Siswa">
                                            <i class="bi bi-bar-chart-fill"></i> Nilai
                                        </button>
                                        <button class="btn btn-sm btn-outline-primary btnEditTest" data-id="${UTIL.escapeHtml(item["ID Test"])}" title="Edit Identitas Test"><i class="bi bi-pencil-square"></i></button>
                                        <button class="btn btn-sm btn-outline-danger btnDeleteTest" data-id="${UTIL.escapeHtml(item["ID Test"])}" title="Hapus Test"><i class="bi bi-trash"></i></button>
                                    </div>
                                </td></tr>`;
                        }).join("");
                    }

                    if (pagWrap) {
                        if (totalItems === 0) {
                            pagWrap.innerHTML = "";
                        } else {
                            const fromNum = startIdx + 1;
                            const toNum = Math.min(startIdx + pageItems.length, totalItems);
                            let pageBtns = "";
                            for (let p = 1; p <= totalPages; p++) {
                                if (totalPages > 7 && p > 2 && p < totalPages - 1 && Math.abs(p - currentPage) > 1) {
                                    if (p === 3 || p === totalPages - 2) {
                                        pageBtns += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
                                    }
                                    continue;
                                }
                                pageBtns += `<li class="page-item ${p === currentPage ? "active" : ""}"><button type="button" class="page-link btnTestPage" data-page="${p}">${p}</button></li>`;
                            }
                            pagWrap.innerHTML = `
                                <div class="small text-secondary">Menampilkan <strong>${fromNum}-${toNum}</strong> dari <strong>${totalItems}</strong> Bank Soal</div>
                                ${totalPages > 1 ? `
                                <nav aria-label="Halaman Bank Soal">
                                    <ul class="pagination pagination-sm mb-0">
                                        <li class="page-item ${currentPage <= 1 ? "disabled" : ""}"><button type="button" class="page-link btnTestPage" data-page="${currentPage - 1}">&laquo; Prev</button></li>
                                        ${pageBtns}
                                        <li class="page-item ${currentPage >= totalPages ? "disabled" : ""}"><button type="button" class="page-link btnTestPage" data-page="${currentPage + 1}">Next &raquo;</button></li>
                                    </ul>
                                </nav>` : ""}`;
                            pagWrap.querySelectorAll(".btnTestPage").forEach(btn => {
                                btn.onclick = function() {
                                    const targetPage = parseInt(this.dataset.page, 10);
                                    if (targetPage >= 1 && targetPage <= totalPages && targetPage !== currentPage) {
                                        currentPage = targetPage;
                                        renderTestsTable();
                                    }
                                };
                            });
                        }
                    }

                    bindRowActions();
                };

                renderTestsTable();

                const searchTestsEl = document.getElementById("searchTests");
                if (searchTestsEl) {
                    searchTestsEl.addEventListener("input", () => {
                        currentPage = 1;
                        renderTestsTable();
                    });
                }
                const sortTestsEl = document.getElementById("sortTestsBy");
                if (sortTestsEl) {
                    sortTestsEl.addEventListener("change", () => {
                        currentPage = 1;
                        renderTestsTable();
                    });
                }

                document.getElementById("btnCreateTest").onclick = () => UI.openFormModal("test");
                const cleanDupBtn = document.getElementById("btnCleanupDuplicateForms");
                if (cleanDupBtn) {
                    cleanDupBtn.onclick = () => {
                        UI.showConfirm({
                            title: "Bersihkan Duplikat Form & Data Tak Terpakai",
                            message: "Sistem akan memindai folder Arsip Ujian Portal di Drive untuk menghapus Google Form duplikat (menyisakan 1 yang aktif), serta menghapus soal & sheet respon yang Bank Soal-nya sudah dihapus.",
                            confirmText: "Bersihkan Sekarang",
                            variant: "danger"
                        }, () => {
                            UI.loading(true);
                            API.cleanupUnusedQuestions(res => {
                                UI.loading(false);
                                UI.toast((res && res.message) || "Pembersihan selesai.");
                                if (res && res.success) UI.loadTests();
                            });
                        });
                    };
                }
                const quizAllBtn = document.getElementById("btnConvertAllFormsQuiz");
                if (quizAllBtn) {
                    quizAllBtn.onclick = () => {
                        UI.showConfirm({
                            title: "Aktifkan Mode Quiz Semua Google Form",
                            message: "Semua Google Form yang sudah dibuat akan langsung diubah menjadi Mode Quiz beserta poin soalnya tanpa mengubah link ujian yang sudah ada.",
                            confirmText: "Aktifkan Mode Quiz",
                            confirmClass: "btn-warning text-dark"
                        }, () => {
                            UI.loading(true);
                            API.convertAllFormsToQuiz(res => {
                                UI.loading(false);
                                UI.toast((res && res.message) || "Selesai mengaktifkan Mode Quiz.");
                            });
                        });
                    };
                }
                document.getElementById("btnGoBatchSchedule").onclick = () => UI.openBatchScheduleModal();

                document.getElementById("btnInitTemplate").onclick = () => {
                    UI.showConfirm({
                        title: "Buat Template Sheet SOAL",
                        message: "Buat sheet template soal SOAL di Spreadsheet Anda?",
                        confirmText: "Buat Template"
                    }, () => {
                        UI.loading(true);
                        API.initTemplate(res => {
                            UI.loading(false);
                            UI.toast(res.message);
                        });
                    });
                };
            })();
        });
    },

    
    openEditQuestionModal(q, testId, testName, options = {}) {
        const isTeacher = Boolean(options && options.isTeacher);
        document.getElementById("editQ_rowIndex").value = q.rowIndex;
        document.getElementById("editQ_testId").value = testId;
        document.getElementById("editQ_testName").value = testName;

        document.getElementById("editQ_pertanyaan").value = q.pertanyaan || "";
        document.getElementById("editQ_tipe").value = q.tipe || "Pilihan Ganda";
        document.getElementById("editQ_gambar").value = q.gambar || "";
        document.getElementById("editQ_kunci").value = q.kunci || "";
        document.getElementById("editQ_poin").value = q.poin || 10;
        document.getElementById("editQ_opsiA").value = q.opsiA || "";
        document.getElementById("editQ_opsiB").value = q.opsiB || "";
        document.getElementById("editQ_opsiC").value = q.opsiC || "";
        document.getElementById("editQ_opsiD").value = q.opsiD || "";
        document.getElementById("editQ_opsiE").value = q.opsiE || "";
        document.getElementById("editQ_indikator").value = q.indikator || "";
        document.getElementById("editQ_level").value = q.levelKognitif || "L2";

        const fileResetEl = document.getElementById("editQ_file");
        if (fileResetEl) fileResetEl.value = "";

        const tipeSelect = document.getElementById("editQ_tipe");
        const optionsWrapper = document.getElementById("editQ_optionsWrapper");
        const toggleOptionsWrapper = () => {
            if (!optionsWrapper || !tipeSelect) return;
            const isEssay = String(tipeSelect.value || "").toLowerCase() === "esai";
            optionsWrapper.classList.toggle("d-none", isEssay);
        };
        if (tipeSelect) tipeSelect.onchange = toggleOptionsWrapper;
        toggleOptionsWrapper();

        const previewContainer = document.getElementById("editQ_imgPreviewContainer");
        const previewImg = document.getElementById("editQ_imgPreview");
        if (q.gambar) {
            previewImg.src = UI.normalizeLogoUrl(q.gambar) || q.gambar;
            previewContainer.classList.remove("d-none");
        } else {
            previewContainer.classList.add("d-none");
            previewImg.src = "";
        }

        document.getElementById("btnPreviewEditQImg").onclick = () => {
            const url = document.getElementById("editQ_gambar").value.trim();
            if (!url) {
                previewContainer.classList.add("d-none");
                previewImg.src = "";
                UI.toast("Masukkan URL gambar terlebih dahulu.");
                return;
            }
            previewImg.src = UI.normalizeLogoUrl(url) || url;
            previewContainer.classList.remove("d-none");
        };

        document.getElementById("btnClearEditQImg").onclick = () => {
            document.getElementById("editQ_gambar").value = "";
            const fileEl = document.getElementById("editQ_file");
            if (fileEl) fileEl.value = "";
            previewContainer.classList.add("d-none");
            previewImg.src = "";
        };

        const uploadEditQBtn = document.getElementById("btnUploadEditQImg");
        if (uploadEditQBtn) {
            uploadEditQBtn.onclick = () => {
                const fileEl = document.getElementById("editQ_file");
                const file = fileEl && fileEl.files && fileEl.files[0];
                if (!file) { UI.toast("Pilih file gambar PNG/JPG/WEBP terlebih dahulu."); return; }
                if (file.size > 4 * 1024 * 1024) { UI.toast("Ukuran gambar maksimal 4 MB."); return; }
                const rowIndex = document.getElementById("editQ_rowIndex").value;
                const reader = new FileReader();
                reader.onload = () => {
                    UI.loading(true);
                    const uploadApi = isTeacher ? API.teacherUploadQuestionImage : API.uploadQuestionImage;
                    uploadApi(testId, rowIndex, {
                        fileName: file.name,
                        mimeType: file.type || "image/png",
                        dataUrl: String(reader.result || "")
                    }, res => {
                        UI.loading(false);
                        UI.toast(res.message);
                        if (res.success && res.data && res.data.url) {
                            document.getElementById("editQ_gambar").value = res.data.url;
                            previewImg.src = res.data.previewUrl || UI.normalizeLogoUrl(res.data.url) || res.data.url;
                            previewContainer.classList.remove("d-none");
                        }
                    });
                };
                reader.onerror = () => UI.toast("Gagal membaca file gambar.");
                reader.readAsDataURL(file);
            };
        }

        const genEditQBtn = document.getElementById("btnGenEditQImg");
        if (genEditQBtn) {
            genEditQBtn.onclick = () => {
                const qPrompt = document.getElementById("editQ_pertanyaan").value.trim();
                if (!qPrompt) { UI.toast("Isi Teks Pertanyaan terlebih dahulu agar AI bisa membuat gambar yang sesuai."); return; }
                const rowIndex = document.getElementById("editQ_rowIndex").value;
                UI.loading(true);
                const genImgApi = isTeacher ? API.teacherGenerateQuestionImage : API.generateQuestionImage;
                genImgApi(testId, rowIndex, qPrompt, res => {
                    if (!res.success) {
                        UI.loading(false);
                        UI.toast(res.message);
                        return;
                    }
                    const d = res.data || {};
                    if (d.mode === "SVG_PENDING" && d.svgCode) {
                        UTIL.saveSvgQuestionImage(d, isTeacher, saveRes => {
                            UI.loading(false);
                            if (saveRes && saveRes.success && saveRes.data && saveRes.data.url) {
                                document.getElementById("editQ_gambar").value = saveRes.data.url;
                                previewImg.src = saveRes.data.previewUrl || UI.normalizeLogoUrl(saveRes.data.url) || saveRes.data.url;
                                previewContainer.classList.remove("d-none");
                                UI.toast("Gambar AI berhasil dibuat & disimpan ke folder Gambar Soal!");
                            } else {
                                UI.toast((saveRes && saveRes.message) || "Gagal menyimpan gambar ke Drive.");
                            }
                        });
                        return;
                    }
                    UI.loading(false);
                    if (d.url) {
                        document.getElementById("editQ_gambar").value = d.url;
                        previewImg.src = d.previewUrl || UI.normalizeLogoUrl(d.url) || d.url;
                        previewContainer.classList.remove("d-none");
                    }
                    UI.toast(res.message);
                });
            };
        }

        document.getElementById("btnSaveEditQuestion").onclick = () => {
            const rowIndex = document.getElementById("editQ_rowIndex").value;
            const updated = {
                "Pertanyaan": document.getElementById("editQ_pertanyaan").value.trim(),
                "Tipe": document.getElementById("editQ_tipe").value,
                "Gambar": document.getElementById("editQ_gambar").value.trim(),
                "Kunci Jawaban": document.getElementById("editQ_kunci").value.trim(),
                "Poin": Number(document.getElementById("editQ_poin").value) || 10,
                "Opsi A": document.getElementById("editQ_opsiA").value.trim(),
                "Opsi B": document.getElementById("editQ_opsiB").value.trim(),
                "Opsi C": document.getElementById("editQ_opsiC").value.trim(),
                "Opsi D": document.getElementById("editQ_opsiD").value.trim(),
                "Opsi E": document.getElementById("editQ_opsiE").value.trim(),
                "Indikator": document.getElementById("editQ_indikator").value.trim(),
                "Level Kognitif": document.getElementById("editQ_level").value
            };

            if (!updated["Pertanyaan"]) {
                UI.toast("Pertanyaan tidak boleh kosong.");
                return;
            }

            UI.loading(true);
            const onSaved = res => {
                UI.loading(false);
                UI.toast(res.message);
                if (res.success) {
                    const modalEl = document.getElementById("editQuestionModal");
                    const inst = bootstrap.Modal.getInstance(modalEl);
                    if (inst) inst.hide();
                    if (isTeacher) UI.loadTeacherQuestionsPreview(testId, testName);
                    else UI.loadQuestionsReview(testId, testName);
                }
            };
            if (isTeacher) {
                API.teacherUpdateQuestion(testId, rowIndex, updated, onSaved);
            } else {
                API.updateQuestion(rowIndex, updated, onSaved);
            }
        };

        const modalEl = document.getElementById("editQuestionModal");
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
        UI._elevateStackedBackdrop(modalEl);
    },

    openExamDocsModal(testId, testName) {
        document.getElementById("examDocsModalTitle").textContent = "Dokumen Perangkat Ujian: " + (testName || testId);
        document.getElementById("examDocsModalSubTitle").textContent = "ID Test: " + testId + " • Kisi-Kisi, Naskah Soal, Kunci, Penskoran, dan Rubrik Penilaian";
        
        const bodyEl = document.getElementById("examDocsModalBody");
        bodyEl.innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-success"></div>
                <div class="mt-2 text-secondary">Memeriksa dokumen perangkat ujian di Google Drive...</div>
            </div>`;

        const docModalEl = document.getElementById("examDocsModal");
        const modal = bootstrap.Modal.getOrCreateInstance(docModalEl);
        modal.show();
        UI._elevateStackedBackdrop(docModalEl);

        const renderDocs = (data) => {
            if (!data || !data.hasDocuments) {
                bodyEl.innerHTML = `
                    <div class="text-center py-4">
                        <i class="bi bi-file-earmark-plus text-success" style="font-size: 3rem;"></i>
                        <h5 class="fw-bold mt-2">Belum Ada Dokumen Terbentuk</h5>
                        <p class="text-muted small">Klik tombol di bawah ini untuk membuat otomatis 5 Dokumen Administrasi Ujian ke Google Drive.</p>
                        <button class="btn btn-success fw-bold px-4 py-2" id="btnCreateDocsNow">
                            <i class="bi bi-magic me-1"></i> Buat 5 Dokumen Sekarang
                        </button>
                    </div>`;
                document.getElementById("btnCreateDocsNow").onclick = () => doGenerateDocs();
                return;
            }

            bodyEl.innerHTML = `
                <div class="alert alert-success d-flex align-items-center mb-3">
                    <i class="bi bi-check-circle-fill fs-4 me-2"></i>
                    <div>
                        <strong>Dokumen Ujian Siap Digunakan!</strong><br>
                        Seluruh file tersimpan rapi di Google Drive Anda dan dapat diedit, didownload (PDF/Word), atau dicetak.
                    </div>
                </div>

                <div class="p-3 bg-light rounded-3 border mb-3">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div>
                            <span class="badge bg-primary me-2"><i class="bi bi-folder-fill"></i> Google Drive</span>
                            <strong>Arsip Kelas &amp; Perangkat: ${UTIL.escapeHtml(data.testName || testName)}</strong>
                            <div class="small text-muted mt-1">Tersimpan di folder yang sama dengan Spreadsheet: <code>Arsip Ujian Portal / Kelas / Google Form &amp; Dokumen Ujian</code></div>
                        </div>
                        <div class="d-flex flex-wrap gap-2">
                            ${data.classFolderUrl ? `<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.classFolderUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-primary"><i class="bi bi-folder2-open me-1"></i> Folder Kelas</a>` : ""}
                            ${data.formsFolderUrl ? `<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.formsFolderUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-success"><i class="bi bi-ui-checks me-1"></i> Folder Google Form</a>` : ""}
                            ${data.imagesFolderUrl ? `<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.imagesFolderUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-warning text-dark"><i class="bi bi-images me-1"></i> Folder Gambar Soal</a>` : ""}
                            <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.folderUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-primary">
                                <i class="bi bi-box-arrow-up-right me-1"></i> Folder Dokumen
                            </a>
                        </div>
                    </div>
                </div>

                <div class="p-3 border rounded-3 mb-3 bg-white shadow-sm border-success">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <span class="badge bg-success me-2"><i class="bi bi-star-fill"></i> MASTER LENGKAP</span>
                            <strong class="text-success">[All-in-One] Bundel Lengkap Seluruh Dokumen</strong>
                            <div class="small text-muted">Berisi Kisi-Kisi, Naskah Soal, Kunci, Penskoran &amp; Rubrik dalam 1 file siap cetak.</div>
                        </div>
                        <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.masterDocUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-success fw-bold">
                            <i class="bi bi-file-earmark-text me-1"></i> Buka Master Doc
                        </a>
                    </div>
                </div>

                <div class="list-group shadow-sm">
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.kisiKisiUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-grid-3x3-gap-fill text-primary fs-5 me-2 align-middle"></i>
                            <strong>1. Kisi-Kisi Soal Ujian (Matrix Capaian &amp; Indikator)</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.soalUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-file-earmark-font-fill text-indigo fs-5 me-2 align-middle" style="color: #6366f1;"></i>
                            <strong>2. Lembar Naskah Soal Siap Cetak (Berkop Sekolah)</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.kunciUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-key-fill text-success fs-5 me-2 align-middle"></i>
                            <strong>3. Kunci Jawaban Lengkap</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.penskoranUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-calculator-fill text-warning fs-5 me-2 align-middle"></i>
                            <strong>4. Pedoman Penskoran &amp; Standar Konversi Nilai</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(data.rubrikUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-card-checklist text-info fs-5 me-2 align-middle"></i>
                            <strong>5. Rubrik Penilaian Asesmen (Esai &amp; Soal Kompleks)</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                </div>`;
        };

        const doGenerateDocs = () => {
            UI.loading(true);
            API.generateExamDocuments(testId, res => {
                UI.loading(false);
                UI.toast(res.message);
                if (res.success && res.data) {
                    res.data.hasDocuments = true;
                    renderDocs(res.data);
                }
            });
        };

        document.getElementById("btnRegenerateDocs").onclick = () => {
            UI.showConfirm({
                title: "Buat Ulang Dokumen Ujian",
                message: "Buat ulang seluruh 5 dokumen ujian ke Google Drive berdasarkan data soal terbaru saat ini?",
                confirmText: "Buat Ulang Dokumen"
            }, () => {
                doGenerateDocs();
            });
        };

        API.getTestDocuments(testId, res => {
            if (!res.success) {
                bodyEl.innerHTML = `<div class="alert alert-danger">${UTIL.escapeHtml(res.message)}</div>`;
                return;
            }
            renderDocs(res.data);
        });
    },

    loadQuestionsReview(testId, testName) {
        document.getElementById("reviewModalTitle").innerHTML = `<i class="bi bi-eye-fill text-warning me-2"></i>Review & Edit Soal Ujian: ${UTIL.escapeHtml(testName || testId)}`;
        document.getElementById("reviewModalSubTitle").textContent = `ID Test: ${testId} • Periksa, regenerate per nomor, atau hapus soal di bawah ini sebelum membuat Google Form`;
        document.getElementById("reviewModalBody").innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat daftar soal...</div>
            </div>`;

        const reviewModalEl = document.getElementById("reviewModal");
        const reviewModal = bootstrap.Modal.getOrCreateInstance(reviewModalEl);
        reviewModal.show();

        API.getQuestions(testId, result => {
            if (!result.success) {
                document.getElementById("reviewModalBody").innerHTML = `<div class="alert alert-danger">${UTIL.escapeHtml(result.message)}</div>`;
                return;
            }
            const questions = result.data;
            if (!questions || questions.length === 0) {
                document.getElementById("reviewModalBody").innerHTML = `
                    <div class="alert alert-warning text-center py-4 mb-0">
                        <i class="bi bi-exclamation-circle fs-2 d-block mb-2"></i>
                        Belum ada soal untuk Test ID <strong>"${UTIL.escapeHtml(testId)}"</strong> di sheet SOAL.<br>
                        Silakan buat soal terlebih dahulu lewat menu <strong>AI Generator</strong>.
                    </div>`;
                return;
            }

            const hasManualQs = questions.some(q => ["MENJODOHKAN", "ESAI", "ESSAY"].includes(String(q.tipe || "").toUpperCase()));
            const missingVisualQs = questions.filter(q => {
                if (String(q.gambar || "").trim()) return false;
                const txt = String(q.pertanyaan || "");
                return /\b(gambar|ilustrasi|diagram|grafik|kurva|peta|denah|bagan|skema|foto|poster|infografis|kartun|komik|rambu|simbol|struktur|anatomi|rangkaian|siklus|bangun datar|bangun ruang|segitiga|lingkaran|kubus|balok|picture|image|photo|illustration|chart|graph|map|figure|notice|sign|caption|look at|observe|study|perhatikan|amati)\b/i.test(txt);
            });
            let html = `
                ${hasManualQs ? `<div class="alert alert-info small py-2 mb-3"><i class="bi bi-info-circle-fill me-1"></i><strong>Catatan Penilaian:</strong> Soal tipe <em>Menjodohkan</em> / <em>Esai</em> pada Google Form perlu dikoreksi manual oleh guru (kecuali siswa mengerjakan lewat Mode Alternatif Portal GAS yang menilai Menjodohkan secara otomatis).</div>` : ""}
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 p-3 bg-light rounded-3 border">
                    <div>
                        <span class="fw-bold text-dark me-2 fs-6"><i class="bi bi-list-check text-primary"></i> Total ${questions.length} Butir Soal</span>
                        <span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-all"></i> Siap Dibuat Dokumen &amp; Form</span>
                    </div>
                    <div class="d-flex flex-wrap gap-2 align-items-center">
                        <input type="search" id="searchReviewQ" class="form-control form-control-sm" style="width:200px;" placeholder="Cari soal / tipe...">
                        ${missingVisualQs.length ? `<button type="button" class="btn btn-sm btn-primary fw-semibold" id="btnAdminAutoFillImgs"><i class="bi bi-images me-1"></i> Lengkapi ${missingVisualQs.length} Gambar Hilang</button>` : ""}
                        <button type="button" class="btn btn-sm btn-outline-danger fw-semibold" id="btnAdminTrimQ">
                            <i class="bi bi-scissors me-1"></i> Batasi / Pangkas Soal
                        </button>
                        <button class="btn btn-sm btn-outline-success fw-bold" id="btnOpenDocsFromReview">
                            <i class="bi bi-file-earmark-text-fill text-success me-1"></i> 5 Dokumen Perangkat Ujian
                        </button>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover align-middle border">
                        <thead class="table-light"><tr>
                            <th width="50">No</th><th>Pertanyaan &amp; Opsi Jawaban</th><th width="140">Tipe Soal</th><th>Kunci</th><th width="70">Poin</th><th width="140" class="text-center">Aksi Per Nomor</th>
                        </tr></thead><tbody id="tbodyReviewQ">`;

            questions.forEach((q, i) => {
                let optionsText = "";
                if (["Pilihan Ganda","Pilihan Ganda Kompleks"].includes(q.tipe)) {
                    optionsText = `<div class="mt-1 small text-secondary"><strong>Opsi:</strong> A: ${UTIL.escapeHtml(q.opsiA || '-')} | B: ${UTIL.escapeHtml(q.opsiB || '-')} | C: ${UTIL.escapeHtml(q.opsiC || '-')} | D: ${UTIL.escapeHtml(q.opsiD || '-')}</div>`;
                } else if (q.tipe === "Menjodohkan") {
                    optionsText = `<div class="mt-1 small text-secondary"><strong>Format Kisi:</strong> ${UTIL.escapeHtml(q.pertanyaan.split('|').slice(1).join(' | '))}</div>`;
                }
                const imgBadge = q.gambar ? `<div class="mt-2"><img src="${UTIL.escapeHtml(q.gambar)}" alt="Gambar Soal" style="max-height:70px; max-width:140px; object-fit:contain; border-radius:6px; border:1px solid #cbd5e1;" onerror="this.style.display='none'"> <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle ms-1"><i class="bi bi-image"></i> Ada Gambar</span></div>` : "";
                const metaInfo = (q.indikator || q.levelKognitif) ? `<div class="mt-1 small text-muted">${q.levelKognitif ? `<span class="badge bg-light text-dark border me-1">${UTIL.escapeHtml(q.levelKognitif)}</span>` : ""}${q.indikator ? UTIL.escapeHtml(q.indikator) : ""}</div>` : "";
                
                html += `<tr>
                    <td class="fw-bold text-center">${i + 1}</td>
                    <td>
                        <div class="fw-semibold text-dark">${UTIL.escapeHtml(q.pertanyaan.split('|')[0])}</div>
                        ${imgBadge}
                        ${optionsText}
                        ${metaInfo}
                    </td>
                    <td><span class="badge bg-secondary">${UTIL.escapeHtml(q.tipe)}</span></td>
                    <td><code class="fw-bold text-success fs-6">${UTIL.escapeHtml(q.kunci)}</code></td>
                    <td><span class="badge bg-light text-dark border">${q.poin}</span></td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-warning text-dark btnEditQ" data-row="${q.rowIndex}" title="Edit Soal & Insert / Ubah Gambar">
                                <i class="bi bi-pencil-square"></i> Edit / Gambar
                            </button>
                            <button class="btn btn-outline-primary btnRegenQ" data-row="${q.rowIndex}" data-type="${UTIL.escapeHtml(q.tipe)}" data-level="${UTIL.escapeHtml(q.levelKognitif || "Campuran")}" title="Regenerate / Ganti Soal Ini dengan AI Baru">
                                <i class="bi bi-arrow-clockwise"></i> Ganti
                            </button>
                            <button class="btn btn-outline-danger btnDelQ" data-row="${q.rowIndex}" title="Hapus Soal Ini">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>`;
            });

            html += `</tbody></table></div>
                <div class="mt-4 pt-3 border-top d-flex flex-wrap gap-2 justify-content-between align-items-center">
                    <div class="small text-muted"><i class="bi bi-shield-check text-success me-1"></i>Jika semua soal di atas sudah FIX dan sesuai, klik tombol hijau di sebelah kanan.</div>
                    <button type="button" id="btnGenerateFormFromReview" class="btn btn-success btn-lg fw-bold px-4 shadow-sm">
                        <i class="bi bi-magic me-2"></i>SOAL SUDAH FIX! BUAT GOOGLE FORM SEKARANG
                    </button>
                </div>`;

            document.getElementById("reviewModalBody").innerHTML = html;
            UTIL.bindTableSearch("searchReviewQ", "#tbodyReviewQ");

            document.getElementById("btnOpenDocsFromReview").onclick = () => {
                UI.openExamDocsModal(testId, testName);
            };

            const btnGenFromReview = document.getElementById("btnGenerateFormFromReview");
            if (btnGenFromReview) {
                btnGenFromReview.onclick = () => {
                    UI.showConfirm({
                        title: "Buat Google Form Kuis",
                        message: `Buat Google Form Kuis untuk "${testName || testId}"?\n\nPastikan soal sudah diperiksa di sheet SOAL dengan ID Test = "${testId}".`,
                        confirmText: "Buat Form Sekarang",
                        confirmClass: "btn-success"
                    }, () => {
                        const modalInst = bootstrap.Modal.getInstance(document.getElementById("reviewModal"));
                        if (modalInst) modalInst.hide();
                        UI.loading(true);
                        API.generateForm(testId, res => {
                            UI.loading(false);
                            UI.toast(res.message);
                            if (res.success && document.getElementById("menuTests").classList.contains("active")) {
                                UI.loadTests();
                            }
                        });
                    });
                };
            }

            const aAutoImgBtn = document.getElementById("btnAdminAutoFillImgs");
            if (aAutoImgBtn) {
                aAutoImgBtn.onclick = () => {
                    const tasks = missingVisualQs.map(q => ({
                        testId: testId,
                        rowIndex: q.rowIndex,
                        promptText: String(q.pertanyaan || "").slice(0, 260)
                    }));
                    aAutoImgBtn.disabled = true;
                    UTIL.processAllAiImages({
                        pendingImages: [],
                        remainingTasks: tasks,
                        isTeacher: false,
                        onProgress: (cur, tot) => {
                            aAutoImgBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Membuat Gambar (${cur}/${tot})...`;
                        },
                        onDone: (savedCnt, info) => {
                            if (savedCnt > 0) {
                                UI.toast(`${savedCnt} gambar soal berhasil dibuat & disimpan.`);
                            } else if (info && info.lastError) {
                                UI.toast(`Gagal membuat gambar: ${info.lastError}`);
                            } else {
                                UI.toast("0 gambar soal berhasil dibuat.");
                            }
                            UI.loadQuestionsReview(testId, testName);
                        }
                    });
                };
            }
            const aTrimBtn = document.getElementById("btnAdminTrimQ");
            if (aTrimBtn) {
                aTrimBtn.onclick = () => {
                    UI.showPrompt({
                        title: "Batasi / Pangkas Jumlah Soal",
                        label: `Saat ini ada ${questions.length} soal. Sisakan berapa soal yang aktif? (Kelebihannya akan dihapus):`,
                        value: String(Math.min(25, questions.length)),
                        placeholder: "Contoh: 25",
                        errorText: "Masukkan angka jumlah soal yang valid."
                    }, val => {
                        const keep = parseInt(val, 10);
                        if (isNaN(keep) || keep < 0) { UI.toast("Jumlah soal harus berupa angka >= 0."); return; }
                        UI.loading(true);
                        API.trimTestQuestions(testId, keep, res => {
                            UI.loading(false);
                            UI.toast((res && res.message) || "Selesai memangkas soal.");
                            if (res && res.success) UI.loadQuestionsReview(testId, testName);
                        });
                    });
                };
            }

            document.querySelectorAll(".btnEditQ").forEach(btn => {
                btn.onclick = function() {
                    const row = this.dataset.row;
                    const qObj = questions.find(q => String(q.rowIndex) === String(row));
                    if (qObj) UI.openEditQuestionModal(qObj, testId, testName);
                };
            });

            document.querySelectorAll(".btnRegenQ").forEach(btn => {
                btn.onclick = function() {
                    const rowIndex = this.dataset.row;
                    const tipe = this.dataset.type;
                    const levelKognitif = this.dataset.level || "Campuran";
                    const materiHint = (UI._testMateriHints && UI._testMateriHints[testId]) || testName || "";
                    UI.showConfirm({
                        title: "Regenerate Soal via AI",
                        message: `Regenerate nomor ini? AI Gemini akan membuatkan 1 soal baru tipe "${tipe}" sesuai Mapel & Tema ujian ini.`,
                        confirmText: "Ganti Soal"
                    }, () => {
                        UI.loading(true);
                        API.regenerateSingleQuestion(rowIndex, testId, materiHint, tipe, "", levelKognitif, res => {
                            UI.loading(false);
                            UI.toast(res.message);
                            if (res.success) UI.loadQuestionsReview(testId, testName);
                        });
                    });
                };
            });

            document.querySelectorAll(".btnDelQ").forEach(btn => {
                btn.onclick = function() {
                    const rowIndex = this.dataset.row;
                    UI.showConfirm({
                        title: "Hapus Butir Soal",
                        message: "Hapus soal ini dari sheet SOAL?",
                        confirmText: "Hapus Soal",
                        variant: "danger"
                    }, () => {
                        UI.loading(true);
                        API.deleteQuestion(rowIndex, res => {
                            UI.loading(false);
                            UI.toast(res.message);
                            if (res.success) UI.loadQuestionsReview(testId, testName);
                        });
                    });
                };
            });
        });
    },

    loadScores(testId, testName) {
        document.getElementById("scoresModalTitle").textContent = `Nilai Ujian: ${testName}`;
        document.getElementById("scoresModalSubTitle").textContent = `ID Test: ${testId}`;
        const exportBtn = document.getElementById("btnExportCSV");
        const skmInput = document.getElementById("inputSKM");
        if (exportBtn) exportBtn.classList.add("d-none");

        document.getElementById("scoresModalBody").innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat data nilai...</div>
            </div>`;

        const scoresModal = new bootstrap.Modal(document.getElementById("scoresModal"));
        scoresModal.show();

        API.getTestScores(testId, result => {
            if (!result.success) {
                document.getElementById("scoresModalBody").innerHTML = `<div class="alert alert-danger">${UTIL.escapeHtml(result.message)}</div>`;
                return;
            }
            const scores = result.data;
            if (!scores || scores.length === 0) {
                document.getElementById("scoresModalBody").innerHTML = `
                    <div class="text-center py-5 text-secondary">
                        <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                        Belum ada siswa yang mengumpulkan jawaban.
                    </div>`;
                return;
            }

            if (exportBtn) {
                exportBtn.classList.remove("d-none");
                exportBtn.onclick = () => {
                    let csvContent = "data:text/csv;charset=utf-8,No,Timestamp,Nama Lengkap,Kelas,No Peserta,Skor,Pelanggaran\n";
                    scores.forEach((s, i) => {
                        const name = `"${(s.name || '').replace(/"/g, '""')}"`;
                        const kelas = `"${(s.kelas || '').replace(/"/g, '""')}"`;
                        const noPeserta = `"${(s.noPeserta || '').replace(/"/g, '""')}"`;
                        csvContent += `${i+1},"${s.timestamp}",${name},${kelas},${noPeserta},${s.score},${s.violations || 0}\n`;
                    });
                    const encodedUri = encodeURI(csvContent);
                    const link = document.createElement("a");
                    link.setAttribute("href", encodedUri);
                    link.setAttribute("download", `Nilai_${testId}_${testName.replace(/[^a-zA-Z0-9]/g, '_')}.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                };
            }

            const renderContent = () => {
                const currentSKM = parseFloat(skmInput ? skmInput.value : 75) || 75;
                let totalScore = 0;
                let maxScore = -1;
                let minScore = 999;
                let passedCount = 0;

                scores.forEach(s => {
                    const val = parseFloat(s.score) || 0;
                    totalScore += val;
                    if (val > maxScore) maxScore = val;
                    if (val < minScore) minScore = val;
                    if (val >= currentSKM) passedCount++;
                });

                const avgScore = (totalScore / scores.length).toFixed(1);
                if (minScore === 999) minScore = 0;
                if (maxScore === -1) maxScore = 0;

                let html = `
                    <div class="row g-3 mb-4">
                        <div class="col-md-3 col-6">
                            <div class="p-3 bg-light rounded-3 text-center border">
                                <div class="text-muted small">Peserta Ujian</div>
                                <div class="fs-4 fw-bold text-dark">${scores.length} Siswa</div>
                            </div>
                        </div>
                        <div class="col-md-3 col-6">
                            <div class="p-3 bg-light rounded-3 text-center border">
                                <div class="text-muted small">Rata-Rata Skor</div>
                                <div class="fs-4 fw-bold text-primary">${avgScore}</div>
                            </div>
                        </div>
                        <div class="col-md-3 col-6">
                            <div class="p-3 bg-light rounded-3 text-center border">
                                <div class="text-muted small">Nilai Tertinggi / Terendah</div>
                                <div class="fs-4 fw-bold text-success">${maxScore} <span class="text-muted fs-6">/ ${minScore}</span></div>
                            </div>
                        </div>
                        <div class="col-md-3 col-6">
                            <div class="p-3 bg-light rounded-3 text-center border">
                                <div class="text-muted small">Tuntas (SKM >= ${currentSKM})</div>
                                <div class="fs-4 fw-bold text-info">${passedCount} <span class="text-muted fs-6">(${Math.round(passedCount/scores.length*100)}%)</span></div>
                            </div>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-hover align-middle">
                            <thead><tr>
                                <th>#</th><th>Waktu Pengumpulan</th><th>Durasi</th><th>Nama Lengkap</th><th>Kelas</th><th>No. Peserta</th><th class="text-center">Keamanan Ujian</th><th class="text-center">Skor</th>
                            </tr></thead><tbody>`;
                scores.forEach((s, i) => {
                    const scoreNum = parseFloat(s.score) || 0;
                    const scoreClass = scoreNum >= currentSKM ? "score-badge-high" : scoreNum >= (currentSKM - 15) ? "score-badge-mid" : "score-badge-low";
                    const vCount = s.violations || 0;
                    let vBadge = `<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-shield-check me-1"></i>Aman (0)</span>`;
                    if (vCount > 0 && vCount <= 3) {
                        vBadge = `<span class="badge bg-warning-subtle text-dark border border-warning"><i class="bi bi-exclamation-triangle-fill text-warning me-1"></i>${vCount} Pelanggaran</span>`;
                    } else if (vCount > 3) {
                        vBadge = `<span class="badge bg-danger text-white border"><i class="bi bi-exclamation-octagon-fill me-1"></i>⚠️ ${vCount} Pelanggaran!</span>`;
                    }

                    html += `<tr>
                        <td>${i + 1}</td>
                        <td><small class="text-muted">${UTIL.escapeHtml(s.timestamp || "-")}</small></td>
                        <td><small class="text-primary fw-semibold">${UTIL.escapeHtml(s.duration || "-")}</small></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(s.name || "-")}</td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(s.kelas || "-")}</span></td>
                        <td>${s.noPeserta ? UTIL.escapeHtml(s.noPeserta) : "<span class='text-muted'>-</span>"}</td>
                        <td class="text-center">${vBadge}</td>
                        <td class="text-center"><span class="score-badge ${scoreClass}">${UTIL.escapeHtml(s.score ?? "-")}</span></td>
                    </tr>`;
                });
                html += `</tbody></table></div>`;
                document.getElementById("scoresModalBody").innerHTML = html;
            };

            renderContent();

            if (skmInput) {
                skmInput.oninput = () => renderContent();
            }
        });
    },

    loadScoreRecap(filterDate) {
        UI.loading(true);
        UI.setActiveMenu("menuScores");
        const activeDateInput = filterDate !== undefined
            ? filterDate
            : (document.getElementById("scoreRecapDateFilter") ? document.getElementById("scoreRecapDateFilter").value : "");

        API.getDailyScoreRecap(activeDateInput, result => {
            UI.loading(false);
            if (!result || !result.success) {
                UI.toast((result && result.message) || "Gagal memuat rekap nilai harian.");
                return;
            }
            const data = result.data || {};
            const summary = data.summary || {};
            const exams = data.exams || [];
            const records = data.records || [];
            const filterDateText = data.filterDate || "-";
            const filterDateVal = data.filterDateInput || "";

            const uniqueClasses = Array.from(new Set(records.map(r => r.kelas).filter(Boolean)))
                .sort((a, b) => a.localeCompare(b, "id", { numeric: true }));

            const examRowsHtml = exams.length
                ? exams.map((ex, i) => `
                    <tr>
                        <td class="text-secondary">${i + 1}</td>
                        <td>
                            <div class="fw-bold">${UTIL.escapeHtml(ex.testName)}</div>
                            <small class="text-muted">${UTIL.escapeHtml(ex.testId)} • ${UTIL.escapeHtml(ex.subjectName)}</small>
                        </td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(ex.kelasTarget || "-")}</span></td>
                        <td class="text-center fw-bold text-primary">${ex.totalSubmitted}</td>
                        <td class="text-center fw-bold">${UTIL.escapeHtml(ex.avgScore)}</td>
                        <td class="text-center text-success fw-semibold">${UTIL.escapeHtml(ex.maxScore)}</td>
                        <td class="text-center text-danger fw-semibold">${UTIL.escapeHtml(ex.minScore)}</td>
                        <td class="text-center">
                            <button type="button" class="btn btn-xs btn-outline-primary btnFilterByExamRecap" data-testid="${UTIL.escapeHtml(ex.testId)}">
                                <i class="bi bi-funnel"></i> Lihat Siswa
                            </button>
                        </td>
                    </tr>`).join("")
                : `<tr><td colspan="8" class="text-center py-3 text-secondary">Belum ada ujian terjadwal atau respon pada tanggal ini.</td></tr>`;

            const html = `
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div>
                        <h4 class="m-0 fw-bold">Rekap Nilai &amp; Peserta Harian</h4>
                        <div class="text-secondary small">Lihat seluruh ujian dan daftar siswa yang sudah mengerjakan beserta nilainya pada tanggal yang dipilih.</div>
                    </div>
                    <div class="d-flex flex-wrap gap-2 align-items-center">
                        <input type="date" id="scoreRecapDateFilter" class="form-control form-control-sm" style="width:auto;" value="${UTIL.escapeHtml(filterDateVal)}">
                        <button type="button" id="btnApplyScoreDate" class="btn btn-sm btn-primary fw-semibold">
                            <i class="bi bi-search"></i> Tampilkan
                        </button>
                        <button type="button" id="btnTodayScoreDate" class="btn btn-sm btn-outline-secondary">Hari Ini</button>
                        <button type="button" id="btnRepairResponSheets" class="btn btn-sm btn-outline-warning text-dark fw-semibold" title="Rapikan &amp; luruskan kolom Nilai, Nama, Kelas pada sheet RESPON_ di Spreadsheet">
                            <i class="bi bi-wrench-adjustable me-1"></i> Rapikan Sheet Nilai
                        </button>
                        <button type="button" id="btnRegradeResponSheets" class="btn btn-sm btn-outline-info text-dark fw-semibold" title="Hitung &amp; isi otomatis skor kosong berdasarkan kunci jawaban di sheet SOAL">
                            <i class="bi bi-calculator me-1"></i> Nilai Ulang
                        </button>
                        <button type="button" id="btnDownloadScoreRecapExcel" class="btn btn-sm btn-success fw-bold">
                            <i class="bi bi-file-earmark-excel-fill me-1"></i> Download Excel (.xlsx)
                        </button>
                    </div>
                </div>

                <div class="row g-3 mb-4">
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Tanggal Dipilih</div>
                            <div class="fs-5 fw-bold text-primary">${UTIL.escapeHtml(filterDateText)}</div>
                        </div>
                    </div>
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Total Ujian</div>
                            <div class="fs-4 fw-bold text-dark">${summary.totalExams || 0}</div>
                        </div>
                    </div>
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Sudah Mengerjakan</div>
                            <div class="fs-4 fw-bold text-success">${summary.totalSubmitted || 0}</div>
                        </div>
                    </div>
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Rata-rata Nilai</div>
                            <div class="fs-4 fw-bold text-info">${UTIL.escapeHtml(summary.avgScore ?? "-")}</div>
                        </div>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-header bg-white py-3 fw-bold">
                        <i class="bi bi-journal-check text-primary me-1"></i> Ringkasan Per Ujian (${UTIL.escapeHtml(filterDateText)})
                    </div>
                    <div class="table-responsive">
                        <table class="table table-hover align-middle mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th width="50">No</th>
                                    <th>Ujian / Mapel</th>
                                    <th>Kelas Sasaran</th>
                                    <th class="text-center">Sudah Mengerjakan</th>
                                    <th class="text-center">Rata-rata</th>
                                    <th class="text-center">Tertinggi</th>
                                    <th class="text-center">Terendah</th>
                                    <th class="text-center" width="120">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>${examRowsHtml}</tbody>
                        </table>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4">
                    <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <span class="fw-bold"><i class="bi bi-people-fill text-success me-1"></i> Daftar Siswa yang Sudah Mengerjakan &amp; Nilai</span>
                        <div class="d-flex flex-wrap gap-2 align-items-center">
                            <select id="scoreRecapExamFilter" class="form-select form-select-sm" style="width:auto; max-width:240px;">
                                <option value="">Semua Ujian (${exams.length})</option>
                                ${exams.map(ex => `<option value="${UTIL.escapeHtml(ex.testId)}">${UTIL.escapeHtml(ex.testName)} (${ex.totalSubmitted})</option>`).join("")}
                            </select>
                            <select id="scoreRecapClassFilter" class="form-select form-select-sm" style="width:auto;">
                                <option value="">Semua Kelas</option>
                                ${uniqueClasses.map(c => `<option value="${UTIL.escapeHtml(c)}">${UTIL.escapeHtml(c)}</option>`).join("")}
                            </select>
                            <input type="search" id="searchScoreRecap" class="form-control form-control-sm" style="width:200px;" placeholder="Cari nama / kelas...">
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-hover table-striped align-middle mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th width="50">No</th>
                                    <th>Waktu</th>
                                    <th>Durasi</th>
                                    <th>Nama Siswa</th>
                                    <th>Kelas</th>
                                    <th>No. Peserta</th>
                                    <th>Ujian / Mapel</th>
                                    <th class="text-center">Nilai</th>
                                    <th class="text-center">Pelanggaran</th>
                                </tr>
                            </thead>
                            <tbody id="tbodyScoreRecap"></tbody>
                        </table>
                    </div>
                </div>`;

            document.getElementById("pageTitle").textContent = "Rekap Nilai";
            document.getElementById("adminContent").innerHTML = html;

            const examSel = document.getElementById("scoreRecapExamFilter");
            const clsSel = document.getElementById("scoreRecapClassFilter");
            const searchInp = document.getElementById("searchScoreRecap");
            const tbody = document.getElementById("tbodyScoreRecap");

            const renderRecords = () => {
                const exVal = examSel ? examSel.value : "";
                const clsVal = clsSel ? clsSel.value : "";
                const q = searchInp ? searchInp.value.trim().toLowerCase() : "";

                const filtered = records.filter(r => {
                    if (exVal && r.testId !== exVal) return false;
                    if (clsVal && r.kelas !== clsVal) return false;
                    if (q) {
                        const hay = [r.studentName, r.kelas, r.noPeserta, r.testName, r.subjectName].join(" ").toLowerCase();
                        if (hay.indexOf(q) === -1) return false;
                    }
                    return true;
                });

                if (!filtered.length) {
                    tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-secondary">Belum ada siswa yang mengerjakan pada filter ini.</td></tr>`;
                    return;
                }

                tbody.innerHTML = filtered.map((r, idx) => {
                    const sc = r.numericScore !== null ? r.numericScore : (parseFloat(r.score) || 0);
                    const scoreClass = sc >= 75 ? "score-badge-high" : (sc >= 60 ? "score-badge-mid" : "score-badge-low");
                    const vBadge = r.violations > 0
                        ? `<span class="badge bg-warning-subtle text-dark border border-warning">${r.violations}x</span>`
                        : `<span class="badge bg-success-subtle text-success border border-success-subtle">0</span>`;
                    return `<tr>
                        <td class="text-secondary">${idx + 1}</td>
                        <td><small class="text-muted">${UTIL.escapeHtml(r.time || "-")}</small></td>
                        <td><small class="text-primary fw-semibold">${UTIL.escapeHtml(r.duration || "-")}</small></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(r.studentName)}</td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(r.kelas || "-")}</span></td>
                        <td>${UTIL.escapeHtml(r.noPeserta || "-")}</td>
                        <td>
                            <div class="fw-semibold small">${UTIL.escapeHtml(r.testName)}</div>
                            <small class="text-muted">${UTIL.escapeHtml(r.subjectName)}</small>
                        </td>
                        <td class="text-center"><span class="score-badge ${scoreClass}">${UTIL.escapeHtml(r.score)}</span></td>
                        <td class="text-center">${vBadge}</td>
                    </tr>`;
                }).join("");
            };

            renderRecords();

            if (examSel) examSel.onchange = renderRecords;
            if (clsSel) clsSel.onchange = renderRecords;
            if (searchInp) searchInp.oninput = renderRecords;

            document.querySelectorAll(".btnFilterByExamRecap").forEach(btn => {
                btn.onclick = function() {
                    if (examSel) {
                        examSel.value = this.dataset.testid || "";
                        renderRecords();
                        tbody.scrollIntoView({ behavior: "smooth", block: "nearest" });
                    }
                };
            });

            const dateInp = document.getElementById("scoreRecapDateFilter");
            document.getElementById("btnApplyScoreDate").onclick = () => {
                UI.loadScoreRecap(dateInp ? dateInp.value : "");
            };
            document.getElementById("btnTodayScoreDate").onclick = () => {
                UI.loadScoreRecap("");
            };
            const repairBtn = document.getElementById("btnRepairResponSheets");
            if (repairBtn) {
                repairBtn.onclick = () => {
                    UI.showConfirm({
                        title: "Rapikan Kolom Sheet RESPON_",
                        message: "Sistem akan memeriksa semua sheet RESPON_ di Spreadsheet dan meluruskan header/kolom Nilai, Nama Siswa, Kelas, dan Nomor Peserta yang bergeser. Lanjutkan?",
                        confirmText: "Rapikan Sekarang",
                        confirmClass: "btn-warning text-dark"
                    }, () => {
                        UI.loading(true);
                        API.repairResponseSheets(repRes => {
                            UI.loading(false);
                            UI.toast((repRes && repRes.message) || "Selesai memeriksa sheet.");
                            if (repRes && repRes.success) {
                                UI.loadScoreRecap(dateInp ? dateInp.value : activeDateInput);
                            }
                        });
                    });
                };
            }
            const regradeBtn = document.getElementById("btnRegradeResponSheets");
            if (regradeBtn) {
                regradeBtn.onclick = () => {
                    UI.showConfirm({
                        title: "Nilai Ulang Skor Kosong",
                        message: "Sistem akan menghitung ulang nilai siswa yang skornya masih kosong / '-' berdasarkan jawaban yang tersimpan dan kunci jawaban di sheet SOAL. Lanjutkan?",
                        confirmText: "Nilai Ulang Sekarang",
                        confirmClass: "btn-info text-dark"
                    }, () => {
                        UI.loading(true);
                        API.regradeResponseSheets(dateInp ? dateInp.value : activeDateInput, res => {
                            UI.loading(false);
                            UI.toast((res && res.message) || "Penilaian ulang selesai.");
                            if (res && res.success) {
                                UI.loadScoreRecap(dateInp ? dateInp.value : activeDateInput);
                            }
                        });
                    });
                };
            }
            document.getElementById("btnDownloadScoreRecapExcel").onclick = () => {
                const targetDate = dateInp ? dateInp.value : activeDateInput;
                UI.loading(true);
                API.exportDailyScoreRecapExcel(targetDate, expRes => {
                    UI.loading(false);
                    if (!expRes || !expRes.success || !expRes.data || !expRes.data.base64) {
                        UI.toast((expRes && expRes.message) || "Gagal membuat file Excel.");
                        return;
                    }
                    try {
                        const binStr = atob(expRes.data.base64);
                        const len = binStr.length;
                        const bytes = new Uint8Array(len);
                        for (let i = 0; i < len; i++) bytes[i] = binStr.charCodeAt(i);
                        const blob = new Blob([bytes], { type: expRes.data.mimeType || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = expRes.data.fileName || "Rekap_Nilai.xlsx";
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        setTimeout(() => URL.revokeObjectURL(url), 1000);
                        UI.toast(expRes.message || "File Excel berhasil didownload.");
                    } catch (eDl) {
                        UI.toast("Gagal mengunduh file Excel: " + eDl.message);
                    }
                });
            };
        });
    }
});

/* ==========================================================
   CRUD: JADWAL
========================================================== */
Object.assign(UI, {
    
    openBatchScheduleModal(preselectedTestId = "", options = {}) {
        UI.loading(true);
        API.getClasses(clsRes => {
            if (!clsRes.success) { UI.loading(false); UI.toast("Gagal memuat kelas"); return; }
            API.getTests(tstRes => {
                UI.loading(false);
                if (!tstRes.success) { UI.toast("Gagal memuat test"); return; }

                const classes = clsRes.data || [];
                const tests = tstRes.data || [];

                // Populate Tests Dropdown dengan informasi Kelas & Paket
                const testSelect = document.getElementById("batchTestSelect");
                testSelect.innerHTML = '<option value="">-- Pilih Bank Soal / Test --</option>' +
                    tests.map(t => {
                        const extra = [t.Kelas, t.Paket].filter(Boolean).join(" • ");
                        return '<option value="' + UTIL.escapeHtml(t["ID Test"]) + '">' +
                            UTIL.escapeHtml(t["Nama Test"] + (extra ? " [" + extra + "]" : "") + " (ID: " + t["ID Test"] + ")") +
                            '</option>';
                    }).join("");

                if (preselectedTestId) {
                    testSelect.value = preselectedTestId;
                }

                // Default date = today in YYYY-MM-DD (or from options)
                const today = new Date();
                const yyyy = today.getFullYear();
                const mm = String(today.getMonth() + 1).padStart(2, "0");
                const dd = String(today.getDate()).padStart(2, "0");
                const hariKeInput = document.getElementById("batchHariKe");
                if (hariKeInput) {
                    hariKeInput.value = options && options.hariKe !== undefined && options.hariKe !== null
                        ? String(options.hariKe)
                        : "1";
                }
                document.getElementById("batchTanggal").value = (options && options.tanggal) ? options.tanggal : (yyyy + "-" + mm + "-" + dd);

                // Populate Checkboxes
                const container = document.getElementById("batchClassCheckboxes");
                container.innerHTML = classes.length ? classes.map(c => {
                    const safeId = UTIL.escapeHtml(c.ID);
                    const safeDomId = String(c.ID || "").replace(/[^A-Za-z0-9_-]/g, "_");
                    return `
                    <div class="col">
                        <div class="form-check p-2 border rounded-3 bg-white d-flex align-items-center h-100 shadow-sm">
                            <input class="form-check-input chkBatchClass ms-1 me-2" type="checkbox" value="${safeId}" id="chkBatchCls_${safeDomId}">
                            <label class="form-check-label small fw-semibold text-truncate mb-0" for="chkBatchCls_${safeDomId}" style="cursor: pointer;">
                                ${UTIL.escapeHtml(c["Nama Kelas"])}
                            </label>
                        </div>
                    </div>`;
                }).join("") : `<div class="col-12 text-center py-2 text-secondary small">Belum ada data kelas.</div>`;

                const updateCount = () => {
                    const checkedCount = document.querySelectorAll(".chkBatchClass:checked").length;
                    document.getElementById("batchSelectedBadge").textContent = checkedCount + " Kelas Terpilih";
                    const submitBtn = document.getElementById("btnSubmitBatchSchedule");
                    if (submitBtn) {
                        submitBtn.innerHTML = '<i class="bi bi-lightning-charge-fill text-warning me-1"></i> Simpan ' + checkedCount + ' Jadwal Sekaligus';
                    }
                };

                const autoSelectByTestKelas = (selectedId) => {
                    const tObj = tests.find(item => String(item["ID Test"]) === String(selectedId));
                    const targetKelas = tObj ? String(tObj.Kelas || "").trim() : "";
                    if (!targetKelas) return;
                    const rangeMatch = targetKelas.match(/(\d+)\s*[-–]\s*(\d+)/);
                    const singleMatch = !rangeMatch ? targetKelas.match(/\d+/) : null;
                    document.querySelectorAll(".chkBatchClass").forEach(cb => {
                        const clsObj = classes.find(c => String(c.ID) === String(cb.value));
                        const clsName = clsObj ? String(clsObj["Nama Kelas"] || clsObj.Nama || clsObj.ID) : "";
                        const numMatch = clsName.match(/\d+/);
                        const num = numMatch ? parseInt(numMatch[0], 10) : parseInt(cb.value, 10);
                        if (/semua/i.test(targetKelas)) {
                            cb.checked = true;
                        } else if (rangeMatch && !isNaN(num)) {
                            const min = parseInt(rangeMatch[1], 10);
                            const max = parseInt(rangeMatch[2], 10);
                            cb.checked = (num >= min && num <= max);
                        } else if (singleMatch && !isNaN(num)) {
                            cb.checked = (num === parseInt(singleMatch[0], 10));
                        } else if (clsName.toLowerCase() === targetKelas.toLowerCase()) {
                            cb.checked = true;
                        }
                    });
                    updateCount();
                };

                testSelect.onchange = () => autoSelectByTestKelas(testSelect.value);
                if (preselectedTestId) {
                    autoSelectByTestKelas(preselectedTestId);
                }

                document.querySelectorAll(".chkBatchClass").forEach(cb => {
                    cb.onchange = updateCount;
                });

                // Handle Preset buttons
                document.querySelectorAll(".btnPreset").forEach(btn => {
                    btn.onclick = function() {
                        const preset = this.dataset.preset;
                        document.querySelectorAll(".chkBatchClass").forEach(cb => {
                            const clsObj = classes.find(c => String(c.ID) === String(cb.value));
                            const clsName = clsObj ? String(clsObj["Nama Kelas"] || clsObj.Nama || clsObj.ID) : "";
                            const numMatch = clsName.match(/\d+/);
                            const num = numMatch ? parseInt(numMatch[0], 10) : parseInt(cb.value, 10);

                            let shouldCheck = false;
                            if (preset === "all") shouldCheck = true;
                            else if (preset === "none") shouldCheck = false;
                            else if (preset === "1-3") shouldCheck = (num >= 1 && num <= 3);
                            else if (preset === "4-5") shouldCheck = (num >= 4 && num <= 5);
                            else if (preset === "4-6") shouldCheck = (num >= 4 && num <= 6);
                            else if (preset === "7-10") shouldCheck = (num >= 7 && num <= 10);
                            else if (preset === "11-12") shouldCheck = (num >= 11 && num <= 12);

                            cb.checked = shouldCheck;
                        });
                        updateCount();
                    };
                });

                updateCount();

                // Submit handler
                document.getElementById("btnSubmitBatchSchedule").onclick = () => {
                    const testId = document.getElementById("batchTestSelect").value;
                    const tipeUjian = document.getElementById("batchTipeUjian").value || "Utama";
                    const hariKe = document.getElementById("batchHariKe") ? document.getElementById("batchHariKe").value.trim() : "";
                    const tanggal = document.getElementById("batchTanggal").value;
                    const jamMulai = document.getElementById("batchJamMulai").value;
                    const jamSelesai = document.getElementById("batchJamSelesai").value;

                    const selectedClasses = [];
                    document.querySelectorAll(".chkBatchClass:checked").forEach(cb => selectedClasses.push(cb.value));

                    if (!testId) { UI.toast("Pilih Ujian/Test terlebih dahulu."); return; }
                    if (!tanggal) { UI.toast("Tanggal ujian wajib diisi."); return; }
                    if (!jamMulai || !jamSelesai) { UI.toast("Jam mulai dan selesai wajib diisi."); return; }
                    if (!selectedClasses.length) { UI.toast("Pilih minimal 1 kelas."); return; }

                    UI.loading(true);
                    API.saveBatchSchedules({
                        testId: testId,
                        classIds: selectedClasses,
                        hariKe: hariKe,
                        tanggal: tanggal,
                        jamMulai: jamMulai,
                        jamSelesai: jamSelesai,
                        tipeUjian: tipeUjian
                    }, res => {
                        UI.loading(false);
                        UI.toast(res.message);
                        if (res.success) {
                            const modalElem = document.getElementById("batchScheduleModal");
                            const modalInstance = bootstrap.Modal.getInstance(modalElem);
                            if (modalInstance) modalInstance.hide();
                            UI.loadSchedules();
                        }
                    });
                };

                const modal = new bootstrap.Modal(document.getElementById("batchScheduleModal"));
                modal.show();
            });
        });
    },

    openDayChecklistModal(options = {}) {
        UI.loading(true);
        API.getSchedulesBundle(bundleRes => {
            UI.loading(false);
            if (!bundleRes || !bundleRes.success) {
                UI.toast((bundleRes && bundleRes.message) || "Gagal memuat data jadwal.");
                return;
            }
            const classes = (bundleRes.data && bundleRes.data.classes) || [];
            const tests = (bundleRes.data && bundleRes.data.tests) || [];
            const existingSchedules = (bundleRes.data && bundleRes.data.schedules) || [];

            const hariKeInput = document.getElementById("dayChkHariKe");
            const tanggalInput = document.getElementById("dayChkTanggal");
            const jamMulaiInput = document.getElementById("dayChkJamMulai");
            const jamSelesaiInput = document.getElementById("dayChkJamSelesai");
            const tipeSelect = document.getElementById("dayChkTipeUjian");
            const matchOnlyChk = document.getElementById("dayChkMatchClassOnly");
            const searchInput = document.getElementById("dayChkSearchTest");
            const classListEl = document.getElementById("dayChkClassList");
            const testListEl = document.getElementById("dayChkTestList");

            const today = new Date();
            const todayIso = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
            if (hariKeInput) {
                hariKeInput.value = options && options.hariKe ? String(options.hariKe) : "1";
            }
            if (tanggalInput) {
                tanggalInput.value = (options && options.tanggal) ? options.tanggal : todayIso;
            }
            if (searchInput) searchInput.value = "";

            const selectedClassIds = new Set();
            const selectedTestIds = new Set();

            const matchTestToClassName = (testKelasRaw, className) => {
                const target = String(testKelasRaw || "").trim();
                if (!target || /semua/i.test(target)) return true;
                const clsNumMatch = String(className || "").match(/\d+/);
                const clsNum = clsNumMatch ? parseInt(clsNumMatch[0], 10) : NaN;
                const rangeMatch = target.match(/(\d+)\s*[-–]\s*(\d+)/);
                if (rangeMatch && !isNaN(clsNum)) {
                    return clsNum >= parseInt(rangeMatch[1], 10) && clsNum <= parseInt(rangeMatch[2], 10);
                }
                const singleMatch = target.match(/\d+/);
                if (singleMatch && !isNaN(clsNum)) {
                    return clsNum === parseInt(singleMatch[0], 10);
                }
                return String(className || "").toLowerCase().includes(target.toLowerCase()) ||
                       target.toLowerCase().includes(String(className || "").toLowerCase());
            };

            const getScheduledDaysForTest = testId => {
                const days = new Set();
                existingSchedules.forEach(s => {
                    if (String(s["ID Test"]) !== String(testId)) return;
                    if (selectedClassIds.size > 0 && !selectedClassIds.has(String(s["ID Kelas"]))) return;
                    const d = String(s["Hari Ke"] || "").trim().replace(/\D/g, "");
                    days.add(d ? `Hari Ke-${parseInt(d, 10)}` : "Lainnya");
                });
                return Array.from(days);
            };

            const updateSummary = () => {
                const cCount = selectedClassIds.size;
                const tCount = selectedTestIds.size;
                const total = cCount * tCount;
                const hari = (hariKeInput && hariKeInput.value.trim()) || "1";
                const cBadge = document.getElementById("dayChkClassBadge");
                const tBadge = document.getElementById("dayChkTestBadge");
                const sumText = document.getElementById("dayChkSummaryText");
                const submitBtn = document.getElementById("btnSubmitDayChecklist");
                if (cBadge) cBadge.textContent = `${cCount} Kelas`;
                if (tBadge) tBadge.textContent = `${tCount} Bank Soal`;
                if (sumText) sumText.textContent = `${tCount} Bank Soal × ${cCount} Kelas = ${total} Jadwal akan dibuat untuk Hari Ke-${hari}`;
                if (submitBtn) submitBtn.innerHTML = `<i class="bi bi-check2-circle me-1"></i> Simpan ${total} Jadwal (Hari Ke-${UTIL.escapeHtml(hari)})`;
            };

            const renderClasses = () => {
                if (!classes.length) {
                    classListEl.innerHTML = `<div class="col-12 text-center py-2 text-secondary small">Belum ada data kelas.</div>`;
                    return;
                }
                classListEl.innerHTML = classes.map(c => {
                    const cid = String(c.ID);
                    const domId = "dayChkCls_" + cid.replace(/[^A-Za-z0-9_-]/g, "_");
                    const checked = selectedClassIds.has(cid) ? "checked" : "";
                    return `
                        <div class="col">
                            <label class="form-check p-2 border rounded-3 bg-white d-flex align-items-center h-100 shadow-sm mb-0" style="cursor:pointer;" for="${domId}">
                                <input class="form-check-input chkDayClass ms-1 me-2 mt-0" type="checkbox" value="${UTIL.escapeHtml(cid)}" id="${domId}" ${checked}>
                                <span class="small fw-semibold text-truncate">${UTIL.escapeHtml(c["Nama Kelas"] || cid)}</span>
                            </label>
                        </div>`;
                }).join("");

                classListEl.querySelectorAll(".chkDayClass").forEach(cb => {
                    cb.onchange = () => {
                        if (cb.checked) selectedClassIds.add(cb.value);
                        else selectedClassIds.delete(cb.value);
                        renderTests();
                        updateSummary();
                    };
                });
            };

            const renderTests = () => {
                const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
                const filterByClass = matchOnlyChk && matchOnlyChk.checked && selectedClassIds.size > 0;
                const selectedClassNames = classes
                    .filter(c => selectedClassIds.has(String(c.ID)))
                    .map(c => String(c["Nama Kelas"] || c.ID));

                const visibleTests = tests.filter(t => {
                    const textMatch = !q || [t["Nama Test"], t["ID Test"], t.Kelas, t.Paket].join(" ").toLowerCase().includes(q);
                    if (!textMatch) return false;
                    if (!filterByClass) return true;
                    return selectedClassNames.some(cn => matchTestToClassName(t.Kelas, cn));
                });

                if (!visibleTests.length) {
                    testListEl.innerHTML = `<div class="col-12 text-center py-4 text-secondary small">
                        ${filterByClass ? 'Tidak ada Bank Soal yang cocok dengan kelas terpilih. Matikan sakelar <strong>"Sesuai kelas terpilih saja"</strong> untuk melihat semua Bank Soal.' : 'Tidak ada Bank Soal yang ditemukan.'}
                    </div>`;
                    return;
                }

                testListEl.innerHTML = visibleTests.map(t => {
                    const tid = String(t["ID Test"]);
                    const domId = "dayChkTst_" + tid.replace(/[^A-Za-z0-9_-]/g, "_");
                    const checked = selectedTestIds.has(tid) ? "checked" : "";
                    const existingDays = getScheduledDaysForTest(tid);
                    const dayBadges = existingDays.map(d => `<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(d)}</span>`).join(" ");
                    return `
                        <div class="col">
                            <label class="form-check p-2 border rounded-3 ${checked ? 'border-primary bg-primary-subtle' : 'bg-light'} d-flex align-items-start gap-2 h-100 mb-0" style="cursor:pointer;" for="${domId}">
                                <input class="form-check-input chkDayTest ms-1 mt-1" type="checkbox" value="${UTIL.escapeHtml(tid)}" id="${domId}" ${checked}>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="fw-bold small text-dark text-truncate">${UTIL.escapeHtml(t["Nama Test"] || tid)}</div>
                                    <div class="d-flex flex-wrap gap-1 mt-1">
                                        <span class="badge bg-white text-dark border">${UTIL.escapeHtml(tid)}</span>
                                        ${t.Kelas ? `<span class="badge bg-secondary-subtle text-dark border">${UTIL.escapeHtml(t.Kelas)}</span>` : ""}
                                        ${t.Paket ? `<span class="badge bg-warning-subtle text-dark border">${UTIL.escapeHtml(t.Paket)}</span>` : ""}
                                        ${dayBadges}
                                    </div>
                                </div>
                            </label>
                        </div>`;
                }).join("");

                testListEl.querySelectorAll(".chkDayTest").forEach(cb => {
                    cb.onchange = () => {
                        if (cb.checked) selectedTestIds.add(cb.value);
                        else selectedTestIds.delete(cb.value);
                        const card = cb.closest("label");
                        if (card) {
                            card.classList.toggle("border-primary", cb.checked);
                            card.classList.toggle("bg-primary-subtle", cb.checked);
                            card.classList.toggle("bg-light", !cb.checked);
                        }
                        updateSummary();
                    };
                });
            };

            document.getElementById("btnDayChkAllClasses").onclick = () => {
                classes.forEach(c => selectedClassIds.add(String(c.ID)));
                renderClasses();
                renderTests();
                updateSummary();
            };
            document.getElementById("btnDayChkNoneClasses").onclick = () => {
                selectedClassIds.clear();
                renderClasses();
                renderTests();
                updateSummary();
            };
            document.getElementById("btnDayChkSelectAllTests").onclick = () => {
                testListEl.querySelectorAll(".chkDayTest").forEach(cb => selectedTestIds.add(cb.value));
                renderTests();
                updateSummary();
            };
            document.getElementById("btnDayChkClearTests").onclick = () => {
                selectedTestIds.clear();
                renderTests();
                updateSummary();
            };
            if (matchOnlyChk) matchOnlyChk.onchange = renderTests;
            if (searchInput) searchInput.oninput = renderTests;
            if (hariKeInput) hariKeInput.oninput = updateSummary;

            document.getElementById("btnSubmitDayChecklist").onclick = () => {
                const hariKe = hariKeInput ? hariKeInput.value.trim() : "";
                const tanggal = tanggalInput ? tanggalInput.value : "";
                const jamMulai = jamMulaiInput ? jamMulaiInput.value : "";
                const jamSelesai = jamSelesaiInput ? jamSelesaiInput.value : "";
                const tipeUjian = tipeSelect ? tipeSelect.value : "Utama";

                if (!hariKe) { UI.toast("Hari Ke- wajib diisi."); return; }
                if (!tanggal) { UI.toast("Tanggal ujian wajib diisi."); return; }
                if (!jamMulai || !jamSelesai) { UI.toast("Jam mulai dan selesai wajib diisi."); return; }
                if (!selectedClassIds.size) { UI.toast("Pilih minimal 1 kelas peserta."); return; }
                if (!selectedTestIds.size) { UI.toast("Centang minimal 1 Bank Soal / Mapel."); return; }

                UI.loading(true);
                API.saveDayChecklistSchedules({
                    hariKe: hariKe,
                    tanggal: tanggal,
                    jamMulai: jamMulai,
                    jamSelesai: jamSelesai,
                    tipeUjian: tipeUjian,
                    classIds: Array.from(selectedClassIds),
                    testIds: Array.from(selectedTestIds)
                }, res => {
                    UI.loading(false);
                    UI.toast(res.message);
                    if (res.success) {
                        const modalElem = document.getElementById("dayChecklistScheduleModal");
                        const modalInstance = bootstrap.Modal.getInstance(modalElem);
                        if (modalInstance) modalInstance.hide();
                        UI.loadSchedules();
                    }
                });
            };

            renderClasses();
            renderTests();
            updateSummary();
            const modal = new bootstrap.Modal(document.getElementById("dayChecklistScheduleModal"));
            modal.show();
        });
    },

    loadSchedules() {
        UI.loading(true); UI.setActiveMenu("menuSchedules");
        API.getSchedulesBundle(bundleRes => {
            UI.loading(false);
            if (!bundleRes || !bundleRes.success) { UI.toast((bundleRes && bundleRes.message) || "Gagal memuat jadwal"); return; }
            const clsRes = { success: true, data: bundleRes.data.classes || [] };
            const tstRes = { success: true, data: bundleRes.data.tests || [] };
            const result = { success: true, data: bundleRes.data.schedules || [] };
            (() => {
                    const schedules = result.data || [];
                    const normalizeDay = val => {
                        const raw = String(val === undefined || val === null ? "" : val).trim();
                        if (!raw) return "";
                        const digits = raw.replace(/\D/g, "");
                        return digits ? String(parseInt(digits, 10)) : raw;
                    };

                    const groupsMap = new Map();
                    schedules.forEach(item => {
                        const dayKey = normalizeDay(item["Hari Ke"]);
                        if (!groupsMap.has(dayKey)) groupsMap.set(dayKey, []);
                        groupsMap.get(dayKey).push(item);
                    });

                    const sortedKeys = Array.from(groupsMap.keys()).sort((a, b) => {
                        if (!a && b) return 1;
                        if (a && !b) return -1;
                        const na = parseInt(a, 10);
                        const nb = parseInt(b, 10);
                        if (!isNaN(na) && !isNaN(nb)) return na - nb;
                        return String(a).localeCompare(String(b));
                    });

                    const renderRow = item => {
                        const kelas = clsRes.data.find(c => String(c.ID) === String(item["ID Kelas"]));
                        const test = tstRes.data.find(t => String(t["ID Test"]) === String(item["ID Test"]));
                        const isActive = ["AKTIF","ACTIVE"].includes(String(item.Status).toUpperCase());
                        const link = item["Link Google Form"] || "";
                        const isLocked = String(item["Link Terkunci"] || "").toUpperCase() === "YA";
                        const escapedLink = UTIL.escapeHtml(link);
                        const linkStatus = link
                            ? `<div><a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(link))}" target="_blank" rel="noopener" class="text-primary text-decoration-none"><i class="bi bi-link-45deg"></i> Link</a></div>
                               <span class="badge ${isLocked ? 'bg-danger' : 'bg-success'}">${isLocked ? 'Terkunci' : 'Terbuka'}</span>
                               ${item["Link Diisi Oleh"] ? `<div class="small text-secondary">${UTIL.escapeHtml(item["Link Diisi Oleh"])}</div>` : ""}`
                            : `<span class="text-muted">Belum diisi</span>`;
                        const tipeBadge = String(item["Tipe Ujian"] || "Utama") === "Susulan"
                            ? `<span class="badge" style="background-color: #6b21a8; color: #fff;"><i class="bi bi-clock-history"></i> Susulan</span>`
                            : `<span class="badge bg-secondary text-white">Utama</span>`;
                        const escScheduleId = UTIL.escapeHtml(item.ID);
                        const nextStatus = isActive ? "NONAKTIF" : "AKTIF";
                        return `<tr class="schedule-row-item">
                            <td><code class="fw-bold text-dark">${escScheduleId}</code></td>
                            <td class="fw-bold">${UTIL.escapeHtml(test ? test["Nama Test"] : item["ID Test"])}</td>
                            <td>${UTIL.escapeHtml(kelas ? kelas["Nama Kelas"] : item["ID Kelas"])}</td>
                            <td>${UTIL.escapeHtml(item.Tanggal)}</td>
                            <td><code>${UTIL.escapeHtml(TIME_UTIL.normalize(item["Jam Mulai"]))} - ${UTIL.escapeHtml(TIME_UTIL.normalize(item["Jam Selesai"]))}</code></td>
                            <td>${tipeBadge}</td>
                            <td>
                                <button type="button" class="btn btn-sm p-0 border-0 bg-transparent btnToggleScheduleStatus" data-id="${escScheduleId}" data-next="${nextStatus}" title="Klik untuk ubah status">
                                    <span class="badge-status ${isActive ? 'badge-status-active' : 'badge-status-inactive'}">
                                        <i class="bi bi-${isActive ? 'check' : 'x'}-circle-fill"></i> ${isActive ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                </button>
                            </td>
                            <td>${linkStatus}</td>
                            <td class="text-center">
                                ${!isLocked ? `<button class="btn btn-sm btn-success btnFillScheduleLink me-1" data-id="${escScheduleId}" data-link="${escapedLink}"><i class="bi bi-link-45deg"></i> Isi Link</button>` : ""}
                                ${isLocked ? `<button class="btn btn-sm btn-outline-warning btnUnlockScheduleLink me-1" data-id="${escScheduleId}"><i class="bi bi-unlock"></i> Buka Kunci</button>` : ""}
                                <button class="btn btn-sm btn-outline-primary btnEditSchedule me-1" data-id="${escScheduleId}"><i class="bi bi-pencil-square"></i> Edit</button>
                                <button class="btn btn-sm btn-outline-danger btnDeleteSchedule" data-id="${escScheduleId}"><i class="bi bi-trash"></i> Hapus</button>
                            </td></tr>`;
                    };

                    let html = `
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                            <div>
                                <h4 class="m-0 fw-bold">Jadwal Ujian (Per Hari Ke-)</h4>
                                <div class="small text-secondary">Kelompokkan mapel &amp; kelas per Hari Ke-, atur tanggalnya sekaligus, dan aktifkan/nonaktifkan dengan cepat.</div>
                            </div>
                            <div class="d-flex flex-wrap gap-2 align-items-center">
                                <input type="search" id="searchSchedules" class="form-control form-control-sm" style="width:200px;" placeholder="Cari mapel / kelas / tanggal...">
                                <button id="btnAutoScheduleWizard" class="btn btn-info text-dark fw-bold"><i class="bi bi-magic me-1"></i> Wizard Bagi Jadwal</button>
                                <button id="btnPrintSchedules" class="btn btn-outline-dark fw-semibold"><i class="bi bi-printer me-1"></i> Print Jadwal</button>
                                <button id="btnDayChecklistSchedule" class="btn btn-primary fw-bold"><i class="bi bi-check2-square me-1"></i> Ceklis Jadwal Per Hari</button>
                                <button id="btnBatchSchedule" class="btn btn-success fw-bold"><i class="bi bi-lightning-charge-fill text-warning me-1"></i> Jadwal Cepat (Multi-Tingkat)</button>
                                <button id="btnCreateSchedule" class="btn btn-outline-primary"><i class="bi bi-plus-lg"></i> Tambah 1 Jadwal</button>
                            </div>
                        </div>`;

                    if (!schedules.length) {
                        html += `<div class="card border-0 shadow-sm"><div class="card-body text-center py-5 text-secondary">Belum ada jadwal ujian. Klik <strong>Ceklis Jadwal Per Hari</strong> untuk membuat jadwal per Hari Ke-.</div></div>`;
                    } else {
                        const todayObj = new Date();
                        const todayIso = todayObj.getFullYear() + "-" + String(todayObj.getMonth() + 1).padStart(2, "0") + "-" + String(todayObj.getDate()).padStart(2, "0");

                        const pairRowsHtml = sortedKeys.map((dk, dIdx) => {
                            const dayItems = groupsMap.get(dk) || [];
                            const dayLabel = dk ? `Hari Ke-${UTIL.escapeHtml(dk)}` : "Lainnya";
                            const clsStats = new Map();
                            dayItems.forEach(it => {
                                const cid = String(it["ID Kelas"] || "").trim();
                                if (!cid) return;
                                if (!clsStats.has(cid)) clsStats.set(cid, { total: 0, active: 0 });
                                const st = clsStats.get(cid);
                                st.total++;
                                if (["AKTIF","ACTIVE"].includes(String(it.Status).toUpperCase())) st.active++;
                            });
                            const clsChecks = Array.from(clsStats.entries()).map(([cid, st], cIdx) => {
                                const clsObj = clsRes.data.find(c => String(c.ID) === cid);
                                const clsLabel = clsObj ? clsObj["Nama Kelas"] : cid;
                                const allOn = st.active === st.total && st.total > 0;
                                const domId = `quickPair_${dIdx}_${cIdx}_${cid.replace(/[^A-Za-z0-9_-]/g, "_")}`;
                                return `
                                    <label class="btn btn-sm ${allOn ? 'btn-outline-success' : 'btn-outline-secondary'} d-inline-flex align-items-center gap-1 py-1 px-2 mb-0 bg-white text-dark" style="cursor:pointer;" for="${domId}">
                                        <input class="form-check-input m-0 chkQuickPair" type="checkbox" data-day="${UTIL.escapeHtml(dk)}" data-class="${UTIL.escapeHtml(cid)}" id="${domId}">
                                        <span class="fw-semibold">${UTIL.escapeHtml(clsLabel)}</span>
                                        <span class="badge ${allOn ? 'bg-success' : (st.active > 0 ? 'bg-warning text-dark' : 'bg-secondary')}">${st.active}/${st.total}</span>
                                    </label>`;
                            }).join("");
                            return `
                                <div class="d-flex flex-wrap align-items-center gap-2 p-2 rounded border bg-white">
                                    <span class="badge ${dk ? 'bg-primary' : 'bg-secondary'} px-2 py-1" style="min-width:92px;">${dayLabel}</span>
                                    <div class="d-flex flex-wrap gap-1 flex-grow-1">${clsChecks || '<span class="small text-muted">Belum ada kelas</span>'}</div>
                                </div>`;
                        }).join("");

                        html += `
                        <div class="card border-primary-subtle bg-primary-subtle bg-opacity-25 shadow-sm mb-3">
                            <div class="card-body py-3 px-3">
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                                    <div>
                                        <div class="fw-bold small text-primary-emphasis"><i class="bi bi-sliders2 me-1"></i>Aktivasi Susulan / Parsial (Pilih Pasangan Hari Ke- &amp; Kelas)</div>
                                        <div class="text-secondary" style="font-size:11px;">Contoh: centang <strong>Kelas 12</strong> di <strong>Hari Ke-1</strong> dan <strong>Kelas 7</strong> di <strong>Hari Ke-2</strong> untuk pelaksanaan di tanggal yang sama.</div>
                                    </div>
                                    <div class="d-flex align-items-center gap-2">
                                        <button type="button" id="btnQuickResetPairs" class="btn btn-xs btn-outline-secondary py-0 px-2">Reset Pilihan</button>
                                        <span id="quickDayClassSummary" class="badge bg-primary">0 Pilihan</span>
                                    </div>
                                </div>
                                <div class="d-flex flex-column gap-2">
                                    ${pairRowsHtml}
                                </div>
                                <div class="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-2 pt-2 border-top border-primary-subtle">
                                    <div class="d-flex align-items-center gap-2">
                                        <label class="form-label small fw-semibold mb-0" for="quickDayClassDate">Tanggal Pelaksanaan:</label>
                                        <input type="date" id="quickDayClassDate" class="form-control form-control-sm" style="width:auto;" value="${todayIso}">
                                    </div>
                                    <div class="form-check mb-0">
                                        <input class="form-check-input" type="checkbox" id="quickApplyDateChk" checked>
                                        <label class="form-check-label small" for="quickApplyDateChk">Terapkan tanggal</label>
                                    </div>
                                    <button type="button" id="btnQuickActivateDayClass" class="btn btn-sm btn-success fw-bold">
                                        <i class="bi bi-check-circle-fill me-1"></i>Aktifkan Terpilih
                                    </button>
                                    <button type="button" id="btnQuickDeactivateDayClass" class="btn btn-sm btn-outline-secondary fw-semibold">
                                        <i class="bi bi-x-circle me-1"></i>Nonaktifkan Terpilih
                                    </button>
                                </div>
                            </div>
                        </div>`;

                        html += `<div id="scheduleGroupsWrap" class="d-flex flex-column gap-3">`;
                        sortedKeys.forEach(dayKey => {
                            const items = groupsMap.get(dayKey) || [];
                            const activeCount = items.filter(it => ["AKTIF","ACTIVE"].includes(String(it.Status).toUpperCase())).length;
                            const firstDateInput = items.map(it => DATE_UTIL.toInput(it.Tanggal)).find(Boolean) || "";
                            const uniqueDates = Array.from(new Set(items.map(it => String(it.Tanggal || "").trim()).filter(Boolean)));
                            const dateSummary = uniqueDates.length === 1 ? uniqueDates[0] : (uniqueDates.length > 1 ? uniqueDates.join(", ") : "Belum diatur");
                            const dayTitle = dayKey ? `Hari Ke-${UTIL.escapeHtml(dayKey)}` : "Belum Masuk Hari Ke- (Lainnya)";
                            const escDayKey = UTIL.escapeHtml(dayKey);
                            const headerBg = dayKey ? "bg-primary-subtle border-primary-subtle" : "bg-light border-secondary-subtle";

                            const classStatsMap = new Map();
                            items.forEach(it => {
                                const cid = String(it["ID Kelas"] || "").trim();
                                if (!cid) return;
                                if (!classStatsMap.has(cid)) classStatsMap.set(cid, { total: 0, active: 0 });
                                const st = classStatsMap.get(cid);
                                st.total++;
                                if (["AKTIF","ACTIVE"].includes(String(it.Status).toUpperCase())) st.active++;
                            });
                            const classChipsHtml = Array.from(classStatsMap.entries()).map(([cid, st]) => {
                                const clsObj = clsRes.data.find(c => String(c.ID) === cid);
                                const clsLabel = clsObj ? clsObj["Nama Kelas"] : cid;
                                const allOn = st.active === st.total && st.total > 0;
                                const nextSt = allOn ? "NONAKTIF" : "AKTIF";
                                return `
                                    <div class="btn-group btn-group-sm" role="group">
                                        <button type="button" class="btn btn-outline-secondary py-0 px-2 btnFilterDayClass" data-day="${escDayKey}" data-class="${UTIL.escapeHtml(cid)}" title="Filter tabel untuk kelas ini">
                                            ${UTIL.escapeHtml(clsLabel)} <span class="badge ${allOn ? 'bg-success' : (st.active > 0 ? 'bg-warning text-dark' : 'bg-secondary')} ms-1">${st.active}/${st.total}</span>
                                        </button>
                                        <button type="button" class="btn ${allOn ? 'btn-success' : 'btn-outline-success'} py-0 px-2 btnToggleDayClass" data-day="${escDayKey}" data-class="${UTIL.escapeHtml(cid)}" data-next="${nextSt}" title="${allOn ? 'Nonaktifkan kelas ini di ' + dayTitle : 'Aktifkan kelas ini di ' + dayTitle}">
                                            <i class="bi bi-${allOn ? 'toggle-on' : 'toggle-off'}"></i>
                                        </button>
                                    </div>`;
                            }).join("");

                            html += `
                                <div class="card border shadow-sm schedule-day-group" data-day="${escDayKey}">
                                    <div class="card-header ${headerBg} d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                                        <div class="d-flex flex-wrap align-items-center gap-2">
                                            <span class="badge ${dayKey ? 'bg-primary' : 'bg-secondary'} fs-6 px-3 py-2">${dayTitle}</span>
                                            <span class="badge bg-white text-dark border">${items.length} Jadwal</span>
                                            <span class="badge ${activeCount > 0 ? 'bg-success' : 'bg-secondary'}">${activeCount} Aktif</span>
                                            <span class="small text-secondary ms-1"><i class="bi bi-calendar-event me-1"></i>Tanggal: <strong>${UTIL.escapeHtml(dateSummary)}</strong></span>
                                        </div>
                                        <div class="d-flex flex-wrap align-items-center gap-2">
                                            <div class="input-group input-group-sm" style="width:auto;">
                                                <input type="date" class="form-control schedule-day-date-input" value="${UTIL.escapeHtml(firstDateInput)}" title="Pilih tanggal untuk ${dayTitle}">
                                                <button type="button" class="btn btn-primary fw-semibold btnApplyDayDate" data-day="${escDayKey}">
                                                    <i class="bi bi-calendar-check me-1"></i>Atur Tanggal
                                                </button>
                                            </div>
                                            <button type="button" class="btn btn-sm btn-success fw-semibold btnToggleDayStatus" data-day="${escDayKey}" data-status="AKTIF" title="Aktifkan semua jadwal di ${dayTitle}">
                                                <i class="bi bi-check-circle me-1"></i>Aktifkan Semua
                                            </button>
                                            <button type="button" class="btn btn-sm btn-outline-secondary fw-semibold btnToggleDayStatus" data-day="${escDayKey}" data-status="NONAKTIF" title="Nonaktifkan semua jadwal di ${dayTitle}">
                                                <i class="bi bi-x-circle me-1"></i>Nonaktifkan
                                            </button>
                                            <button type="button" class="btn btn-sm btn-outline-primary fw-semibold btnAddToDay" data-day="${escDayKey}" data-date="${UTIL.escapeHtml(firstDateInput)}">
                                                <i class="bi bi-plus-lg"></i> Tambah
                                            </button>
                                        </div>
                                    </div>
                                    ${classChipsHtml ? `<div class="px-3 py-2 bg-light border-bottom d-flex flex-wrap align-items-center gap-2">
                                        <span class="small fw-semibold text-secondary"><i class="bi bi-people me-1"></i>Aktifkan / Filter Per Kelas:</span>
                                        ${classChipsHtml}
                                    </div>` : ""}
                                    <div class="table-responsive">
                                        <table class="table table-hover table-striped mb-0 align-middle">
                                            <thead><tr><th>ID</th><th>Ujian</th><th>Kelas</th><th>Tanggal</th><th>Waktu</th><th>Tipe</th><th>Status</th><th>Link Form</th><th class="text-center">Aksi</th></tr></thead>
                                            <tbody>
                                                ${items.map(renderRow).join("")}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>`;
                        });
                        html += `</div>`;
                    }
                    document.getElementById("pageTitle").textContent = "Jadwal";
                    document.getElementById("adminContent").innerHTML = html;

                    const searchInput = document.getElementById("searchSchedules");
                    if (searchInput) {
                        searchInput.addEventListener("input", () => {
                            const q = searchInput.value.trim().toLowerCase();
                            document.querySelectorAll(".schedule-day-group").forEach(group => {
                                let visibleRows = 0;
                                group.querySelectorAll(".schedule-row-item").forEach(row => {
                                    const match = !q || row.textContent.toLowerCase().includes(q);
                                    row.classList.toggle("d-none", !match);
                                    if (match) visibleRows++;
                                });
                                group.classList.toggle("d-none", q && visibleRows === 0);
                            });
                        });
                    }

                    document.getElementById("btnCreateSchedule").onclick = () => UI.openFormModal("schedule");
                    document.getElementById("btnBatchSchedule").onclick = () => UI.openBatchScheduleModal();
                    const dayChkBtn = document.getElementById("btnDayChecklistSchedule");
                    if (dayChkBtn) dayChkBtn.onclick = () => UI.openDayChecklistModal();
                    const wizBtn = document.getElementById("btnAutoScheduleWizard");
                    if (wizBtn) wizBtn.onclick = () => UI.openAutoScheduleWizardModal();
                    const printSchedBtn = document.getElementById("btnPrintSchedules");
                    if (printSchedBtn) printSchedBtn.onclick = () => UI.openPrintScheduleModal(schedules, clsRes.data, tstRes.data, sortedKeys);
                    document.querySelectorAll(".btnAddToDay").forEach(btn => {
                        btn.onclick = function() {
                            UI.openDayChecklistModal({
                                hariKe: this.dataset.day || "1",
                                tanggal: this.dataset.date || ""
                            });
                        };
                    });
                    document.querySelectorAll(".btnApplyDayDate").forEach(btn => {
                        btn.onclick = function() {
                            const group = this.closest(".schedule-day-group");
                            const dateInput = group ? group.querySelector(".schedule-day-date-input") : null;
                            const newDate = dateInput ? dateInput.value : "";
                            const dayKey = this.dataset.day || "";
                            if (!newDate) { UI.toast("Pilih tanggal terlebih dahulu."); return; }
                            UI.loading(true);
                            API.updateScheduleDayDate(dayKey, newDate, res => {
                                UI.loading(false);
                                UI.toast(res.message);
                                if (res.success) UI.loadSchedules();
                            });
                        };
                    });
                    document.querySelectorAll(".btnToggleDayStatus").forEach(btn => {
                        btn.onclick = function() {
                            const dayKey = this.dataset.day || "";
                            const nextStatus = this.dataset.status || "AKTIF";
                            UI.loading(true);
                            API.toggleScheduleDayStatus(dayKey, nextStatus, res => {
                                UI.loading(false);
                                UI.toast(res.message);
                                if (res.success) UI.loadSchedules();
                            });
                        };
                    });
                    document.querySelectorAll(".btnToggleDayClass").forEach(btn => {
                        btn.onclick = function() {
                            const dayKey = this.dataset.day || "";
                            const classId = this.dataset.class || "";
                            const nextStatus = this.dataset.next || "AKTIF";
                            UI.loading(true);
                            API.updateScheduleDayAndClass({
                                hariKe: dayKey,
                                classIds: classId ? [classId] : [],
                                status: nextStatus
                            }, res => {
                                UI.loading(false);
                                UI.toast(res.message);
                                if (res.success) UI.loadSchedules();
                            });
                        };
                    });
                    document.querySelectorAll(".btnFilterDayClass").forEach(btn => {
                        btn.onclick = function() {
                            const group = this.closest(".schedule-day-group");
                            if (!group) return;
                            const targetCid = this.dataset.class || "";
                            const wasActive = this.classList.contains("active");
                            group.querySelectorAll(".btnFilterDayClass").forEach(b => b.classList.remove("active", "btn-primary", "text-white"));
                            const clsObj = clsRes.data.find(c => String(c.ID) === targetCid);
                            const clsName = clsObj ? String(clsObj["Nama Kelas"] || "").toLowerCase() : targetCid.toLowerCase();
                            group.querySelectorAll(".schedule-row-item").forEach(row => {
                                if (wasActive) {
                                    row.classList.remove("d-none");
                                } else {
                                    const rowClsText = (row.children[2] ? row.children[2].textContent : "").trim().toLowerCase();
                                    row.classList.toggle("d-none", rowClsText !== clsName);
                                }
                            });
                            if (!wasActive) {
                                this.classList.add("active", "btn-primary", "text-white");
                            }
                        };
                    });
                    const updateQuickSummary = () => {
                        const pCount = document.querySelectorAll(".chkQuickPair:checked").length;
                        const sumBadge = document.getElementById("quickDayClassSummary");
                        if (sumBadge) sumBadge.textContent = `${pCount} Pilihan`;
                    };
                    document.querySelectorAll(".chkQuickPair").forEach(cb => {
                        cb.onchange = updateQuickSummary;
                    });
                    const resetPairsBtn = document.getElementById("btnQuickResetPairs");
                    if (resetPairsBtn) {
                        resetPairsBtn.onclick = () => {
                            document.querySelectorAll(".chkQuickPair").forEach(cb => { cb.checked = false; });
                            updateQuickSummary();
                        };
                    }

                    const runQuickDayClass = statusVal => {
                        const pairs = Array.from(document.querySelectorAll(".chkQuickPair:checked")).map(cb => ({
                            hariKe: cb.dataset.day || "",
                            classId: cb.dataset.class || ""
                        }));
                        const dateEl = document.getElementById("quickDayClassDate");
                        const applyDateEl = document.getElementById("quickApplyDateChk");
                        if (!pairs.length) { UI.toast("Centang minimal 1 kelas pada Hari Ke- yang diinginkan."); return; }
                        const tanggal = (applyDateEl && applyDateEl.checked && dateEl) ? dateEl.value : "";
                        UI.loading(true);
                        API.updateScheduleDayAndClass({
                            pairs: pairs,
                            status: statusVal,
                            tanggal: tanggal
                        }, res => {
                            UI.loading(false);
                            UI.toast(res.message);
                            if (res.success) UI.loadSchedules();
                        });
                    };
                    const quickActBtn = document.getElementById("btnQuickActivateDayClass");
                    const quickDeactBtn = document.getElementById("btnQuickDeactivateDayClass");
                    if (quickActBtn) quickActBtn.onclick = () => runQuickDayClass("AKTIF");
                    if (quickDeactBtn) quickDeactBtn.onclick = () => runQuickDayClass("NONAKTIF");
                    document.querySelectorAll(".btnToggleScheduleStatus").forEach(btn => {
                        btn.onclick = function() {
                            const id = this.dataset.id;
                            const nextStatus = this.dataset.next || "AKTIF";
                            UI.loading(true);
                            API.toggleScheduleStatus(id, nextStatus, res => {
                                UI.loading(false);
                                UI.toast(res.message);
                                if (res.success) UI.loadSchedules();
                            });
                        };
                    });
                    document.querySelectorAll(".btnEditSchedule").forEach(btn => {
                        btn.onclick = function() { UI.openFormModal("schedule", result.data.find(i => String(i.ID) === String(this.dataset.id))); };
                    });
                    document.querySelectorAll(".btnDeleteSchedule").forEach(btn => {
                        btn.onclick = function() { UI.openDeleteModal("schedule", this.dataset.id); };
                    });
                    document.querySelectorAll(".btnUnlockScheduleLink").forEach(btn => {
                        btn.onclick = function() {
                            const scheduleId = this.dataset.id;
                            UI.showConfirm({
                                title: "Buka Kunci Link Jadwal",
                                message: "Buka kunci dan kosongkan link jadwal ini agar guru bisa mengisi ulang?",
                                confirmText: "Buka Kunci",
                                confirmClass: "btn-warning text-dark"
                            }, () => {
                                UI.loading(true);
                                API.unlockScheduleFormLink(scheduleId, res => {
                                    UI.loading(false);
                                    UI.toast(res.message);
                                    if (res.success) UI.loadSchedules();
                                });
                            });
                        };
                    });
                    document.querySelectorAll(".btnFillScheduleLink").forEach(btn => {
                        btn.onclick = function() {
                            const scheduleId = this.dataset.id;
                            const currentLink = this.dataset.link || "";
                            UI.showPrompt({
                                title: "Isi Link Ujian Siswa",
                                label: "Masukkan link ujian siswa dari Google Form:",
                                value: currentLink,
                                placeholder: "https:" + "/" + "/docs.google.com/forms/...",
                                errorText: "Link ujian siswa harus diisi."
                            }, url => {
                                UI.loading(true);
                                API.saveAdminScheduleFormLink(scheduleId, url, res => {
                                    UI.loading(false);
                                    UI.toast(res.message);
                                    if (res.success) UI.loadSchedules();
                                });
                            });
                        };
                    });
            })();
        });
    },

    openPrintScheduleModal(schedules, classes, tests, sortedKeys) {
        const statusSel = document.getElementById("printSchedStatus");
        const daySel = document.getElementById("printSchedDay");
        const clsSel = document.getElementById("printSchedClass");
        const previewEl = document.getElementById("printSchedulePreview");
        if (!statusSel || !daySel || !clsSel || !previewEl) return;

        const normDay = v => {
            const r = String(v === undefined || v === null ? "" : v).trim();
            const d = r.replace(/\D/g, "");
            return d ? String(parseInt(d, 10)) : r;
        };

        daySel.innerHTML = `<option value="ALL">Semua Hari</option>` + (sortedKeys || []).map(dk => {
            return `<option value="${UTIL.escapeHtml(dk)}">${dk ? "Hari Ke-" + UTIL.escapeHtml(dk) : "Belum Masuk Hari Ke-"}</option>`;
        }).join("");

        const usedClassIds = Array.from(new Set((schedules || []).map(s => String(s["ID Kelas"] || "").trim()).filter(Boolean)));
        clsSel.innerHTML = `<option value="ALL">Semua Kelas</option>` + usedClassIds.map(cid => {
            const cObj = (classes || []).find(c => String(c.ID) === cid);
            return `<option value="${UTIL.escapeHtml(cid)}">${UTIL.escapeHtml(cObj ? cObj["Nama Kelas"] : cid)}</option>`;
        }).join("");

        const schoolName = (document.getElementById("adminSchoolName") && document.getElementById("adminSchoolName").textContent.trim()) || "PORTAL TEST";

        const buildPrintTableHtml = () => {
            const fStatus = statusSel.value;
            const fDay = daySel.value;
            const fClass = clsSel.value;

            const getClassLabel = item => {
                const clsObj = (classes || []).find(c => String(c.ID) === String(item["ID Kelas"]));
                return clsObj ? String(clsObj["Nama Kelas"] || item["ID Kelas"]) : String(item["ID Kelas"] || "");
            };

            const filtered = (schedules || []).filter(item => {
                const isAct = ["AKTIF","ACTIVE"].includes(String(item.Status).toUpperCase());
                if (fStatus === "AKTIF" && !isAct) return false;
                if (fDay !== "ALL" && normDay(item["Hari Ke"]) !== fDay) return false;
                if (fClass !== "ALL" && String(item["ID Kelas"] || "").trim() !== fClass) return false;
                return true;
            }).sort((a, b) => {
                const cmpCls = getClassLabel(a).localeCompare(getClassLabel(b), "id", { numeric: true, sensitivity: "base" });
                if (cmpCls !== 0) return cmpCls;
                const da = parseInt(normDay(a["Hari Ke"]) || "9999", 10);
                const db = parseInt(normDay(b["Hari Ke"]) || "9999", 10);
                if (da !== db) return da - db;
                return String(a["Jam Mulai"] || "").localeCompare(String(b["Jam Mulai"] || ""));
            });

            if (!filtered.length) {
                return `<div class="text-center py-4 text-secondary">Tidak ada jadwal yang sesuai filter.</div>`;
            }

            const rowsHtml = filtered.map(item => {
                const clsLabel = getClassLabel(item);
                const tstObj = (tests || []).find(t => String(t["ID Test"]) === String(item["ID Test"]));
                const dKey = normDay(item["Hari Ke"]);
                const dayTxt = dKey ? `Hari Ke-${dKey}` : "-";
                return `<tr>
                    <td><strong>${UTIL.escapeHtml(dayTxt)}</strong></td>
                    <td>${UTIL.escapeHtml(item.Tanggal || "-")}</td>
                    <td>${UTIL.escapeHtml(clsLabel)}</td>
                    <td><strong>${UTIL.escapeHtml(tstObj ? tstObj["Nama Test"] : item["ID Test"])}</strong></td>
                </tr>`;
            }).join("");

            return `
                <div class="text-center mb-3">
                    <h5 class="fw-bold mb-1">${UTIL.escapeHtml(schoolName)}</h5>
                    <div class="fw-semibold">JADWAL PELAKSANAAN UJIAN</div>
                    <div class="small text-secondary">Dicetak pada: ${new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" })}</div>
                </div>
                <table class="table table-bordered table-sm align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th>Hari</th>
                            <th>Tanggal</th>
                            <th>Kelas</th>
                            <th>Mapel</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>`;
        };

        const renderPreview = () => {
            previewEl.innerHTML = buildPrintTableHtml();
        };
        statusSel.onchange = renderPreview;
        daySel.onchange = renderPreview;
        clsSel.onchange = renderPreview;
        renderPreview();

        document.getElementById("btnExecutePrintSchedule").onclick = () => {
            const content = buildPrintTableHtml();
            const win = window.open("", "_blank");
            if (!win) {
                UI.toast("Popup diblokir browser. Izinkan popup untuk mencetak jadwal.");
                return;
            }
            win.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Jadwal Ujian - ${UTIL.escapeHtml(schoolName)}</title>
                <style>
                    body { font-family: Arial, sans-serif; color: #111; margin: 24px; font-size: 12px; }
                    h5 { font-size: 16px; margin: 0 0 4px 0; }
                    .text-center { text-align: center; }
                    .mb-3 { margin-bottom: 16px; }
                    .fw-bold { font-weight: bold; }
                    .fw-semibold { font-weight: 600; }
                    .small { font-size: 11px; color: #555; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    th, td { border: 1px solid #333; padding: 6px 8px; text-align: left; }
                    th { background: #f1f5f9; }
                    @media print { body { margin: 12mm; } }
                </style>
                </head><body>${content}</body></html>`);
            win.document.close();
            setTimeout(() => { win.focus(); win.print(); }, 250);
        };

        const modal = new bootstrap.Modal(document.getElementById("printScheduleModal"));
        modal.show();
    },

    openAutoScheduleWizardModal() {
        UI.loading(true);
        API.getSchedulesBundle(bundleRes => {
            if (!bundleRes || !bundleRes.success) {
                UI.loading(false);
                UI.toast((bundleRes && bundleRes.message) || "Gagal memuat data jadwal.");
                return;
            }
            API.getSubjects(subRes => {
                UI.loading(false);
                const classes = (bundleRes.data && bundleRes.data.classes) || [];
                const tests = (bundleRes.data && bundleRes.data.tests) || [];
                const subjects = (subRes && subRes.success && Array.isArray(subRes.data)) ? subRes.data : [];

                const startDateEl = document.getElementById("wizStartDate");
                const totalDaysEl = document.getElementById("wizTotalDays");
                const skipSundayEl = document.getElementById("wizSkipSunday");
                const jamMulaiEl = document.getElementById("wizJamMulai");
                const jamSelesaiEl = document.getElementById("wizJamSelesai");
                const tipeEl = document.getElementById("wizTipeUjian");
                const calcListEl = document.getElementById("wizCalcSubjectsList");
                const classListEl = document.getElementById("wizClassList");
                const previewWrap = document.getElementById("wizPreviewWrap");
                const previewBody = document.getElementById("wizPreviewBody");
                const saveAllBtn = document.getElementById("btnWizSaveAll");

                const today = new Date();
                if (startDateEl) {
                    startDateEl.value = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
                }
                if (previewWrap) previewWrap.classList.add("d-none");
                if (saveAllBtn) saveAllBtn.classList.add("d-none");

                const calcSubjectIds = new Set();
                const isDefaultCalc = sub => /\b(mtk|matematika|ipa|ipas|fisika|kimia|eko|ekonomi|akuntansi|hitung)\b/i.test(`${sub.ID || ""} ${sub["Nama Mapel"] || ""}`);
                subjects.forEach(s => {
                    if (isDefaultCalc(s)) calcSubjectIds.add(String(s.ID));
                });

                const selectedClassIds = new Set(classes.map(c => String(c.ID)));

                const updateBadges = () => {
                    const cb = document.getElementById("wizCalcBadge");
                    const kb = document.getElementById("wizClassBadge");
                    if (cb) cb.textContent = `${calcSubjectIds.size} Mapel`;
                    if (kb) kb.textContent = `${selectedClassIds.size} Kelas`;
                };

                if (calcListEl) {
                    calcListEl.innerHTML = subjects.length ? subjects.map((s, idx) => {
                        const sid = String(s.ID);
                        const domId = `wizCalc_${idx}_${sid.replace(/[^A-Za-z0-9_-]/g, "_")}`;
                        const checked = calcSubjectIds.has(sid) ? "checked" : "";
                        return `
                            <label class="btn btn-xs btn-outline-danger bg-white text-dark d-inline-flex align-items-center gap-1 py-1 px-2 mb-0" style="cursor:pointer;" for="${domId}">
                                <input class="form-check-input m-0 chkWizCalc" type="checkbox" value="${UTIL.escapeHtml(sid)}" id="${domId}" ${checked}>
                                <span class="small fw-semibold">${UTIL.escapeHtml(s["Nama Mapel"] || sid)}</span>
                            </label>`;
                    }).join("") : '<span class="small text-muted">Belum ada data mapel.</span>';
                    calcListEl.querySelectorAll(".chkWizCalc").forEach(cb => {
                        cb.onchange = () => {
                            if (cb.checked) calcSubjectIds.add(cb.value);
                            else calcSubjectIds.delete(cb.value);
                            updateBadges();
                        };
                    });
                }

                const renderWizClasses = () => {
                    if (!classListEl) return;
                    classListEl.innerHTML = classes.length ? classes.map((c, idx) => {
                        const cid = String(c.ID);
                        const domId = `wizCls_${idx}_${cid.replace(/[^A-Za-z0-9_-]/g, "_")}`;
                        const checked = selectedClassIds.has(cid) ? "checked" : "";
                        return `
                            <label class="btn btn-xs btn-outline-primary bg-white text-dark d-inline-flex align-items-center gap-1 py-1 px-2 mb-0" style="cursor:pointer;" for="${domId}">
                                <input class="form-check-input m-0 chkWizCls" type="checkbox" value="${UTIL.escapeHtml(cid)}" id="${domId}" ${checked}>
                                <span class="small fw-semibold">${UTIL.escapeHtml(c["Nama Kelas"] || cid)}</span>
                            </label>`;
                    }).join("") : '<span class="small text-muted">Belum ada data kelas.</span>';
                    classListEl.querySelectorAll(".chkWizCls").forEach(cb => {
                        cb.onchange = () => {
                            if (cb.checked) selectedClassIds.add(cb.value);
                            else selectedClassIds.delete(cb.value);
                            updateBadges();
                        };
                    });
                    updateBadges();
                };
                renderWizClasses();

                document.getElementById("btnWizAllClasses").onclick = () => {
                    classes.forEach(c => selectedClassIds.add(String(c.ID)));
                    renderWizClasses();
                };
                document.getElementById("btnWizNoneClasses").onclick = () => {
                    selectedClassIds.clear();
                    renderWizClasses();
                };

                const matchTestToClassName = (testKelasRaw, className) => {
                    const target = String(testKelasRaw || "").trim();
                    if (!target || /semua/i.test(target)) return true;
                    const clsNumMatch = String(className || "").match(/\d+/);
                    const clsNum = clsNumMatch ? parseInt(clsNumMatch[0], 10) : NaN;
                    const rangeMatch = target.match(/(\d+)\s*[-–]\s*(\d+)/);
                    if (rangeMatch && !isNaN(clsNum)) {
                        return clsNum >= parseInt(rangeMatch[1], 10) && clsNum <= parseInt(rangeMatch[2], 10);
                    }
                    const singleMatch = target.match(/\d+/);
                    if (singleMatch && !isNaN(clsNum)) {
                        return clsNum === parseInt(singleMatch[0], 10);
                    }
                    return String(className || "").toLowerCase().includes(target.toLowerCase()) ||
                           target.toLowerCase().includes(String(className || "").toLowerCase());
                };

                let plannedItems = [];
                let dayDates = {};

                const buildDayDates = (numDays, startStr, skipSun) => {
                    const map = {};
                    const cur = startStr ? new Date(startStr + "T00:00:00") : new Date();
                    for (let d = 1; d <= numDays; d++) {
                        if (skipSun && cur.getDay() === 0) {
                            cur.setDate(cur.getDate() + 1);
                        }
                        map[d] = cur.getFullYear() + "-" + String(cur.getMonth() + 1).padStart(2, "0") + "-" + String(cur.getDate()).padStart(2, "0");
                        cur.setDate(cur.getDate() + 1);
                    }
                    return map;
                };

                const renderPlanPreview = (numDays) => {
                    if (!previewBody || !previewWrap || !saveAllBtn) return;
                    previewWrap.classList.remove("d-none");
                    saveAllBtn.classList.toggle("d-none", plannedItems.length === 0);
                    const sumBadge = document.getElementById("wizPlanSummaryBadge");
                    if (sumBadge) sumBadge.textContent = `${plannedItems.length} Jadwal (${numDays} Hari)`;

                    if (!plannedItems.length) {
                        previewBody.innerHTML = `<div class="alert alert-warning mb-0">Tidak ada Bank Soal yang cocok dengan kelas terpilih.</div>`;
                        return;
                    }

                    let html = "";
                    for (let d = 1; d <= numDays; d++) {
                        const dayItems = plannedItems
                            .map((it, idx) => ({ it, idx }))
                            .filter(x => x.it.hariKe === d)
                            .sort((a, b) => a.it.className.localeCompare(b.it.className, "id", { numeric: true }));
                        const calcCount = dayItems.filter(x => x.it.isCalc).length;
                        const dayOptions = Array.from({ length: numDays }, (_, k) => `<option value="${k + 1}" ${k + 1 === d ? "selected" : ""}>Hari Ke-${k + 1}</option>`).join("");

                        html += `
                            <div class="card border shadow-sm">
                                <div class="card-header bg-light d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="badge bg-primary px-3 py-1">Hari Ke-${d}</span>
                                        <span class="badge bg-white text-dark border">${dayItems.length} Jadwal</span>
                                        ${calcCount > 0 ? `<span class="badge bg-danger-subtle text-danger border border-danger-subtle">${calcCount} Hitungan</span>` : ""}
                                    </div>
                                    <div class="d-flex align-items-center gap-2">
                                        <label class="small fw-semibold mb-0">Tanggal:</label>
                                        <input type="date" class="form-control form-control-sm wiz-day-date-input" data-day="${d}" value="${UTIL.escapeHtml(dayDates[d] || "")}" style="width:auto;">
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover mb-0 align-middle">
                                        <thead class="table-light"><tr><th>Kelas</th><th>Mapel / Bank Soal</th><th>Sifat</th><th width="140">Pindah Hari</th></tr></thead>
                                        <tbody>
                                            ${dayItems.length ? dayItems.map(({ it, idx }) => `
                                                <tr>
                                                    <td class="fw-semibold">${UTIL.escapeHtml(it.className)}</td>
                                                    <td>${UTIL.escapeHtml(it.testName)}</td>
                                                    <td>${it.isCalc ? '<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Hitungan</span>' : '<span class="badge bg-secondary-subtle text-dark border">Non-Hitungan</span>'}</td>
                                                    <td><select class="form-select form-select-sm wiz-move-day" data-idx="${idx}">${dayOptions}</select></td>
                                                </tr>
                                            `).join("") : '<tr><td colspan="4" class="text-center text-muted small py-2">Kosong</td></tr>'}
                                        </tbody>
                                    </table>
                                </div>
                            </div>`;
                    }
                    previewBody.innerHTML = html;

                    previewBody.querySelectorAll(".wiz-day-date-input").forEach(inp => {
                        inp.onchange = function() {
                            const dNum = parseInt(this.dataset.day, 10);
                            dayDates[dNum] = this.value;
                        };
                    });
                    previewBody.querySelectorAll(".wiz-move-day").forEach(sel => {
                        sel.onchange = function() {
                            const idx = parseInt(this.dataset.idx, 10);
                            const nextD = parseInt(this.value, 10);
                            if (plannedItems[idx] && nextD >= 1) {
                                plannedItems[idx].hariKe = nextD;
                                renderPlanPreview(numDays);
                            }
                        };
                    });
                };

                document.getElementById("btnWizGeneratePlan").onclick = () => {
                    const numDays = Math.max(1, Math.min(30, parseInt(totalDaysEl ? totalDaysEl.value : "5", 10) || 5));
                    const startStr = startDateEl ? startDateEl.value : "";
                    const skipSun = skipSundayEl ? skipSundayEl.checked : true;
                    if (!startStr) { UI.toast("Tanggal Hari Ke-1 wajib diisi."); return; }
                    if (!selectedClassIds.size) { UI.toast("Pilih minimal 1 kelas."); return; }

                    dayDates = buildDayDates(numDays, startStr, skipSun);

                    // 1. Kumpulkan semua pasangan (Kelas, Bank Soal) yang valid
                    const activeClasses = classes.filter(c => selectedClassIds.has(String(c.ID)));
                    const rawAssignments = [];
                    activeClasses.forEach(c => {
                        const cid = String(c.ID);
                        const cname = String(c["Nama Kelas"] || cid);
                        tests.forEach(t => {
                            if (t.Status && !["AKTIF", "ACTIVE"].includes(String(t.Status).toUpperCase())) return;
                            if (!matchTestToClassName(t.Kelas, cname)) return;
                            const subId = String(t["ID Mapel"] || "").trim();
                            const subObj = subjects.find(s => String(s.ID) === subId);
                            const subName = subObj ? String(subObj["Nama Mapel"] || subId) : (subId || String(t["Nama Test"] || ""));
                            const isCalc = calcSubjectIds.has(subId) || (!subId && isDefaultCalc({ "Nama Mapel": subName }));
                            rawAssignments.push({
                                classId: cid,
                                className: cname,
                                testId: String(t["ID Test"]),
                                testName: String(t["Nama Test"] || t["ID Test"]),
                                subjectId: subId || subName,
                                subjectName: subName,
                                isCalc: isCalc,
                                hariKe: 1
                            });
                        });
                    });

                    if (!rawAssignments.length) {
                        plannedItems = [];
                        renderPlanPreview(numDays);
                        return;
                    }

                    // 2. Kelompokkan per Mapel agar semua kelas mendapat mapel yang sama di hari yang sama
                    const bySubject = new Map();
                    rawAssignments.forEach(item => {
                        const key = item.subjectId;
                        if (!bySubject.has(key)) {
                            bySubject.set(key, {
                                key: key,
                                isCalc: item.isCalc,
                                items: [],
                                classSet: new Set()
                            });
                        }
                        const grp = bySubject.get(key);
                        grp.items.push(item);
                        grp.classSet.add(item.classId);
                        if (item.isCalc) grp.isCalc = true;
                    });

                    const subjectGroups = Array.from(bySubject.values()).sort((a, b) => {
                        if (a.isCalc !== b.isCalc) return a.isCalc ? -1 : 1;
                        return b.classSet.size - a.classSet.size;
                    });

                    // Tracking beban per (Kelas, Hari) & jumlah mapel hitungan per (Kelas, Hari)
                    const classDayCount = {};
                    const classDayCalc = {};
                    const dayTotalCount = {};
                    const dayCalcGroups = {};
                    for (let d = 1; d <= numDays; d++) {
                        dayTotalCount[d] = 0;
                        dayCalcGroups[d] = 0;
                    }
                    activeClasses.forEach(c => {
                        const cid = String(c.ID);
                        classDayCount[cid] = {};
                        classDayCalc[cid] = {};
                        for (let d = 1; d <= numDays; d++) {
                            classDayCount[cid][d] = 0;
                            classDayCalc[cid][d] = 0;
                        }
                    });

                    subjectGroups.forEach(grp => {
                        let bestDay = 1;
                        let bestScore = Infinity;
                        for (let d = 1; d <= numDays; d++) {
                            let maxClsCalcAfter = 0;
                            let maxClsLoadAfter = 0;
                            grp.classSet.forEach(cid => {
                                const cCalc = (classDayCalc[cid][d] || 0) + (grp.isCalc ? 1 : 0);
                                const cLoad = (classDayCount[cid][d] || 0) + 1;
                                if (cCalc > maxClsCalcAfter) maxClsCalcAfter = cCalc;
                                if (cLoad > maxClsLoadAfter) maxClsLoadAfter = cLoad;
                            });
                            const score =
                                (grp.isCalc ? (maxClsCalcAfter > 1 ? maxClsCalcAfter * 10000 : dayCalcGroups[d] * 500) : 0) +
                                maxClsLoadAfter * 100 +
                                dayTotalCount[d];
                            if (score < bestScore) {
                                bestScore = score;
                                bestDay = d;
                            }
                        }
                        grp.items.forEach(it => {
                            it.hariKe = bestDay;
                            classDayCount[it.classId][bestDay] = (classDayCount[it.classId][bestDay] || 0) + 1;
                            if (it.isCalc) classDayCalc[it.classId][bestDay] = (classDayCalc[it.classId][bestDay] || 0) + 1;
                            dayTotalCount[bestDay]++;
                        });
                        if (grp.isCalc) dayCalcGroups[bestDay]++;
                    });

                    // 3. Penyesuaian per kelas jika ada kelas yang bebannya belum merata (selisih > 1)
                    if (numDays > 1) {
                        activeClasses.forEach(c => {
                            const cid = String(c.ID);
                            for (let guard = 0; guard < 20; guard++) {
                                let minD = 1, maxD = 1;
                                for (let d = 2; d <= numDays; d++) {
                                    if (classDayCount[cid][d] < classDayCount[cid][minD]) minD = d;
                                    if (classDayCount[cid][d] > classDayCount[cid][maxD]) maxD = d;
                                }
                                if (classDayCount[cid][maxD] - classDayCount[cid][minD] <= 1) break;
                                // Cari item di maxD untuk kelas ini (utamakan non-hitungan, atau hitungan jika minD belum ada hitungan)
                                let candidate = rawAssignments.find(it => it.classId === cid && it.hariKe === maxD && !it.isCalc);
                                if (!candidate && (classDayCalc[cid][minD] || 0) === 0) {
                                    candidate = rawAssignments.find(it => it.classId === cid && it.hariKe === maxD);
                                }
                                if (!candidate) break;
                                candidate.hariKe = minD;
                                classDayCount[cid][maxD]--;
                                classDayCount[cid][minD]++;
                                if (candidate.isCalc) {
                                    classDayCalc[cid][maxD]--;
                                    classDayCalc[cid][minD]++;
                                }
                            }
                        });
                    }

                    plannedItems = rawAssignments;
                    renderPlanPreview(numDays);
                };

                if (saveAllBtn) {
                    saveAllBtn.onclick = () => {
                        if (!plannedItems.length) { UI.toast("Susun rancangan jadwal terlebih dahulu."); return; }
                        const jamMulai = (jamMulaiEl && jamMulaiEl.value) || "08:00";
                        const jamSelesai = (jamSelesaiEl && jamSelesaiEl.value) || "09:30";
                        const tipeUjian = (tipeEl && tipeEl.value) || "Utama";
                        const payloadItems = plannedItems.map(it => ({
                            hariKe: String(it.hariKe),
                            tanggal: dayDates[it.hariKe] || "",
                            jamMulai: jamMulai,
                            jamSelesai: jamSelesai,
                            classId: it.classId,
                            testId: it.testId,
                            tipeUjian: tipeUjian
                        }));
                        UI.loading(true);
                        API.saveWizardSchedules({ items: payloadItems }, res => {
                            UI.loading(false);
                            UI.toast((res && res.message) || "Jadwal wizard tersimpan.");
                            if (res && res.success) {
                                const modalEl = document.getElementById("autoScheduleWizardModal");
                                if (modalEl && bootstrap.Modal.getInstance(modalEl)) {
                                    bootstrap.Modal.getInstance(modalEl).hide();
                                }
                                UI.loadSchedules();
                            }
                        });
                    };
                }

                const modal = new bootstrap.Modal(document.getElementById("autoScheduleWizardModal"));
                modal.show();
            });
        });
    }
});

/* ==========================================================
   PENGATURAN
========================================================== */
Object.assign(UI, {
    loadSettings() {
        UI.loading(true); UI.setActiveMenu("menuSettings");
        API.getSettings(result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            const data = result.data || {};
            const baseFallbackUrl = data["URL Portal Semua"] || data["URL Portal Petugas"] || window.location.href;
            const studentPortalUrl = data["URL Portal Siswa"] || UTIL.withPortalMode(baseFallbackUrl, "siswa");
            const teacherPortalUrl = data["URL Portal Guru"] || UTIL.withPortalMode(baseFallbackUrl, "guru");
            const allPortalUrl = data["URL Portal Semua"] || UTIL.withPortalMode(baseFallbackUrl, "all");
            const adminPortalUrl = data["URL Portal Admin"] || UTIL.withPortalMode(baseFallbackUrl, "admin");
            document.getElementById("pageTitle").textContent = "Pengaturan";
            document.getElementById("adminContent").innerHTML = `
                <div class="row justify-content-center">
                    <div class="col-lg-8">
                        <div class="card shadow-sm border-0 rounded-4">
                            <div class="card-body p-4">
                                <h4 class="fw-bold mb-4">Pengaturan Aplikasi</h4>
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Nama Sekolah <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control" id="set_schoolName" value="${UTIL.escapeHtml(data["Nama Sekolah"] || '')}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">URL Logo Sekolah <span class="text-muted">(Opsional)</span></label>
                                    <input type="text" class="form-control" id="set_logo" value="${UTIL.escapeHtml(data["Logo"] || '')}" placeholder="https:&#47;&#47;...">
                                    <div class="form-text">Gunakan URL gambar langsung atau link Google Drive yang sudah dibagikan untuk siapa saja yang memiliki link. Nama file seperti logo.png tidak bisa dibuka langsung oleh Apps Script.</div>
                                </div>

                                <div class="p-3 p-md-4 mb-4 rounded-3 border bg-light">
                                    <div class="mb-3">
                                        <div class="small text-uppercase fw-bold text-primary mb-1">Alamat Akses Portal (3 Mode)</div>
                                        <h5 class="fw-bold mb-1">Link Portal Terpisah</h5>
                                        <div class="text-secondary small">Bagikan alamat sesuai peran agar setiap pengguna langsung masuk ke portal masing-masing.</div>
                                    </div>

                                    <div class="p-3 mb-3 rounded-3 border bg-white">
                                        <div class="d-flex flex-column flex-md-row justify-content-between gap-2 mb-2">
                                            <div>
                                                <span class="badge bg-primary-subtle text-primary border border-primary-subtle mb-1">1. Khusus Siswa</span>
                                                <div class="text-secondary small">Halaman ujian siswa saja (tanpa login Guru &amp; Admin).</div>
                                            </div>
                                            <button type="button" class="btn btn-primary btn-sm align-self-start" id="btnCopyStudentShare">
                                                <i class="bi bi-copy"></i> Salin Pesan Siswa
                                            </button>
                                        </div>
                                        <div class="mb-2">
                                            <label class="form-label fw-semibold small mb-1">Link Portal Khusus Siswa</label>
                                            <div class="input-group">
                                                <input type="text" class="form-control form-control-sm" id="studentPortalShareUrl" value="${UTIL.escapeHtml(studentPortalUrl)}" readonly>
                                                <button type="button" class="btn btn-outline-primary btn-sm" id="btnCopyStudentUrl"><i class="bi bi-link-45deg"></i> Salin Link</button>
                                            </div>
                                        </div>
                                        <div class="mb-2">
                                            <label class="form-label fw-semibold small mb-1">PIN Siswa</label>
                                            <div class="input-group">
                                                <input type="text" class="form-control form-control-sm fw-bold" id="studentPortalSharePin" value="${UTIL.escapeHtml(data["Password Portal"] || '')}" readonly>
                                                <button type="button" class="btn btn-outline-primary btn-sm" id="btnCopyStudentPin"><i class="bi bi-key"></i> Salin PIN</button>
                                            </div>
                                        </div>
                                        <textarea class="form-control form-control-sm" id="studentPortalShareMessage" rows="4" readonly></textarea>
                                    </div>

                                    <div class="p-3 mb-3 rounded-3 border bg-white">
                                        <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle mb-1">2. Khusus Guru</span>
                                        <div class="text-secondary small mb-2">Khusus halaman login &amp; panel Guru (tanpa menu Siswa dan login Admin).</div>
                                        <div class="input-group">
                                            <input type="text" class="form-control form-control-sm" id="teacherPortalShareUrl" value="${UTIL.escapeHtml(teacherPortalUrl)}" readonly>
                                            <button type="button" class="btn btn-outline-primary btn-sm" id="btnCopyTeacherUrl"><i class="bi bi-link-45deg"></i> Salin Link</button>
                                        </div>
                                    </div>

                                    <div class="p-3 mb-2 rounded-3 border bg-white">
                                        <span class="badge bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle mb-1">3. Semuanya (Siswa, Guru &amp; Admin)</span>
                                        <div class="text-secondary small mb-2">Portal lengkap dengan pilihan akses Siswa, Guru, dan Admin (URL utama tanpa parameter juga membuka mode ini).</div>
                                        <div class="input-group">
                                            <input type="text" class="form-control form-control-sm" id="allPortalShareUrl" value="${UTIL.escapeHtml(allPortalUrl)}" readonly>
                                            <button type="button" class="btn btn-outline-primary btn-sm" id="btnCopyAllUrl"><i class="bi bi-link-45deg"></i> Salin Link</button>
                                        </div>
                                    </div>

                                    <div class="pt-2 mt-2 border-top">
                                        <div class="small text-secondary mb-1">Shortcut Khusus Admin (opsional):</div>
                                        <div class="input-group input-group-sm">
                                            <input type="text" class="form-control" id="adminPortalShareUrl" value="${UTIL.escapeHtml(adminPortalUrl)}" readonly>
                                            <button type="button" class="btn btn-outline-secondary" id="btnCopyAdminUrl"><i class="bi bi-link-45deg"></i> Salin</button>
                                        </div>
                                    </div>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label fw-semibold">PIN Portal Siswa <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="set_portalPassword" value="${UTIL.escapeHtml(data["Password Portal"] || '')}">
                                        <button class="btn btn-outline-secondary fw-semibold" type="button" id="btnGenPortalPassword"><i class="bi bi-shuffle"></i> Acak PIN</button>
                                    </div>
                                    <div class="form-text text-muted">PIN yang digunakan oleh siswa untuk login masuk ke portal test.</div>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label fw-semibold">Sandi Buka Tab Baru (Siswa) <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="set_newTabPassword" value="${UTIL.escapeHtml(data["Sandi Tab Baru"] || '123456')}">
                                        <button class="btn btn-outline-secondary fw-semibold" type="button" id="btnGenNewTabPassword"><i class="bi bi-shuffle"></i> Acak Sandi</button>
                                    </div>
                                    <div class="form-text text-muted">Sandi yang wajib dimasukkan saat siswa menekan tombol <strong>Buka Tab Baru</strong> pada halaman ujian.</div>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label fw-semibold">Batas Maksimal Pelanggaran Ujian (Anti-Contek)</label>
                                    <div class="input-group">
                                        <input type="number" class="form-control" id="set_maxViolations" min="0" max="99" value="${UTIL.escapeHtml((data["Maks Pelanggaran"] !== undefined && data["Maks Pelanggaran"] !== "") ? data["Maks Pelanggaran"] : '3')}">
                                        <button type="button" class="btn btn-outline-primary fw-semibold" onclick="document.getElementById('set_maxViolations').value='0'">Tidak Dibatasi (0)</button>
                                        <button type="button" class="btn btn-outline-secondary fw-semibold" onclick="document.getElementById('set_maxViolations').value='3'">3x</button>
                                        <button type="button" class="btn btn-outline-secondary fw-semibold" onclick="document.getElementById('set_maxViolations').value='5'">5x</button>
                                        <button type="button" class="btn btn-outline-secondary fw-semibold" onclick="document.getElementById('set_maxViolations').value='10'">10x</button>
                                    </div>
                                    <div class="form-text text-muted">Isi <strong>0 (Tidak Dibatasi)</strong> jika pelanggaran hanya dicatat &amp; muncul peringatan tanpa mengunci ujian siswa. Isi <strong>1–99</strong> untuk mengunci otomatis saat batas tercapai.</div>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label fw-semibold">Link Referensi Materi (Google Doc / Folder Drive)</label>
                                    <input type="url" class="form-control" id="set_materialRefUrl" value="${UTIL.escapeHtml(data["Link Referensi Materi"] || '')}" placeholder="https://docs.google.com/document/d/... atau https://drive.google.com/drive/folders/...">
                                    <div class="form-text text-muted">Tempel 1 link Google Doc daftar/isi materi atau Folder Drive berisi file materi. Saat Admin/Guru mengetik di AI Soal, judul materi &amp; ringkasannya otomatis dicari dari sini sesuai Kelas &amp; Mapel.</div>
                                </div>
                                <hr>
                                <h5 class="fw-bold mt-4 mb-3 text-secondary">Kredensial Administrator</h5>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Username Admin <span class="text-danger">*</span></label>
                                        <input type="text" class="form-control" id="set_adminUsername" value="${UTIL.escapeHtml(data["Username Admin"] || '')}">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Password Admin <span class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <input type="password" class="form-control" id="set_adminPassword" value="${UTIL.escapeHtml(data["Password Admin"] || '')}">
                                            <button class="btn btn-outline-secondary" type="button" id="btnToggleAdminPassword" title="Tampilkan/Sembunyikan"><i class="bi bi-eye"></i></button>
                                            <button class="btn btn-outline-secondary fw-semibold" type="button" id="btnGenAdminPassword" title="Acak Password"><i class="bi bi-shuffle"></i> Acak</button>
                                        </div>
                                    </div>
                                </div>
                                <hr>
                                <h5 class="fw-bold mt-4 mb-3" style="color:#2563eb;">
                                    <i class="bi bi-stars me-2"></i>Integrasi AI Gemini &amp; Pengelolaan API Key
                                </h5>
                                <div class="p-3 rounded-3 border bg-light mb-3">
                                    <label class="form-label fw-bold text-dark d-block mb-2">
                                        <i class="bi bi-sliders me-1 text-primary"></i>Mode Penggunaan API Key AI:
                                    </label>
                                    <input type="hidden" id="set_apiKeyMode" value="${UTIL.escapeHtml(data["Mode API Key"] || "TERPUSAT")}">
                                    <div class="btn-group w-100 mb-2" role="group">
                                        <button type="button" id="btnModeTerpusat" class="btn ${(data["Mode API Key"] || "TERPUSAT") !== "PER_GURU" ? "btn-primary fw-bold" : "btn-outline-primary"}">
                                            <i class="bi bi-building-lock me-1"></i> API Key Terpusat (Admin)
                                        </button>
                                        <button type="button" id="btnModePerGuru" class="btn ${data["Mode API Key"] === "PER_GURU" ? "btn-primary fw-bold" : "btn-outline-primary"}">
                                            <i class="bi bi-people-fill me-1"></i> API Key Masing-masing Guru
                                        </button>
                                    </div>
                                    <div id="apiKeyModeDesc" class="small text-secondary">
                                        ${data["Mode API Key"] === "PER_GURU"
                                            ? "Setiap guru menggunakan Gemini API Key miliknya sendiri (diatur di akun Guru / Panel Guru)."
                                            : "Semua Admin &amp; Guru menggunakan 1 API Key Terpusat milik sekolah di bawah ini."}
                                    </div>
                                </div>
                                <div class="mb-4">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <label class="form-label fw-semibold mb-0">Gemini API Key Terpusat (Admin) <span class="text-muted">(Opsional)</span></label>
                                        <button type="button" id="btnHashAllKeysNow" class="btn btn-xs btn-outline-success py-0 px-2 small">
                                            <i class="bi bi-shield-lock me-1"></i>Hash Ulang API Key Sheet
                                        </button>
                                    </div>
                                    <textarea class="form-control font-monospace" id="set_geminiKey" rows="3" placeholder="AIza... (bisa isi lebih dari 1 API Key, pisahkan per baris / Enter atau koma)">${UTIL.escapeHtml(data["Gemini API Key"] || '')}</textarea>
                                    <div class="form-text">
                                        Dapatkan API Key gratis di <a href="https:&#47;&#47;aistudio.google.com/app/apikey" target="_blank">Google AI Studio</a>.
                                        <strong>Multi-API Key:</strong> Isi 1 key per baris (atau pisahkan koma). Jika Key #1 kuotanya habis/limit, sistem otomatis berpindah ke Key #2, #3, dst.
                                        API Key otomatis di-<strong>hash SHA-256</strong> di Spreadsheet &amp; dienkripsi di Vault server.
                                        ${data["Gemini API Key Hash"] ? `<div class="mt-1"><span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-shield-lock-fill me-1"></i>Terproteksi${Number(data["Gemini API Key Count"] || 0) > 1 ? ` (${Number(data["Gemini API Key Count"])} API Key)` : ""}</span> <code class="small">${UTIL.escapeHtml(data["Gemini API Key Hash"].slice(0, 27))}...</code></div>` : ""}
                                    </div>
                                </div>
                                <div class="d-flex justify-content-end mt-4">
                                    <button type="button" id="btnSaveSettings" class="btn btn-primary px-4 py-2">
                                        <i class="bi bi-save"></i> Simpan Perubahan
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;

            const refreshStudentShare = () => {
                const url = document.getElementById("studentPortalShareUrl").value.trim();
                const pin = document.getElementById("set_portalPassword").value.trim();
                document.getElementById("studentPortalSharePin").value = pin;
                document.getElementById("studentPortalShareMessage").value =
                    `Link Portal Siswa:\n${url}\n\nPIN: ${pin}\n\nSilakan buka link, masukkan PIN, lalu isi Nama Lengkap sesuai data sekolah.`;
            };

            document.getElementById("set_portalPassword").addEventListener("input", refreshStudentShare);
            document.getElementById("btnCopyStudentUrl").onclick = () => {
                UTIL.copyText(document.getElementById("studentPortalShareUrl").value, "Link portal khusus siswa berhasil disalin.");
            };
            document.getElementById("btnCopyTeacherUrl").onclick = () => {
                UTIL.copyText(document.getElementById("teacherPortalShareUrl").value, "Link portal khusus guru berhasil disalin.");
            };
            document.getElementById("btnCopyAllUrl").onclick = () => {
                UTIL.copyText(document.getElementById("allPortalShareUrl").value, "Link portal semuanya (Siswa, Guru & Admin) berhasil disalin.");
            };
            document.getElementById("btnCopyAdminUrl").onclick = () => {
                UTIL.copyText(document.getElementById("adminPortalShareUrl").value, "Link shortcut khusus admin berhasil disalin.");
            };
            document.getElementById("btnCopyStudentPin").onclick = () => {
                UTIL.copyText(document.getElementById("studentPortalSharePin").value, "PIN siswa berhasil disalin.");
            };
            document.getElementById("btnCopyStudentShare").onclick = () => {
                refreshStudentShare();
                UTIL.copyText(document.getElementById("studentPortalShareMessage").value, "Pesan untuk siswa berhasil disalin.");
            };
            refreshStudentShare();

            // Handler Acak PIN Portal
            document.getElementById("btnGenPortalPassword").onclick = () => {
                const chars = "0123456789";
                let pw = "";
                for (let i = 0; i < 6; i++) {
                    pw += chars.charAt(Math.floor(Math.random() * chars.length));
                }
                document.getElementById("set_portalPassword").value = pw;
                refreshStudentShare();
                UI.toast("PIN Portal acak berhasil dibuat (tekan Simpan untuk menyimpan).");
            };

            // Handler Acak Sandi Buka Tab Baru
            document.getElementById("btnGenNewTabPassword").onclick = () => {
                const chars = "0123456789";
                let pw = "";
                for (let i = 0; i < 6; i++) {
                    pw += chars.charAt(Math.floor(Math.random() * chars.length));
                }
                document.getElementById("set_newTabPassword").value = pw;
                UI.toast("Sandi Buka Tab Baru acak berhasil dibuat (tekan Simpan untuk menyimpan).");
            };

            // Handler Acak Password Admin
            document.getElementById("btnGenAdminPassword").onclick = () => {
                const chars = "ABCDEFGHJKLMNOPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
                let pw = "";
                for (let i = 0; i < 8; i++) {
                    pw += chars.charAt(Math.floor(Math.random() * chars.length));
                }
                document.getElementById("set_adminPassword").value = pw;
                document.getElementById("set_adminPassword").type = "text";
                document.getElementById("btnToggleAdminPassword").innerHTML = '<i class="bi bi-eye-slash"></i>';
                UI.toast("Password Admin acak berhasil dibuat (tekan Simpan untuk menyimpan).");
            };

            // Toggle Tampilkan/Sembunyikan Password Admin
            document.getElementById("btnToggleAdminPassword").onclick = () => {
                const input = document.getElementById("set_adminPassword");
                const btn = document.getElementById("btnToggleAdminPassword");
                if (input.type === "password") {
                    input.type = "text";
                    btn.innerHTML = '<i class="bi bi-eye-slash"></i>';
                } else {
                    input.type = "password";
                    btn.innerHTML = '<i class="bi bi-eye"></i>';
                }
            };

            const applyModeButtons = (modeVal) => {
                const isPerGuru = modeVal === "PER_GURU";
                document.getElementById("set_apiKeyMode").value = isPerGuru ? "PER_GURU" : "TERPUSAT";
                const bCenter = document.getElementById("btnModeTerpusat");
                const bGuru = document.getElementById("btnModePerGuru");
                if (bCenter) bCenter.className = "btn " + (!isPerGuru ? "btn-primary fw-bold" : "btn-outline-primary");
                if (bGuru) bGuru.className = "btn " + (isPerGuru ? "btn-primary fw-bold" : "btn-outline-primary");
                const desc = document.getElementById("apiKeyModeDesc");
                if (desc) {
                    desc.innerHTML = isPerGuru
                        ? "Setiap guru menggunakan Gemini API Key miliknya sendiri (diatur di akun Guru / Panel Guru)."
                        : "Semua Admin &amp; Guru menggunakan 1 API Key Terpusat milik sekolah di bawah ini.";
                }
            };

            const switchMode = (targetMode) => {
                UI.loading(true);
                API.setApiKeyMode(targetMode, res => {
                    UI.loading(false);
                    UI.toast(res.message);
                    if (res.success && res.data) applyModeButtons(res.data.mode);
                });
            };

            const btnTerpusat = document.getElementById("btnModeTerpusat");
            const btnPerGuru = document.getElementById("btnModePerGuru");
            if (btnTerpusat) btnTerpusat.onclick = () => switchMode("TERPUSAT");
            if (btnPerGuru) btnPerGuru.onclick = () => switchMode("PER_GURU");

            const btnHashNow = document.getElementById("btnHashAllKeysNow");
            if (btnHashNow) {
                btnHashNow.onclick = () => {
                    UI.loading(true);
                    API.hashAllApiKeys(res => {
                        UI.loading(false);
                        UI.toast(res.message);
                        if (res.success) UI.loadSettings();
                    });
                };
            }

            document.getElementById("btnSaveSettings").onclick = () => {
                const payload = {
                    "Nama Sekolah": document.getElementById("set_schoolName").value.trim(),
                    "Logo": document.getElementById("set_logo").value.trim(),
                    "Password Portal": document.getElementById("set_portalPassword").value.trim(),
                    "Sandi Tab Baru": document.getElementById("set_newTabPassword").value.trim(),
                    "Maks Pelanggaran": String(Math.max(0, parseInt((document.getElementById("set_maxViolations") && document.getElementById("set_maxViolations").value) || "3", 10) || 0)),
                    "Link Referensi Materi": document.getElementById("set_materialRefUrl") ? document.getElementById("set_materialRefUrl").value.trim() : "",
                    "Username Admin": document.getElementById("set_adminUsername").value.trim(),
                    "Password Admin": document.getElementById("set_adminPassword").value.trim(),
                    "Gemini API Key": document.getElementById("set_geminiKey").value.trim(),
                    "Mode API Key": document.getElementById("set_apiKeyMode").value.trim() || "TERPUSAT"
                };
                if (!payload["Nama Sekolah"] || !payload["Password Portal"] || !payload["Sandi Tab Baru"] || !payload["Username Admin"] || !payload["Password Admin"]) {
                    UI.toast("Semua kolom bertanda * wajib diisi."); return;
                }
                UI.loading(true);
                API.saveSettings(payload, res => {
                    UI.loading(false);
                    UI.toast(res.message);
                    if (res.success) {
                        UI.applySchoolInfo({
                            schoolName: payload["Nama Sekolah"],
                            logo: payload["Logo"],
                            maxViolations: payload["Maks Pelanggaran"]
                        });
                    }
                });
            };
        });
    },

    loadStudentChecklist(forceRefresh) {
        UI.setActiveMenu("menuChecklist");
        document.getElementById("pageTitle").innerText = "Ceklist Kehadiran & Mapel Ujian";
        UI.loading(true);
        API.getStudentChecklistData(!!forceRefresh, res => {
            UI.loading(false);
            if (!res || !res.success) {
                UI.toast((res && res.message) || "Gagal memuat data ceklist ujian.");
                return;
            }
            try {
                UI.renderStudentChecklistView_(res.data || {});
            } catch (err) {
                UI.toast("Gagal menampilkan ceklist: " + (err && err.message ? err.message : err));
            }
        });
    },

    ensureSheetJsLoaded_(cb) {
        if (window.XLSX) { cb(true); return; }
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
        s.onload = () => cb(true);
        s.onerror = () => cb(false);
        document.head.appendChild(s);
    },

    parseRosterMatrix_(rows) {
        if (!Array.isArray(rows) || !rows.length) return [];
        let headerIdx = -1;
        let colMap = { no: -1, nisn: -1, nama: -1, lp: -1, tempat: -1, tgl: -1, kelas: -1, ket: -1 };
        for (let i = 0; i < Math.min(rows.length, 25); i++) {
            const cells = (rows[i] || []).map(c => String(c || "").trim().toLowerCase());
            const namaIdx = cells.findIndex(c => c === "nama peserta" || c === "nama siswa" || c === "nama lengkap" || c === "nama");
            const kelasIdx = cells.findIndex(c => c === "kelas" || c === "rombel" || c === "tingkat");
            if (namaIdx !== -1) {
                headerIdx = i;
                colMap.nama = namaIdx;
                colMap.kelas = kelasIdx;
                colMap.no = cells.findIndex(c => c === "no" || c === "no." || c === "nomor");
                colMap.nisn = cells.findIndex(c => c === "nisn" || c === "nis" || c === "no peserta");
                colMap.lp = cells.findIndex(c => c === "l/p" || c === "jk" || c === "jenis kelamin");
                colMap.tempat = cells.findIndex(c => c.indexOf("tempat") !== -1);
                colMap.tgl = cells.findIndex(c => c.indexOf("tanggal") !== -1 || c.indexOf("tgl") !== -1);
                colMap.ket = cells.findIndex(c => c.indexOf("ket") !== -1);
                break;
            }
        }
        const out = [];
        const startRow = headerIdx !== -1 ? headerIdx + 1 : 0;
        for (let i = startRow; i < rows.length; i++) {
            const r = rows[i] || [];
            const namaRaw = colMap.nama !== -1 ? r[colMap.nama] : (r[2] || r[1] || r[0]);
            const nama = String(namaRaw || "").trim();
            if (!nama) continue;
            const low = nama.toLowerCase();
            if (low.indexOf("kepala pkbm") !== -1 || low.indexOf("pengurus pondok") !== -1 || low.indexOf("nyoto supriyadi") !== -1) continue;
            if (headerIdx === -1 && (low === "nama" || low === "nama peserta")) continue;
            const kelasRaw = colMap.kelas !== -1 ? r[colMap.kelas] : (r[6] || r[3] || "");
            const kelas = String(kelasRaw || "").trim();
            if (!kelas && !r[colMap.nisn] && !r[colMap.no] && low.indexOf("lawang") !== -1) continue;
            out.push({
                no: colMap.no !== -1 ? String(r[colMap.no] || "").trim() : String(out.length + 1),
                nisn: colMap.nisn !== -1 ? String(r[colMap.nisn] || "").trim() : "",
                nama: nama,
                lp: colMap.lp !== -1 ? String(r[colMap.lp] || "").trim() : "",
                tempatLahir: colMap.tempat !== -1 ? String(r[colMap.tempat] || "").trim() : "",
                tanggalLahir: colMap.tgl !== -1 ? String(r[colMap.tgl] || "").trim() : "",
                kelas: kelas,
                keterangan: colMap.ket !== -1 ? String(r[colMap.ket] || "").trim() : ""
            });
        }
        return out;
    },

    parseRosterCsvOrTsv_(text) {
        const lines = String(text || "").split(/\r?\n/).filter(l => l.trim() !== "");
        if (!lines.length) return [];
        const delim = lines.some(l => l.indexOf("\t") !== -1) ? "\t" : (lines.some(l => l.indexOf(";") !== -1) ? ";" : ",");
        const matrix = lines.map(l => {
            if (delim === "\t") return l.split("\t");
            const res = [];
            let cur = "";
            let inQ = false;
            for (let i = 0; i < l.length; i++) {
                const ch = l[i];
                if (ch === '"') { inQ = !inQ; }
                else if (ch === delim && !inQ) { res.push(cur); cur = ""; }
                else { cur += ch; }
            }
            res.push(cur);
            return res;
        });
        return UI.parseRosterMatrix_(matrix);
    },

    renderStudentChecklistView_(data) {
        const container = document.getElementById("adminContent");
        const rosterCount = data.rosterCount || 0;
        const doneStudents = data.doneStudents || 0;
        const notDoneStudents = data.notDoneStudents || 0;
        const pendingList = data.pendingConfirm || [];
        const autoAligned = data.autoAligned || [];
        const rows = data.checklistRows || [];
        const rosterOptions = data.rosterOptions || [];
        const ssUrl = data.ssUrl || "";
        const folderName = data.folderName || "Google Drive";

        const classSet = new Set();
        rows.forEach(r => { if (r.kelas) classSet.add(r.kelas); });
        const classes = Array.from(classSet).sort((a, b) => a.localeCompare(b, "id", { numeric: true }));

        let pendingHtml = "";
        if (pendingList.length > 0) {
            pendingHtml = `
                <div class="card border-warning shadow-sm mb-4">
                    <div class="card-header bg-warning-subtle d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div>
                            <h6 class="mb-0 fw-bold text-dark"><i class="bi bi-person-exclamation text-warning"></i> Konfirmasi Penyelarasan Nama (${pendingList.length})</h6>
                            <small class="text-muted">Nama siswa di ujian mirip atau belum cocok persis dengan daftar peserta. Konfirmasi sekali saja agar otomatis tersimpan.</small>
                        </div>
                        <button type="button" id="btnApproveAllGood" class="btn btn-sm btn-warning fw-bold text-dark">
                            <i class="bi bi-check2-all"></i> Setujui Semua Saran ≥75%
                        </button>
                    </div>
                    <div class="card-body p-0">
                        <div class="table-responsive" style="max-height:360px;">
                            <table class="table table-sm table-hover align-middle mb-0">
                                <thead class="table-light">
                                    <tr>
                                        <th>Nama di Ujian</th>
                                        <th>Kelas</th>
                                        <th>Mapel Dikerjakan</th>
                                        <th style="min-width:290px;">Pilih Nama Resmi di Daftar</th>
                                        <th class="text-end">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${pendingList.map((p, idx) => {
                                        const cands = p.candidates || [];
                                        const top = cands[0];
                                        const candOpts = cands.map(c =>
                                            `<option value="${UTIL.escapeHtml(c.key)}" ${top && top.key === c.key ? "selected" : ""}>★ ${UTIL.escapeHtml(c.nama)} (${UTIL.escapeHtml(c.kelas || "-")} • ${c.score}%)</option>`
                                        ).join("");
                                        const allOpts = rosterOptions.map(o =>
                                            `<option value="${UTIL.escapeHtml(o.key)}">${UTIL.escapeHtml(o.nama)} (${UTIL.escapeHtml(o.kelas || "-")})</option>`
                                        ).join("");
                                        return `
                                            <tr data-pending-idx="${idx}">
                                                <td class="fw-semibold">${UTIL.escapeHtml(p.rawName)}</td>
                                                <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(p.rawClass || "-")}</span></td>
                                                <td><small class="text-muted">${UTIL.escapeHtml((p.subjects || []).join(", "))}</small></td>
                                                <td>
                                                    <select class="form-select form-select-sm chk-target-select" data-idx="${idx}">
                                                        <option value="">-- Pilih Nama Resmi --</option>
                                                        ${candOpts ? `<optgroup label="Saran Terdekat">${candOpts}</optgroup>` : ""}
                                                        <optgroup label="Semua Peserta">${allOpts}</optgroup>
                                                    </select>
                                                </td>
                                                <td class="text-end text-nowrap">
                                                    <button type="button" class="btn btn-sm btn-success btn-chk-approve" data-idx="${idx}" title="Simpan Penyelarasan ke Nama Resmi">
                                                        <i class="bi bi-check-lg"></i> Setujui
                                                    </button>
                                                    <button type="button" class="btn btn-sm btn-outline-primary btn-chk-addnew" data-idx="${idx}" title="Tambahkan nama ini sebagai peserta baru di daftar">
                                                        <i class="bi bi-person-plus"></i> + Daftar
                                                    </button>
                                                    <button type="button" class="btn btn-sm btn-outline-secondary btn-chk-ignore" data-idx="${idx}" title="Abaikan nama ini">
                                                        <i class="bi bi-x-lg"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `;
                                    }).join("")}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `;
        }

        let autoHtml = "";
        if (autoAligned.length > 0) {
            autoHtml = `
                <div class="mb-3">
                    <button class="btn btn-sm btn-outline-info" type="button" data-bs-toggle="collapse" data-bs-target="#collapseAutoAligned">
                        <i class="bi bi-magic"></i> ${autoAligned.length} Nama Otomatis Diselaraskan (Lihat)
                    </button>
                    <div class="collapse mt-2" id="collapseAutoAligned">
                        <div class="card card-body py-2 px-3 bg-light small">
                            <div class="row g-2">
                                ${autoAligned.map(a => `
                                    <div class="col-md-6">
                                        <span class="text-muted">${UTIL.escapeHtml(a.rawName)} (${UTIL.escapeHtml(a.rawClass || "-")})</span>
                                        <i class="bi bi-arrow-right mx-1 text-primary"></i>
                                        <strong class="text-success">${UTIL.escapeHtml(a.targetName)}</strong>
                                        <span class="badge bg-info-subtle text-info-emphasis ms-1">${a.confidence}%</span>
                                    </div>
                                `).join("")}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        container.innerHTML = `
            <div class="card border-0 shadow-sm mb-3">
                <div class="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div>
                        <h5 class="mb-1 fw-bold"><i class="bi bi-card-checklist text-primary"></i> Ceklist Otomatis Peserta &amp; Mapel Ujian</h5>
                        <small class="text-muted">Lokasi Spreadsheet: <strong>${UTIL.escapeHtml(folderName)} / Ceklist_Ujian_Siswa</strong></small>
                    </div>
                    <div class="d-flex flex-wrap gap-2">
                        <input type="file" id="chkRosterFileInput" accept=".xlsx,.xls,.csv,.tsv" class="d-none">
                        <button type="button" id="btnImportRosterFile" class="btn btn-sm btn-outline-primary fw-semibold">
                            <i class="bi bi-file-earmark-spreadsheet"></i> Import Excel / CSV
                        </button>
                        <button type="button" id="btnPasteRoster" class="btn btn-sm btn-outline-secondary fw-semibold">
                            <i class="bi bi-clipboard-plus"></i> Paste Daftar Nama
                        </button>
                        <button type="button" id="btnSyncChecklistSheet" class="btn btn-sm btn-success fw-bold">
                            <i class="bi bi-cloud-arrow-up-fill"></i> Sinkronkan ke Spreadsheet
                        </button>
                        ${ssUrl ? `<a href="${UTIL.escapeHtml(ssUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-success fw-semibold"><i class="bi bi-box-arrow-up-right"></i> Buka Spreadsheet</a>` : ""}
                        <button type="button" id="btnRefreshChecklist" class="btn btn-sm btn-primary">
                            <i class="bi bi-arrow-clockwise"></i> Refresh
                        </button>
                    </div>
                </div>
            </div>

            <div class="row g-3 mb-4">
                <div class="col-6 col-md-3">
                    <div class="card border-0 shadow-sm h-100"><div class="card-body">
                        <div class="text-muted small">Total Daftar Peserta</div>
                        <div class="fs-3 fw-bold text-primary">${rosterCount}</div>
                    </div></div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card border-0 shadow-sm h-100"><div class="card-body">
                        <div class="text-muted small">Sudah Ujian (≥1 Mapel)</div>
                        <div class="fs-3 fw-bold text-success">${doneStudents}</div>
                    </div></div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card border-0 shadow-sm h-100"><div class="card-body">
                        <div class="text-muted small">Belum Ujian</div>
                        <div class="fs-3 fw-bold text-danger">${notDoneStudents}</div>
                    </div></div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card border-0 shadow-sm h-100"><div class="card-body">
                        <div class="text-muted small">Perlu Konfirmasi Nama</div>
                        <div class="fs-3 fw-bold text-warning">${pendingList.length}</div>
                    </div></div>
                </div>
            </div>

            ${(data.daySummaries && data.daySummaries.length) ? `
                <div class="card border-0 shadow-sm mb-4">
                    <div class="card-body py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                        <div class="d-flex flex-wrap align-items-center gap-2">
                            <span class="small fw-bold text-muted me-1"><i class="bi bi-calendar-event"></i> Belum per Hari:</span>
                            ${data.daySummaries.map(ds => `
                                <span class="badge ${ds.pendingCount > 0 ? "bg-warning-subtle text-dark border border-warning-subtle" : "bg-success-subtle text-success border border-success-subtle"} px-2 py-1" title="Mapel: ${UTIL.escapeHtml((ds.subjects || []).join(", "))}">
                                    Hari ${ds.dayIndex} (${UTIL.escapeHtml(ds.shortDayDate)}): <strong>${ds.pendingCount} belum</strong>
                                    ${ds.subjects && ds.subjects.length ? `<span class="fw-normal text-muted ms-1">[${UTIL.escapeHtml(ds.subjects.slice(0, 3).join(", "))}${ds.subjects.length > 3 ? ", ..." : ""}]</span>` : ""}
                                </span>
                            `).join("")}
                        </div>
                        <button type="button" id="btnResetChecklistDays" class="btn btn-xs btn-outline-secondary" title="Baca ulang Hari 1 & Hari 2 dari jadwal aktif terbaru">
                            <i class="bi bi-arrow-repeat"></i> Reset Hari Jadwal
                        </button>
                    </div>
                </div>
            ` : ""}

            <div id="chkPasteAreaWrap" class="card border-primary shadow-sm mb-4 d-none">
                <div class="card-body">
                    <h6 class="fw-bold mb-2">Paste Daftar Peserta (dari Excel / Google Sheets)</h6>
                    <textarea id="chkPasteTextarea" class="form-control form-control-sm font-monospace mb-2" rows="6" placeholder="Copy seluruh tabel daftar peserta dari Excel/Sheets lalu paste di sini..."></textarea>
                    <div class="d-flex gap-2">
                        <button type="button" id="btnSavePastedRoster" class="btn btn-sm btn-primary fw-bold">Simpan Daftar Peserta</button>
                        <button type="button" id="btnCancelPasteRoster" class="btn btn-sm btn-light">Batal</button>
                    </div>
                </div>
            </div>

            ${pendingHtml}
            ${autoHtml}

            <div class="card border-0 shadow-sm">
                <div class="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div class="d-flex align-items-center gap-2">
                        <h6 class="mb-0 fw-bold">Daftar Ceklist Siswa (${rows.length})</h6>
                        ${rosterCount > 0 ? `
                            <button type="button" id="btnToggleChecklistTable" class="btn btn-sm btn-primary fw-semibold">
                                <i class="bi bi-table"></i> Tampilkan Daftar (${rows.length} Siswa)
                            </button>
                        ` : ""}
                    </div>
                    <div id="chkTableFiltersWrap" class="d-flex flex-wrap gap-2 d-none">
                        <input type="text" id="chkSearchInput" class="form-control form-control-sm" style="width:200px;" placeholder="Cari nama / NISN...">
                        <select id="chkClassFilter" class="form-select form-select-sm" style="width:150px;">
                            <option value="">Semua Kelas</option>
                            ${classes.map(c => `<option value="${UTIL.escapeHtml(c)}">${UTIL.escapeHtml(c)}</option>`).join("")}
                        </select>
                        <select id="chkStatusFilter" class="form-select form-select-sm" style="width:160px;">
                            <option value="">Semua Status</option>
                            <option value="DONE">Sudah Ujian</option>
                            <option value="NOT_DONE">Belum Ujian</option>
                        </select>
                    </div>
                </div>
                <div id="chkTableBodyWrap" class="card-body p-0 ${rosterCount === 0 ? "" : "d-none"}">
                    ${rosterCount === 0 ? `
                        <div class="p-4 text-center text-muted">
                            Belum ada daftar peserta. Klik <strong>Import Excel / CSV</strong> atau <strong>Paste Daftar Nama</strong> di atas untuk memulai.
                        </div>
                    ` : `
                        <div class="table-responsive">
                            <table class="table table-sm table-hover align-middle mb-0">
                                <thead class="table-light">
                                    <tr>
                                        <th style="width:45px;">No</th>
                                        <th>Nama Peserta</th>
                                        <th>Kelas</th>
                                        <th>Keterangan</th>
                                        <th class="text-center">Hari 1 Belum</th>
                                        <th class="text-center">Hari 2 Belum</th>
                                        <th class="text-center">Seni Budaya</th>
                                        <th>Mapel &amp; Hari Sudah Ujian</th>
                                        <th>Mapel Belum Ujian</th>
                                    </tr>
                                </thead>
                                <tbody id="chkTableBody"></tbody>
                            </table>
                        </div>
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 p-2 border-top bg-light">
                            <small id="chkPageInfo" class="text-muted"></small>
                            <div id="chkPagination" class="btn-group btn-group-sm"></div>
                        </div>
                    `}
                </div>
            </div>
        `;

        let chkCurrentPage = 1;
        const chkPageSize = 10;
        let chkTableOpened = false;

        const renderTable = () => {
            if (!chkTableOpened) return;
            const tbody = document.getElementById("chkTableBody");
            if (!tbody) return;
            const q = (document.getElementById("chkSearchInput")?.value || "").trim().toLowerCase();
            const cls = document.getElementById("chkClassFilter")?.value || "";
            const st = document.getElementById("chkStatusFilter")?.value || "";
            const filtered = rows.filter(r => {
                if (cls && r.kelas !== cls) return false;
                if (st === "DONE" && r.totalDone === 0) return false;
                if (st === "NOT_DONE" && r.totalDone > 0) return false;
                if (q && r.nama.toLowerCase().indexOf(q) === -1 && (r.nisn || "").toLowerCase().indexOf(q) === -1) return false;
                return true;
            });
            const totalFiltered = filtered.length;
            const totalPages = Math.max(1, Math.ceil(totalFiltered / chkPageSize));
            if (chkCurrentPage > totalPages) chkCurrentPage = totalPages;
            const startIdx = (chkCurrentPage - 1) * chkPageSize;
            const pageItems = filtered.slice(startIdx, startIdx + chkPageSize);

            const pageInfoEl = document.getElementById("chkPageInfo");
            if (pageInfoEl) {
                pageInfoEl.textContent = totalFiltered
                    ? `Menampilkan ${startIdx + 1}–${Math.min(startIdx + chkPageSize, totalFiltered)} dari ${totalFiltered} siswa (Halaman ${chkCurrentPage}/${totalPages})`
                    : "0 siswa ditemukan";
            }

            const pagEl = document.getElementById("chkPagination");
            if (pagEl) {
                if (totalPages <= 1) {
                    pagEl.innerHTML = "";
                } else {
                    let pagHtml = `<button type="button" class="btn btn-outline-secondary" data-pg="${chkCurrentPage - 1}" ${chkCurrentPage <= 1 ? "disabled" : ""}>&laquo; Prev</button>`;
                    const startPg = Math.max(1, chkCurrentPage - 2);
                    const endPg = Math.min(totalPages, startPg + 4);
                    for (let p = startPg; p <= endPg; p++) {
                        pagHtml += `<button type="button" class="btn ${p === chkCurrentPage ? "btn-primary fw-bold" : "btn-outline-secondary"}" data-pg="${p}">${p}</button>`;
                    }
                    pagHtml += `<button type="button" class="btn btn-outline-secondary" data-pg="${chkCurrentPage + 1}" ${chkCurrentPage >= totalPages ? "disabled" : ""}>Next &raquo;</button>`;
                    pagEl.innerHTML = pagHtml;
                    pagEl.querySelectorAll("button[data-pg]").forEach(b => {
                        b.onclick = () => {
                            const nextPg = parseInt(b.dataset.pg, 10);
                            if (!isNaN(nextPg) && nextPg >= 1 && nextPg <= totalPages) {
                                chkCurrentPage = nextPg;
                                renderTable();
                            }
                        };
                    });
                }
            }

            if (!pageItems.length) {
                tbody.innerHTML = `<tr><td colspan="9" class="text-center text-muted py-4">Tidak ada peserta yang cocok dengan filter.</td></tr>`;
                return;
            }
            tbody.innerHTML = pageItems.map(r => {
                const badges = (r.doneList || []).map(d =>
                    `<span class="badge bg-success-subtle text-success-emphasis border border-success-subtle me-1 mb-1">✓ ${UTIL.escapeHtml(d.subjectName)} <span class="fw-normal">(${UTIL.escapeHtml(d.shortDayDate)})</span></span>`
                ).join("");
                const notDoneBadges = (r.notDoneList || []).map(s =>
                    `<span class="badge bg-danger-subtle text-danger-emphasis border border-danger-subtle me-1 mb-1">✗ ${UTIL.escapeHtml(s)}</span>`
                ).join("");
                const stText = r.completionStatus || (r.totalDone === 0 ? "Belum Mengerjakan" : (r.totalNotDone === 0 ? "Lengkap" : "Belum Lengkap"));
                const stClass = stText === "Lengkap"
                    ? "bg-success-subtle text-success border-success-subtle"
                    : (stText === "Belum Lengkap" ? "bg-warning-subtle text-dark border-warning-subtle" : "bg-danger-subtle text-danger border-danger-subtle");
                const h1Cnt = Number(r.day1PendingCount || 0);
                const h2Cnt = Number(r.day2PendingCount || 0);
                const h1Tip = (r.day1PendingList || []).join(", ");
                const h2Tip = (r.day2PendingList || []).join(", ");
                const seniBadge = r.seniDone
                    ? `<span class="badge bg-success-subtle text-success border border-success-subtle">${UTIL.escapeHtml(r.seniLabel || "✓ Sudah")}</span>`
                    : `<span class="badge bg-danger-subtle text-danger border border-danger-subtle">✗ Belum</span>`;
                return `
                    <tr>
                        <td class="text-center text-muted">${UTIL.escapeHtml(r.no)}</td>
                        <td>
                            <div class="fw-semibold">${UTIL.escapeHtml(r.nama)}</div>
                            ${r.nisn ? `<div class="small text-muted">${UTIL.escapeHtml(r.nisn)}</div>` : ""}
                        </td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(r.kelas || "-")}</span></td>
                        <td><span class="badge border ${stClass}">${UTIL.escapeHtml(stText)}</span></td>
                        <td class="text-center" title="${UTIL.escapeHtml(h1Tip || "Lengkap")}">
                            <span class="badge border ${h1Cnt === 0 ? "bg-success-subtle text-success border-success-subtle" : "bg-warning-subtle text-dark border-warning-subtle"}">${h1Cnt}</span>
                        </td>
                        <td class="text-center" title="${UTIL.escapeHtml(h2Tip || "Lengkap")}">
                            <span class="badge border ${h2Cnt === 0 ? "bg-success-subtle text-success border-success-subtle" : "bg-warning-subtle text-dark border-warning-subtle"}">${h2Cnt}</span>
                        </td>
                        <td class="text-center">${seniBadge}</td>
                        <td>${badges || `<span class="text-muted small fst-italic">Belum ada ujian yang dikerjakan</span>`}</td>
                        <td>${notDoneBadges || `<span class="badge bg-success-subtle text-success border border-success-subtle">Lengkap</span>`}</td>
                    </tr>
                `;
            }).join("");
        };

        const toggleBtn = document.getElementById("btnToggleChecklistTable");
        const tableWrap = document.getElementById("chkTableBodyWrap");
        const filtersWrap = document.getElementById("chkTableFiltersWrap");
        if (toggleBtn && tableWrap) {
            toggleBtn.onclick = () => {
                chkTableOpened = !chkTableOpened;
                tableWrap.classList.toggle("d-none", !chkTableOpened);
                if (filtersWrap) filtersWrap.classList.toggle("d-none", !chkTableOpened);
                toggleBtn.innerHTML = chkTableOpened
                    ? `<i class="bi bi-eye-slash"></i> Sembunyikan Daftar`
                    : `<i class="bi bi-table"></i> Tampilkan Daftar (${rows.length} Siswa)`;
                toggleBtn.className = chkTableOpened ? "btn btn-sm btn-outline-secondary fw-semibold" : "btn btn-sm btn-primary fw-semibold";
                if (chkTableOpened) renderTable();
            };
        }

        const resetDaysBtn = document.getElementById("btnResetChecklistDays");
        if (resetDaysBtn) {
            resetDaysBtn.onclick = () => {
                UI.loading(true);
                API.resetChecklistDays(res => {
                    UI.loading(false);
                    UI.toast((res && res.message) || "Hari jadwal diperbarui.");
                    if (res && res.success) UI.renderStudentChecklistView_(res.data);
                });
            };
        }

        ["chkSearchInput", "chkClassFilter", "chkStatusFilter"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener(id === "chkSearchInput" ? "input" : "change", () => {
                chkCurrentPage = 1;
                renderTable();
            });
        });

        document.getElementById("btnRefreshChecklist").onclick = () => UI.loadStudentChecklist(true);

        const fileInp = document.getElementById("chkRosterFileInput");
        document.getElementById("btnImportRosterFile").onclick = () => fileInp.click();
        fileInp.onchange = () => {
            const file = fileInp.files && fileInp.files[0];
            if (!file) return;
            const ext = (file.name.split(".").pop() || "").toLowerCase();
            if (ext === "csv" || ext === "tsv" || ext === "txt") {
                const reader = new FileReader();
                reader.onload = ev => {
                    const parsed = UI.parseRosterCsvOrTsv_(ev.target.result);
                    if (!parsed.length) { UI.toast("Tidak ada data peserta yang terbaca dari file."); return; }
                    UI.loading(true);
                    API.saveStudentRoster(parsed, res => {
                        UI.loading(false);
                        UI.toast((res && res.message) || "Daftar peserta disimpan.");
                        if (res && res.success) UI.renderStudentChecklistView_(res.data);
                    });
                };
                reader.readAsText(file);
            } else {
                UI.loading(true);
                UI.ensureSheetJsLoaded_(ok => {
                    if (!ok || !window.XLSX) {
                        UI.loading(false);
                        UI.toast("Gagal memuat pembaca Excel. Gunakan CSV atau Paste Daftar Nama.");
                        return;
                    }
                    const reader = new FileReader();
                    reader.onload = ev => {
                        try {
                            const wb = window.XLSX.read(new Uint8Array(ev.target.result), { type: "array" });
                            const firstSh = wb.Sheets[wb.SheetNames[0]];
                            const matrix = window.XLSX.utils.sheet_to_json(firstSh, { header: 1, defval: "" });
                            const parsed = UI.parseRosterMatrix_(matrix);
                            if (!parsed.length) {
                                UI.loading(false);
                                UI.toast("Tidak ada data peserta yang terbaca dari Excel.");
                                return;
                            }
                            API.saveStudentRoster(parsed, res => {
                                UI.loading(false);
                                UI.toast((res && res.message) || "Daftar peserta disimpan.");
                                if (res && res.success) UI.renderStudentChecklistView_(res.data);
                            });
                        } catch (err) {
                            UI.loading(false);
                            UI.toast("Gagal membaca file Excel: " + err.message);
                        }
                    };
                    reader.readAsArrayBuffer(file);
                });
            }
        };

        const pasteWrap = document.getElementById("chkPasteAreaWrap");
        document.getElementById("btnPasteRoster").onclick = () => pasteWrap.classList.toggle("d-none");
        document.getElementById("btnCancelPasteRoster").onclick = () => pasteWrap.classList.add("d-none");
        document.getElementById("btnSavePastedRoster").onclick = () => {
            const txt = document.getElementById("chkPasteTextarea").value || "";
            const parsed = UI.parseRosterCsvOrTsv_(txt);
            if (!parsed.length) { UI.toast("Tidak ada baris peserta yang terbaca."); return; }
            UI.loading(true);
            API.saveStudentRoster(parsed, res => {
                UI.loading(false);
                UI.toast((res && res.message) || "Daftar peserta disimpan.");
                if (res && res.success) UI.renderStudentChecklistView_(res.data);
            });
        };

        document.getElementById("btnSyncChecklistSheet").onclick = () => {
            UI.loading(true);
            API.syncChecklistSpreadsheet(res => {
                UI.loading(false);
                UI.toast((res && res.message) || "Sinkronisasi selesai.");
                if (res && res.success) UI.loadStudentChecklist();
            });
        };

        container.querySelectorAll(".btn-chk-approve").forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.dataset.idx, 10);
                const p = pendingList[idx];
                const sel = container.querySelector(`.chk-target-select[data-idx="${idx}"]`);
                const targetKey = sel ? sel.value : "";
                if (!p || !targetKey) { UI.toast("Pilih nama resmi terlebih dahulu."); return; }
                UI.loading(true);
                API.resolveStudentNameAlias([{ rawName: p.rawName, rawClass: p.rawClass, targetStudentKey: targetKey, action: "MAP" }], res => {
                    UI.loading(false);
                    UI.toast((res && res.message) || "Penyelarasan disimpan.");
                    if (res && res.success) UI.renderStudentChecklistView_(res.data);
                });
            };
        });

        container.querySelectorAll(".btn-chk-addnew").forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.dataset.idx, 10);
                const p = pendingList[idx];
                if (!p) return;
                UI.loading(true);
                API.resolveStudentNameAlias([{ rawName: p.rawName, rawClass: p.rawClass, action: "ADD_NEW" }], res => {
                    UI.loading(false);
                    UI.toast((res && res.message) || "Peserta baru ditambahkan ke daftar.");
                    if (res && res.success) UI.renderStudentChecklistView_(res.data);
                });
            };
        });

        container.querySelectorAll(".btn-chk-ignore").forEach(btn => {
            btn.onclick = () => {
                const idx = parseInt(btn.dataset.idx, 10);
                const p = pendingList[idx];
                if (!p) return;
                UI.loading(true);
                API.resolveStudentNameAlias([{ rawName: p.rawName, rawClass: p.rawClass, action: "IGNORE" }], res => {
                    UI.loading(false);
                    UI.toast((res && res.message) || "Nama diabaikan.");
                    if (res && res.success) UI.renderStudentChecklistView_(res.data);
                });
            };
        });

        const approveAllBtn = document.getElementById("btnApproveAllGood");
        if (approveAllBtn) {
            approveAllBtn.onclick = () => {
                const batch = [];
                pendingList.forEach(p => {
                    const top = p.candidates && p.candidates[0];
                    if (top && top.score >= 75) {
                        batch.push({ rawName: p.rawName, rawClass: p.rawClass, targetStudentKey: top.key, action: "MAP" });
                    }
                });
                if (!batch.length) { UI.toast("Tidak ada saran dengan kemiripan ≥75%."); return; }
                UI.loading(true);
                API.resolveStudentNameAlias(batch, res => {
                    UI.loading(false);
                    UI.toast((res && res.message) || "Penyelarasan massal disimpan.");
                    if (res && res.success) UI.renderStudentChecklistView_(res.data);
                });
            };
        }
    },

    loadFormKopSettings() {
        UI.loading(true); UI.setActiveMenu("menuFormKop");
        API.getSettings(result => {
            UI.loading(false);
            if (!result.success) { UI.toast(result.message); return; }
            const data = result.data || {};
            const schoolName = String(data["Nama Sekolah"] || "PORTAL TEST").trim();
            const schoolLogo = String(data["Logo"] || "").trim();
            const kopAktif = String(data["Kop Form Aktif"] || "YA").trim().toUpperCase() !== "TIDAK";
            const kopJudul = String(data["Kop Form Judul"] || "").trim();
            const kopSubjudul = String(data["Kop Form Subjudul"] || "").trim();
            const kopGambar = String(data["Kop Form Gambar"] || "").trim();
            const kopTemplate = String(data["Kop Form Template"] || "").trim();

            document.getElementById("pageTitle").textContent = "Kop Google Form";
            document.getElementById("adminContent").innerHTML = `
                <div class="row g-4 justify-content-center">
                    <div class="col-lg-7">
                        <div class="card shadow-sm border-0 rounded-4">
                            <div class="card-body p-4">
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                                    <div>
                                        <span class="badge bg-primary-subtle text-primary border border-primary-subtle mb-1">Header Ujian Otomatis</span>
                                        <h4 class="fw-bold mb-0">Pengaturan Kop Google Form</h4>
                                    </div>
                                    <div class="form-check form-switch m-0">
                                        <input class="form-check-input" type="checkbox" role="switch" id="kop_aktif" ${kopAktif ? "checked" : ""}>
                                        <label class="form-check-label fw-semibold small" for="kop_aktif">Aktifkan Kop</label>
                                    </div>
                                </div>

                                <div class="alert alert-info border-0 small mb-4">
                                    <i class="bi bi-info-circle-fill me-1"></i>
                                    Kop ini otomatis diterapkan setiap kali Admin menekan <strong>Buat Google Form</strong> pada menu <em>Bank Soal / Test</em>.
                                    Kop tulisan tampil di judul &amp; deskripsi atas Form, sedangkan gambar kop disisipkan sebagai blok gambar paling atas di halaman pertama Google Form.
                                </div>

                                <div class="p-3 rounded-3 border bg-light mb-3">
                                    <h6 class="fw-bold text-primary mb-3"><i class="bi bi-fonts me-1"></i> 1. Kop Tulisan</h6>
                                    <div class="mb-3">
                                        <label class="form-label fw-semibold small">Judul Kop / Nama Instansi</label>
                                        <input type="text" class="form-control" id="kop_judul" value="${UTIL.escapeHtml(kopJudul)}" placeholder="${UTIL.escapeHtml(schoolName)}">
                                        <div class="form-text">Kosongkan untuk memakai Nama Sekolah otomatis (${UTIL.escapeHtml(schoolName)}).</div>
                                    </div>
                                    <div>
                                        <label class="form-label fw-semibold small">Subjudul / Alamat / Keterangan Kop</label>
                                        <textarea class="form-control" id="kop_subjudul" rows="3" placeholder="Contoh: Jl. Pendidikan No. 10 • Penilaian Akhir Semester Genap 2025/2026">${UTIL.escapeHtml(kopSubjudul)}</textarea>
                                    </div>
                                </div>

                                <div class="p-3 rounded-3 border bg-light mb-4">
                                    <h6 class="fw-bold text-primary mb-3"><i class="bi bi-image me-1"></i> 2. Upload &amp; Link Gambar Kop</h6>
                                    <div class="mb-3">
                                        <label class="form-label fw-semibold small">Upload File Gambar dari Perangkat (ke Google Drive)</label>
                                        <div class="input-group">
                                            <input type="file" class="form-control" id="kop_file" accept="image/png,image/jpeg,image/webp,image/gif">
                                            <button type="button" class="btn btn-outline-primary fw-semibold" id="btnUploadKopImage">
                                                <i class="bi bi-cloud-arrow-up-fill me-1"></i> Upload Gambar
                                            </button>
                                        </div>
                                        <div class="form-text">Gambar diupload ke folder <code>Arsip Ujian Portal / Aset Kop</code> di Drive lalu linknya otomatis terisi di bawah. Maksimal 4 MB.</div>
                                    </div>

                                    <div class="mb-2">
                                        <label class="form-label fw-semibold small">Link Gambar Kop Google Form</label>
                                        <div class="input-group">
                                            <input type="text" class="form-control" id="kop_gambar" value="${UTIL.escapeHtml(kopGambar)}">
                                            <button type="button" class="btn btn-outline-secondary btn-sm" id="btnUseSchoolLogoKop" title="Salin URL Logo Sekolah">${schoolLogo ? '<i class="bi bi-building me-1"></i>Pakai Logo' : '<i class="bi bi-building"></i>'}</button>
                                            <button type="button" class="btn btn-outline-danger btn-sm" id="btnClearKopImage" title="Kosongkan Gambar"><i class="bi bi-x-lg"></i></button>
                                        </div>
                                        <div class="form-text">Bisa menempel link Google Drive (sharing) atau URL gambar langsung (.png / .jpg).</div>
                                    </div>
                                </div>

                                <div class="p-3 rounded-3 border bg-light mb-4">
                                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                                        <h6 class="fw-bold text-primary mb-0"><i class="bi bi-palette-fill me-1"></i> 3. Template Kop Atas Google Form (Opsional)</h6>
                                        <button type="button" class="btn btn-sm btn-outline-primary fw-semibold" id="btnCreateKopTemplate">
                                            <i class="bi bi-plus-circle me-1"></i> Buat Template Kop Atas
                                        </button>
                                    </div>
                                    <div class="small text-secondary mb-2">
                                        Karena Google Apps Script tidak menyediakan API langsung untuk mengganti <em>Banner Gambar Tema (Kop Paling Atas)</em> pada Form kosong, gunakan 1 Form Template ini: klik <strong>Buat Template Kop Atas</strong> &rarr; buka Editor &rarr; pasang gambar <strong>Header Tema</strong> &amp; aktifkan rilis nilai kuis 1 kali saja. Setiap ujian baru akan menyalin template tersebut otomatis.
                                    </div>
                                    <div class="input-group mb-1">
                                        <input type="text" class="form-control" id="kop_template" value="${UTIL.escapeHtml(kopTemplate)}">
                                        <button type="button" class="btn btn-outline-success btn-sm" id="btnOpenKopTemplate" title="Buka Editor Template untuk Pasang Gambar Header"><i class="bi bi-box-arrow-up-right"></i> Buka</button>
                                        <button type="button" class="btn btn-outline-danger btn-sm" id="btnClearKopTemplate" title="Hapus Template"><i class="bi bi-x-lg"></i></button>
                                    </div>
                                </div>

                                <div class="d-flex justify-content-end">
                                    <button type="button" id="btnSaveFormKop" class="btn btn-primary px-4 py-2 fw-bold">
                                        <i class="bi bi-save me-1"></i> Simpan Kop Google Form
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-lg-5">
                        <div class="card shadow-sm border-0 rounded-4 sticky-top" style="top: 16px;">
                            <div class="card-body p-4">
                                <div class="small text-uppercase fw-bold text-secondary mb-2">Pratinjau Kop Google Form</div>
                                <div id="kopPreviewWrap" class="border rounded-3 overflow-hidden bg-white shadow-sm">
                                    <div style="height: 8px; background: linear-gradient(90deg, #2563eb, #0ea5e9);"></div>
                                    <div id="kopPreviewImgBox" class="p-2 text-center bg-light border-bottom d-none">
                                        <img id="kopPreviewImg" src="" alt="Pratinjau Gambar Kop" style="max-height: 150px; max-width: 100%; object-fit: contain; border-radius: 6px;">
                                    </div>
                                    <div class="p-3">
                                        <div id="kopPreviewDisabledBadge" class="badge bg-secondary mb-2 d-none">Kop Dinonaktifkan</div>
                                        <h5 id="kopPreviewTitle" class="fw-bold mb-1 text-dark"></h5>
                                        <div id="kopPreviewSub" class="small text-secondary mb-2" style="white-space: pre-line;"></div>
                                        <div class="small text-muted border-top pt-2">
                                            Silakan isi identitas Anda dengan lengkap dan jawab seluruh pertanyaan dengan teliti.
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;

            const kopImgInput = document.getElementById("kop_gambar");
            if (kopImgInput) kopImgInput.placeholder = "https:" + "/" + "/drive.google.com/file/d/...";
            const kopTplInput = document.getElementById("kop_template");
            if (kopTplInput) kopTplInput.placeholder = "https:" + "/" + "/docs.google.com/forms/d/.../edit";

            const renderKopPreview = () => {
                const enabled = document.getElementById("kop_aktif").checked;
                const judulVal = document.getElementById("kop_judul").value.trim() || schoolName;
                const subVal = document.getElementById("kop_subjudul").value.trim();
                const rawImg = document.getElementById("kop_gambar").value.trim();
                const imgUrl = UI.normalizeLogoUrl(rawImg);

                document.getElementById("kopPreviewDisabledBadge").classList.toggle("d-none", enabled);
                document.getElementById("kopPreviewTitle").textContent = enabled
                    ? `${judulVal} — [Nama Ujian]`
                    : `PORTAL TEST - [Nama Ujian]`;
                document.getElementById("kopPreviewSub").textContent = enabled ? subVal : "";

                const imgBox = document.getElementById("kopPreviewImgBox");
                const imgEl = document.getElementById("kopPreviewImg");
                if (enabled && imgUrl) {
                    imgEl.onerror = () => imgBox.classList.add("d-none");
                    imgEl.onload = () => imgBox.classList.remove("d-none");
                    imgEl.src = imgUrl;
                    imgBox.classList.remove("d-none");
                } else {
                    imgEl.removeAttribute("src");
                    imgBox.classList.add("d-none");
                }
            };

            ["kop_aktif", "kop_judul", "kop_subjudul", "kop_gambar"].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.addEventListener("input", renderKopPreview);
                if (el && id === "kop_aktif") el.addEventListener("change", renderKopPreview);
            });

            document.getElementById("btnUseSchoolLogoKop").onclick = () => {
                if (!schoolLogo) {
                    UI.toast("URL Logo Sekolah belum diisi di menu Pengaturan.");
                    return;
                }
                document.getElementById("kop_gambar").value = schoolLogo;
                renderKopPreview();
                UI.toast("URL Logo Sekolah disalin ke Link Gambar Kop.");
            };

            document.getElementById("btnClearKopImage").onclick = () => {
                document.getElementById("kop_gambar").value = "";
                const fileInput = document.getElementById("kop_file");
                if (fileInput) fileInput.value = "";
                renderKopPreview();
            };

            document.getElementById("btnUploadKopImage").onclick = () => {
                const fileInput = document.getElementById("kop_file");
                const file = fileInput && fileInput.files && fileInput.files[0];
                if (!file) {
                    UI.toast("Pilih file gambar PNG/JPG/WEBP terlebih dahulu.");
                    return;
                }
                if (file.size > 4 * 1024 * 1024) {
                    UI.toast("Ukuran gambar terlalu besar. Maksimal 4 MB.");
                    return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                    UI.loading(true);
                    API.uploadKopImage({
                        fileName: file.name,
                        mimeType: file.type || "image/png",
                        dataUrl: String(reader.result || "")
                    }, res => {
                        UI.loading(false);
                        UI.toast(res.message);
                        if (res.success && res.data && res.data.url) {
                            document.getElementById("kop_gambar").value = res.data.url;
                            renderKopPreview();
                        }
                    });
                };
                reader.onerror = () => UI.toast("Gagal membaca file gambar.");
                reader.readAsDataURL(file);
            };

            document.getElementById("btnCreateKopTemplate").onclick = () => {
                UI.loading(true);
                API.createKopTemplate(res => {
                    UI.loading(false);
                    UI.toast(res.message);
                    if (res.success && res.data && res.data.templateUrl) {
                        document.getElementById("kop_template").value = res.data.templateUrl;
                    }
                });
            };

            document.getElementById("btnOpenKopTemplate").onclick = () => {
                const tplUrl = document.getElementById("kop_template").value.trim();
                const safeUrl = UTIL.safeHttpUrl(tplUrl);
                if (safeUrl === "#") {
                    UI.toast("Belum ada link Template Google Form. Klik 'Buat Template Kop Atas' terlebih dahulu.");
                    return;
                }
                window.open(safeUrl, "_blank", "noopener");
            };

            document.getElementById("btnClearKopTemplate").onclick = () => {
                document.getElementById("kop_template").value = "";
            };

            document.getElementById("btnSaveFormKop").onclick = () => {
                const payload = {
                    "Kop Form Aktif": document.getElementById("kop_aktif").checked ? "YA" : "TIDAK",
                    "Kop Form Judul": document.getElementById("kop_judul").value.trim(),
                    "Kop Form Subjudul": document.getElementById("kop_subjudul").value.trim(),
                    "Kop Form Gambar": document.getElementById("kop_gambar").value.trim(),
                    "Kop Form Template": document.getElementById("kop_template").value.trim()
                };
                UI.loading(true);
                API.saveFormKopSettings(payload, res => {
                    UI.loading(false);
                    UI.toast(res.message);
                });
            };

            renderKopPreview();
        });
    }
});

/* ==========================================================
   AI GENERATOR PANEL
========================================================== */
Object.assign(UI, {
    loadAIGenerator() {
        UI.setActiveMenu("menuAI");
        document.getElementById("pageTitle").textContent = "AI Generator";
        document.getElementById("adminContent").innerHTML = `
            <div class="ai-panel mb-4">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <span class="ai-badge mb-2 d-inline-block">✨ AI Powered by Gemini</span>
                        <h5>Generator Soal Otomatis dengan AI</h5>
                        <div class="ai-panel-desc">
                            Masukkan ID Test dan topik materi, pilih kombinasi tipe soal yang Anda inginkan lewat centang di bawah ini.
                        </div>
                    </div>
                    <div class="text-end">
                        <div id="aiModeQuickSwitch" class="btn-group btn-group-sm" role="group">
                            <button type="button" class="btn btn-light fw-semibold" id="btnAiQuickTerpusat"><i class="bi bi-building-lock me-1"></i>Terpusat</button>
                            <button type="button" class="btn btn-outline-light" id="btnAiQuickPerGuru"><i class="bi bi-people-fill me-1"></i>Per-Guru</button>
                        </div>
                        <div class="small text-white-50 mt-1" id="aiModeStatusLabel">Memuat mode API Key...</div>
                    </div>
                </div>
                <div class="row g-3">
                    <div class="col-md-5">
                        <label class="text-white fw-semibold mb-1">Bank Soal / ID Test Tujuan</label>
                        <select class="form-select mb-2" id="aiTestSelect2">
                            <option value="">-- Pilih dari Daftar Test / Bank Soal --</option>
                        </select>
                        <input type="text" class="form-control" id="aiTestId2" placeholder="Atau ketik ID Test (Contoh: T01)">
                    </div>
                    <div class="col-md-5">
                        <label class="text-white fw-semibold mb-1">Level Kesulitan Soal <span class="text-white-50">(Centang Kombinasi)</span></label>
                        <div class="d-flex flex-wrap gap-3 p-3 rounded-3" style="background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.2);">
                            <div class="form-check"><input class="form-check-input chkAiLevel2" type="checkbox" value="Ringan" id="chkLvlRingan2" checked><label class="form-check-label text-white fw-semibold" for="chkLvlRingan2">Ringan</label></div>
                            <div class="form-check"><input class="form-check-input chkAiLevel2" type="checkbox" value="Mudah" id="chkLvlMudah2" checked><label class="form-check-label text-white fw-semibold" for="chkLvlMudah2">Mudah</label></div>
                            <div class="form-check"><input class="form-check-input chkAiLevel2" type="checkbox" value="Sedang" id="chkLvlSedang2" checked><label class="form-check-label text-white fw-semibold" for="chkLvlSedang2">Sedang</label></div>
                            <div class="form-check"><input class="form-check-input chkAiLevel2" type="checkbox" value="Sulit" id="chkLvlSulit2" checked><label class="form-check-label text-white fw-semibold" for="chkLvlSulit2">Sulit (HOTS)</label></div>
                        </div>
                    </div>
                    <div class="col-md-2">
                        <label class="text-white fw-semibold mb-1">Jumlah Soal</label>
                        <input type="number" class="form-control" id="aiJumlah2" value="25" min="1" max="30">
                        <div class="d-flex gap-1 mt-1">
                            <button type="button" class="btn btn-outline-light btn-sm py-0 px-2 fw-semibold ai-qty-preset" data-target="aiJumlah2" data-val="20">20</button>
                            <button type="button" class="btn btn-light text-dark btn-sm py-0 px-2 fw-semibold ai-qty-preset" data-target="aiJumlah2" data-val="25">25</button>
                        </div>
                    </div>
                    <div class="col-12">
                        <label class="text-white fw-semibold mb-1">Pilih Tipe Soal yang Ingin Dibuat <span class="text-white-50">(Bisa Centang Lebih dari Satu)</span></label>
                        <div class="d-flex flex-wrap gap-3 p-3 rounded-3" style="background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.2);">
                            <div class="form-check">
                                <input class="form-check-input chkAiTipe2" type="checkbox" value="Pilihan Ganda" id="chkPG2" checked>
                                <label class="form-check-label text-white fw-semibold" for="chkPG2">Pilihan Ganda</label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input chkAiTipe2" type="checkbox" value="Pilihan Ganda Kompleks" id="chkPGK2" checked>
                                <label class="form-check-label text-white fw-semibold" for="chkPGK2">Pilihan Ganda Kompleks</label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input chkAiTipe2" type="checkbox" value="Benar/Salah" id="chkBS2" checked>
                                <label class="form-check-label text-white fw-semibold" for="chkBS2">Benar/Salah</label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input chkAiTipe2" type="checkbox" value="Menjodohkan" id="chkJodoh2" checked>
                                <label class="form-check-label text-white fw-semibold" for="chkJodoh2">Menjodohkan</label>
                            </div>
                            <div class="form-check">
                                <input class="form-check-input chkAiTipe2" type="checkbox" value="Esai" id="chkEsai2" checked>
                                <label class="form-check-label text-white fw-semibold" for="chkEsai2">Esai</label>
                            </div>
                        </div>
                    </div>
                    <div class="col-12 position-relative">
                        <label class="text-white fw-semibold mb-1">Materi / Topik Soal</label>
                        <div class="input-group">
                            <input type="text" class="form-control" id="aiMateri2" placeholder="Ketik untuk mencari di Google Doc referensi atau tulis manual...">
                            <button type="button" class="btn btn-light fw-semibold" id="btnSearchRefAi2" title="Cari judul materi dari Link Referensi Google Doc"><i class="bi bi-journal-text me-1"></i>Cari Doc</button>
                        </div>
                        <div id="aiMateriSuggestions2" class="list-group shadow position-absolute w-100 d-none" style="z-index:1060; max-height:240px; overflow-y:auto;"></div>
                    </div>
                    <div class="col-12">
                        <label class="text-white fw-semibold mb-1">Detail Teks / Materi Dokumen Lengkap <span class="text-white-50">(Opsional)</span></label>
                        <textarea class="form-control" id="aiDetailTeks2" rows="3" placeholder="Tempel teks bab materi atau ringkasan dokumen di sini..."></textarea>
                    </div>
                    <div class="col-12">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" role="switch" id="aiAutoImage2" checked>
                            <label class="form-check-label text-white small fw-semibold" for="aiAutoImage2">
                                Buatkan Gambar / Ilustrasi AI otomatis bila soal membutuhkan visual (tersimpan di folder <code>Gambar Soal</code>)
                            </label>
                        </div>
                    </div>
                </div>
                <div class="mt-3">
                    <button class="btn btn-light fw-bold" id="btnRunAI2">
                        <i class="bi bi-stars"></i> Generate Soal Sekarang
                    </button>
                </div>
            </div>
            <div id="aiResult2"></div>`;

        UI.populateAiTestDropdown("aiTestSelect2", "aiTestId2", "aiMateri2");
        UI.bindMaterialRefAutocomplete({
            inputId: "aiMateri2",
            detailId: "aiDetailTeks2",
            testInputId: "aiTestId2",
            testSelectId: "aiTestSelect2",
            btnId: "btnSearchRefAi2",
            dropdownId: "aiMateriSuggestions2",
            isTeacher: false
        });

        const renderAiQuickMode = (m) => {
            const isPerGuru = m === "PER_GURU";
            const b1 = document.getElementById("btnAiQuickTerpusat");
            const b2 = document.getElementById("btnAiQuickPerGuru");
            const lbl = document.getElementById("aiModeStatusLabel");
            if (b1) b1.className = "btn " + (!isPerGuru ? "btn-light fw-bold" : "btn-outline-light");
            if (b2) b2.className = "btn " + (isPerGuru ? "btn-light fw-bold" : "btn-outline-light");
            if (lbl) lbl.textContent = isPerGuru ? "Mode: API Key Masing-masing Guru" : "Mode: API Key Terpusat (Admin)";
        };
        API.getSettings(sRes => {
            if (sRes && sRes.success && sRes.data) renderAiQuickMode(sRes.data["Mode API Key"] || "TERPUSAT");
        });
        const qb1 = document.getElementById("btnAiQuickTerpusat");
        const qb2 = document.getElementById("btnAiQuickPerGuru");
        if (qb1) qb1.onclick = () => API.setApiKeyMode("TERPUSAT", r => { UI.toast(r.message); if (r.success) renderAiQuickMode("TERPUSAT"); });
        if (qb2) qb2.onclick = () => API.setApiKeyMode("PER_GURU", r => { UI.toast(r.message); if (r.success) renderAiQuickMode("PER_GURU"); });

        document.getElementById("btnRunAI2").onclick = () => {
            const testId = document.getElementById("aiTestId2").value.trim();
            const materi = document.getElementById("aiMateri2").value.trim();
            const jumlah = document.getElementById("aiJumlah2").value;
            const selectedLevels = [];
            document.querySelectorAll(".chkAiLevel2:checked").forEach(cb => selectedLevels.push(cb.value));
            if (selectedLevels.length === 0) { UI.toast("Pilih minimal 1 level kesulitan dengan mencentang kotaknya."); return; }
            const levelSoal = selectedLevels.length === 4 ? "Campuran" : selectedLevels.join(", ");
            const detailTeks = document.getElementById("aiDetailTeks2").value.trim();
            const autoImages = document.getElementById("aiAutoImage2") ? document.getElementById("aiAutoImage2").checked : true;
            
            const selectedTypes = [];
            document.querySelectorAll(".chkAiTipe2:checked").forEach(cb => selectedTypes.push(cb.value));
            
            if (selectedTypes.length === 0) { UI.toast("Pilih minimal 1 tipe soal dengan mencentang kotaknya."); return; }
            if (!testId || !materi) { UI.toast("ID Test dan Materi harus diisi."); return; }
            
            const tipeStr = selectedTypes.length === 5 ? "Campuran / Variasi" : selectedTypes.join(", ");
            UI._testMateriHints = UI._testMateriHints || {};
            UI._testMateriHints[testId] = materi;

            const resultDiv = document.getElementById("aiResult2");
            resultDiv.innerHTML = `<div class="text-center py-4"><div class="spinner-border text-primary"></div><div class="mt-2 text-white">AI sedang membuat soal level ${UTIL.escapeHtml(levelSoal)} (${selectedTypes.length} tipe terpilih)${autoImages ? " + gambar AI bila perlu" : ""}, mohon tunggu...</div></div>`;
            API.generateQuestionsAI(testId, materi, jumlah, tipeStr, detailTeks, levelSoal, autoImages, res => {
                if (!res.success) {
                    resultDiv.innerHTML = `<div class="alert alert-danger"><i class="bi bi-exclamation-triangle-fill me-2"></i>${UTIL.escapeHtml(res.message)}</div>`;
                    return;
                }
                const finishPanel = (extraImgCount) => {
                    const directCnt = Number((res.data && res.data.directImageCount) || 0) + (extraImgCount || 0);
                    const folderBtn = (res.data && res.data.imagesFolderUrl)
                        ? `<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(res.data.imagesFolderUrl))}" target="_blank" rel="noopener" class="btn btn-outline-success btn-sm fw-semibold me-1"><i class="bi bi-images me-1"></i> Folder Gambar (${directCnt})</a>`
                        : "";
                    resultDiv.innerHTML = `
                        <div class="alert alert-success d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                            <div><i class="bi bi-check-circle-fill me-2 fs-5"></i><strong>${Number(res.data.count || 0)} Soal Berhasil Digenerate!</strong> ${directCnt ? `${directCnt} gambar soal tersimpan di folder Gambar Soal.` : "Soal telah tersimpan dan siap direview."}</div>
                            <div class="d-flex flex-wrap gap-1">
                                ${folderBtn}
                                <button type="button" id="btnOpenReviewAfterAI" class="btn btn-warning btn-sm fw-bold text-dark">
                                    <i class="bi bi-eye-fill me-1"></i> Buka Review & Kelola Soal
                                </button>
                            </div>
                        </div>`;
                    const openReviewBtn = document.getElementById("btnOpenReviewAfterAI");
                    if (openReviewBtn) {
                        openReviewBtn.onclick = () => UI.loadQuestionsReview(testId, materi);
                    }
                    UI.loadQuestionsReview(testId, materi);
                };

                const pending = (res.data && res.data.pendingImages) || [];
                const remainingTasks = (res.data && res.data.remainingImageTasks) || [];
                if (pending.length || remainingTasks.length) {
                    UTIL.processAllAiImages({
                        pendingImages: pending,
                        remainingTasks: remainingTasks,
                        isTeacher: false,
                        onProgress: (cur, tot) => {
                            resultDiv.innerHTML = `<div class="text-center py-3 text-white"><div class="spinner-border spinner-border-sm me-2"></div>Membuat &amp; menyimpan gambar soal otomatis (${cur}/${tot}) ke folder Gambar Soal...</div>`;
                        },
                        onDone: savedCnt => finishPanel(savedCnt)
                    });
                    return;
                }
                finishPanel(0);
            });
        };
    },

    loadGuide() {
        UI.setActiveMenu("menuGuide");
        document.getElementById("pageTitle").textContent = "Panduan & FAQ";
        document.getElementById("adminContent").innerHTML = `
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="card border-0 shadow-sm rounded-4 mb-4">
                        <div class="card-body p-4">
                            <h4 class="fw-bold mb-3 text-primary"><i class="bi bi-journal-check me-2"></i>Panduan Penggunaan Portal Test</h4>
                            <p class="text-secondary mb-4">Petunjuk langkah-demi-langkah pengoperasian Portal Test untuk Administrator & Guru.</p>

                            <div class="accordion" id="guideAccordion">
                                <div class="accordion-item border-0 mb-3 shadow-sm rounded-3 overflow-hidden">
                                    <h2 class="accordion-header">
                                        <button class="accordion-button fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#guide1">
                                            1. Cara Menyiapkan Sheet SOAL (Template Soal)
                                        </button>
                                    </h2>
                                    <div id="guide1" class="accordion-collapse collapse show" data-bs-parent="#guideAccordion">
                                        <div class="accordion-body">
                                            <ul>
                                                <li>Buka menu <strong>Test</strong> pada sidebar Admin.</li>
                                                <li>Klik tombol <strong>Buat Template Soal</strong> di pojok kanan atas. Sistem akan membuat sheet baru bernama <code>SOAL</code> di Google Spreadsheet Anda beserta struktur kolom dan baris contoh.</li>
                                                <li>Isikan kolom <code>ID Test</code> sesuai dengan ID Test ujian yang telah Anda daftarkan di menu Test (misal: <code>TST001</code>).</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div class="accordion-item border-0 mb-3 shadow-sm rounded-3 overflow-hidden">
                                    <h2 class="accordion-header">
                                        <button class="accordion-button collapsed fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#guide2">
                                            2. Format 5 Tipe Soal pada Spreadsheet
                                        </button>
                                    </h2>
                                    <div id="guide2" class="accordion-collapse collapse" data-bs-parent="#guideAccordion">
                                        <div class="accordion-body">
                                            <ul>
                                                <li><strong>Pilihan Ganda</strong>: Tipe = <code>Pilihan Ganda</code>, Isi Opsi A-D, Kunci Jawaban = <code>A</code>/<code>B</code>/<code>C</code>/<code>D</code>.</li>
                                                <li><strong>Pilihan Ganda Kompleks</strong>: Tipe = <code>Pilihan Ganda Kompleks</code>, Kunci Jawaban dipisah koma (contoh: <code>A, C</code>).</li>
                                                <li><strong>Benar / Salah</strong>: Tipe = <code>Benar/Salah</code>, Kunci Jawaban = <code>A</code> (untuk Benar) atau <code>B</code> (untuk Salah).</li>
                                                <li><strong>Menjodohkan</strong>: Pertanyaan = <code>Judul Kisi | 1. Item Satu | 2. Item Dua</code>, Opsi A-D = Jawaban Pencocokan.</li>
                                                <li><strong>Esai</strong>: Tipe = <code>Esai</code>, Kunci Jawaban = Poin kunci jawaban.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div class="accordion-item border-0 mb-3 shadow-sm rounded-3 overflow-hidden">
                                    <h2 class="accordion-header">
                                        <button class="accordion-button collapsed fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#guide3">
                                            3. Membuat Google Form Otomatis & Melihat Nilai
                                        </button>
                                    </h2>
                                    <div id="guide3" class="accordion-collapse collapse" data-bs-parent="#guideAccordion">
                                        <div class="accordion-body">
                                            <ul>
                                                <li>Pada tabel di menu <strong>Test</strong>, klik ikon sihir (warna hijau) untuk merilis Google Form secara otomatis.</li>
                                                <li>Klik ikon grafik (warna biru) pada ujian yang bersangkutan untuk melihat hasil skor siswa secara real-time dan mengunduhnya ke file <strong>CSV</strong>.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                <div class="accordion-item border-0 mb-3 shadow-sm rounded-3 overflow-hidden">
                                    <h2 class="accordion-header">
                                        <button class="accordion-button collapsed fw-bold" type="button" data-bs-toggle="collapse" data-bs-target="#guide4">
                                            4. Penggunaan Generator Soal AI (Gemini)
                                        </button>
                                    </h2>
                                    <div id="guide4" class="accordion-collapse collapse" data-bs-parent="#guideAccordion">
                                        <div class="accordion-body">
                                            <ul>
                                                <li>Pastikan Anda telah mengisi <strong>Gemini API Key</strong> di menu <strong>Pengaturan</strong>.</li>
                                                <li>Buka menu <strong>AI Generator</strong>, masukkan ID Test dan Topik/Materi pelajaran. Anda juga dapat menempelkan ringkasan modul panjang ke kolom Teks Dokumen.</li>
                                                <li>Klik <strong>Generate Soal Sekarang</strong>, AI akan menyusun soal dan menyimpannya langsung ke sheet <code>SOAL</code>.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
    }
});

/* ==========================================================
   EVENT BINDING
========================================================== */
const EVENT = {
    bind() {
        document.getElementById("btnLogin").addEventListener("click", () => UI.loginPortal());
        document.getElementById("btnLogoutPortal").addEventListener("click", () => UI.logoutPortal());

        // Enter key submit pada form login
        const bindEnter = (id, fn) => {
            const el = document.getElementById(id);
            if (el) el.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); fn(); } });
        };
        bindEnter("txtPassword", () => UI.loginPortal());
        bindEnter("txtTeacherUser", () => UI.loginTeacher());
        bindEnter("txtTeacherPassword", () => UI.loginTeacher());
        bindEnter("txtAdminUser", () => UI.loginAdmin());
        bindEnter("txtAdminPassword", () => UI.loginAdmin());

        // Toggle tampilkan/sembunyikan password di halaman login
        document.querySelectorAll(".toggle-pass-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                const target = document.getElementById(this.dataset.target);
                if (!target) return;
                const show = target.type === "password";
                target.type = show ? "text" : "password";
                this.innerHTML = show ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
            });
        });
        document.getElementById("cmbClass").addEventListener("change", function() { UI.loadTodayExams(this.value); });
        const btnRefPortal = document.getElementById("btnRefreshPortalExams");
        if (btnRefPortal) btnRefPortal.addEventListener("click", () => UI.loadPortal(true));
        const cmbSubjectEl = document.getElementById("cmbSubject");
        if (cmbSubjectEl) {
            cmbSubjectEl.addEventListener("change", () => UI.filterPortalExamsBySubject());
        }
        document.getElementById("txtStudentName").addEventListener("input", function() {
            const name = this.value.trim();
            if (name) {
                sessionStorage.setItem("studentName", name);
                this.classList.remove("is-invalid");
            } else {
                sessionStorage.removeItem("studentName");
            }
        });

        document.getElementById("btnOpenAdmin").addEventListener("click", () => UI.show("adminLoginPage"));
        document.getElementById("btnBackPortal").addEventListener("click", () => {
            if (PORTAL_ACCESS.mode === "petugas") { UI.show("teacherLoginPage"); return; }
            UI.show("loginPage");
        });
        document.getElementById("btnAdminLogin").addEventListener("click", () => UI.loginAdmin());
        document.getElementById("btnLogoutAdmin").addEventListener("click", () => UI.logoutAdmin());
        document.getElementById("btnOpenTeacher").addEventListener("click", () => UI.show("teacherLoginPage"));
        document.getElementById("btnTeacherOpenAdmin").addEventListener("click", () => UI.show("adminLoginPage"));
        document.getElementById("btnBackTeacher").addEventListener("click", () => UI.show("loginPage"));
        document.getElementById("btnTeacherLogin").addEventListener("click", () => UI.loginTeacher());
        document.getElementById("btnLogoutTeacher").addEventListener("click", () => UI.logoutTeacher());

        document.getElementById("btnSave").addEventListener("click", () => UI.saveForm());
        document.getElementById("btnDelete").addEventListener("click", () => UI.confirmDelete());

        document.getElementById("menuDashboard").addEventListener("click", () => UI.loadDashboard());
        document.getElementById("menuMonitorSchedules")?.addEventListener("click", () => UI.loadScheduleMonitor());
        document.getElementById("menuMonitorQuestions")?.addEventListener("click", () => UI.loadQuestionMonitor());
        document.getElementById("menuClasses").addEventListener("click", () => UI.loadClasses());
        document.getElementById("menuSubjects").addEventListener("click", () => UI.loadSubjects());
        document.getElementById("menuTests").addEventListener("click", () => UI.loadTests());
        document.getElementById("menuSchedules").addEventListener("click", () => UI.loadSchedules());
        document.getElementById("menuTeachers").addEventListener("click", () => UI.loadTeachers());
        document.getElementById("menuViolations").addEventListener("click", () => UI.loadViolations());
        const scoresMenuBtn = document.getElementById("menuScores");
        if (scoresMenuBtn) scoresMenuBtn.addEventListener("click", () => UI.loadScoreRecap());
        const checklistMenuBtn = document.getElementById("menuChecklist");
        if (checklistMenuBtn) checklistMenuBtn.addEventListener("click", () => UI.loadStudentChecklist());
        document.getElementById("menuSettings").addEventListener("click", () => UI.loadSettings());
        const formKopMenuBtn = document.getElementById("menuFormKop");
        if (formKopMenuBtn) formKopMenuBtn.addEventListener("click", () => UI.loadFormKopSettings());
        document.getElementById("menuAI").addEventListener("click", () => UI.loadAIGenerator());
        document.getElementById("menuGuide").addEventListener("click", () => UI.loadGuide());

        UI.bindMaterialRefAutocomplete({
            inputId: "aiMateri",
            detailId: "aiDetailTeks",
            testInputId: "aiTestId",
            testSelectId: "aiTestSelect",
            btnId: "btnSearchRefAi1",
            dropdownId: "aiMateriSuggestions1",
            isTeacher: false
        });

        const runAiBtn = document.getElementById("btnRunAI");
        if (runAiBtn) {
            runAiBtn.onclick = () => {
                const testId = document.getElementById("aiTestId").value.trim();
                const materi = document.getElementById("aiMateri").value.trim();
                const jumlah = document.getElementById("aiJumlah").value;
                const selectedLevels = [];
                document.querySelectorAll(".chkAiLevel:checked").forEach(cb => selectedLevels.push(cb.value));
                if (selectedLevels.length === 0) { UI.toast("Pilih minimal 1 level kesulitan dengan mencentang kotaknya."); return; }
                const levelSoal = selectedLevels.length === 4 ? "Campuran" : selectedLevels.join(", ");
                const detailTeks = document.getElementById("aiDetailTeks") ? document.getElementById("aiDetailTeks").value.trim() : "";
                const autoImages = document.getElementById("aiAutoImage") ? document.getElementById("aiAutoImage").checked : true;
                
                const selectedTypes = [];
                document.querySelectorAll(".chkAiTipe:checked").forEach(cb => selectedTypes.push(cb.value));
                
                if (selectedTypes.length === 0) { UI.toast("Pilih minimal 1 tipe soal dengan mencentang kotaknya."); return; }
                if (!testId || !materi) { UI.toast("ID Test dan Materi harus diisi."); return; }
                
                const tipeStr = selectedTypes.length === 5 ? "Campuran / Variasi" : selectedTypes.join(", ");
                UI._testMateriHints = UI._testMateriHints || {};
                UI._testMateriHints[testId] = materi;

                const resultDiv = document.getElementById("aiResult");
                resultDiv.innerHTML = `<div class="text-center py-3"><div class="spinner-border text-primary spinner-border-sm"></div><div class="mt-1 small">Generating level ${UTIL.escapeHtml(levelSoal)} (${selectedTypes.length} tipe)${autoImages ? " + gambar AI bila perlu" : ""}...</div></div>`;
                API.generateQuestionsAI(testId, materi, jumlah, tipeStr, detailTeks, levelSoal, autoImages, res => {
                    if (!res.success) {
                        resultDiv.innerHTML = `<div class="alert alert-danger py-2 small">${UTIL.escapeHtml(res.message)}</div>`;
                        return;
                    }
                    const finishOpen = () => {
                        const modalEl = document.getElementById("aiModal");
                        if (modalEl && bootstrap.Modal.getInstance(modalEl)) {
                            bootstrap.Modal.getInstance(modalEl).hide();
                        }
                        UI.loadQuestionsReview(testId, materi);
                    };
                    const pending = (res.data && res.data.pendingImages) || [];
                    const remainingTasks = (res.data && res.data.remainingImageTasks) || [];
                    if (pending.length || remainingTasks.length) {
                        UTIL.processAllAiImages({
                            pendingImages: pending,
                            remainingTasks: remainingTasks,
                            isTeacher: false,
                            onProgress: (cur, tot) => {
                                resultDiv.innerHTML = `<div class="text-center py-2 small text-primary"><div class="spinner-border spinner-border-sm me-1"></div>Membuat &amp; menyimpan gambar soal otomatis (${cur}/${tot}) ke folder Gambar Soal...</div>`;
                            },
                            onDone: savedCnt => {
                                if (savedCnt > 0) UI.toast(`${savedCnt} gambar soal AI tersimpan otomatis di folder Gambar Soal.`);
                                finishOpen();
                            }
                        });
                        return;
                    }
                    finishOpen();
                });
            };
        }

        // Exam Iframe & Fallback Controls
        const extExamBtn = document.getElementById("btnOpenExamExternal");
        if (extExamBtn) {
            extExamBtn.addEventListener("click", e => {
                e.preventDefault();
                if (!EXAM.currentExam || !EXAM.currentExam.externalUrl) {
                    UI.toast("Link form eksternal tidak tersedia.");
                    return;
                }
                const overlay = document.getElementById("examNewTabPasswordOverlay");
                const pwdInput = document.getElementById("inputNewTabPassword");
                const errEl = document.getElementById("newTabPasswordError");
                const toggleBtn = document.getElementById("btnToggleNewTabPassword");
                if (pwdInput) {
                    pwdInput.value = "";
                    pwdInput.type = "password";
                }
                if (toggleBtn) toggleBtn.innerHTML = '<i class="bi bi-eye"></i>';
                if (errEl) {
                    errEl.textContent = "";
                    errEl.classList.add("d-none");
                }
                if (overlay) {
                    overlay.classList.remove("d-none");
                    setTimeout(() => { if (pwdInput) pwdInput.focus(); }, 60);
                }
            });
        }
        const cancelNewTabBtn = document.getElementById("btnCancelNewTabPassword");
        if (cancelNewTabBtn) {
            cancelNewTabBtn.addEventListener("click", () => {
                const overlay = document.getElementById("examNewTabPasswordOverlay");
                if (overlay) overlay.classList.add("d-none");
            });
        }
        const toggleNewTabBtn = document.getElementById("btnToggleNewTabPassword");
        if (toggleNewTabBtn) {
            toggleNewTabBtn.addEventListener("click", () => {
                const pwdInput = document.getElementById("inputNewTabPassword");
                if (!pwdInput) return;
                if (pwdInput.type === "password") {
                    pwdInput.type = "text";
                    toggleNewTabBtn.innerHTML = '<i class="bi bi-eye-slash"></i>';
                } else {
                    pwdInput.type = "password";
                    toggleNewTabBtn.innerHTML = '<i class="bi bi-eye"></i>';
                }
            });
        }
        const submitNewTabPassword = () => {
            if (!EXAM.currentExam || !EXAM.currentExam.externalUrl) return;
            const pwdInput = document.getElementById("inputNewTabPassword");
            const errEl = document.getElementById("newTabPasswordError");
            const confirmBtn = document.getElementById("btnConfirmNewTabPassword");
            const overlay = document.getElementById("examNewTabPasswordOverlay");
            const pwd = pwdInput ? pwdInput.value.trim() : "";
            if (!pwd) {
                if (errEl) {
                    errEl.textContent = "Sandi wajib diisi.";
                    errEl.classList.remove("d-none");
                }
                if (pwdInput) pwdInput.focus();
                return;
            }
            if (errEl) errEl.classList.add("d-none");
            const originalHtml = confirmBtn ? confirmBtn.innerHTML : "";
            if (confirmBtn) {
                confirmBtn.disabled = true;
                confirmBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Memverifikasi...';
            }
            API.verifyNewTabPassword(pwd, res => {
                if (confirmBtn) {
                    confirmBtn.disabled = false;
                    confirmBtn.innerHTML = originalHtml;
                }
                if (!res || !res.success) {
                    if (errEl) {
                        errEl.textContent = (res && res.message) || "Sandi Buka Tab Baru salah.";
                        errEl.classList.remove("d-none");
                    }
                    if (pwdInput) {
                        pwdInput.select();
                        pwdInput.focus();
                    }
                    return;
                }
                if (overlay) overlay.classList.add("d-none");
                ANTI_CHEAT.allowExternalFallback();
                const opened = window.open(EXAM.currentExam.externalUrl, "_blank", "noopener");
                if (!opened) {
                    UI.toast("Popup diblokir browser. Izinkan popup atau gunakan tombol Salin Link.");
                }
            });
        };
        const confirmNewTabBtn = document.getElementById("btnConfirmNewTabPassword");
        if (confirmNewTabBtn) {
            confirmNewTabBtn.addEventListener("click", submitNewTabPassword);
        }
        const newTabPwdInput = document.getElementById("inputNewTabPassword");
        if (newTabPwdInput) {
            newTabPwdInput.addEventListener("keydown", e => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    submitNewTabPassword();
                }
            });
        }
        const copyExamBtn = document.getElementById("btnCopyExamLink");
        if (copyExamBtn) {
            copyExamBtn.addEventListener("click", () => {
                if (!EXAM.currentExam || !EXAM.currentExam.externalUrl) {
                    UI.toast("Link ujian belum tersedia.");
                    return;
                }
                UTIL.copyText(EXAM.currentExam.externalUrl, "Link ujian disalin! Tempelkan di Chrome/Safari jika tidak muncul di sini.");
            });
        }
        const switchNativeBtn = document.getElementById("btnSwitchNativeExam");
        if (switchNativeBtn) {
            switchNativeBtn.addEventListener("click", () => {
                const nativeWrap = document.getElementById("nativeExamContainer");
                if (nativeWrap && nativeWrap.classList.contains("d-none")) {
                    EXAM.openNativeMode();
                } else {
                    EXAM.showIframeMode();
                }
            });
        }
        const dismissBannerBtn = document.getElementById("btnDismissExamBanner");
        if (dismissBannerBtn) {
            dismissBannerBtn.addEventListener("click", () => {
                const banner = document.getElementById("examFallbackBanner");
                if (banner) banner.classList.add("d-none");
            });
        }
        const exitAcBtn = document.getElementById("btnExitFromAntiCheat");
        if (exitAcBtn) {
            exitAcBtn.addEventListener("click", () => EXAM.close());
        }

        document.getElementById("btnExitExam").addEventListener("click", () => {
            const overlay = document.getElementById("examExitConfirmOverlay");
            if (overlay) overlay.classList.remove("d-none");
            else EXAM.close();
        });
        document.getElementById("btnCancelExitExam").addEventListener("click", () => {
            const overlay = document.getElementById("examExitConfirmOverlay");
            if (overlay) overlay.classList.add("d-none");
        });
        document.getElementById("btnConfirmExitExam").addEventListener("click", () => EXAM.close());

        document.getElementById("btnResumeExam").addEventListener("click", () => ANTI_CHEAT.resume());
    }
};

/* ==========================================================
   INIT
========================================================== */
Object.assign(UI, {
    applyDeviceLayout() {
        const ua = navigator.userAgent || "";
        const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
        const explicitMobile = (() => {
            const truthy = value => /^(1|true|yes|ya|mobile|hp)$/i.test(String(value || "").trim());
            const keys = ["mobile", "hp", "m"];
            try {
                const query = new URLSearchParams(window.location.search || "");
                if (keys.some(key => truthy(query.get(key)))) return true;
            } catch (e) {}
            const location = PORTAL_ACCESS.lastLocation || {};
            const parameter = location.parameter || {};
            const parameters = location.parameters || {};
            return keys.some(key => truthy(parameter[key]) || (parameters[key] || []).some(truthy));
        })();
        const screenMin = Math.min(
            (window.screen && window.screen.width) || window.innerWidth || 0,
            (window.screen && window.screen.height) || window.innerHeight || 0
        );
        const viewportWidth = Math.min(window.innerWidth || Infinity, window.outerWidth || Infinity);
        const touchSmall = (navigator.maxTouchPoints || 0) > 0 && (screenMin <= 900 || viewportWidth <= 1024);
        const mobileLike = explicitMobile || mobileUa || screenMin <= 820 || touchSmall;

        if (document.body) {
            document.body.classList.toggle("force-mobile-auth", mobileLike);
        }
    },

    showInitialPage() {
        const mode = PORTAL_ACCESS.mode;
        const hasPortalSession = (sessionStorage.getItem("portalLogin") === "1" || localStorage.getItem("portalLogin") === "1") && !!API.portalToken();
        const hasAdminSession = sessionStorage.getItem("adminLogin") === "1" && !!sessionStorage.getItem("adminToken");
        const hasTeacherSession = sessionStorage.getItem("teacherLogin") === "1" && !!sessionStorage.getItem("teacherToken");

        if (mode === "siswa") {
            if (hasPortalSession) { UI.loadPortal(); return; }
            UI.show("loginPage");
            return;
        }

        if (mode === "admin") {
            if (hasAdminSession) { UI.show("adminPage"); UI.loadDashboard(); return; }
            UI.show("adminLoginPage");
            return;
        }

        if (mode === "guru") {
            if (hasTeacherSession) { UI.show("teacherPage"); UI.loadTeacherAssignments(); return; }
            UI.show("teacherLoginPage");
            return;
        }

        if (mode === "petugas") {
            if (hasAdminSession) { UI.show("adminPage"); UI.loadDashboard(); return; }
            if (hasTeacherSession) { UI.show("teacherPage"); UI.loadTeacherAssignments(); return; }
            UI.show("teacherLoginPage");
            return;
        }

        if (hasPortalSession) { UI.loadPortal(); return; }
        if (hasTeacherSession) { UI.show("teacherPage"); UI.loadTeacherAssignments(); return; }
        if (hasAdminSession) { UI.show("adminPage"); UI.loadDashboard(); return; }
        UI.show("loginPage");
    },

    init() {
        UI.applyDeviceLayout();
        EVENT.bind();

        let needSchoolFetch = true;
        try {
            const cachedSchoolRaw = localStorage.getItem("PORTAL_SCHOOL_INFO_CACHE");
            if (cachedSchoolRaw) {
                const cachedSchool = JSON.parse(cachedSchoolRaw);
                UI.applySchoolInfo(cachedSchool);
                if (cachedSchool && cachedSchool._ts && (Date.now() - cachedSchool._ts < 300000)) {
                    needSchoolFetch = false;
                }
            }
        } catch (e) {}

        PORTAL_ACCESS.init(() => {
            UI.applyDeviceLayout();
            UI.showInitialPage();
        });

        if (needSchoolFetch) {
            API.getSchool(result => {
                if (!result || !result.success) return;
                const data = Object.assign({ _ts: Date.now() }, result.data || {});
                try { localStorage.setItem("PORTAL_SCHOOL_INFO_CACHE", JSON.stringify(data)); } catch (e) {}
                UI.applySchoolInfo(data);
            });
        }
    }
});

/* ==========================================================
   START
========================================================== */
window.addEventListener("resize", () => UI.applyDeviceLayout());
window.addEventListener("orientationchange", () => setTimeout(() => UI.applyDeviceLayout(), 120));
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => UI.applyDeviceLayout());
}
document.addEventListener("click", e => {
    const btn = e.target && e.target.closest && e.target.closest(".ai-qty-preset");
    if (!btn) return;
    const targetEl = document.getElementById(btn.dataset.target);
    if (targetEl) {
        targetEl.value = btn.dataset.val;
        targetEl.dispatchEvent(new Event("input", { bubbles: true }));
    }
});
document.addEventListener("DOMContentLoaded", () => { UI.init(); });