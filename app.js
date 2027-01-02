const DATE_UTIL={toInput(e){if(!e)return"";const t=String(e).split("/");if(t.length===3)return`${t[2]}-${t[1].padStart(2,"0")}-${t[0].padStart(2,"0")}`;const a=new Date(e);return isNaN(a.getTime())?e:a.toISOString().split("T")[0]},toSpreadsheet(e){if(!e)return"";const t=String(e).split("-");return t.length===3?`${t[2]}/${t[1]}/${t[0]}`:e}},TIME_UTIL={normalize(e){if(!e)return"";if(!isNaN(e)&&Number(e)>0&&Number(e)<1){const a=Math.round(Number(e)*24*60),s=Math.floor(a/60),l=a%60;return`${String(s).padStart(2,"0")}:${String(l).padStart(2,"0")}`}const t=String(e).split(":");return t.length>=2?`${t[0].padStart(2,"0")}:${t[1].padStart(2,"0")}`:e}},PORTAL_ACCESS={mode:"all",lastLocation:null,normalize(e){const t=String(e||"").trim().toLowerCase();return["siswa","student","murid","peserta"].includes(t)?"siswa":["guru","teacher","pengajar"].includes(t)?"guru":["admin","administrator"].includes(t)?"admin":["petugas","admin-guru","adminguru","admin_guru","guru-admin","guru_admin","staff"].includes(t)?"petugas":(["all","semua","semuanya","umum"].includes(t),"all")},readValue(e){const t=e&&e.parameter||{},a=e&&e.parameters||{},s=["portal","mode","p","role"];for(const l of s){if(t[l])return t[l];if(a[l]&&a[l].length)return a[l][0]}try{const l=new URLSearchParams(window.location.search||"");for(const i of s){const n=l.get(i);if(n)return n}}catch{}if(document.body){const l=document.body.getAttribute("data-initial-portal");if(l&&!l.includes("<?"))return l}return""},setVisible(e,t){const a=document.getElementById(e);a&&a.classList.toggle("d-none",!t)},apply(e){this.mode=this.normalize(e),document.body.setAttribute("data-portal-mode",this.mode);const t=this.mode==="siswa",a=this.mode==="guru",s=this.mode==="admin",i=!["petugas","admin","guru"].includes(this.mode),n=!t&&!a,d=!t&&!s,y=this.mode==="all",u=this.mode==="all"||this.mode==="petugas";this.setVisible("loginPinGroup",i),this.setVisible("btnLogin",i),this.setVisible("loginRoleDivider",this.mode==="all"),this.setVisible("loginRoleActions",this.mode==="all"),this.setVisible("btnOpenAdmin",n),this.setVisible("loginAdminCol",n),this.setVisible("btnOpenTeacher",d),this.setVisible("loginTeacherCol",d),this.setVisible("btnTeacherOpenAdmin",n),this.setVisible("teacherOpenAdminCol",n),this.setVisible("btnBackTeacher",y),this.setVisible("teacherBackCol",y),this.setVisible("teacherAuthNavRow",n||y),this.setVisible("btnBackPortal",u);const f=document.getElementById("loginPortalTitle");f&&(t?f.textContent="PORTAL SISWA":s?f.textContent="PORTAL ADMIN":a?f.textContent="PORTAL GURU":this.mode==="petugas"?f.textContent="PORTAL ADMIN & GURU":f.textContent="PORTAL TEST")},init(e){const t=this.readValue(null);this.apply(t),e&&e();try{typeof google<"u"&&google&&google.script&&google.script.url&&google.script.url.getLocation&&google.script.url.getLocation(a=>{this.lastLocation=a||null;const s=this.readValue(a);this.normalize(s)!==this.mode&&(this.apply(s),e&&e())})}catch{}}},UI={loading(e=!0){document.getElementById("loading").classList.toggle("d-none",!e)},show(e){["loginPage","portalPage","teacherLoginPage","teacherPage","adminLoginPage","adminPage"].forEach(a=>{const s=document.getElementById(a);s&&(s.style.display="none")});const t=document.getElementById(e);t&&(t.style.display=["loginPage","teacherLoginPage","adminLoginPage"].includes(e)?"flex":"block")},toast(e){document.getElementById("toastMessage").textContent=e,new bootstrap.Toast(document.getElementById("appToast")).show()},_elevateStackedBackdrop(e){if(!e)return;e.classList.add("modal-stacked"),e.style.zIndex="10060";const t=()=>{const a=document.querySelectorAll(".modal-backdrop");a.length>1?a[a.length-1].classList.add("modal-stacked-backdrop"):a.length===1&&document.querySelectorAll(".modal.show").length>1&&a[0].classList.add("modal-stacked-backdrop"),e.style.zIndex="10060"};t(),setTimeout(t,25),setTimeout(t,120),e.dataset.stackBound||(e.dataset.stackBound="1",e.addEventListener("hidden.bs.modal",()=>{document.querySelectorAll(".modal-backdrop.modal-stacked-backdrop").forEach(a=>a.classList.remove("modal-stacked-backdrop")),document.querySelectorAll(".modal.show").length>0&&document.body.classList.add("modal-open")}))},showConfirm(e,t){const a=typeof e=="string"?{message:e}:e||{},s=document.getElementById("confirmActionModal"),l=document.getElementById("confirmActionHeader"),i=document.getElementById("confirmActionTitle"),n=document.getElementById("confirmActionMessage"),d=document.getElementById("confirmActionPhraseWrap"),y=document.getElementById("confirmActionPhraseLabel"),u=document.getElementById("confirmActionPhraseInput"),f=document.getElementById("confirmActionPhraseError"),k=document.getElementById("confirmActionOk"),r=a.variant==="danger";l.className="modal-header border-0 "+(r?"bg-danger text-white":"cbt-modal-header");const b=l.querySelector(".btn-close");b&&b.classList.toggle("btn-close-white",r),i.innerHTML=`<i class="bi ${r?"bi-exclamation-triangle-fill":"bi-question-circle-fill"} me-2"></i>${UTIL.escapeHtml(a.title||"Konfirmasi Tindakan")}`,n.textContent=a.message||"Apakah Anda yakin ingin melanjutkan tindakan ini?",k.className="btn fw-bold px-4 "+(r?"btn-danger":a.confirmClass||"btn-primary"),k.textContent=a.confirmText||"Ya, Lanjutkan";const m=String(a.requirePhrase||"").trim();m?(d.classList.remove("d-none"),y.textContent=`Ketik "${m}" untuk konfirmasi:`,u.value="",u.placeholder=m,u.classList.remove("is-invalid"),f.textContent=`Harus mengetik "${m}" dengan benar.`):(d.classList.add("d-none"),u.value="",u.classList.remove("is-invalid"));const g=bootstrap.Modal.getOrCreateInstance(s);k.onclick=()=>{if(m&&u.value.trim().toUpperCase()!==m.toUpperCase()){u.classList.add("is-invalid"),u.focus();return}g.hide(),typeof t=="function"&&t(m?u.value.trim().toUpperCase():!0)},g.show(),this._elevateStackedBackdrop(s),m&&setTimeout(()=>u.focus(),180)},showPrompt(e,t){const a=e||{},s=document.getElementById("promptInputModal"),l=document.getElementById("promptInputTitle"),i=document.getElementById("promptInputLabel"),n=document.getElementById("promptInputValue"),d=document.getElementById("promptInputError"),y=document.getElementById("promptInputOk");l.innerHTML=`<i class="bi bi-link-45deg me-2"></i>${UTIL.escapeHtml(a.title||"Masukkan Data")}`,i.textContent=a.label||"Nilai:",n.value=a.value||"",n.placeholder=a.placeholder||"https://...",n.classList.remove("is-invalid"),d.textContent=a.errorText||"Kolom ini wajib diisi.";const u=bootstrap.Modal.getOrCreateInstance(s),f=()=>{const k=n.value.trim();if(a.required!==!1&&!k){n.classList.add("is-invalid"),n.focus();return}u.hide(),typeof t=="function"&&t(k)};y.onclick=f,n.onkeydown=k=>{k.key==="Enter"&&(k.preventDefault(),f())},u.show(),this._elevateStackedBackdrop(s),setTimeout(()=>{n.focus(),n.select()},180)},setActiveMenu(e){["menuDashboard","menuMonitorSchedules","menuMonitorQuestions","menuClasses","menuSubjects","menuTests","menuSchedules","menuTeachers","menuViolations","menuScores","menuChecklist","menuSettings","menuFormKop","menuAI","menuGuide"].forEach(t=>{const a=document.getElementById(t);a&&a.classList.toggle("active",t===e)})},normalizeLogoUrl(e){const t=String(e||"").trim();if(!t)return"";if(/^data:image\//i.test(t))return t;const a=t.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i)||t.match(/[?&]id=([^&#]+)/i);return a&&a[1]?"https://drive.google.com/thumbnail?id="+encodeURIComponent(a[1])+"&sz=w240":/^[a-zA-Z0-9_-]{25,}$/.test(t)?"https://drive.google.com/thumbnail?id="+encodeURIComponent(t)+"&sz=w240":/^\/\//.test(t)?"https:"+t:/^https?:\/\//i.test(t)?t:""},createFallbackLogo(e){const t=String(e||"PORTAL TEST").trim().split(/\s+/).filter(Boolean),s=['<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">','<rect width="240" height="240" rx="38" fill="#0f766e"/>','<circle cx="190" cy="48" r="34" fill="#f59e0b" opacity=".9"/>','<path d="M36 174h168v20H36zM52 52h136v96H52z" fill="#ffffff" opacity=".18"/>','<text x="120" y="138" text-anchor="middle" font-family="Arial, sans-serif" font-size="76" font-weight="700" fill="#ffffff">',(t.length>=2?t[0][0]+t[1][0]:(t[0]||"PT").slice(0,2)).toUpperCase().replace(/[^A-Z0-9]/g,"")||"PT","</text>","</svg>"].join("");return"data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(s)},applySchoolInfo(e={}){const t=String(e.schoolName||e["Nama Sekolah"]||"").trim()||"PORTAL TEST";if(e.maxViolations!==void 0&&e.maxViolations!==null&&e.maxViolations!==""){const n=parseInt(e.maxViolations,10);!isNaN(n)&&n>=0&&(ANTI_CHEAT.maxViolations=n)}const a=String(e.logo||e.Logo||"").trim(),s=UI.normalizeLogoUrl(a)||(a?UI.createFallbackLogo(t):"");["schoolName","portalSchoolName"].forEach(n=>{const d=document.getElementById(n);d&&(d.textContent=t)});const l=["schoolLogo","portalSchoolLogo","teacherSchoolLogo","adminSchoolLogo"].map(n=>document.getElementById(n)).filter(Boolean);if(!s){document.body.classList.remove("has-school-logo"),l.forEach(n=>{n.classList.add("d-none"),n.removeAttribute("src")});return}let i=0;document.body.classList.add("has-school-logo"),l.forEach(n=>{n.onload=()=>{n.classList.remove("d-none"),document.body.classList.add("has-school-logo")},n.onerror=()=>{i+=1,n.classList.add("d-none"),n.removeAttribute("src"),i>=l.length&&document.body.classList.remove("has-school-logo")},n.classList.add("d-none"),n.src=s})}},API={_mem:{},_inflight:{},_ttlMs:3e5,getMem(e){const t=this._mem[e];return t?Date.now()-t.ts>this._ttlMs?(delete this._mem[e],null):t.res:null},setMem(e,t){t&&t.success&&(this._mem[e]={ts:Date.now(),res:t})},clearMem(e){if(!e){this._mem={};return}e.forEach(t=>delete this._mem[t])},cachedCall(e,t,a){const s=this.getMem(e);if(s){a(s);return}if(this._inflight[e]){this._inflight[e].push(a);return}this._inflight[e]=[a],t(l=>{this.setMem(e,l);const i=this._inflight[e]||[];delete this._inflight[e],i.forEach(n=>n(l))})},adminToken(){return sessionStorage.getItem("adminToken")||""},teacherToken(){return sessionStorage.getItem("teacherToken")||""},portalToken(){return sessionStorage.getItem("portalToken")||localStorage.getItem("portalToken")||""},isAuthError(e){return/sesi tidak valid|sudah habis|silakan login ulang/i.test(String(e||""))},clearAuthSession(){["portalLogin","portalToken","studentName","portalSelectedClass","adminLogin","adminToken","teacherLogin","teacherToken","teacherId","teacherName"].forEach(e=>{sessionStorage.removeItem(e);try{localStorage.removeItem(e)}catch{}}),setTimeout(()=>UI.showInitialPage(),0)},runner(e,t){const a=!!(t&&t.skipAuthClear),s=n=>{!a&&n&&n.success===!1&&API.isAuthError(n.message)&&API.clearAuthSession(),e&&e(n)},l=n=>{UI.loading(!1);const y={success:!1,message:"Gagal menghubungi server: "+(n&&n.message?n.message:"Gagal menghubungi server Apps Script."),data:null};e?e(y):UI.toast(y.message)};if(typeof google<"u"&&google&&google.script&&google.script.run)return google.script.run.withSuccessHandler(s).withFailureHandler(l);const i="https://script.google.com/macros/s/AKfycbz5MEJHXHERYOEasar8_NTRL1OLdRAGmkIfRJokqX3AtYuhS-7gJP9O75e5k7GfXORSDA/exec";return new Proxy({},{get(n,d){return function(...y){fetch(i,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:String(d),args:y}),redirect:"follow"}).then(u=>{if(!u.ok)throw new Error("HTTP "+u.status);return u.text()}).then(u=>{let f=null;try{f=JSON.parse(u)}catch{throw new Error("Respons server bukan JSON valid.")}s(f)}).catch(u=>l(u))}}})},getSchool(e){API.runner(e).apiGetSchool()},logoutSession(e,t){API.runner(t||function(){}).apiLogoutSession(e)},getClientKey(){try{let e=localStorage.getItem("PORTAL_CLIENT_KEY");return e||(e="C"+Math.random().toString(36).slice(2)+Date.now().toString(36),localStorage.setItem("PORTAL_CLIENT_KEY",e)),e}catch{return"client"}},loginPortal(e,t){API.runner(t).apiLoginPortal(e,API.getClientKey())},loginAdmin(e,t,a){API.runner(a).apiLoginAdmin(e,t)},loginTeacher(e,t,a){API.runner(a).apiLoginTeacher(e,t)},teacherLoad(e,t){API.runner(t).apiTeacherLoad(API.teacherToken())},teacherGetQuestions(e,t){API.runner(t).apiTeacherGetQuestions(API.teacherToken(),e)},saveTeacherFormLink(e,t,a,s){API.runner(s).apiSaveTeacherFormLink(API.teacherToken(),t,a)},saveTeacherApiKey(e,t){API.runner(t).apiSaveTeacherApiKey(API.teacherToken(),e)},teacherGenerateQuestionsAI(e,t,a,s,l,i,n,d){typeof i=="function"?(d=i,i="Campuran",n=!0):typeof n=="function"&&(d=n,n=!0),API.runner(d).apiTeacherGenerateQuestionsAI(API.teacherToken(),e,t,a,s,l,i||"Campuran",n!==!1)},portalLoad(e){API.runner(e).apiPortalLoad(API.portalToken())},getTodayExams(e,t){API.runner(t).apiGetTodayExams(API.portalToken(),e)},getExamQuestions(e,t,a){API.runner(a).apiGetExamQuestions(API.portalToken(),e,t)},submitNativeExam(e,t){API.runner(t,{skipAuthClear:!0}).apiSubmitNativeExam(API.portalToken(),e)},dashboard(e){API.cachedCall("dashboard",t=>API.runner(t).apiDashboard(API.adminToken()),e)},getScheduleMonitor(e){API.cachedCall("scheduleMonitor",t=>API.runner(t).apiGetScheduleMonitor(API.adminToken()),e)},getQuestionMonitor(e){API.cachedCall("questionMonitor",t=>API.runner(t).apiGetQuestionMonitor(API.adminToken()),e)},getClasses(e){API.cachedCall("classes",t=>API.runner(t).apiGetClasses(API.adminToken()),e)},saveClass(e,t){API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]),API.runner(t).apiSaveClass(API.adminToken(),e)},updateClass(e,t,a){API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]),API.runner(a).apiUpdateClass(API.adminToken(),e,t)},deleteClass(e,t){API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]),API.runner(t).apiDeleteClass(API.adminToken(),e)},getSubjects(e){API.cachedCall("subjects",t=>API.runner(t).apiGetSubjects(API.adminToken()),e)},saveSubject(e,t){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(t).apiSaveSubject(API.adminToken(),e)},saveBatchSubjects(e,t){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(t).apiSaveBatchSubjects(API.adminToken(),e)},seedStandardSubjects(e){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(e).apiSeedStandardSubjects(API.adminToken())},mergeDuplicateSubjects(e){API.clearMem(["dashboard","subjects","testsBundle","schedulesBundle"]),API.runner(e).apiMergeDuplicateSubjects(API.adminToken())},updateSubject(e,t,a){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(a).apiUpdateSubject(API.adminToken(),e,t)},deleteSubject(e,t){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(t).apiDeleteSubject(API.adminToken(),e)},getTests(e){API.cachedCall("tests",t=>API.runner(t).apiGetTests(API.adminToken()),e)},getTestsBundle(e){API.cachedCall("testsBundle",t=>{API.runner(a=>{a&&a.success&&a.data&&(API.setMem("classes",{success:!0,data:a.data.classes||[]}),API.setMem("subjects",{success:!0,data:a.data.subjects||[]}),API.setMem("tests",{success:!0,data:a.data.tests||[]})),t(a)}).apiGetTestsBundle(API.adminToken())},e)},saveTest(e,t){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(t).apiSaveTest(API.adminToken(),e)},updateTest(e,t,a){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(a).apiUpdateTest(API.adminToken(),e,t)},deleteTest(e,t){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(t).apiDeleteTest(API.adminToken(),e)},cleanupUnusedQuestions(e){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(e).apiCleanupUnusedQuestions(API.adminToken())},trimTestQuestions(e,t,a){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(a).apiTrimTestQuestions(API.adminToken(),e,t)},convertAllFormsToQuiz(e){API.runner(e).apiConvertAllFormsToQuiz(API.adminToken())},searchMaterialReferences(e,t,a,s){API.runner(s).apiSearchMaterialReferences(API.adminToken(),e,t,a)},teacherSearchMaterialReferences(e,t,a,s){API.runner(s).apiTeacherSearchMaterialReferences(API.teacherToken(),e,t,a)},teacherTrimTestQuestions(e,t,a){API.runner(a).apiTeacherTrimTestQuestions(API.teacherToken(),e,t)},getSchedules(e){API.runner(e).apiGetSchedules(API.adminToken())},getSchedulesBundle(e){API.cachedCall("schedulesBundle",t=>{API.runner(a=>{a&&a.success&&a.data&&(API.setMem("classes",{success:!0,data:a.data.classes||[]}),API.setMem("tests",{success:!0,data:a.data.tests||[]})),t(a)}).apiGetSchedulesBundle(API.adminToken())},e)},saveSchedule(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiSaveSchedule(API.adminToken(),e)},saveBatchSchedules(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiSaveBatchSchedules(API.adminToken(),e)},saveDayChecklistSchedules(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiSaveDayChecklistSchedules(API.adminToken(),e)},saveWizardSchedules(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiSaveWizardSchedules(API.adminToken(),e)},updateSchedule(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiUpdateSchedule(API.adminToken(),e,t)},deleteSchedule(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiDeleteSchedule(API.adminToken(),e)},updateScheduleDayDate(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiUpdateScheduleDayDate(API.adminToken(),e,t)},toggleScheduleDayStatus(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiToggleScheduleDayStatus(API.adminToken(),e,t)},toggleScheduleStatus(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiToggleScheduleStatus(API.adminToken(),e,t)},updateScheduleDayAndClass(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiUpdateScheduleDayAndClass(API.adminToken(),e)},unlockScheduleFormLink(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiUnlockScheduleFormLink(API.adminToken(),e)},saveAdminScheduleFormLink(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiSaveAdminScheduleFormLink(API.adminToken(),e,t)},getTeachers(e){API.cachedCall("teachers",t=>API.runner(t).apiGetTeachers(API.adminToken()),e)},saveTeacher(e,t){API.clearMem(["teachers","dashboard"]),API.runner(t).apiSaveTeacher(API.adminToken(),e)},updateTeacher(e,t,a){API.clearMem(["teachers","dashboard"]),API.runner(a).apiUpdateTeacher(API.adminToken(),e,t)},deleteTeacher(e,t){API.clearMem(["teachers","dashboard"]),API.runner(t).apiDeleteTeacher(API.adminToken(),e)},getSettings(e){API.cachedCall("settings",t=>API.runner(t).apiGetSettings(API.adminToken()),e)},saveSettings(e,t){API.clearMem(["settings"]),API.runner(t).apiSaveSettings(API.adminToken(),e)},setApiKeyMode(e,t){API.clearMem(["settings"]),API.runner(t).apiSetApiKeyMode(API.adminToken(),e)},hashAllApiKeys(e){API.clearMem(["settings"]),API.runner(e).apiHashAllApiKeys(API.adminToken())},getViolationSummary(e,t){typeof e=="function"&&(t=e,e=""),API.runner(t).apiGetViolationSummary(API.adminToken(),e)},clearViolationLogs(e,t){API.runner(t).apiClearViolationLogs(API.adminToken(),e)},resetExamData(e,t){API.runner(t).apiResetExamData(API.adminToken(),e)},generateForm(e,t){API.clearMem(["tests","testsBundle","schedulesBundle"]),API.runner(t).apiGenerateForm(API.adminToken(),e)},initTemplate(e){API.runner(e).apiInitializeTemplateSheet(API.adminToken())},getTestScores(e,t){API.runner(t).apiGetTestScores(API.adminToken(),e)},getDailyScoreRecap(e,t){API.runner(t).apiGetDailyScoreRecap(API.adminToken(),e||"")},exportDailyScoreRecapExcel(e,t){API.runner(t).apiExportDailyScoreRecapExcel(API.adminToken(),e||"")},repairResponseSheets(e){API.clearMem(["dashboard"]),API.runner(e).apiRepairResponseSheets(API.adminToken())},regradeResponseSheets(e,t){API.clearMem(["dashboard"]),API.runner(t).apiRegradeResponseSheets(API.adminToken(),e||"")},getStudentChecklistData(e,t,a){typeof e=="function"?(a=e,e=!1,t="bedali"):typeof t=="function"&&(a=t,t="bedali"),API.runner(a).apiGetStudentChecklistData(API.adminToken(),!!e,t||"bedali")},saveStudentRoster(e,t,a){typeof t=="function"&&(a=t,t="bedali"),API.runner(a).apiSaveStudentRoster(API.adminToken(),e||[],t||"bedali")},resolveStudentNameAlias(e,t,a){typeof t=="function"&&(a=t,t="bedali"),API.runner(a).apiResolveStudentNameAlias(API.adminToken(),e||[],t||"bedali")},syncChecklistSpreadsheet(e,t){typeof e=="function"&&(t=e,e="bedali"),API.runner(t).apiSyncChecklistSpreadsheet(API.adminToken(),e||"bedali")},resetChecklistDays(e,t){typeof e=="function"&&(t=e,e="bedali"),API.runner(t).apiResetChecklistDays(API.adminToken(),e||"bedali")},saveChecklistSeniUrl(e,t,a){API.runner(a).apiSaveChecklistSeniUrl(API.adminToken(),e||"bedali",t||"")},generateQuestionsAI(e,t,a,s,l,i,n,d){typeof i=="function"?(d=i,i="Campuran",n=!0):typeof n=="function"&&(d=n,n=!0),API.runner(d).apiGenerateQuestionsAI(API.adminToken(),e,t,a,s,l,i||"Campuran",n!==!1)},logCheating(e,t,a,s){API.runner(s).apiLogCheating(API.portalToken(),e,t,a)},verifyNewTabPassword(e,t){API.runner(t).apiVerifyNewTabPassword(API.portalToken(),e)},getQuestions(e,t){API.runner(t).apiGetQuestions(API.adminToken(),e)},updateQuestion(e,t,a){API.runner(a).apiUpdateQuestion(API.adminToken(),e,t)},getTestDocuments(e,t){API.runner(t).apiGetTestDocuments(API.adminToken(),e)},generateExamDocuments(e,t){API.runner(t).apiGenerateExamDocuments(API.adminToken(),e)},deleteQuestion(e,t){API.runner(t).apiDeleteQuestion(API.adminToken(),e)},regenerateSingleQuestion(e,t,a,s,l,i,n){typeof i=="function"&&(n=i,i="Campuran"),API.runner(n).apiRegenerateSingleQuestion(API.adminToken(),e,t,a,s,l,i||"Campuran")},generateQuestionImage(e,t,a,s){API.runner(s).apiGenerateQuestionImage(API.adminToken(),e,t,a)},uploadQuestionImage(e,t,a,s){API.runner(s).apiUploadQuestionImage(API.adminToken(),e,t,a)},teacherGenerateQuestionImage(e,t,a,s){API.runner(s).apiTeacherGenerateQuestionImage(API.teacherToken(),e,t,a)},teacherUploadQuestionImage(e,t,a,s){API.runner(s).apiTeacherUploadQuestionImage(API.teacherToken(),e,t,a)},teacherUpdateQuestion(e,t,a,s){API.runner(s).apiTeacherUpdateQuestion(API.teacherToken(),e,t,a)},teacherDeleteQuestion(e,t,a){API.runner(a).apiTeacherDeleteQuestion(API.teacherToken(),e,t)},teacherRegenerateSingleQuestion(e,t,a,s,l,i,n){typeof i=="function"&&(n=i,i="Campuran"),API.runner(n).apiTeacherRegenerateSingleQuestion(API.teacherToken(),e,t,a,s,l,i||"Campuran")},saveFormKopSettings(e,t){API.clearMem(["settings"]),API.runner(t).apiSaveFormKopSettings(API.adminToken(),e)},uploadKopImage(e,t){API.runner(t).apiUploadKopImage(API.adminToken(),e)},createKopTemplate(e){API.clearMem(["settings"]),API.runner(e).apiCreateKopTemplate(API.adminToken())}},UTIL={clearExams(){UI._portalClassExams=[];const e=document.getElementById("portalSubjectGroup");e&&e.classList.add("d-none");const t=document.getElementById("portalSubjectHelper");t&&(t.textContent="Otomatis menampilkan mapel aktif sesuai jadwal kelas terpilih.");const a=document.getElementById("portalExamListTitle");a&&(a.textContent="Daftar Ujian Hari Ini");const s=document.getElementById("examList");s&&(s.innerHTML=`
                <div class="text-center py-5 text-secondary">
                    <i class="bi bi-arrow-left-circle fs-1 text-primary opacity-50 d-block mb-2"></i>
                    <div class="fw-semibold">Silakan pilih Kelas terlebih dahulu</div>
                    <div class="small">Jadwal mapel aktif sesuai kelas akan tampil otomatis di sini.</div>
                </div>`)},resetPortal(){const e=document.getElementById("cmbClass");e&&(e.value="");const t=document.getElementById("txtStudentName");if(t){let a=sessionStorage.getItem("studentName")||"";if(!a)try{a=localStorage.getItem("studentName")||""}catch{}t.value=a,a&&sessionStorage.setItem("studentName",a),t.classList.remove("is-invalid"),t.dataset.persistBound||(t.dataset.persistBound="1",t.addEventListener("input",()=>{const s=t.value.trim();if(s){sessionStorage.setItem("studentName",s);try{localStorage.setItem("studentName",s)}catch{}}else{sessionStorage.removeItem("studentName");try{localStorage.removeItem("studentName")}catch{}}Array.isArray(UI._portalClassExams)&&UI._portalClassExams.length&&UI.filterPortalExamsBySubject()}))}this.clearExams()},getStudentName(){const e=document.getElementById("txtStudentName"),t=e?e.value.trim():"";if(t){sessionStorage.setItem("studentName",t);try{localStorage.setItem("studentName",t)}catch{}}return t},_todayStorageKey(){const e=new Date;return e.getFullYear()+"-"+String(e.getMonth()+1).padStart(2,"0")+"-"+String(e.getDate()).padStart(2,"0")},_doneKey(e,t,a){const s=String(a||this.getStudentName()||"").trim().toLowerCase();return this._todayStorageKey()+"||"+String(e||"")+"||"+String(t||"")+"||"+s},markExamDone(e,t,a){try{const s=localStorage.getItem("PORTAL_DONE_EXAMS_V1"),l=s?JSON.parse(s):{},i=this._doneKey(e,t,a&&a.studentName);l[i]=Object.assign({ts:Date.now()},a||{}),localStorage.setItem("PORTAL_DONE_EXAMS_V1",JSON.stringify(l))}catch{}},getExamDoneInfo(e,t,a){try{const s=localStorage.getItem("PORTAL_DONE_EXAMS_V1");if(!s)return null;const l=JSON.parse(s),i=this._doneKey(e,t,a);return l[i]||null}catch{return null}},_draftKey(e,t,a){return"PORTAL_DRAFT_"+this._todayStorageKey()+"_"+String(e||"")+"_"+String(t||"")+"_"+String(a||"").trim().toLowerCase().slice(0,40)},saveExamDraft(e,t,a,s){try{const l=this._draftKey(e,t,a);localStorage.setItem(l,JSON.stringify(Object.assign({ts:Date.now()},s||{})))}catch{}},loadExamDraft(e,t,a){try{const s=localStorage.getItem(this._draftKey(e,t,a));if(!s)return null;const l=JSON.parse(s);return!l||l.ts&&Date.now()-l.ts>12*3600*1e3?null:l}catch{return null}},clearExamDraft(e,t,a){try{localStorage.removeItem(this._draftKey(e,t,a))}catch{}},formatDurationHMS(e){const t=Math.max(0,Math.floor(Number(e)||0)),a=Math.floor(t/3600),s=Math.floor(t%3600/60),l=t%60;return`${a} jam ${s} menit ${l} detik`},getPortalCache(e,t=18e4){try{const a=localStorage.getItem(e);if(!a)return null;const s=JSON.parse(a);return!s||s.date!==this._todayStorageKey()||Date.now()-(s.ts||0)>t?null:s.data}catch{return null}},setPortalCache(e,t){try{localStorage.setItem(e,JSON.stringify({date:this._todayStorageKey(),ts:Date.now(),data:t}))}catch{}},clearPortalLocalCaches(){try{Object.keys(localStorage).forEach(e=>{(e==="PORTAL_LOAD_CACHE_V1"||e.indexOf("PORTAL_EXAMS_CACHE_V1_")===0)&&localStorage.removeItem(e)})}catch{}},escapeHtml(e){return(e==null?"":String(e)).replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"})[a])},safeHttpUrl(e){const t=String(e||"").trim();return t&&/^https?:\/\//i.test(t)?t:"#"},resolveExamImageUrls(e){const t=String(e||"").trim();if(!t)return null;if(/^data:image\//i.test(t))return{primary:t,fallback1:"",fallback2:""};const a=t.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i)||t.match(/lh3\.googleusercontent\.com\/d\/([^/?#=]+)/i)||t.match(/[?&]id=([^&#]+)/i),s=a&&a[1]?a[1]:/^[a-zA-Z0-9_-]{25,}$/.test(t)?t:"";if(s){const i=encodeURIComponent(s);return{primary:"https://drive.google.com/thumbnail?id="+i+"&sz=w1000",fallback1:"https://lh3.googleusercontent.com/d/"+i+"=w1000",fallback2:"https://drive.google.com/uc?export=view&id="+i}}const l=this.safeHttpUrl(t);return l!=="#"?{primary:l,fallback1:"",fallback2:""}:null},withPortalMode(e,t){const a=String(e||"").trim();if(!a)return"";try{const s=new URL(a,window.location.href);return s.hash="",s.searchParams.set("portal",t),s.toString()}catch{const l=a.split("#")[0],i=l.includes("?")?"&":"?";return`${l}${i}portal=${encodeURIComponent(t)}`}},svgToPngDataUrl(e,t=640,a=380){return new Promise((s,l)=>{try{const i=new Blob([String(e||"")],{type:"image/svg+xml;charset=utf-8"}),n=URL.createObjectURL(i),d=new Image;d.onload=()=>{try{const y=document.createElement("canvas");y.width=t,y.height=a;const u=y.getContext("2d");u.fillStyle="#ffffff",u.fillRect(0,0,t,a),u.drawImage(d,0,0,t,a),URL.revokeObjectURL(n),s(y.toDataURL("image/png"))}catch(y){URL.revokeObjectURL(n),l(y)}},d.onerror=y=>{URL.revokeObjectURL(n),l(y||new Error("Gagal merender ilustrasi SVG"))},d.src=n}catch(i){l(i)}})},saveSvgQuestionImage(e,t,a){const s=t?API.teacherUploadQuestionImage:API.uploadQuestionImage;UTIL.svgToPngDataUrl(e.svgCode).then(l=>{s(e.testId,e.rowIndex,{fileName:e.fileName||"gambar-soal.png",mimeType:"image/png",dataUrl:l},a)}).catch(()=>{const l=btoa(unescape(encodeURIComponent(String(e.svgCode||""))));s(e.testId,e.rowIndex,{fileName:(e.fileName||"gambar-soal").replace(/\.png$/i,"")+".svg",mimeType:"image/svg+xml",base64:l},a)})},processPendingAiImages(e,t,a){const s=Array.isArray(e)?e:[];if(!s.length){a&&a(0);return}let l=0,i=0;const n=()=>{if(l>=s.length){a&&a(i);return}const d=s[l++];UTIL.saveSvgQuestionImage(d,t,y=>{y&&y.success&&i++,n()})};n()},processAllAiImages(e){const t=e||{},a=Array.isArray(t.pendingImages)?t.pendingImages:[],s=Array.isArray(t.remainingTasks)?t.remainingTasks:[],l=!!t.isTeacher,i=typeof t.onProgress=="function"?t.onProgress:null,n=typeof t.onDone=="function"?t.onDone:null,d=a.length+s.length;if(!d){n&&n(0);return}let y=0,u=0,f="",k=0;const r=l?API.teacherGenerateQuestionImage:API.generateQuestionImage,b=(g,S=!1)=>{if(g>=s.length){n&&n(y,{failedCount:u,lastError:f});return}const o=s[g];i&&i(k+1,d),r(o.testId,o.rowIndex,o.promptText,h=>{if(h&&h.success&&h.data){if(h.data.mode==="SVG_PENDING"){UTIL.saveSvgQuestionImage(h.data,l,p=>{p&&p.success?y++:(u++,p&&p.message&&(f=p.message)),k++,setTimeout(()=>b(g+1,!1),350)});return}(h.data.url||h.data.mode==="DIRECT_DRIVE")&&y++,k++,setTimeout(()=>b(g+1,!1),350);return}if(h&&h.message&&(f=h.message),!S){setTimeout(()=>b(g,!0),1200);return}u++,k++,setTimeout(()=>b(g+1,!1),350)})},m=g=>{if(g>=a.length){b(0);return}i&&i(k+1,d),UTIL.saveSvgQuestionImage(a[g],l,S=>{S&&S.success?y++:(u++,S&&S.message&&(f=S.message)),k++,m(g+1)})};m(0)},copyText(e,t){const a=String(e||"").trim();if(!a){UI.toast("Belum ada teks yang bisa disalin.");return}const s=()=>UI.toast(t||"Berhasil disalin."),l=()=>{const i=document.createElement("textarea");i.value=a,i.setAttribute("readonly","readonly"),i.style.position="fixed",i.style.left="-9999px",i.style.top="0",document.body.appendChild(i),i.focus(),i.select();try{document.execCommand("copy"),s()}catch{UI.toast("Gagal menyalin otomatis. Silakan salin manual.")}document.body.removeChild(i)};navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(a).then(s).catch(l):l()},splitValues(e){return String(e||"").split(/[,\n;]/).map(t=>t.trim()).filter(Boolean)},isMobile(){return(navigator.maxTouchPoints||0)>0||"ontouchstart"in window||window.matchMedia("(max-width: 900px), (pointer: coarse)").matches||/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)},bindTap(e,t){e&&e.addEventListener("click",function(a){t.call(this,a)})},bindTableSearch(e,t){const a=document.getElementById(e);a&&(a.oninput=function(){const s=String(this.value||"").trim().toLowerCase();document.querySelectorAll(t+" tr").forEach(l=>{if(l.querySelector("td[colspan]"))return;const i=(l.textContent||"").toLowerCase();l.style.display=!s||i.indexOf(s)!==-1?"":"none"})})}},ANTI_CHEAT={_lastViolationTime:0,_lastServerLogTime:0,active:!1,violations:0,maxViolations:3,locked:!1,externalGraceUntil:0,examName:"",studentName:"",_boundVisibilityChange:null,_boundBlur:null,start(e){this.stop(),this.active=!0,this.violations=0,this.locked=!1,this.externalGraceUntil=0,this.examName=e;const t=UTIL.isMobile();this._boundVisibilityChange=this._onVisibilityChange.bind(this),this._boundBlur=this._onBlur.bind(this),document.addEventListener("visibilitychange",this._boundVisibilityChange),document.addEventListener("contextmenu",this._blockContextMenu),document.addEventListener("selectstart",this._blockSelect),document.addEventListener("copy",this._blockCopy),!t&&(document.addEventListener("keydown",this._blockHotkeys),window.addEventListener("blur",this._boundBlur))},allowExternalFallback(){this.externalGraceUntil=Date.now()+3e4,API.logCheating(this.studentName||"Siswa",this.examName,"Info: Membuka Link Alternatif Tab Baru",()=>{})},stop(){this.active=!1,this.locked=!1,this.violations=0,this.externalGraceUntil=0,document.removeEventListener("contextmenu",this._blockContextMenu),document.removeEventListener("selectstart",this._blockSelect),document.removeEventListener("copy",this._blockCopy),document.removeEventListener("keydown",this._blockHotkeys),this._boundVisibilityChange&&document.removeEventListener("visibilitychange",this._boundVisibilityChange),this._boundBlur&&window.removeEventListener("blur",this._boundBlur),document.getElementById("antiCheatOverlay").style.display="none";const e=document.getElementById("btnResumeExam"),t=document.getElementById("btnExitFromAntiCheat");e&&e.classList.remove("d-none"),t&&t.classList.add("d-none")},_isEditableTarget(e){const t=e&&e.target;return!!(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable))},_blockContextMenu(e){ANTI_CHEAT._isEditableTarget(e)||e.preventDefault()},_blockSelect(e){ANTI_CHEAT._isEditableTarget(e)||e.preventDefault()},_blockCopy(e){ANTI_CHEAT._isEditableTarget(e)||e.preventDefault()},_blockHotkeys(e){(e.ctrlKey&&["c","v","u","s","a","p"].includes(e.key.toLowerCase())||e.key==="F12"||e.key==="F11"||e.ctrlKey&&e.shiftKey&&["i","j","c"].includes(e.key.toLowerCase()))&&e.preventDefault()},_onVisibilityChange(){!ANTI_CHEAT.active||ANTI_CHEAT.locked||Date.now()<ANTI_CHEAT.externalGraceUntil||document.visibilityState==="hidden"&&ANTI_CHEAT._registerViolation("Berpindah Tab/Aplikasi")},_onBlur(){!ANTI_CHEAT.active||ANTI_CHEAT.locked||Date.now()<ANTI_CHEAT.externalGraceUntil||document.activeElement&&document.activeElement.id==="examIframe"||ANTI_CHEAT._registerViolation("Keluar dari Jendela Ujian")},_registerViolation(e){const t=Date.now();if(t-this._lastViolationTime<1500)return;this._lastViolationTime=t,this.violations++,document.getElementById("cheatCount").textContent=this.violations,document.getElementById("cheatWarningBadge").classList.remove("d-none"),document.getElementById("antiCheatCountDisplay").textContent=this.violations,t-this._lastServerLogTime>=5e3&&(this._lastServerLogTime=t,API.logCheating(this.studentName||"Siswa",this.examName,e,()=>{}));const a=document.getElementById("btnResumeExam"),s=document.getElementById("btnExitFromAntiCheat"),l=document.getElementById("antiCheatWarningMsg"),i=Number(this.maxViolations);i>0&&this.violations>=i?(this.locked=!0,a&&a.classList.add("d-none"),s&&s.classList.remove("d-none"),l&&(l.textContent=`Batas maksimal pelanggaran (${i}x) tercapai. Ujian dikunci otomatis. Silakan keluar dan hubungi pengawas.`)):i===0?(this.locked=!1,a&&a.classList.remove("d-none"),s&&s.classList.add("d-none"),l&&(l.textContent=`Peringatan pelanggaran ke-${this.violations} (${e}): Harap fokus mengerjakan ujian dan tidak meninggalkan halaman ini.`)):(a&&a.classList.remove("d-none"),s&&s.classList.add("d-none"),l&&(l.textContent=`Peringatan ${this.violations} dari ${i}: Harap fokus mengerjakan ujian dan tidak meninggalkan halaman ini.`)),document.getElementById("antiCheatOverlay").style.display="flex"},resume(){this.locked||(document.getElementById("antiCheatOverlay").style.display="none")}},EXAM={currentExam:null,toEmbeddedFormUrl(e){const t=UTIL.safeHttpUrl(e);if(t==="#")return"#";try{const a=new URL(t);if(/docs\.google\.com/i.test(a.hostname)&&/\/forms\//i.test(a.pathname))return a.pathname=a.pathname.replace(/\/forms\/u\/\d+\//i,"/forms/"),/\/edit$/i.test(a.pathname)&&(a.pathname=a.pathname.replace(/\/edit$/i,"/viewform")),a.searchParams.set("embedded","true"),a.toString()}catch{}return t},toExternalFormUrl(e){const t=UTIL.safeHttpUrl(e);if(t==="#")return"#";try{const a=new URL(t);if(/docs\.google\.com/i.test(a.hostname)&&/\/forms\//i.test(a.pathname))return a.pathname=a.pathname.replace(/\/forms\/u\/\d+\//i,"/forms/"),/\/edit$/i.test(a.pathname)&&(a.pathname=a.pathname.replace(/\/edit$/i,"/viewform")),a.searchParams.delete("embedded"),a.toString()}catch{}return t},open(e,t,a){const s=e&&typeof e=="object"?e:{formUrl:e,testName:t},l=s.formUrl||"",i=!!s.hasQuestions,n=l?UTIL.safeHttpUrl(l):"#",d=i;if(n==="#"&&!i){UI.toast("Link ujian siswa dan bank soal belum tersedia.");return}if(s.testId&&UTIL.getExamDoneInfo(s.testId,s.classId,a)){UI.toast("Ujian ini sudah Anda kerjakan dan tidak dapat dibuka ulang.");return}this.currentExam={testId:s.testId||"",classId:s.classId||"",className:s.className||"",examName:t||s.examName||s.testName||"Ujian",studentName:a||"",externalUrl:n!=="#"?this.toExternalFormUrl(n):"",embeddedUrl:n!=="#"?this.toEmbeddedFormUrl(n):"",hasQuestions:i,startedAt:Date.now()},this._elapsedTimerId&&clearInterval(this._elapsedTimerId);const y=()=>{const o=document.getElementById("examElapsedTimer");if(!o||!this.currentExam)return;const h=Math.max(0,Math.floor((Date.now()-(this.currentExam.startedAt||Date.now()))/1e3)),p=Math.floor(h/3600),c=Math.floor(h%3600/60),w=h%60;o.innerHTML=`<i class="bi bi-stopwatch me-1"></i>${p}j ${c}m ${w}d`};y(),this._elapsedTimerId=setInterval(y,1e3),ANTI_CHEAT.examName=this.currentExam.examName,ANTI_CHEAT.studentName=this.currentExam.studentName,document.getElementById("examIframeTitle").textContent=this.currentExam.examName,document.getElementById("examIframeContainer").style.display="flex",document.body.classList.add("exam-open"),document.getElementById("cheatWarningBadge").classList.add("d-none"),document.getElementById("cheatCount").textContent="0",document.getElementById("btnResumeExam").style.display="";const u=document.getElementById("examExitConfirmOverlay");u&&u.classList.add("d-none");const f=document.getElementById("examSubmitConfirmOverlay");f&&f.classList.add("d-none");const k=document.getElementById("examNewTabPasswordOverlay");k&&k.classList.add("d-none");const r=document.getElementById("btnOpenExamExternal"),b=document.getElementById("btnCopyExamLink"),m=document.getElementById("btnSwitchNativeExam"),g=document.getElementById("examFallbackBanner");if(this.currentExam.externalUrl?(r&&r.classList.remove("d-none"),b&&b.classList.remove("d-none"),g&&g.classList.remove("d-none")):(r&&r.classList.add("d-none"),b&&b.classList.add("d-none"),g&&g.classList.add("d-none")),m&&(m.classList.toggle("d-none",!i||d),m.innerHTML='<i class="bi bi-window-stack"></i> Mode Portal'),d?this.openNativeMode():this.showIframeMode(),ANTI_CHEAT.start(this.currentExam.examName),UTIL.isMobile())return;const S=document.getElementById("examIframeContainer");try{S.requestFullscreen?Promise.resolve(S.requestFullscreen()).catch(()=>{}):S.webkitRequestFullscreen&&S.webkitRequestFullscreen()}catch{}},showIframeMode(){const e=document.getElementById("examIframe"),t=document.getElementById("nativeExamContainer"),a=document.getElementById("btnSwitchNativeExam");t&&t.classList.add("d-none"),e&&this.currentExam&&(e.classList.remove("d-none"),e.src=this.currentExam.embeddedUrl),a&&this.currentExam&&this.currentExam.hasQuestions&&(a.innerHTML='<i class="bi bi-window-stack"></i> Mode Portal',a.classList.remove("d-none"))},openNativeMode(){const e=this.currentExam;if(!e||!e.testId){UI.toast("Bank soal ujian ini tidak tersedia untuk mode portal.");return}const t=document.getElementById("examIframe"),a=document.getElementById("nativeExamContainer"),s=document.getElementById("btnSwitchNativeExam"),l=document.getElementById("examFallbackBanner");t&&(t.src="",t.classList.add("d-none")),l&&l.classList.add("d-none"),s&&(s.classList.toggle("d-none",!e.embeddedUrl),s.innerHTML='<i class="bi bi-google"></i> Kembali ke Form'),a&&(a.classList.remove("d-none"),a.innerHTML=`
            <div class="native-exam-wrap text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat soal ujian mode portal...</div>
            </div>`,API.getExamQuestions(e.testId,e.classId,i=>{if(!i||!i.success||!Array.isArray(i.data)||!i.data.length){a.innerHTML=`
                    <div class="native-exam-wrap">
                        <div class="alert alert-warning shadow-sm">
                            <i class="bi bi-exclamation-triangle-fill me-2"></i>
                            ${UTIL.escapeHtml(i&&i.message||"Soal tidak ditemukan untuk ujian ini.")}
                        </div>
                    </div>`;return}this.renderNativeQuestions(i.data)}))},renderNativeQuestions(e){const t=this.currentExam||{},a=document.getElementById("nativeExamContainer");if(!a)return;let s=`
            <div class="native-exam-wrap">
                <div class="card border-0 shadow-sm rounded-4 mb-3">
                    <div class="card-body p-3 p-md-4">
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                            <div>
                                <span class="badge bg-primary-subtle text-primary border border-primary-subtle mb-1">Mode Alternatif Portal GAS</span>
                                <span id="nativeDraftStatus" class="badge bg-success-subtle text-success border border-success-subtle mb-1 ms-1"><i class="bi bi-cloud-check me-1"></i>Auto-Save Aktif</span>
                                <h5 class="fw-bold mb-1">${UTIL.escapeHtml(t.examName||"Ujian")}</h5>
                                <div class="small text-secondary">Peserta: <strong>${UTIL.escapeHtml(t.studentName||"-")}</strong> \u2022 Kelas: <strong>${UTIL.escapeHtml(t.className||t.classId||"-")}</strong></div>
                            </div>
                            <span class="badge bg-info text-dark fs-6">${e.length} Soal</span>
                        </div>
                        <div class="mt-3">
                            <label class="form-label small fw-semibold text-secondary mb-1">Nomor Peserta (Opsional)</label>
                            <input type="text" id="nativeExamNoPeserta" class="form-control form-control-sm" style="max-width:260px;" placeholder="Masukkan nomor peserta jika ada">
                        </div>
                    </div>
                </div>`;e.forEach((y,u)=>{const f=String(y.tipe||"Pilihan Ganda"),k=f.toUpperCase(),r=UTIL.resolveExamImageUrls(y.gambar),b=r?`<div class="my-2 text-center"><img src="${UTIL.escapeHtml(r.primary)}" data-fb1="${UTIL.escapeHtml(r.fallback1)}" data-fb2="${UTIL.escapeHtml(r.fallback2)}" data-fb-step="0" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="Gambar soal" style="max-height:280px; max-width:100%; border-radius:10px; border:1px solid #cbd5e1;" onerror="var s=Number(this.dataset.fbStep||0);if(s===0&&this.dataset.fb1){this.dataset.fbStep='1';this.src=this.dataset.fb1;}else if(s<=1&&this.dataset.fb2){this.dataset.fbStep='2';this.src=this.dataset.fb2;}else{this.style.display='none';}"></div>`:"";let m="";if(k==="PILIHAN GANDA"||k==="BENAR/SALAH"||k==="BENAR SALAH")m=(k.indexOf("BENAR")!==-1?[["A",y.opsiA||"Benar"],["B",y.opsiB||"Salah"]]:[["A",y.opsiA],["B",y.opsiB],["C",y.opsiC],["D",y.opsiD],["E",y.opsiE]].filter(o=>o[1])).map(([o,h])=>`
                    <label class="native-opt-label">
                        <input class="form-check-input mt-1 native-q-radio" type="radio" name="native_q_${u}" value="${o}">
                        <span><strong>${o}.</strong> ${UTIL.escapeHtml(h)}</span>
                    </label>`).join("");else if(k==="PILIHAN GANDA KOMPLEKS")m='<div class="small text-muted mb-2">Bisa memilih lebih dari satu jawaban:</div>'+[["A",y.opsiA],["B",y.opsiB],["C",y.opsiC],["D",y.opsiD],["E",y.opsiE]].filter(o=>o[1]).map(([o,h])=>`
                    <label class="native-opt-label">
                        <input class="form-check-input mt-1 native-q-check" type="checkbox" name="native_q_${u}" value="${o}">
                        <span><strong>${o}.</strong> ${UTIL.escapeHtml(h)}</span>
                    </label>`).join("");else if(k==="MENJODOHKAN"){const o=String(y.pertanyaan||"").split("|").map(p=>p.trim()).filter(Boolean).slice(1),h=[["A",y.opsiA],["B",y.opsiB],["C",y.opsiC],["D",y.opsiD],["E",y.opsiE]].filter(p=>p[1]);m=o.map((p,c)=>`
                    <div class="row g-2 align-items-center mb-2">
                        <div class="col-md-6 small fw-semibold">${UTIL.escapeHtml(p)}</div>
                        <div class="col-md-6">
                            <select class="form-select form-select-sm native-q-match" data-q="${u}" data-row="${c+1}">
                                <option value="">-- Pilih Pasangan --</option>
                                ${h.map(([w,v])=>`<option value="${w}">${w}. ${UTIL.escapeHtml(v)}</option>`).join("")}
                            </select>
                        </div>
                    </div>`).join("")}else m=`<textarea class="form-control native-q-essay" data-q="${u}" rows="4" placeholder="Tulis jawaban esai Anda di sini..."></textarea>`;const g=k==="MENJODOHKAN"&&String(y.pertanyaan||"").split("|")[0]||y.pertanyaan;s+=`
                <div class="native-q-card notranslate" translate="no" data-q-index="${u}" data-q-type="${UTIL.escapeHtml(f)}">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="badge bg-primary">Soal No. ${u+1}</span>
                    </div>
                    <div class="fw-semibold mb-2">${UTIL.escapeHtml(g)}</div>
                    ${b}
                    <div class="mt-2">${m}</div>
                </div>`}),s+=`
                <div class="card border-0 shadow-sm rounded-4 mt-3">
                    <div class="card-body p-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div class="small text-secondary">Periksa kembali seluruh jawaban sebelum mengirim.</div>
                        <button type="button" id="btnSubmitNativeExam" class="btn btn-success btn-lg fw-bold px-4">
                            <i class="bi bi-send-check-fill me-1"></i> Kirim Jawaban Ujian
                        </button>
                    </div>
                </div>
            </div>`,a.innerHTML=s;const l=()=>e.map((y,u)=>{const f=String(y.tipe||"Pilihan Ganda").toUpperCase();if(f==="PILIHAN GANDA"||f==="BENAR/SALAH"||f==="BENAR SALAH"){const r=a.querySelector(`input[name="native_q_${u}"]:checked`);return r?r.value:""}if(f==="PILIHAN GANDA KOMPLEKS")return Array.from(a.querySelectorAll(`input[name="native_q_${u}"]:checked`)).map(r=>r.value).join(", ");if(f==="MENJODOHKAN")return Array.from(a.querySelectorAll(`.native-q-match[data-q="${u}"]`)).map(r=>`${r.dataset.row}:${r.value||"-"}`).join(", ");const k=a.querySelector(`.native-q-essay[data-q="${u}"]`);return k?k.value.trim():""}),i=UTIL.loadExamDraft(t.testId,t.classId,t.studentName);if(i){i.startedAt&&t&&(t.startedAt=i.startedAt);const y=document.getElementById("nativeExamNoPeserta");y&&i.noPeserta&&(y.value=i.noPeserta),Array.isArray(i.answers)&&e.forEach((f,k)=>{const r=String(i.answers[k]||"");if(!r)return;const b=String(f.tipe||"Pilihan Ganda").toUpperCase();if(b==="PILIHAN GANDA"||b==="BENAR/SALAH"||b==="BENAR SALAH"){const m=window.CSS&&CSS.escape?CSS.escape(r):r.replace(/"/g,'\\"'),g=a.querySelector(`input[name="native_q_${k}"][value="${m}"]`);g&&(g.checked=!0)}else if(b==="PILIHAN GANDA KOMPLEKS")r.split(",").map(g=>g.trim()).filter(Boolean).forEach(g=>{const S=window.CSS&&CSS.escape?CSS.escape(g):g.replace(/"/g,'\\"'),o=a.querySelector(`input[name="native_q_${k}"][value="${S}"]`);o&&(o.checked=!0)});else if(b==="MENJODOHKAN")r.split(",").map(m=>m.trim()).forEach(m=>{const g=m.split(":");if(g.length===2&&g[1]&&g[1]!=="-"){const S=a.querySelector(`.native-q-match[data-q="${k}"][data-row="${g[0].trim()}"]`);S&&(S.value=g[1].trim())}});else{const m=a.querySelector(`.native-q-essay[data-q="${k}"]`);m&&(m.value=r)}});const u=document.getElementById("nativeDraftStatus");u&&(u.innerHTML='<i class="bi bi-cloud-check-fill me-1"></i>Draft Jawaban Dipulihkan')}let n=null;const d=()=>{const y=document.getElementById("nativeExamNoPeserta");UTIL.saveExamDraft(t.testId,t.classId,t.studentName,{startedAt:t.startedAt||Date.now(),noPeserta:y?y.value.trim():"",answers:l()});const u=document.getElementById("nativeDraftStatus");u&&(u.innerHTML='<i class="bi bi-check2-circle me-1"></i>Tersimpan di HP')};a.onchange=()=>d(),a.oninput=()=>{clearTimeout(n),n=setTimeout(d,350)},document.getElementById("btnSubmitNativeExam").onclick=()=>{const y=l(),u=y.filter(S=>String(S||"").trim()!=="").length,f=e.length,k=()=>{const S=document.getElementById("nativeExamNoPeserta"),o=Math.max(1,Math.round((Date.now()-(t&&t.startedAt||Date.now()))/1e3)),h={testId:t.testId,classId:t.classId,studentName:t.studentName,kelasName:t.className,noPeserta:S?S.value.trim():"",durationSeconds:o,durationText:UTIL.formatDurationHMS(o),answers:y},p=(c=1)=>{UI.loading(!0),API.submitNativeExam(h,w=>{const v=String(w&&w.message||"");if((!w||!w.success&&/sibuk|lock|timeout|server|coba lagi|gagal menghubungi|network|quota/i.test(v))&&c<4){const C=c*1200+Math.floor(Math.random()*1300);UI.toast(`Antrean padat, mencoba kirim ulang (${c+1}/4)... Jawaban aman di HP.`),setTimeout(()=>p(c+1),C);return}if(UI.loading(!1),!w||!w.success){UI.toast((v||"Gagal mengirim jawaban.")+" Jawaban Anda tetap tersimpan di HP, silakan klik Kirim lagi.");return}const B=w.data||{};UTIL.clearExamDraft(t.testId,t.classId,t.studentName),UTIL.markExamDone(t.testId,t.classId,{score:B.score,hasEssay:!!B.hasEssay,studentName:t.studentName}),UI.toast("Jawaban berhasil dikirim! Kembali ke halaman pilih mapel..."),EXAM.close(),UI.filterPortalExamsBySubject()})};p(1)},r=document.getElementById("examSubmitConfirmOverlay"),b=document.getElementById("examSubmitConfirmSummary"),m=document.getElementById("btnCancelSubmitExam"),g=document.getElementById("btnConfirmSubmitExam");r&&m&&g?(b&&(b.innerHTML=`Terjawab <strong>${u}</strong> dari <strong>${f}</strong> soal.<br>Yakin ingin mengirim jawaban ujian sekarang? Jawaban tidak dapat diubah setelah dikirim.`),m.onclick=()=>r.classList.add("d-none"),g.onclick=()=>{r.classList.add("d-none"),k()},r.classList.remove("d-none")):window.confirm(`Terjawab ${u} dari ${f} soal. Yakin ingin mengirim jawaban ujian sekarang?`)&&k()}},close(){this._elapsedTimerId&&(clearInterval(this._elapsedTimerId),this._elapsedTimerId=null);const e=document.getElementById("examExitConfirmOverlay");e&&e.classList.add("d-none");const t=document.getElementById("examSubmitConfirmOverlay");t&&t.classList.add("d-none"),ANTI_CHEAT.stop(),document.getElementById("examIframeContainer").style.display="none",document.getElementById("examIframe").src="";const a=document.getElementById("nativeExamContainer");if(a&&(a.innerHTML="",a.classList.add("d-none")),this.currentExam=null,document.body.classList.remove("exam-open"),document.fullscreenElement&&document.exitFullscreen)try{Promise.resolve(document.exitFullscreen()).catch(()=>{})}catch{}}};Object.assign(UI,{renderClasses(e){const t=document.getElementById("cmbClass"),a=Array.isArray(e)?e:[];if(!a.length){t.innerHTML='<option value="">-- Belum ada kelas dengan jadwal aktif hari ini --</option>';return}t.innerHTML='<option value="">-- Pilih Kelas (Jadwal Aktif) --</option>'+a.map(s=>`<option value="${UTIL.escapeHtml(s.ID)}">${UTIL.escapeHtml(s.Nama)}</option>`).join("")},renderExams(e){const t=document.getElementById("examList");if(t.innerHTML="",!e||e.length===0){t.innerHTML=`
                <div class="alert alert-warning border-0 rounded-3 shadow-sm py-4 text-center">
                    <i class="bi bi-info-circle-fill fs-3 d-block mb-2"></i>
                    Tidak ada ujian yang dijadwalkan untuk kelas Anda hari ini.
                </div>`;return}const a=new Date,s=i=>String(i).padStart(2,"0"),l=s(a.getHours())+":"+s(a.getMinutes());t.innerHTML=e.map(i=>{const n=TIME_UTIL.normalize(i.startTime),d=TIME_UTIL.normalize(i.endTime);let y=i.status||"aktif";i.status||(n&&l<n?y="belum":d&&l>d&&(y="selesai"));let u="",f="";const k=i.type==="Susulan"?"Susulan":"Utama",r=i.type==="Susulan"?"background-color: #6b21a8;":"background-color: #64748b;",b=!!i.hasQuestions,m=!!i.formUrl||b;if(y==="belum")u=`
                    <button class="btn btn-secondary w-100 mt-3" disabled>
                        BELUM DIMULAI <i class="bi bi-hourglass-split ms-1"></i>
                    </button>`,f='<span class="badge bg-warning text-dark"><i class="bi bi-clock-fill"></i> Belum Mulai</span>';else if(y==="selesai")u=`
                    <button class="btn btn-danger-subtle text-danger w-100 mt-3" disabled>
                        WAKTU HABIS <i class="bi bi-x-circle-fill ms-1"></i>
                    </button>`,f='<span class="badge bg-danger"><i class="bi bi-x-circle-fill"></i> Sudah Selesai</span>';else if(!m)u=`
                    <button class="btn btn-warning-subtle text-dark w-100 mt-3" disabled>
                        LINK UJIAN BELUM DIISI <i class="bi bi-exclamation-circle-fill ms-1"></i>
                    </button>`,f='<span class="badge bg-warning text-dark"><i class="bi bi-link-45deg"></i> Menunggu Link</span>';else{const S=UTIL.getExamDoneInfo(i.id,i.classId),o=i.formUrl?k:`${k} \u2022 Mode Portal`;S?(u=`
                        <button class="btn btn-success w-100 mt-3 fw-semibold" type="button" disabled style="cursor: not-allowed; opacity: 0.9;">
                            <i class="bi bi-check-circle-fill me-1"></i> SUDAH DIKERJAKAN
                        </button>`,f='<span class="badge bg-success"><i class="bi bi-check-all"></i> Sudah Dikerjakan</span>'):(u=`
                        <button class="btn btn-primary w-100 mt-3 btnExam"
                            data-url="${UTIL.escapeHtml(i.formUrl||"")}"
                            data-test-id="${UTIL.escapeHtml(i.id||"")}"
                            data-class-id="${UTIL.escapeHtml(i.classId||"")}"
                            data-class-name="${UTIL.escapeHtml(i.className||"")}"
                            data-has-questions="${b?"1":"0"}"
                            type="button"
                            data-name="${UTIL.escapeHtml((i.testName||"")+" ("+k+")")}">
                            MULAI UJIAN (${UTIL.escapeHtml(o)}) <i class="bi bi-arrow-right-short fs-5"></i>
                        </button>`,f='<span class="badge bg-success"><i class="bi bi-play-circle-fill"></i> Aktif</span>')}return`
                <div class="exam-card ${y==="aktif"&&m&&!!UTIL.getExamDoneInfo(i.id,i.classId)?"exam-card-done":""}">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <div class="exam-title">${UTIL.escapeHtml(i.subjectName||"Mata Pelajaran")}</div>
                            <div class="exam-subtitle">${UTIL.escapeHtml(i.testName||"")}</div>
                        </div>
                        <div class="text-end">
                            <span class="badge-status badge-status-active mb-1 d-inline-block">
                                <i class="bi bi-clock-fill"></i> ${i.duration?UTIL.escapeHtml(i.duration)+" Menit":"-"}
                            </span>
                            <div class="d-flex gap-1 justify-content-end align-items-center mt-1">
                                <span class="badge text-white" style="${r}">${UTIL.escapeHtml(k)}</span>
                                ${f}
                            </div>
                        </div>
                    </div>
                    <div class="exam-meta">
                        <div class="exam-meta-item"><i class="bi bi-calendar-event"></i> Hari Ini</div>
                        <div class="exam-meta-item"><i class="bi bi-hourglass-split"></i> ${UTIL.escapeHtml(n)} s.d ${UTIL.escapeHtml(d)}</div>
                    </div>
                    ${u}
                </div>`}).join(""),document.querySelectorAll(".btnExam").forEach(i=>{UTIL.bindTap(i,function(){const n=this.dataset.url||"",d=this.dataset.name,y=UTIL.getStudentName();if(!y){const u=document.getElementById("txtStudentName");u&&(u.classList.add("is-invalid"),u.focus()),UI.toast("Nama lengkap harus diisi sebelum mulai ujian.");return}EXAM.open({formUrl:n,testId:this.dataset.testId||"",classId:this.dataset.classId||"",className:this.dataset.className||"",hasQuestions:this.dataset.hasQuestions==="1",examName:d},d,y)})})},loadPortal(e=!1){const t=a=>{UI.applySchoolInfo(a&&a.school||{}),UI.renderClasses(a&&a.classes||[]),UTIL.resetPortal(),UI.show("portalPage");try{const s=localStorage.getItem("portalSelectedClass")||"",l=document.getElementById("cmbClass");s&&l&&Array.from(l.options).some(i=>i.value===s)&&(l.value=s,UI.loadTodayExams(s,e))}catch{}};if(!e){const a=UTIL.getPortalCache("PORTAL_LOAD_CACHE_V1",18e4);if(a&&Array.isArray(a.classes)){t(a);return}}UI.loading(!0),API.portalLoad(a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}UTIL.setPortalCache("PORTAL_LOAD_CACHE_V1",a.data||{}),t(a.data||{})})},loginPortal(){const e=document.getElementById("txtPassword").value.trim();if(!e){UI.toast("PIN Portal harus diisi.");return}UI.loading(!0),API.loginPortal(e,t=>{if(UI.loading(!1),!t.success){UI.toast(t.message);return}sessionStorage.setItem("portalLogin","1"),sessionStorage.setItem("portalToken",t.data.token);try{localStorage.setItem("portalLogin","1"),localStorage.setItem("portalToken",t.data.token)}catch{}UI.loadPortal()})},logoutPortal(){const e=API.portalToken();e&&API.logoutSession(e),["portalLogin","portalToken","studentName","portalSelectedClass"].forEach(a=>{sessionStorage.removeItem(a);try{localStorage.removeItem(a)}catch{}}),UTIL.clearPortalLocalCaches(),document.getElementById("txtPassword").value="";const t=document.getElementById("txtStudentName");t&&(t.value="",t.classList.remove("is-invalid")),UTIL.resetPortal(),UI.showInitialPage()},filterPortalExamsBySubject(){const e=Array.isArray(UI._portalClassExams)?UI._portalClassExams:[];UI.renderExams(e)},loadTodayExams(e,t=!1){if(!e){try{localStorage.removeItem("portalSelectedClass")}catch{}UTIL.clearExams();return}try{localStorage.setItem("portalSelectedClass",String(e))}catch{}const a=document.getElementById("cmbClass"),s=a&&a.selectedOptions&&a.selectedOptions[0]?a.selectedOptions[0].textContent.trim():"",l=i=>{UI._portalClassExams=i;const n=document.getElementById("portalExamListTitle");n&&(n.textContent=s?`Mapel Aktif Terjadwal \u2014 ${s}`:"Daftar Ujian Hari Ini");const d=document.getElementById("portalSubjectGroup"),y=document.getElementById("portalSubjectHelper");if(d){const u=[];i.forEach(f=>{const k=String(f.subjectId||"").trim(),r=String(f.subjectName||"").trim();!k||!r||u.some(b=>b.id===k)||u.push({id:k,name:r})}),d.classList.remove("d-none"),y&&(y.textContent=u.length?`${u.length} mapel aktif dijadwalkan untuk ${s||"kelas ini"}.`:`Belum ada mapel aktif pada jadwal ${s||"kelas ini"} hari ini.`)}UI.filterPortalExamsBySubject()};if(!t){const i=UTIL.getPortalCache("PORTAL_EXAMS_CACHE_V1_"+e,18e4);if(Array.isArray(i)){const n=new Date,d=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");if(!i.some(u=>u.status==="belum"&&u.startTime&&d>=TIME_UTIL.normalize(u.startTime))){l(i);return}}}UI.loading(!0),API.getTodayExams(e,i=>{if(UI.loading(!1),!i.success){UI.toast(i.message);return}const n=Array.isArray(i.data)?i.data:[];UTIL.setPortalCache("PORTAL_EXAMS_CACHE_V1_"+e,n),l(n)})}}),Object.assign(UI,{loginTeacher(){const e=document.getElementById("txtTeacherUser").value.trim(),t=document.getElementById("txtTeacherPassword").value.trim();if(!e||!t){UI.toast("Username dan Password guru harus diisi.");return}UI.loading(!0),API.loginTeacher(e,t,a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}sessionStorage.setItem("teacherLogin","1"),sessionStorage.setItem("teacherToken",a.data.token),sessionStorage.setItem("teacherId",a.data.id),sessionStorage.setItem("teacherName",a.data.name),UI.show("teacherPage"),UI.loadTeacherAssignments()})},logoutTeacher(){const e=sessionStorage.getItem("teacherToken");e&&API.logoutSession(e),sessionStorage.removeItem("teacherLogin"),sessionStorage.removeItem("teacherToken"),sessionStorage.removeItem("teacherId"),sessionStorage.removeItem("teacherName"),document.getElementById("txtTeacherUser").value="",document.getElementById("txtTeacherPassword").value="",UI.showInitialPage()},loadTeacherAssignments(){const e=sessionStorage.getItem("teacherId"),t=sessionStorage.getItem("teacherToken");if(!e||!t){UI.show("teacherLoginPage");return}UI.loading(!0),API.teacherLoad(e,a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}const s=a.data.teacher||{},l=a.data.tasks||[],i=a.data.assignedTests||[],n=a.data.apiKeyMode||"TERPUSAT",d=!!a.data.hasTeacherApiKey,y=a.data.teacherApiKeyHash||"",u=!!a.data.hasCentralApiKey;document.getElementById("teacherWelcome").textContent=`Halo, ${s.name||"Guru"}. Kelola link ujian & API Key Gemini akun Anda.`;const f=n==="PER_GURU"?'<span class="badge bg-primary"><i class="bi bi-person-lock me-1"></i>Mode: Masing-masing Guru</span>':'<span class="badge bg-success"><i class="bi bi-building-lock me-1"></i>Mode: Terpusat (Admin)</span>',k=d?`<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-shield-lock-fill me-1"></i>Tersimpan &amp; Ter-hash SHA-256</span> ${y?`<code class="small ms-1">${UTIL.escapeHtml(y.slice(0,24))}...</code>`:""}`:'<span class="badge bg-warning-subtle text-dark border border-warning-subtle">Belum diisi</span>';let r=`
                <div class="row g-3 mb-4">
                    <div class="col-lg-6">
                        <div class="card border-0 shadow-sm rounded-4 h-100">
                            <div class="card-body p-4">
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                                    <h5 class="fw-bold mb-0"><i class="bi bi-key-fill text-primary me-2"></i>Gemini API Key Akun Guru</h5>
                                    ${f}
                                </div>
                                <p class="text-secondary small mb-3">
                                    ${n==="PER_GURU"?"Admin mengaktifkan mode <strong>Masing-masing Guru</strong>. Silakan isi Gemini API Key pribadi Anda agar dapat membuat soal AI.":"Admin saat ini mengaktifkan mode <strong>Terpusat</strong> (memakai API Key sekolah). Anda tetap dapat menyimpan API Key pribadi Anda di sini sebagai cadangan."}
                                </p>
                                <div class="mb-2">${k}</div>
                                <div class="input-group mb-2">
                                    <textarea class="form-control form-control-sm" id="txtTeacherGeminiKey" rows="2" placeholder="Masukkan 1 atau beberapa API Key Gemini (pisahkan dengan Enter atau koma)..." style="font-family:monospace;">${d?"********":""}</textarea>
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
                                ${i.length?`
                                    <div class="mb-2">
                                        <select class="form-select form-select-sm" id="teacherAiTestSelect">
                                            ${i.map(o=>`<option value="${UTIL.escapeHtml(o.testId)}">${UTIL.escapeHtml(o.testName)} \u2022 ${UTIL.escapeHtml(o.subjectName)}${o.kelas?" \u2022 "+UTIL.escapeHtml(o.kelas):""}${o.paket?" \u2022 "+UTIL.escapeHtml(o.paket):""} (${UTIL.escapeHtml(o.testId)})</option>`).join("")}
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
                                        <small class="text-white-50">${n==="PER_GURU"?d?"Siap (Key Guru)":"Isi API Key Guru dulu":u?"Siap (Key Terpusat)":"Key Pusat belum diisi"}</small>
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
                                `:'<div class="alert alert-light text-dark small mb-0">Belum ada Bank Soal / Test aktif untuk mapel Anda. Hubungi Admin untuk membuat ID Test terlebih dahulu.</div>'}
                            </div>
                        </div>
                    </div>
                </div>`;if(!l.length)r+=`
                    <div class="alert alert-info border-0 shadow-sm">
                        Belum ada jadwal yang cocok dengan mapel dan kelas yang ditugaskan.
                    </div>`;else{const o=l.slice().sort((h,p)=>{const c=!!String(h.scheduleFormUrl||h.formUrl||"").trim(),w=!!String(p.scheduleFormUrl||p.formUrl||"").trim();return c!==w?c?1:-1:0});r+='<div class="row g-3">',o.forEach((h,p)=>{const c=`teacherFormLink_${p}`,w=h.locked,v=UTIL.escapeHtml(h.scheduleFormUrl||h.formUrl||"");r+=`
                    <div class="col-lg-6">
                        <div class="card border-0 shadow-sm rounded-4 h-100">
                            <div class="card-body p-4">
                                <div class="d-flex justify-content-between gap-2 align-items-start mb-3">
                                    <div>
                                        <h5 class="fw-bold mb-1">${UTIL.escapeHtml(h.subjectName)}</h5>
                                        <div class="text-secondary">${UTIL.escapeHtml(h.testName)}</div>
                                    </div>
                                    <span class="badge ${w?"bg-danger":"bg-success"}">${w?"Terkunci":"Terbuka"}</span>
                                </div>
                                <div class="d-flex flex-wrap gap-2 mb-3">
                                    <span class="badge bg-light text-dark border"><i class="bi bi-door-open"></i> ${UTIL.escapeHtml(h.className)}</span>
                                    <span class="badge bg-light text-dark border"><i class="bi bi-calendar3"></i> ${UTIL.escapeHtml(h.date)}</span>
                                    <span class="badge bg-light text-dark border"><i class="bi bi-clock"></i> ${UTIL.escapeHtml(h.startTime)} - ${UTIL.escapeHtml(h.endTime)}</span>
                                    <span class="badge bg-light text-dark border">${UTIL.escapeHtml(h.type)}</span>
                                </div>
                                <label class="form-label fw-semibold">Link Ujian Siswa</label>
                                <input id="${c}" type="url" class="form-control" value="${v}" placeholder="https:&#47;&#47;docs.google.com/forms/d/e/.../viewform" ${w?"disabled":""}>
                                ${w?'<div class="form-text text-danger">Link sudah dikunci setelah disimpan. Admin dapat membuka ulang jika perlu.</div>':'<div class="form-text">Gunakan link Responden (<code>/viewform</code>, hindari <code>/edit</code>) &amp; nonaktifkan "Batasi 1 tanggapan" agar terbuka lancar di aplikasi. Setelah disimpan, link terkunci otomatis.</div>'}
                                <div class="d-flex justify-content-between align-items-center mt-3">
                                    <small class="text-secondary">${h.filledBy?`Diisi oleh ${UTIL.escapeHtml(h.filledBy)} ${UTIL.escapeHtml(h.filledAt||"")}`:"Belum dikunci oleh guru"}</small>
                                    <button type="button" class="btn btn-primary btnSaveTeacherLink" data-schedule-id="${UTIL.escapeHtml(h.scheduleId)}" data-input-id="${c}" ${w?"disabled":""}>
                                        <i class="bi bi-save"></i> Simpan
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>`}),r+="</div>"}document.getElementById("teacherContent").innerHTML=r;const b=document.getElementById("btnToggleTeacherApiKey");b&&(b.onclick=()=>{const o=document.getElementById("txtTeacherGeminiKey");if(!o)return;const h=o.type==="password";o.type=h?"text":"password",b.innerHTML=h?'<i class="bi bi-eye-slash"></i>':'<i class="bi bi-eye"></i>'});const m=document.getElementById("btnSaveTeacherApiKey");m&&(m.onclick=()=>{const o=document.getElementById("txtTeacherGeminiKey").value.trim();UI.loading(!0),API.saveTeacherApiKey(o,h=>{UI.loading(!1),UI.toast(h.message),h.success&&UI.loadTeacherAssignments()})});const g=document.getElementById("btnTeacherPreviewQ");g&&(g.onclick=()=>{const o=document.getElementById("teacherAiTestSelect"),h=o?o.value:"",p=o&&o.selectedOptions[0]?o.selectedOptions[0].textContent:h;if(!h){UI.toast("Pilih Test terlebih dahulu.");return}UI.loadTeacherQuestionsPreview(h,p)}),UI.bindMaterialRefAutocomplete({inputId:"teacherAiMateri",detailId:"teacherAiDetailTeks",testSelectId:"teacherAiTestSelect",btnId:"btnSearchRefTeacher",dropdownId:"teacherAiMateriSuggestions",isTeacher:!0});const S=document.getElementById("btnTeacherRunAI");S&&(S.onclick=()=>{const o=document.getElementById("teacherAiTestSelect"),h=o?o.value:"",p=o&&o.selectedOptions[0]?o.selectedOptions[0].textContent:h,c=document.getElementById("teacherAiMateri").value.trim(),w=document.getElementById("teacherAiDetailTeks")?document.getElementById("teacherAiDetailTeks").value.trim():"",v=[];if(document.querySelectorAll(".chkTeacherAiLevel:checked").forEach(E=>v.push(E.value)),v.length===0){UI.toast("Pilih minimal 1 level kesulitan soal dengan mencentang kotaknya.");return}const x=v.length===4?"Campuran":v.join(", "),B=document.getElementById("teacherAiJumlah").value,C=document.getElementById("teacherAiAutoImage")?document.getElementById("teacherAiAutoImage").checked:!0;if(!h||!c){UI.toast("Pilih Test dan isi Materi soal.");return}UI._testMateriHints=UI._testMateriHints||{},UI._testMateriHints[h]=c;const I=[];if(document.querySelectorAll(".chkTeacherAiTipe:checked").forEach(E=>I.push(E.value)),!I.length){UI.toast("Centang minimal 1 tipe soal.");return}const $=I.length===5?"Campuran / Variasi":I.join(", "),T=document.getElementById("teacherAiStatus"),M=document.getElementById("btnTeacherRunAI");M&&(M.disabled=!0),T.innerHTML='<span class="text-warning"><i class="bi bi-hourglass-split me-1"></i>Menghasilkan soal level '+UTIL.escapeHtml(x)+(C?" + gambar AI bila perlu":"")+" via Gemini AI...</span>",API.teacherGenerateQuestionsAI(h,c,B,$,w,x,C,E=>{if(M&&(M.disabled=!1),!E.success){T.innerHTML='<div class="alert alert-danger py-1 px-2 mb-0">'+UTIL.escapeHtml(E.message)+"</div>";return}const A=j=>{const D=Number(E.data&&E.data.directImageCount||0)+(j||0),N=D?` (${D} gambar soal tersimpan di folder Gambar Soal)`:"";T.innerHTML=`<div class="alert alert-success py-1 px-2 mb-0 d-flex flex-wrap justify-content-between align-items-center gap-2"><span><i class="bi bi-check-circle-fill me-1"></i>${UTIL.escapeHtml(E.message+N)}</span><button type="button" id="btnTeacherOpenAfterAI" class="btn btn-sm btn-warning fw-bold text-dark py-0 px-2">Lihat &amp; Edit Soal</button></div>`;const O=document.getElementById("btnTeacherOpenAfterAI");O&&(O.onclick=()=>UI.loadTeacherQuestionsPreview(h,p)),UI.toast(E.message+N),UI.loadTeacherQuestionsPreview(h,p)},L=E.data&&E.data.pendingImages||[],P=E.data&&E.data.remainingImageTasks||[];if(L.length||P.length){UTIL.processAllAiImages({pendingImages:L,remainingTasks:P,isTeacher:!0,onProgress:(j,D)=>{T.innerHTML=`<span class="text-info"><i class="bi bi-images me-1"></i>Membuat &amp; menyimpan gambar soal otomatis (${j}/${D}) ke folder Gambar Soal...</span>`},onDone:j=>A(j)});return}A(0)})}),document.querySelectorAll(".btnSaveTeacherLink").forEach(o=>{o.onclick=function(){const h=this.dataset.scheduleId,p=document.getElementById(this.dataset.inputId),c=p?p.value.trim():"";if(!c){UI.toast("Link ujian siswa harus diisi.");return}UI.showConfirm({title:"Simpan & Kunci Link Ujian",message:"Simpan link ujian dan kunci agar tidak bisa diubah lagi oleh guru?",confirmText:"Simpan & Kunci"},()=>{UI.loading(!0),API.saveTeacherFormLink(e,h,c,w=>{UI.loading(!1),UI.toast(w.message),w.success&&UI.loadTeacherAssignments()})})}})})},loadTeacherQuestionsPreview(e,t){document.getElementById("reviewModalTitle").innerHTML=`<i class="bi bi-eye-fill text-warning me-2"></i>Kelola &amp; Pratinjau Soal Guru: ${UTIL.escapeHtml(t||e)}`,document.getElementById("reviewModalSubTitle").textContent=`ID Test: ${e} \u2022 Periksa, edit teks/gambar, regenerate, atau hapus soal pada sheet SOAL`,document.getElementById("reviewModalBody").innerHTML=`
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat daftar soal...</div>
            </div>`,bootstrap.Modal.getOrCreateInstance(document.getElementById("reviewModal")).show(),API.teacherGetQuestions(e,s=>{if(!s||!s.success){document.getElementById("reviewModalBody").innerHTML=`<div class="alert alert-danger">${UTIL.escapeHtml(s&&s.message||"Gagal memuat soal.")}</div>`;return}const l=s.data||[];if(!l.length){document.getElementById("reviewModalBody").innerHTML=`
                    <div class="alert alert-warning text-center py-4 mb-0">
                        Belum ada soal untuk Test ID <strong>"${UTIL.escapeHtml(e)}"</strong> di sheet SOAL.
                    </div>`;return}const i=l.filter(f=>{if(String(f.gambar||"").trim())return!1;const k=String(f.pertanyaan||"");return/\b(gambar|ilustrasi|diagram|grafik|kurva|peta|denah|bagan|skema|foto|poster|infografis|kartun|komik|rambu|simbol|struktur|anatomi|rangkaian|siklus|bangun datar|bangun ruang|segitiga|lingkaran|kubus|balok|picture|image|photo|illustration|chart|graph|map|figure|notice|sign|caption|look at|observe|study|perhatikan|amati)\b/i.test(k)});let n=`<div class="mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2"><span class="fw-bold"><i class="bi bi-list-check text-primary me-1"></i>Total ${l.length} Butir Soal</span><div class="d-flex flex-wrap gap-2 align-items-center">${i.length?`<button type="button" id="btnTeacherAutoFillImgs" class="btn btn-sm btn-primary fw-semibold"><i class="bi bi-images me-1"></i>Lengkapi ${i.length} Gambar Hilang</button>`:""}<button type="button" id="btnTeacherTrimQ" class="btn btn-sm btn-outline-danger fw-semibold"><i class="bi bi-scissors me-1"></i>Batasi / Pangkas Soal</button><span class="badge bg-info text-dark">Mode Kelola Soal Guru</span></div></div><div class="table-responsive"><table class="table table-hover align-middle border"><thead class="table-light"><tr><th width="50">No</th><th>Pertanyaan</th><th width="130">Tipe</th><th>Kunci</th><th width="65">Poin</th><th width="150" class="text-center">Aksi</th></tr></thead><tbody>`;l.forEach((f,k)=>{let r="";["Pilihan Ganda","Pilihan Ganda Kompleks"].includes(f.tipe)?r=`<div class="small text-secondary mt-1">A: ${UTIL.escapeHtml(f.opsiA||"-")} | B: ${UTIL.escapeHtml(f.opsiB||"-")} | C: ${UTIL.escapeHtml(f.opsiC||"-")} | D: ${UTIL.escapeHtml(f.opsiD||"-")}</div>`:f.tipe==="Menjodohkan"&&(r=`<div class="small text-secondary mt-1"><strong>Format Kisi:</strong> ${UTIL.escapeHtml((f.pertanyaan||"").split("|").slice(1).join(" | "))}</div>`);const b=f.gambar?`<div class="mt-2"><img src="${UTIL.escapeHtml(UI.normalizeLogoUrl(f.gambar)||f.gambar)}" alt="Gambar Soal" style="max-height:70px; max-width:140px; object-fit:contain; border-radius:6px; border:1px solid #cbd5e1;" onerror="this.style.display='none'"> <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle ms-1"><i class="bi bi-image"></i> Ada Gambar</span></div>`:"",m=f.indikator||f.levelKognitif?`<div class="mt-1 small text-muted">${f.levelKognitif?`<span class="badge bg-light text-dark border me-1">${UTIL.escapeHtml(f.levelKognitif)}</span>`:""}${f.indikator?UTIL.escapeHtml(f.indikator):""}</div>`:"";n+=`<tr><td class="fw-bold text-center">${k+1}</td><td><div class="fw-semibold">${UTIL.escapeHtml((f.pertanyaan||"").split("|")[0])}</div>${b}${r}${m}</td><td><span class="badge bg-secondary">${UTIL.escapeHtml(f.tipe)}</span></td><td><code class="fw-bold text-success">${UTIL.escapeHtml(f.kunci)}</code></td><td>${Number(f.poin||10)}</td><td class="text-center"><div class="btn-group btn-group-sm"><button class="btn btn-outline-warning text-dark btnTeacherEditQ" data-row="${f.rowIndex}" title="Edit Soal &amp; Gambar"><i class="bi bi-pencil-square"></i> Edit / Gambar</button><button class="btn btn-outline-primary btnTeacherRegenQ" data-row="${f.rowIndex}" data-type="${UTIL.escapeHtml(f.tipe)}" data-level="${UTIL.escapeHtml(f.levelKognitif||"Campuran")}" title="Ganti Soal via AI"><i class="bi bi-arrow-clockwise"></i></button><button class="btn btn-outline-danger btnTeacherDelQ" data-row="${f.rowIndex}" title="Hapus Soal"><i class="bi bi-trash"></i></button></div></td></tr>`}),n+="</tbody></table></div>";const d=document.getElementById("reviewModalBody");d.innerHTML=n;const y=document.getElementById("btnTeacherAutoFillImgs");y&&(y.onclick=()=>{const f=i.map(k=>({testId:e,rowIndex:k.rowIndex,promptText:String(k.pertanyaan||"").slice(0,260)}));y.disabled=!0,UTIL.processAllAiImages({pendingImages:[],remainingTasks:f,isTeacher:!0,onProgress:(k,r)=>{y.innerHTML=`<span class="spinner-border spinner-border-sm me-1"></span>Membuat Gambar (${k}/${r})...`},onDone:(k,r)=>{k>0?UI.toast(`${k} gambar soal berhasil dibuat & disimpan.`):r&&r.lastError?UI.toast(`Gagal membuat gambar: ${r.lastError}`):UI.toast("0 gambar soal berhasil dibuat."),UI.loadTeacherQuestionsPreview(e,t)}})});const u=document.getElementById("btnTeacherTrimQ");u&&(u.onclick=()=>{UI.showPrompt({title:"Batasi / Pangkas Jumlah Soal",label:`Saat ini ada ${l.length} soal. Sisakan berapa soal yang aktif? (Kelebihannya akan dihapus):`,value:String(Math.min(25,l.length)),placeholder:"Contoh: 25",errorText:"Masukkan angka jumlah soal yang valid."},f=>{const k=parseInt(f,10);if(isNaN(k)||k<0){UI.toast("Jumlah soal harus berupa angka >= 0.");return}UI.loading(!0),API.teacherTrimTestQuestions(e,k,r=>{UI.loading(!1),UI.toast(r&&r.message||"Selesai memangkas soal."),r&&r.success&&UI.loadTeacherQuestionsPreview(e,t)})})}),d.querySelectorAll(".btnTeacherEditQ").forEach(f=>{f.onclick=function(){const k=this.dataset.row,r=l.find(b=>String(b.rowIndex)===String(k));r&&UI.openEditQuestionModal(r,e,t,{isTeacher:!0})}}),d.querySelectorAll(".btnTeacherRegenQ").forEach(f=>{f.onclick=function(){const k=this.dataset.row,r=this.dataset.type,b=this.dataset.level||"Campuran",m=UI._testMateriHints&&UI._testMateriHints[e]||t||"";UI.showConfirm({title:"Regenerate Soal via AI",message:`Ganti nomor ini? AI Gemini akan membuatkan 1 soal baru tipe "${r}" sesuai Mapel & Tema ujian ini.`,confirmText:"Ganti Soal"},()=>{UI.loading(!0),API.teacherRegenerateSingleQuestion(k,e,m,r,"",b,g=>{UI.loading(!1),UI.toast(g.message),g.success&&UI.loadTeacherQuestionsPreview(e,t)})})}}),d.querySelectorAll(".btnTeacherDelQ").forEach(f=>{f.onclick=function(){const k=this.dataset.row;UI.showConfirm({title:"Hapus Butir Soal",message:"Hapus soal ini dari sheet SOAL?",confirmText:"Hapus Soal",variant:"danger"},()=>{UI.loading(!0),API.teacherDeleteQuestion(e,k,r=>{UI.loading(!1),UI.toast(r.message),r.success&&UI.loadTeacherQuestionsPreview(e,t)})})}})})}}),Object.assign(UI,{loginAdmin(){const e=document.getElementById("txtAdminUser").value.trim(),t=document.getElementById("txtAdminPassword").value.trim();if(!e||!t){UI.toast("Username dan Password harus diisi.");return}UI.loading(!0),API.loginAdmin(e,t,a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}sessionStorage.setItem("adminLogin","1"),sessionStorage.setItem("adminToken",a.data.token),UI.show("adminPage"),UI.loadDashboard()})},logoutAdmin(){const e=sessionStorage.getItem("adminToken");e&&API.logoutSession(e),sessionStorage.removeItem("adminLogin"),sessionStorage.removeItem("adminToken"),document.getElementById("txtAdminUser").value="",document.getElementById("txtAdminPassword").value="",UI.showInitialPage()},loadDashboard(){UI.loading(!0),UI.setActiveMenu("menuDashboard"),API.dashboard(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}const t=new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});document.getElementById("pageTitle").textContent="Dashboard",document.getElementById("adminContent").innerHTML=`
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="small text-muted">Ringkasan cepat sistem ujian \u2022 Diperbarui ${UTIL.escapeHtml(t)}</div>
                    <button type="button" id="btnRefreshDashboard" class="btn btn-sm btn-outline-primary"><i class="bi bi-arrow-clockwise"></i> Refresh</button>
                </div>

                <div class="row g-3 mb-4">
                    <div class="col-xl-3 col-md-6 col-sm-6">
                        <div class="dashboard-card bg-blue shadow-sm">
                            <div class="small opacity-75">Total Kelas</div>
                            <div class="dashboard-number">${e.data.classes}</div>
                        </div>
                    </div>
                    <div class="col-xl-3 col-md-6 col-sm-6">
                        <div class="dashboard-card bg-green shadow-sm">
                            <div class="small opacity-75">Mata Pelajaran</div>
                            <div class="dashboard-number">${e.data.subjects}</div>
                        </div>
                    </div>
                    <div class="col-xl-3 col-md-6 col-sm-6">
                        <div class="dashboard-card bg-orange shadow-sm">
                            <div class="small opacity-75">Test Soal</div>
                            <div class="dashboard-number">${e.data.tests}</div>
                        </div>
                    </div>
                    <div class="col-xl-3 col-md-6 col-sm-6">
                        <div class="dashboard-card bg-red shadow-sm">
                            <div class="small opacity-75">Jadwal Ujian</div>
                            <div class="dashboard-number">${e.data.schedules}</div>
                        </div>
                    </div>
                </div>

                <div class="row g-3 mb-4">
                    <div class="col-md-6">
                        <div class="card border-0 shadow-sm rounded-4" style="background: linear-gradient(135deg, #0284c7, #1d4ed8); color: white;">
                            <div class="card-body p-4 d-flex align-items-center justify-content-between">
                                <div>
                                    <h6 class="fw-bold mb-1 opacity-75 text-white">Ujian Aktif Saat Ini</h6>
                                    <h2 class="fw-bold mb-0 text-white">${e.data.totalActive} Kelas</h2>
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
                                    <h2 class="fw-bold mb-0 text-white">${e.data.totalScheduled} Ujian</h2>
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
                </div>`;const a=document.getElementById("btnRefreshDashboard");a&&(a.onclick=()=>{API.clearMem(["dashboard"]),UI.loadDashboard()});const s=document.getElementById("btnShortcutMonitorSched");s&&(s.onclick=()=>UI.loadScheduleMonitor());const l=document.getElementById("btnShortcutMonitorQ");l&&(l.onclick=()=>UI.loadQuestionMonitor())})},loadScheduleMonitor(){UI.loading(!0),UI.setActiveMenu("menuMonitorSchedules"),document.getElementById("pageTitle").textContent="Monitoring Jadwal Kelas",API.getScheduleMonitor(e=>{if(UI.loading(!1),!e||!e.success){UI.toast(e&&e.message||"Gagal memuat monitoring jadwal.");return}const t=e.data.monitorList||[],a=new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});let s="";t.length?t.forEach(i=>{let n="";i.status==="Aktif"?n='<span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2"><i class="bi bi-play-circle-fill me-1"></i> Sedang Berlangsung</span>':i.status==="Belum Mulai"?n='<span class="badge bg-warning-subtle text-dark border border-warning-subtle px-3 py-2"><i class="bi bi-hourglass-split me-1"></i> Belum Mulai</span>':n='<span class="badge bg-secondary-subtle text-secondary border border-secondary px-3 py-2"><i class="bi bi-check-circle-fill me-1"></i> Selesai</span>';const d=i.type==="Susulan"?'<span class="badge" style="background-color: #6b21a8; color: #fff;"><i class="bi bi-clock-history"></i> Susulan</span>':'<span class="badge bg-secondary text-white">Utama</span>';s+=`<tr data-status="${UTIL.escapeHtml(i.status)}">
                        <td class="fw-bold">${UTIL.escapeHtml(i.className)}</td>
                        <td>${UTIL.escapeHtml(i.testName)}</td>
                        <td><code>${UTIL.escapeHtml(i.date)}</code></td>
                        <td><code>${UTIL.escapeHtml(i.time)}</code></td>
                        <td>${d}</td>
                        <td>${n}</td>
                    </tr>`}):s='<tr><td colspan="6" class="text-center py-4 text-secondary"><i class="bi bi-info-circle me-1"></i> Tidak ada jadwal ujian aktif atau akan datang.</td></tr>',document.getElementById("adminContent").innerHTML=`
                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-body p-4">
                        <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                            <div>
                                <h5 class="fw-bold m-0 text-dark"><i class="bi bi-activity text-danger me-2"></i>Monitoring Jadwal Kelas</h5>
                                <div class="small text-muted mt-1">
                                    Aktif sekarang: <strong class="text-success">${e.data.totalActive||0} kelas</strong> &bull;
                                    Akan/sedang berjalan: <strong class="text-primary">${e.data.totalScheduled||0} ujian</strong> &bull;
                                    Diperbarui ${UTIL.escapeHtml(a)}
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
                                <tbody id="tbodySchedMonitor">${s}</tbody>
                            </table>
                        </div>
                    </div>
                </div>`;const l=()=>{const i=(document.getElementById("searchSchedMonitor")?.value||"").trim().toLowerCase(),n=document.getElementById("filterSchedMonitorStatus")?.value||"all";document.querySelectorAll("#tbodySchedMonitor tr").forEach(d=>{const y=d.getAttribute("data-status");if(y===null)return;const u=!i||d.textContent.toLowerCase().includes(i),f=n==="all"||y===n;d.style.display=u&&f?"":"none"})};document.getElementById("searchSchedMonitor")?.addEventListener("input",l),document.getElementById("filterSchedMonitorStatus")?.addEventListener("change",l),document.getElementById("btnRefreshSchedMonitor").onclick=()=>{API.clearMem(["scheduleMonitor","dashboard"]),UI.loadScheduleMonitor()}})},loadQuestionMonitor(){UI.loading(!0),UI.setActiveMenu("menuMonitorQuestions"),document.getElementById("pageTitle").textContent="Monitor Kelas & Mapel Bank Soal",API.getQuestionMonitor(e=>{if(UI.loading(!1),!e||!e.success){UI.toast(e&&e.message||"Gagal memuat monitor bank soal.");return}const t=e.data.classQuestionMonitor||[],a=e.data.testQuestionMonitor||[],s=Number(e.data.totalQuestions||0),l=Number(e.data.classesWithQuestionsCount||0),i=Number(e.data.testsWithQuestionsCount||0);let n="";t.length?t.forEach(o=>{const h=o.readyTests.length?o.readyTests.map(w=>`
                            <button type="button" class="btn btn-xs btn-outline-success me-1 mb-1 btnDashReviewQ" data-id="${UTIL.escapeHtml(w.testId)}" data-name="${UTIL.escapeHtml(w.testName)}" title="Klik untuk melihat/review soal">
                                <i class="bi bi-check-circle-fill me-1"></i><strong>${UTIL.escapeHtml(w.subjectName)}</strong> (${UTIL.escapeHtml(w.testName)}) &bull; <span class="fw-bold">${w.questionCount} soal</span>${w.hasForm?' <i class="bi bi-file-earmark-check text-primary ms-1" title="Google Form sudah dibuat"></i>':""}
                            </button>`).join(""):'<span class="text-muted small fst-italic">Belum ada mapel dengan soal</span>',p=o.emptyTests.length?`<div class="mt-1 small text-warning-emphasis">${o.emptyTests.map(w=>`<span class="badge bg-warning-subtle text-dark border border-warning-subtle me-1 mb-1">${UTIL.escapeHtml(w.subjectName)} (${UTIL.escapeHtml(w.testId)} \u2022 0 soal)</span>`).join("")}</div>`:"",c=o.hasQuestions?`<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1"><i class="bi bi-check2-circle me-1"></i>Sudah Ada Soal (${o.readySubjects.length} Mapel)</span>`:'<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-2 py-1"><i class="bi bi-dash-circle me-1"></i>Belum Ada Soal</span>';n+=`<tr data-has-q="${o.hasQuestions?"1":"0"}">
                        <td class="fw-bold text-dark">
                            ${UTIL.escapeHtml(o.className)}
                            ${o.isRegistered?"":'<div><span class="badge bg-light text-secondary border" style="font-size:10px;">Label di Test</span></div>'}
                        </td>
                        <td>${h}${p}</td>
                        <td class="text-center fw-bold ${o.totalQuestions>0?"text-primary":"text-muted"}">${o.totalQuestions}</td>
                        <td>${c}</td>
                    </tr>`}):n='<tr><td colspan="4" class="text-center py-4 text-secondary">Belum ada data kelas maupun bank soal yang terdaftar.</td></tr>';let d="";a.length?a.forEach(o=>{const h=o.questionCount>0,p=o.hasForm?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-check-lg"></i> Ada Form</span>':'<span class="badge bg-light text-secondary border">Belum</span>',c=h?`<span class="badge bg-success-subtle text-success border border-success-subtle">Ada Soal (${o.questionCount})</span>`:'<span class="badge bg-warning-subtle text-dark border border-warning-subtle">0 Soal</span>';d+=`<tr data-has-q="${h?"1":"0"}">
                        <td><code class="fw-bold">${UTIL.escapeHtml(o.testId)}</code></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(o.subjectName)}</td>
                        <td>${UTIL.escapeHtml(o.testName)}${o.paket?` <span class="badge bg-info-subtle text-info-emphasis border">${UTIL.escapeHtml(o.paket)}</span>`:""}</td>
                        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle">${UTIL.escapeHtml(o.classLabel)}</span></td>
                        <td class="text-center fw-bold ${h?"text-success":"text-muted"}">${o.questionCount}</td>
                        <td>${p}</td>
                        <td>${c}</td>
                        <td class="text-center">
                            <button type="button" class="btn btn-xs btn-outline-primary btnDashReviewQ" data-id="${UTIL.escapeHtml(o.testId)}" data-name="${UTIL.escapeHtml(o.testName)}"><i class="bi bi-eye"></i> Lihat</button>
                        </td>
                    </tr>`}):d='<tr><td colspan="8" class="text-center py-4 text-secondary">Belum ada Bank Soal / Test yang dibuat.</td></tr>',document.getElementById("adminContent").innerHTML=`
                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-body p-4">
                        <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                            <div>
                                <h5 class="fw-bold m-0 text-dark"><i class="bi bi-journal-check text-primary me-2"></i>Monitor Kelas &amp; Mapel yang Sudah Ada Soal</h5>
                                <div class="d-flex flex-wrap gap-2 mt-2 align-items-center">
                                    <span class="badge bg-success-subtle text-success border border-success-subtle">${l} Kelas Sudah Ada Soal</span>
                                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${i} / ${e.data.tests} Bank Soal Terisi</span>
                                    <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${s} Total Butir Soal</span>
                                    ${Number(e.data.orphanQuestionsCount||0)>0||Number(e.data.unusedResponseSheetsCount||0)>0?`
                                        ${Number(e.data.orphanQuestionsCount||0)>0?`<span class="badge bg-danger-subtle text-danger border border-danger-subtle">${Number(e.data.orphanQuestionsCount)} Soal Tidak Terpakai</span>`:""}
                                        ${Number(e.data.unusedResponseSheetsCount||0)>0?`<span class="badge bg-warning-subtle text-dark border border-warning-subtle">${Number(e.data.unusedResponseSheetsCount)} Sheet/Form Tidak Terpakai</span>`:""}
                                        <button type="button" id="btnCleanupUnusedQuestions" class="btn btn-xs btn-danger py-0 px-2 fw-semibold">
                                            <i class="bi bi-trash3 me-1"></i>Bersihkan Data Tidak Terpakai
                                        </button>
                                    `:""}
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
                                <tbody id="tbodyDashClassMonitor">${n}</tbody>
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
                                <tbody id="tbodyDashSubjectMonitor">${d}</tbody>
                            </table>
                        </div>
                    </div>
                </div>`;const y=document.getElementById("btnRefreshQMonitor");y&&(y.onclick=()=>{API.clearMem(["questionMonitor","dashboard"]),UI.loadQuestionMonitor()});const u=document.getElementById("btnCleanupUnusedQuestions");u&&(u.onclick=()=>{const o=Number(e.data.orphanQuestionsCount||0),h=Number(e.data.unusedResponseSheetsCount||0);UI.showConfirm({title:"Bersihkan Soal, Form & Sheet Tidak Terpakai",message:`Hapus ${o} butir soal sisa, ${h} sheet respon tidak terpakai beserta Google Form & gambarnya di Drive? Data milik Bank Soal yang masih aktif tidak akan tersentuh.`,confirmText:"Bersihkan Sekarang",variant:"danger"},()=>{UI.loading(!0),API.cleanupUnusedQuestions(p=>{UI.loading(!1),UI.toast(p&&p.message||"Pembersihan soal selesai."),p&&p.success&&(API.clearMem(["questionMonitor","dashboard"]),UI.loadQuestionMonitor())})})});const f=document.getElementById("btnTabMonitorClass"),k=document.getElementById("btnTabMonitorSubject"),r=document.getElementById("dashMonitorClassWrap"),b=document.getElementById("dashMonitorSubjectWrap");f&&k&&r&&b&&(f.onclick=()=>{r.classList.remove("d-none"),b.classList.add("d-none"),f.className="btn btn-primary fw-semibold",k.className="btn btn-outline-primary fw-semibold"},k.onclick=()=>{b.classList.remove("d-none"),r.classList.add("d-none"),k.className="btn btn-primary fw-semibold",f.className="btn btn-outline-primary fw-semibold"});const m=()=>{const o=(document.getElementById("searchDashQuestionMonitor")?.value||"").trim().toLowerCase(),h=document.getElementById("filterDashQuestionStatus")?.value||"all";["#tbodyDashClassMonitor","#tbodyDashSubjectMonitor"].forEach(p=>{document.querySelectorAll(`${p} tr`).forEach(c=>{const w=c.getAttribute("data-has-q");if(w===null)return;const v=!o||c.textContent.toLowerCase().includes(o),x=h==="all"||h==="ready"&&w==="1"||h==="empty"&&w==="0";c.style.display=v&&x?"":"none"})})},g=document.getElementById("searchDashQuestionMonitor"),S=document.getElementById("filterDashQuestionStatus");g&&g.addEventListener("input",m),S&&S.addEventListener("change",m),document.querySelectorAll(".btnDashReviewQ").forEach(o=>{o.onclick=function(){UI.loadQuestionsReview(this.dataset.id,this.dataset.name)}})})},loadViolations(e){UI.loading(!0),UI.setActiveMenu("menuViolations");const t=e!==void 0?e:document.getElementById("violationDateFilter")?document.getElementById("violationDateFilter").value:"";API.getViolationSummary(t,a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}const s=a.data||{},l=s.summary||[],i=s.records||s.recent||[],n=s.totalViolations||0,d=s.totalStudents||0,y=s.totalExams||0,u=s.totalAllViolations||n,f=s.filterDate||"-",k=s.filterDateInput||"",r=I=>`"${String(I??"").replace(/"/g,'""')}"`,b=()=>{if(!i.length){UI.toast("Tidak ada data pelanggaran untuk diexport.");return}const I=["No,Tanggal Aktif,Tanggal & Waktu,Nama Lengkap,Ujian,Pelanggaran,Baris Sheet"];i.forEach((E,A)=>{I.push([A+1,r(E.logDate||f),r(E.time||""),r(E.studentName||""),r(E.examName||""),r(E.type||""),E.rowNumber||""].join(","))});const $=String(f).replace(/[^0-9]/g,"-")||"tanggal-aktif",T="data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+I.join(`
`)),M=document.createElement("a");M.setAttribute("href",T),M.setAttribute("download",`Pelanggaran_${$}.csv`),document.body.appendChild(M),M.click(),document.body.removeChild(M)},m=I=>!I||!I.length?'<span class="text-secondary">-</span>':I.map($=>`
                    <span class="badge bg-light text-dark border me-1 mb-1">
                        ${UTIL.escapeHtml($.type||"-")} <span class="text-danger">${$.count}</span>
                    </span>`).join(""),g=(I,$)=>!I||!I.length?UTIL.escapeHtml($||"-"):I.map(T=>`
                    <span class="badge bg-light text-dark border me-1 mb-1">
                        ${UTIL.escapeHtml(T.examName||"-")} <span class="text-primary">${T.count}x</span>
                    </span>`).join("");let S="";l.length?l.forEach((I,$)=>{const T=I.count>=3?"bg-danger":I.count>=2?"bg-warning text-dark":"bg-secondary";S+=`
                        <tr>
                            <td class="text-secondary">${$+1}</td>
                            <td class="fw-semibold">${UTIL.escapeHtml(I.studentName)}</td>
                            <td>${g(I.exams,I.examName)}</td>
                            <td><span class="badge ${T}">${I.count}x</span></td>
                            <td><code>${UTIL.escapeHtml(I.lastTime||"-")}</code></td>
                            <td>${UTIL.escapeHtml(I.lastType||"-")}</td>
                            <td>${m(I.types)}</td>
                        </tr>`}):S=`
                    <tr>
                        <td colspan="7" class="text-center py-4 text-secondary">
                            <i class="bi bi-check-circle me-1"></i> Belum ada pelanggaran pada tanggal aktif ini.
                        </td>
                    </tr>`;let o="";i.length?i.forEach((I,$)=>{o+=`
                        <tr>
                            <td class="text-center">
                                <input class="form-check-input chkViolationRow" type="checkbox" value="${I.rowNumber}">
                            </td>
                            <td class="text-secondary">${$+1}</td>
                            <td><code>${UTIL.escapeHtml(I.time||"-")}</code></td>
                            <td class="fw-semibold">${UTIL.escapeHtml(I.studentName)}</td>
                            <td>${UTIL.escapeHtml(I.examName)}</td>
                            <td><span class="badge bg-danger-subtle text-danger border border-danger-subtle">${UTIL.escapeHtml(I.type||"-")}</span></td>
                        </tr>`}):o=`
                    <tr>
                        <td colspan="6" class="text-center py-4 text-secondary">
                            Belum ada riwayat pelanggaran pada tanggal aktif ini.
                        </td>
                    </tr>`,document.getElementById("pageTitle").textContent="Pelanggaran",document.getElementById("adminContent").innerHTML=`
                <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-4">
                    <div>
                        <h4 class="m-0 fw-bold">Monitoring Pelanggaran</h4>
                        <div class="text-secondary small">Rekap otomatis dari sheet LOG_AKTIVITAS berdasarkan tanggal aktif.</div>
                        <div class="small fw-semibold text-primary mt-1"><i class="bi bi-calendar-day me-1"></i> Tanggal aktif: ${UTIL.escapeHtml(f)}</div>
                    </div>
                    <div class="d-flex flex-wrap gap-2 align-items-center">
                        <input id="violationDateFilter" type="date" class="form-control" style="max-width: 170px;" value="${UTIL.escapeHtml(k)}">
                        <button id="btnViolationToday" class="btn btn-outline-secondary">
                            <i class="bi bi-calendar-check"></i> Hari Ini
                        </button>
                        <button id="btnRefreshViolations" class="btn btn-outline-primary">
                            <i class="bi bi-arrow-clockwise"></i> Refresh
                        </button>
                        <button id="btnExportViolations" class="btn btn-outline-success" ${i.length?"":"disabled"}>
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
                            <div class="dashboard-number">${n}</div>
                            <div class="small opacity-75">Semua log: ${u}</div>
                        </div>
                    </div>
                    <div class="col-xl-4 col-md-6">
                        <div class="dashboard-card bg-orange shadow-sm">
                            <div class="small opacity-75">Siswa Terdeteksi</div>
                            <div class="dashboard-number">${d}</div>
                        </div>
                    </div>
                    <div class="col-xl-4 col-md-12">
                        <div class="dashboard-card bg-blue shadow-sm">
                            <div class="small opacity-75">Ujian Terdampak</div>
                            <div class="dashboard-number">${y}</div>
                        </div>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="fw-bold m-0 text-dark"><i class="bi bi-shield-exclamation text-danger me-2"></i>Rekap Per Siswa</h5>
                            <span class="badge bg-light text-secondary border">${l.length} rekap</span>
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
                                <tbody>${S}</tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4">
                    <div class="card-body p-4">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <h5 class="fw-bold m-0 text-dark"><i class="bi bi-clock-history text-primary me-2"></i>Riwayat Tanggal Aktif</h5>
                            <span class="badge bg-light text-secondary border">${i.length} catatan</span>
                        </div>
                        <div class="alert alert-light border small text-secondary">
                            Centang data yang ingin dihapus, lalu klik <strong>Clear Terpilih</strong>. Export mengikuti data tanggal aktif yang sedang tampil.
                        </div>
                        <div class="table-responsive">
                            <table class="table table-hover align-middle">
                                <thead class="table-light">
                                    <tr>
                                        <th width="50" class="text-center">
                                            <input id="chkViolationSelectAll" class="form-check-input" type="checkbox" ${i.length?"":"disabled"}>
                                        </th>
                                        <th width="60">No</th>
                                        <th width="180">Waktu</th>
                                        <th>Nama Lengkap</th>
                                        <th>Ujian</th>
                                        <th>Pelanggaran</th>
                                    </tr>
                                </thead>
                                <tbody>${o}</tbody>
                            </table>
                        </div>
                    </div>
                </div>`,document.getElementById("btnRefreshViolations").onclick=()=>UI.loadViolations(),document.getElementById("btnViolationToday").onclick=()=>UI.loadViolations(""),document.getElementById("violationDateFilter").onchange=function(){UI.loadViolations(this.value)},document.getElementById("btnExportViolations").onclick=b;const h=document.getElementById("chkResetAll"),p=Array.from(document.querySelectorAll(".chkResetData")),c=document.getElementById("btnRunViolationReset"),w=()=>{const I=p.filter($=>$.checked).length;c.disabled=I===0,h&&(h.checked=I===p.length&&p.length>0,h.indeterminate=I>0&&I<p.length)};h&&(h.onchange=function(){p.forEach(I=>{I.checked=this.checked}),w()}),p.forEach(I=>{I.onchange=w}),c.onclick=()=>{const I={resetAll:h?h.checked&&!h.indeterminate:!1,resetLinks:document.getElementById("chkResetLinks").checked,resetSchedules:document.getElementById("chkResetSchedules").checked,resetLogs:document.getElementById("chkResetLogs").checked};if(!I.resetLinks&&!I.resetSchedules&&!I.resetLogs){UI.toast("Centang minimal satu data yang akan direset.");return}const T=p.filter(M=>M.checked).map(M=>M.dataset.label||M.id).map(M=>`- ${M}`).join(`
`);UI.showConfirm({title:"Reset Data Ujian",message:`Reset data berikut?
${T}

Data yang sudah direset tidak bisa dikembalikan otomatis.`,confirmText:"Reset Data Sekarang",variant:"danger",requirePhrase:"RESET"},M=>{I.confirmPhrase=M,UI.loading(!0),API.resetExamData(I,E=>{UI.loading(!1),UI.toast(E.message),E.success&&UI.loadViolations(k)})})};const v=document.getElementById("chkViolationSelectAll"),x=document.getElementById("btnClearSelectedViolations"),B=Array.from(document.querySelectorAll(".chkViolationRow")),C=()=>{const I=B.filter($=>$.checked).length;x.disabled=I===0,x.innerHTML=`<i class="bi bi-trash"></i> Clear Terpilih${I?` (${I})`:""}`,v&&(v.checked=B.length>0&&I===B.length,v.indeterminate=I>0&&I<B.length)};v&&(v.onchange=function(){B.forEach(I=>{I.checked=this.checked}),C()}),B.forEach(I=>{I.onchange=C}),x.onclick=()=>{const I=B.filter($=>$.checked).map($=>Number($.value)).filter(Boolean);if(!I.length){UI.toast("Centang minimal satu data pelanggaran.");return}UI.showConfirm({title:"Hapus Log Pelanggaran",message:`Hapus ${I.length} data pelanggaran yang dicentang?`,confirmText:"Hapus Terpilih",variant:"danger"},()=>{UI.loading(!0),API.clearViolationLogs(I,$=>{UI.loading(!1),UI.toast($.message),$.success&&UI.loadViolations(k)})})}})}});let currentModule="",currentEditId=null,formBootstrapModal=null,deleteBootstrapModal=null,deleteTargetId=null;const FORM_METADATA={class:{title:"Kelas",idKey:"ID",fields:{ID:{label:"ID Kelas",type:"text",required:!1,placeholder:"Contoh: CLS001 (kosongkan = otomatis)"},"Nama Kelas":{label:"Nama Kelas",type:"text",required:!0,placeholder:"Contoh: Kelas 10-A"},Status:{label:"Status",type:"select",options:["Active","Inactive"],required:!0}}},subject:{title:"Mata Pelajaran",idKey:"ID",fields:{ID:{label:"ID Mapel",type:"text",required:!1,placeholder:"Contoh: MAP001 (kosongkan = otomatis)"},"Nama Mapel":{label:"Nama Mata Pelajaran",type:"text",required:!0,placeholder:"Contoh: Matematika Wajib"},Status:{label:"Status",type:"select",options:["Aktif","Nonaktif"],required:!0}}},teacher:{title:"Guru",idKey:"ID Guru",fields:{"ID Guru":{label:"ID Guru",type:"text",required:!1,placeholder:"Contoh: GURU001 (kosongkan = otomatis)"},"Nama Guru":{label:"Nama Guru",type:"text",required:!0,placeholder:"Nama lengkap guru"},Username:{label:"Username Login",type:"text",required:!0,placeholder:"Contoh: guru_matematika"},Password:{label:"Password Login",type:"password",required:!1,placeholder:"Wajib saat tambah; biarkan ******** saat edit jika tetap"},"ID Mapel":{label:"Mapel Ditugaskan",type:"checkbox-dynamic",fetchOptions:API.getSubjects,valueField:"ID",labelField:"Nama Mapel",required:!0,helper:"Guru bisa ditugaskan ke lebih dari satu mapel."},"ID Kelas":{label:"Kelas Ditugaskan",type:"checkbox-dynamic",fetchOptions:API.getClasses,valueField:"ID",labelField:"Nama Kelas",required:!0,helper:"Guru bisa ditugaskan ke lebih dari satu kelas."},"Gemini API Key":{label:"Gemini API Key Guru (Opsional)",type:"password",required:!1,placeholder:"AIza... (Otomatis di-hash SHA-256 & disimpan di Vault)"},Status:{label:"Status",type:"select",options:["Aktif","Nonaktif"],required:!0}}},test:{title:"Test / Bank Soal",idKey:"ID Test",helperBanner:"Pilih Kelas terlebih dahulu, lalu pilih Mata Pelajaran yang belum memiliki Bank Soal. Penulisan Nama Test tetap otomatis berformat Nama Mapel - Kelas.",fields:{"ID Test":{label:"ID Test / Kode Soal",type:"text",required:!1,placeholder:"Contoh: TST001 (kosongkan = otomatis)"},Kelas:{label:"Kelas / Tingkat Sasaran",type:"text-presets",fetchOptions:API.getClasses,valueField:"Nama Kelas",presets:["Kelas 1-3","Kelas 4-5","Kelas 4-6","Kelas 7-10","Kelas 11-12","Semua Kelas"],required:!0,placeholder:"Pilih atau ketik Kelas terlebih dahulu (misal: Kelas 11)"},"ID Mapel":{label:"Mata Pelajaran",type:"select-dynamic",fetchOptions:API.getSubjects,valueField:"ID",labelField:"Nama Mapel",required:!0},"Nama Test":{label:"Nama Test / Judul Soal (Otomatis Mapel + Kelas)",type:"text",required:!0,placeholder:"Terisi otomatis: Nama Mapel - Kelas"},Paket:{label:"Paket Soal",type:"text-presets",presets:["Paket Utama","Paket A","Paket B","Paket C","Susulan","Remedial"],required:!0,placeholder:"Contoh: Paket A, Paket Utama, atau Susulan"},Durasi:{label:"Durasi (Menit)",type:"number",required:!1,placeholder:"Contoh: 90"},"Link Google Form":{label:"Link Master/Admin",type:"url",required:!1,placeholder:"Otomatis terisi saat klik Buat Form (boleh dikosongkan)"},Status:{label:"Status",type:"select",options:["Aktif","Nonaktif"],required:!0}}},schedule:{title:"Jadwal Ujian",idKey:"ID",fields:{ID:{label:"ID Jadwal",type:"text",required:!1,placeholder:"Contoh: JDW001 (kosongkan = otomatis)"},"Hari Ke":{label:"Hari Ke- (Kelompok)",type:"number",required:!1,placeholder:"Contoh: 1, 2, 3"},Tanggal:{label:"Tanggal Ujian",type:"date",required:!0},"Jam Mulai":{label:"Jam Mulai",type:"time",required:!0},"Jam Selesai":{label:"Jam Selesai",type:"time",required:!0},"ID Kelas":{label:"Kelas Peserta",type:"select-dynamic",fetchOptions:API.getClasses,valueField:"ID",labelField:"Nama Kelas",extraTopOption:{value:"__ALL__",label:"\u2605 Semua Kelas Aktif (Buat Jadwal untuk Semua Kelas)"},required:!0},"ID Test":{label:"Bank Soal / Test",type:"select-dynamic",fetchOptions:API.getTests,valueField:"ID Test",labelField:"Nama Test",labelFormatter:e=>`${e["Nama Test"]}${e.Kelas?" \u2022 "+e.Kelas:""}${e.Paket?" \u2022 "+e.Paket:""} (${e["ID Test"]})`,required:!0},"Tipe Ujian":{label:"Tipe Ujian",type:"select",options:["Utama","Susulan"],required:!0},"Link Google Form":{label:"Link Ujian Siswa",type:"url",required:!1,placeholder:"Kosongkan untuk mewarisi link master Test, atau tempel link /viewform"},"Link Terkunci":{label:"Status Kunci Link",type:"select",options:["TIDAK","YA"],required:!1},Status:{label:"Status Jadwal",type:"select",options:["AKTIF","NONAKTIF"],required:!0}}}};Object.assign(UI,{openFormModal(e,t=null){currentModule=e,currentEditId=t?t[FORM_METADATA[e].idKey]:null;const a=FORM_METADATA[e];document.getElementById("formTitle").textContent=(currentEditId?"Ubah ":"Tambah ")+a.title;const s=document.getElementById("dynamicForm"),l=[];let i=a.helperBanner?`<div class="alert alert-info small py-2 mb-3"><i class="bi bi-info-circle-fill me-1"></i>${UTIL.escapeHtml(a.helperBanner)}</div>`:"";if(Object.keys(a.fields).forEach(n=>{const d=a.fields[n],u=n===a.idKey&&currentEditId?"disabled":"";let f=t&&t[n]!==void 0?t[n]:"";!t&&e==="test"&&(n==="Status"?f="Aktif":n==="Paket"&&(f="Paket Utama")),d.type==="date"&&t?f=DATE_UTIL.toInput(f):d.type==="time"&&t&&(f=TIME_UTIL.normalize(f));const k=UTIL.escapeHtml(n);let r="";if(d.type==="select")r=`<select class="form-select" id="form_${k}" ${u}>
                    <option value="">-- Pilih --</option>
                    ${d.options.map(b=>`<option value="${UTIL.escapeHtml(b)}" ${String(b)===String(f)?"selected":""}>${UTIL.escapeHtml(b)}</option>`).join("")}
                </select>`;else if(d.type==="select-dynamic")r=`<select class="form-select" id="form_${k}" ${u}><option value="">-- Memuat... --</option></select>`,l.push(()=>{const b=document.getElementById(`form_${n}`);b&&d.fetchOptions(m=>{if(!m||!m.success){b.innerHTML='<option value="">Gagal memuat</option>';return}const g=!currentEditId&&d.extraTopOption&&d.extraTopOption.value?`<option value="${UTIL.escapeHtml(d.extraTopOption.value)}">${UTIL.escapeHtml(d.extraTopOption.label||d.extraTopOption.value)}</option>`:"";b.innerHTML=`<option value="">-- Pilih ${UTIL.escapeHtml(d.label)} --</option>`+g+m.data.map(S=>{const o=S[d.valueField],h=S[d.labelField]||o||"",p=typeof d.labelFormatter=="function"?d.labelFormatter(S):h;return`<option value="${UTIL.escapeHtml(o)}" data-label="${UTIL.escapeHtml(h)}" ${String(o)===String(f)?"selected":""}>${UTIL.escapeHtml(p)}</option>`}).join(""),typeof b._onOptionsLoaded=="function"&&b._onOptionsLoaded()})});else if(d.type==="text-presets"){const b=n.replace(/[^A-Za-z0-9_-]/g,"_"),m=(d.presets||[]).map(g=>`<button type="button" class="btn btn-xs btn-outline-secondary py-0 px-2 small preset-chip" data-target="form_${k}" data-val="${UTIL.escapeHtml(g)}">${UTIL.escapeHtml(g)}</button>`).join("");r=`
                    <input type="text" class="form-control" id="form_${k}" placeholder="${UTIL.escapeHtml(d.placeholder||"")}" value="${UTIL.escapeHtml(f)}" ${u}>
                    <div class="d-flex flex-wrap gap-1 mt-2 align-items-center" id="presets_${b}">
                        <span class="small text-muted me-1">Pilihan cepat:</span>
                        ${m}
                        <span class="dynamic-preset-chips d-inline-flex flex-wrap gap-1"></span>
                    </div>`,l.push(()=>{const g=document.getElementById(`presets_${b}`);if(!g)return;const S=()=>{g.querySelectorAll(".preset-chip").forEach(o=>{o.onclick=()=>{const h=document.getElementById(o.dataset.target);h&&(h.value=o.dataset.val,h.classList.remove("is-invalid"),h.dispatchEvent(new Event("input",{bubbles:!0})))}})};S(),typeof d.fetchOptions=="function"&&d.fetchOptions(o=>{if(!o||!o.success||!Array.isArray(o.data))return;const h=g.querySelector(".dynamic-preset-chips");if(!h)return;const p=d.valueField||"Nama Kelas";h.innerHTML=o.data.slice(0,14).map(c=>{const w=c[p]||c.ID||"";return w?`<button type="button" class="btn btn-xs btn-outline-primary py-0 px-2 small preset-chip" data-target="form_${k}" data-val="${UTIL.escapeHtml(w)}">${UTIL.escapeHtml(w)}</button>`:""}).join(""),S()})})}else if(d.type==="checkbox-dynamic"){const b=UTIL.splitValues(f).map(m=>m.toLowerCase());r=`
                    <div class="multi-check-group dynamic-input" id="form_${k}">
                        <div class="text-secondary small">Memuat pilihan...</div>
                    </div>
                    ${d.helper?`<div class="form-text">${UTIL.escapeHtml(d.helper)}</div>`:""}`,l.push(()=>{const m=document.getElementById(`form_${n}`);m&&d.fetchOptions(g=>{if(!g||!g.success){m.innerHTML='<div class="text-danger small">Gagal memuat pilihan.</div>';return}const S=(g.data||[]).filter(o=>{const h=String(o.Status||"").trim().toUpperCase();return!h||["ACTIVE","AKTIF"].includes(h)});if(!S.length){m.innerHTML='<div class="text-secondary small">Belum ada pilihan aktif.</div>';return}m.innerHTML=S.map((o,h)=>{const p=String(o[d.valueField]||"").trim(),c=o[d.labelField]||p,w=`chk_${e}_${n.replace(/[^A-Za-z0-9_-]/g,"_")}_${h}`,v=b.includes(p.toLowerCase())?"checked":"";return`
                                <label class="multi-check-item" for="${w}">
                                    <input class="form-check-input multi-check-option" type="checkbox" id="${w}" value="${UTIL.escapeHtml(p)}" ${v}>
                                    <span>
                                        <span class="fw-semibold">${UTIL.escapeHtml(c)}</span>
                                        <small class="text-secondary d-block">${UTIL.escapeHtml(p)}</small>
                                    </span>
                                </label>`}).join("")})})}else e==="test"&&n==="Nama Test"?r=`
                    <div class="input-group">
                        <input type="text" class="form-control" id="form_${k}" placeholder="${UTIL.escapeHtml(d.placeholder||"")}" value="${UTIL.escapeHtml(f)}" ${u}>
                        <button type="button" class="btn btn-outline-primary fw-semibold" id="btnAutoTestName" title="Isi otomatis kombinasi Nama Mapel + Kelas">
                            <i class="bi bi-magic me-1"></i>Auto
                        </button>
                    </div>
                    <div class="form-text small">Terisi otomatis tanpa diketik saat memilih <strong>Mata Pelajaran</strong> &amp; <strong>Kelas</strong>.</div>`:r=`<input type="${UTIL.escapeHtml(d.type)}" class="form-control" id="form_${k}" placeholder="${UTIL.escapeHtml(d.placeholder||"")}" value="${UTIL.escapeHtml(f)}" ${u}>`;i+=`
                <div class="mb-3">
                    <label class="form-label fw-semibold">${UTIL.escapeHtml(d.label)} ${d.required?'<span class="text-danger">*</span>':'<span class="text-muted">(Opsional)</span>'}</label>
                    ${r}
                </div>`}),s.innerHTML=i,e==="test"){const n=document.getElementById("form_ID Mapel"),d=document.getElementById("form_Kelas"),y=document.getElementById("form_Nama Test"),u=document.getElementById("btnAutoTestName");y&&(y.dataset.manualEdited=t&&String(y.value||"").trim()?"1":"0",y.addEventListener("input",v=>{v&&v.isTrusted&&(y.dataset.manualEdited=y.value.trim()?"1":"0")}));let f=[],k=[],r=new Map,b=null;n&&n.parentElement&&(b=document.createElement("div"),b.id="testMapelFilterInfo",b.className="form-text small text-secondary",n.parentElement.appendChild(b));const m=v=>String(v||"").toLowerCase().replace(/\s+/g," ").trim(),g=()=>{r=new Map;const v=t?String(t["ID Test"]||"").trim():"";k.forEach(x=>{if(v&&String(x["ID Test"]||"").trim()===v)return;const B=m(x.Kelas),C=String(x["ID Mapel"]||"").trim();!B||!C||(r.has(B)||r.set(B,new Set),r.get(B).add(C))})},S=(v=!1)=>{if(!y||!v&&y.dataset.manualEdited==="1"&&y.value.trim())return;let x="";if(n&&n.value){const I=n.selectedOptions&&n.selectedOptions[0];x=I?String(I.dataset.label||I.textContent||"").trim():"",x.startsWith("--")&&(x="")}const B=d?String(d.value||"").trim():"",C=[x,B].filter(Boolean).join(" - ");(C||v)&&(y.value=C,C&&y.classList.remove("is-invalid"))},o=()=>{if(!n||!f.length)return;const v=m(d?d.value:""),x=t?String(t["ID Mapel"]||"").trim():"",B=n.value||x||"",C=v?r.get(v)||new Set:new Set,I=!currentEditId&&v?f.filter($=>!C.has($.value)):f;if(!I.length&&!currentEditId&&v?n.innerHTML='<option value="">-- Semua mapel sudah memiliki Bank Soal untuk kelas ini --</option>':n.innerHTML='<option value="">-- Pilih Mata Pelajaran --</option>'+I.map($=>`<option value="${UTIL.escapeHtml($.value)}" data-label="${UTIL.escapeHtml($.label)}" ${String($.value)===String(B)?"selected":""}>${UTIL.escapeHtml($.text)}</option>`).join(""),b)if(!currentEditId&&v){const $=f.length-I.length;b.textContent=`Menampilkan ${I.length} mapel yang belum ada Bank Soal untuk "${d.value.trim()}"${$>0?` (${$} mapel sudah terdaftar disembunyikan)`:""}.`}else currentEditId?b.textContent="":b.textContent="Pilih Kelas di atas terlebih dahulu untuk menyaring mapel yang belum dibuatkan Bank Soal."},h=v=>{k=Array.isArray(v)?v:[],g(),o(),S(!1)};if(n&&(n._onOptionsLoaded=()=>{f=Array.from(n.options).filter(v=>v.value).map(v=>({value:v.value,label:v.dataset.label||v.textContent||v.value,text:v.textContent||v.value})),o(),S(!1)},n.addEventListener("change",()=>S(!1))),d){const v=()=>{o(),S(!1)};d.addEventListener("input",v),d.addEventListener("change",v)}u&&(u.onclick=()=>{y&&(y.dataset.manualEdited="0"),S(!0)});const p=API.getMem("tests"),c=API.getMem("subjects"),w=API.getMem("classes");!p||!c||!w?API.getTestsBundle(v=>{l.forEach(x=>x()),v&&v.success&&v.data&&h(v.data.tests||[])}):(l.forEach(v=>v()),h(p.data||[]))}else l.forEach(n=>n());formBootstrapModal||(formBootstrapModal=new bootstrap.Modal(document.getElementById("formModal"))),formBootstrapModal.show()},saveForm(){const e=FORM_METADATA[currentModule];if(currentModule==="test"){const l=document.getElementById("form_Nama Test"),i=document.getElementById("form_ID Mapel"),n=document.getElementById("form_Kelas");if(l&&!String(l.value||"").trim()){const d=i&&i.selectedOptions&&i.selectedOptions[0],y=d&&i.value?String(d.dataset.label||d.textContent||"").trim():"",u=n?String(n.value||"").trim():"",f=[y,u].filter(Boolean).join(" - ");f&&(l.value=f)}}const t={};let a=!0;if(Object.keys(e.fields).forEach(l=>{const i=document.getElementById(`form_${l}`);if(!i)return;const n=e.fields[l];let d="";n.type==="checkbox-dynamic"?d=Array.from(i.querySelectorAll(".multi-check-option:checked")).map(u=>u.value.trim()).filter(Boolean).join(","):d=(i.value||"").trim();const y=currentModule==="teacher"&&!currentEditId&&l==="Password";(n.required||y)&&d===""?(a=!1,i.classList.add("is-invalid")):i.classList.remove("is-invalid"),n.type==="date"&&(d=DATE_UTIL.toSpreadsheet(d)),t[l]=d}),!a){UI.toast("Mohon lengkapi semua kolom wajib.");return}currentEditId&&(t[e.idKey]=currentEditId),UI.loading(!0);const s=l=>{UI.loading(!1),UI.toast(l.message),l.success&&(formBootstrapModal.hide(),UI.refreshActiveModule())};currentEditId?currentModule==="class"?API.updateClass(currentEditId,t,s):currentModule==="subject"?API.updateSubject(currentEditId,t,s):currentModule==="teacher"?API.updateTeacher(currentEditId,t,s):currentModule==="test"?API.updateTest(currentEditId,t,s):currentModule==="schedule"&&API.updateSchedule(currentEditId,t,s):currentModule==="class"?API.saveClass(t,s):currentModule==="subject"?API.saveSubject(t,s):currentModule==="teacher"?API.saveTeacher(t,s):currentModule==="test"?API.saveTest(t,s):currentModule==="schedule"&&API.saveSchedule(t,s)},openDeleteModal(e,t){currentModule=e,deleteTargetId=t,deleteBootstrapModal||(deleteBootstrapModal=new bootstrap.Modal(document.getElementById("deleteModal"))),deleteBootstrapModal.show()},confirmDelete(){if(!deleteTargetId)return;UI.loading(!0);const e=t=>{UI.loading(!1),UI.toast(t.message),t.success&&(deleteBootstrapModal.hide(),UI.refreshActiveModule())};currentModule==="class"?API.deleteClass(deleteTargetId,e):currentModule==="subject"?API.deleteSubject(deleteTargetId,e):currentModule==="teacher"?API.deleteTeacher(deleteTargetId,e):currentModule==="test"?API.deleteTest(deleteTargetId,e):currentModule==="schedule"&&API.deleteSchedule(deleteTargetId,e)},refreshActiveModule(){const e=document.getElementById("pageTitle").textContent;e==="Kelas"?UI.loadClasses():e==="Mata Pelajaran"?UI.loadSubjects():e==="Test"?UI.loadTests():e==="Jadwal"?UI.loadSchedules():e==="Guru"?UI.loadTeachers():e==="Pelanggaran"?UI.loadViolations():e==="Dashboard"&&UI.loadDashboard()}}),Object.assign(UI,{loadClasses(){UI.loading(!0),UI.setActiveMenu("menuClasses"),API.getClasses(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}let t=`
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
                        <tbody id="tbodyClasses">`;e.data.length?e.data.forEach(a=>{const s=["ACTIVE","AKTIF"].includes(String(a.Status).toUpperCase());t+=`<tr>
                        <td><code class="fw-bold text-dark">${UTIL.escapeHtml(a.ID)}</code></td>
                        <td>${UTIL.escapeHtml(a["Nama Kelas"])}</td>
                        <td><span class="badge-status ${s?"badge-status-active":"badge-status-inactive"}">
                            <i class="bi bi-${s?"check":"x"}-circle-fill"></i> ${s?"Aktif":"Nonaktif"}
                        </span></td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-outline-primary btnEditClass me-1" data-id="${UTIL.escapeHtml(a.ID)}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger btnDeleteClass" data-id="${UTIL.escapeHtml(a.ID)}"><i class="bi bi-trash"></i> Hapus</button>
                        </td></tr>`}):t+='<tr><td colspan="4" class="text-center py-4 text-secondary">Belum ada data kelas.</td></tr>',t+="</tbody></table></div>",document.getElementById("pageTitle").textContent="Kelas",document.getElementById("adminContent").innerHTML=t,UTIL.bindTableSearch("searchClasses","#tbodyClasses"),document.getElementById("btnCreateClass").onclick=()=>UI.openFormModal("class"),document.querySelectorAll(".btnEditClass").forEach(a=>{a.onclick=function(){UI.openFormModal("class",e.data.find(s=>String(s.ID)===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteClass").forEach(a=>{a.onclick=function(){UI.openDeleteModal("class",this.dataset.id)}})})}}),Object.assign(UI,{loadSubjects(){UI.loading(!0),UI.setActiveMenu("menuSubjects"),API.getSubjects(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}let t=`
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
                        <tbody id="tbodySubjects">`;e.data.length?e.data.forEach(l=>{const i=["ACTIVE","AKTIF"].includes(String(l.Status).toUpperCase());t+=`<tr>
                        <td><code class="fw-bold text-dark">${UTIL.escapeHtml(l.ID)}</code></td>
                        <td>${UTIL.escapeHtml(l["Nama Mapel"])}</td>
                        <td><span class="badge-status ${i?"badge-status-active":"badge-status-inactive"}">
                            <i class="bi bi-${i?"check":"x"}-circle-fill"></i> ${i?"Aktif":"Nonaktif"}
                        </span></td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-outline-primary btnEditSubject me-1" data-id="${UTIL.escapeHtml(l.ID)}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger btnDeleteSubject" data-id="${UTIL.escapeHtml(l.ID)}"><i class="bi bi-trash"></i> Hapus</button>
                        </td></tr>`}):t+='<tr><td colspan="4" class="text-center py-4 text-secondary">Belum ada data.</td></tr>',t+="</tbody></table></div>",document.getElementById("pageTitle").textContent="Mata Pelajaran",document.getElementById("adminContent").innerHTML=t,UTIL.bindTableSearch("searchSubjects","#tbodySubjects"),document.getElementById("btnCreateSubject").onclick=()=>UI.openFormModal("subject"),document.getElementById("btnSeedStandardSubjects").onclick=()=>{UI.loading(!0),API.seedStandardSubjects(l=>{UI.loading(!1),UI.toast(l.message),l.success&&UI.loadSubjects()})};const a=document.getElementById("btnMergeDuplicateSubjects");a&&(a.onclick=()=>{UI.showConfirm({title:"Gabungkan Mata Pelajaran Duplikat",message:"Mapel yang sama atau bersinonim (misalnya IPA dengan Ilmu Pengetahuan Alam, IPS dengan Ilmu Pengetahuan Sosial) akan digabungkan menjadi satu, dan seluruh Bank Soal/Guru terkait otomatis diperbarui.",confirmText:"Gabungkan Sekarang",confirmClass:"btn-warning text-dark"},()=>{UI.loading(!0),API.mergeDuplicateSubjects(l=>{UI.loading(!1),UI.toast(l&&l.message||"Selesai menggabungkan mapel."),l&&l.success&&UI.loadSubjects()})})});const s=document.getElementById("batchSubjectsCard");document.getElementById("btnBatchSubjects").onclick=()=>s.classList.toggle("d-none"),document.getElementById("btnCloseBatchSubjects").onclick=()=>s.classList.add("d-none"),document.getElementById("btnCancelBatchSubjects").onclick=()=>s.classList.add("d-none"),document.getElementById("btnSubmitBatchSubjects").onclick=()=>{const l=document.getElementById("txtBatchSubjects").value||"",i=[];if(l.split(/\r?\n/).forEach(n=>{const d=n.trim();if(!d)return;let y=d.split(/\t+|\s*\|\s*/).map(u=>u.trim()).filter(Boolean);if(y.length>=3&&/^\d+$/.test(y[0])&&(y=y.slice(1)),y.length<2){const u=d.match(/^(?:\d+\s+)?([A-Za-z0-9_-]+)\s+(.+)$/);u&&(y=[u[1],u[2]])}y.length>=2&&i.push({ID:y[0],"Nama Mapel":y.slice(1).join(" "),Status:"Aktif"})}),!i.length){UI.toast("Format belum terbaca. Gunakan format: KODE [Tab atau |] NAMA MAPEL per baris.");return}UI.loading(!0),API.saveBatchSubjects(i,n=>{UI.loading(!1),UI.toast(n.message),n.success&&UI.loadSubjects()})},document.querySelectorAll(".btnEditSubject").forEach(l=>{l.onclick=function(){UI.openFormModal("subject",e.data.find(i=>String(i.ID)===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteSubject").forEach(l=>{l.onclick=function(){UI.openDeleteModal("subject",this.dataset.id)}})})}}),Object.assign(UI,{loadTeachers(){UI.loading(!0),UI.setActiveMenu("menuTeachers"),API.getTeachers(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}let t=`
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
                        <tbody id="tbodyTeachers">`;e.data.length?e.data.forEach(a=>{const s=["ACTIVE","AKTIF"].includes(String(a.Status||"").toUpperCase()),l=i=>{const n=UTIL.splitValues(i);return n.length?n.map(d=>`<span class="badge bg-light text-dark border me-1 mb-1">${UTIL.escapeHtml(d)}</span>`).join(""):'<span class="text-muted">-</span>'};t+=`<tr>
                        <td><code class="fw-bold text-dark">${UTIL.escapeHtml(a["ID Guru"])}</code></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(a["Nama Guru"])}</td>
                        <td>${UTIL.escapeHtml(a.Username)}</td>
                        <td>${l(a["ID Mapel"])}</td>
                        <td>${l(a["ID Kelas"])}</td>
                        <td>${a["Gemini API Key"]?`<span class="badge bg-success-subtle text-success border border-success-subtle" title="${UTIL.escapeHtml(a["Gemini API Key Hash"]||"")}"><i class="bi bi-shield-lock-fill me-1"></i>Ter-hash</span>`:'<span class="badge bg-light text-secondary border">Belum diisi</span>'}</td>
                        <td><span class="badge-status ${s?"badge-status-active":"badge-status-inactive"}">
                            <i class="bi bi-${s?"check":"x"}-circle-fill"></i> ${s?"Aktif":"Nonaktif"}
                        </span></td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-outline-primary btnEditTeacher me-1" data-id="${UTIL.escapeHtml(a["ID Guru"])}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger btnDeleteTeacher" data-id="${UTIL.escapeHtml(a["ID Guru"])}"><i class="bi bi-trash"></i> Hapus</button>
                        </td>
                    </tr>`}):t+='<tr><td colspan="8" class="text-center py-4 text-secondary">Belum ada akun guru.</td></tr>',t+="</tbody></table></div>",document.getElementById("pageTitle").textContent="Guru",document.getElementById("adminContent").innerHTML=t,UTIL.bindTableSearch("searchTeachers","#tbodyTeachers"),document.getElementById("btnCreateTeacher").onclick=()=>UI.openFormModal("teacher"),document.querySelectorAll(".btnEditTeacher").forEach(a=>{a.onclick=function(){UI.openFormModal("teacher",e.data.find(s=>String(s["ID Guru"])===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteTeacher").forEach(a=>{a.onclick=function(){UI.openDeleteModal("teacher",this.dataset.id)}})})}}),Object.assign(UI,{bindMaterialRefAutocomplete(e){const t=document.getElementById(e.inputId),a=e.detailId?document.getElementById(e.detailId):null,s=e.testInputId?document.getElementById(e.testInputId):null,l=e.testSelectId?document.getElementById(e.testSelectId):null,i=e.btnId?document.getElementById(e.btnId):null,n=document.getElementById(e.dropdownId);if(!t||!n)return;let d=null,y=0,u="both";const f=()=>{const b=s?s.value.trim():"",m=l?l.value.trim():"";return b||m||""},k=()=>{n.classList.add("d-none")},r=b=>{const m=t.value.trim(),S=t.dataset.autoFilled==="1"?"":m,o=f();if(!b&&S.length<2){k();return}const h=++y;n.innerHTML='<div class="list-group-item small text-secondary py-2"><span class="spinner-border spinner-border-sm me-2"></span>Mencari materi di Google Doc sesuai Bank Soal...</div>',n.classList.remove("d-none"),(e.isTeacher?API.teacherSearchMaterialReferences:API.searchMaterialReferences)(S,o,u,c=>{if(h!==y)return;if(!c||!c.success){n.innerHTML=`<div class="list-group-item small text-danger py-2">${UTIL.escapeHtml(c&&c.message||"Gagal membaca referensi.")}</div>`;return}const w=c.data||{};if(!w.configured){n.innerHTML=`<div class="list-group-item small text-warning-emphasis bg-warning-subtle py-2">
                        <i class="bi bi-info-circle me-1"></i>Link Referensi Materi belum diatur. Isi di menu <strong>Admin \u2192 Pengaturan</strong>.
                    </div>`;return}const v=w.context||{},x=[v.subjectName,v.className||v.kelas].filter(Boolean).join(" \u2022 "),B=`
                    <div class="list-group-item bg-primary-subtle text-primary-emphasis py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <span class="small fw-bold"><i class="bi bi-funnel-fill me-1"></i>${x?"Acuan: "+UTIL.escapeHtml(x):"Referensi Google Doc"}</span>
                        <select class="form-select form-select-sm ref-filter-mode-select" style="width:auto; font-size:11px; padding:2px 24px 2px 8px;">
                            <option value="both" ${u==="both"?"selected":""}>Mapel &amp; Kelas</option>
                            <option value="mapel" ${u==="mapel"?"selected":""}>Berdasarkan Mapel</option>
                            <option value="kelas" ${u==="kelas"?"selected":""}>Berdasarkan Kelas</option>
                            <option value="all" ${u==="all"?"selected":""}>Semua Materi</option>
                        </select>
                    </div>`,C=()=>{const $=n.querySelector(".ref-filter-mode-select");$&&($.onclick=T=>T.stopPropagation(),$.onchange=T=>{T.stopPropagation(),u=$.value||"both",r(!0)})},I=w.items||[];if(!I.length){n.innerHTML=B+'<div class="list-group-item small text-secondary py-2">Tidak ditemukan judul materi untuk filter ini. Coba ganti pilihan ke <strong>Berdasarkan Mapel</strong> / <strong>Berdasarkan Kelas</strong> / <strong>Semua Materi</strong>.</div>',C();return}n.innerHTML=B+I.map(($,T)=>{const M=$.contextPath||$.sourceName||"";return`
                    <button type="button" class="list-group-item list-group-item-action py-2 text-start mat-ref-item" data-idx="${T}">
                        ${M?`<div class="mb-1"><span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(M)}</span></div>`:""}
                        <div class="fw-bold small text-dark">${UTIL.escapeHtml($.title||"")}</div>
                        ${$.snippet?`<div class="text-secondary mt-1" style="font-size:11px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${UTIL.escapeHtml($.snippet)}</div>`:""}
                    </button>`}).join(""),C(),n.querySelectorAll(".mat-ref-item").forEach($=>{$.onclick=()=>{const T=I[Number($.dataset.idx)];T&&(t.value=T.title||"",t.dataset.autoFilled="0",a&&T.snippet&&!a.value.trim()&&(a.value=T.snippet),k(),UI.toast("Judul materi dipilih dari Google Doc referensi."))}})})};t.addEventListener("input",()=>{t.dataset.autoFilled="0",clearTimeout(d),d=setTimeout(()=>r(!1),450)}),t.addEventListener("focus",()=>{f()&&(!t.value.trim()||t.dataset.autoFilled==="1")&&r(!0)}),i&&(i.onclick=()=>r(!0)),document.addEventListener("click",b=>{!n.contains(b.target)&&b.target!==t&&b.target!==i&&k()})},populateAiTestDropdown(e,t,a,s=null){const l=document.getElementById(e),i=document.getElementById(t),n=document.getElementById(a);l&&API.getSubjects(d=>{const y=d&&d.success&&Array.isArray(d.data)?d.data:[];API.getTests(u=>{if(!u||!u.success||!Array.isArray(u.data)){l.innerHTML='<option value="">Gagal memuat daftar Test</option>';return}const f=u.data;l.innerHTML='<option value="">-- Pilih Bank Soal / Test (Opsional) --</option>'+f.map(r=>{const b=y.find(S=>String(S.ID)===String(r["ID Mapel"])),m=b?b["Nama Mapel"]:r["ID Mapel"]||"",g=`${r["ID Test"]} \u2014 ${r["Nama Test"]}${m?" ("+m+")":""}${r.Kelas?" \u2022 "+r.Kelas:""}${r.Paket?" \u2022 "+r.Paket:""}`;return`<option value="${UTIL.escapeHtml(r["ID Test"])}">${UTIL.escapeHtml(g)}</option>`}).join("");const k=r=>{const b=f.find(m=>String(m["ID Test"])===String(r));if(b&&(i&&(i.value=b["ID Test"]),n)){const m=y.find(o=>String(o.ID)===String(b["ID Mapel"])),g=m?m["Nama Mapel"]:"",S=[b["Nama Test"],g,b.Kelas,b.Paket].filter(Boolean).join(" - ");(!n.value.trim()||n.dataset.autoFilled==="1")&&(n.value=S,n.dataset.autoFilled="1")}};l.onchange=()=>k(l.value),s&&s["ID Test"]&&(l.value=s["ID Test"],k(s["ID Test"]))})})},openAIModalForTest(e){const t=document.getElementById("aiTestId"),a=document.getElementById("aiMateri"),s=document.getElementById("aiDetailTeks"),l=document.getElementById("aiResult");l&&(l.innerHTML=""),t&&(t.value=e&&e["ID Test"]||""),a&&(a.value="",a.dataset.autoFilled="1"),s&&(s.value=""),UI.populateAiTestDropdown("aiTestSelect","aiTestId","aiMateri",e),bootstrap.Modal.getOrCreateInstance(document.getElementById("aiModal")).show()},loadTests(){UI.loading(!0),UI.setActiveMenu("menuTests"),API.getTestsBundle(e=>{if(UI.loading(!1),!e||!e.success){UI.toast(e&&e.message||"Gagal memuat data Test");return}const t={success:!0,data:e.data.subjects||[]},a={success:!0,data:e.data.tests||[]};(()=>{const s=(a.data||[]).map((m,g)=>Object.assign({},m,{_origIdx:g})),l=m=>{const g=t.data.find(S=>String(S.ID)===String(m["ID Mapel"]));return String(g?g["Nama Mapel"]||m["ID Mapel"]||"":m["ID Mapel"]||"")};let i=`
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div>
                            <h4 class="m-0 fw-bold">Bank Soal / Test Ujian</h4>
                            <div class="text-secondary small">Buat paket soal berdasarkan Mapel, Kelas, dan Paket tanpa perlu jadwal dulu \u2014 jadwalkan bersama kapan saja nanti di menu Jadwal.</div>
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
                    <div id="testsPaginationWrap" class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2"></div>`;document.getElementById("pageTitle").textContent="Test",document.getElementById("adminContent").innerHTML=i;const n=10;let d=1;const y=()=>{document.querySelectorAll(".btnOpenAIForTest").forEach(m=>{m.onclick=function(){const g=a.data.find(S=>String(S["ID Test"])===String(this.dataset.id));UI.openAIModalForTest(g||{"ID Test":this.dataset.id})}}),document.querySelectorAll(".btnScheduleTest").forEach(m=>{m.onclick=function(){UI.openBatchScheduleModal(this.dataset.id)}}),document.querySelectorAll(".btnReviewQuestions").forEach(m=>{m.onclick=function(){UI.loadQuestionsReview(this.dataset.id,this.dataset.name)}}),document.querySelectorAll(".btnGenerateForm").forEach(m=>{m.onclick=function(){const g=this.dataset.id,S=this.dataset.name;UI.showConfirm({title:"Buat Google Form Kuis",message:`Buat Google Form Kuis untuk "${S}"?

Pastikan soal sudah diperiksa/direview di sheet SOAL dengan ID Test = "${g}".`,confirmText:"Buat Form Sekarang",confirmClass:"btn-success"},()=>{UI.loading(!0),API.generateForm(g,o=>{UI.loading(!1),UI.toast(o.message),o.success&&UI.loadTests()})})}}),document.querySelectorAll(".btnViewScores").forEach(m=>{m.onclick=function(){UI.loadScores(this.dataset.id,this.dataset.name)}}),document.querySelectorAll(".btnViewDocs").forEach(m=>{m.onclick=function(){UI.openExamDocsModal(this.dataset.id,this.dataset.name)}}),document.querySelectorAll(".btnEditTest").forEach(m=>{m.onclick=function(){UI.openFormModal("test",a.data.find(g=>String(g["ID Test"])===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteTest").forEach(m=>{m.onclick=function(){UI.openDeleteModal("test",this.dataset.id)}})},u=()=>{const m=document.getElementById("tbodyTests"),g=document.getElementById("testsPaginationWrap");if(!m)return;const S=(document.getElementById("searchTests")?.value||"").trim().toLowerCase(),o=document.getElementById("sortTestsBy")?.value||"newest";let h=s.filter(x=>S?[x["ID Test"],x["Nama Test"],l(x),x.Kelas,x.Paket,x.Status].join(" ").toLowerCase().indexOf(S)!==-1:!0);h=h.slice().sort((x,B)=>{if(o==="newest")return B._origIdx-x._origIdx;if(o==="oldest")return x._origIdx-B._origIdx;if(o==="no_link"){const C=!!String(x["Link Google Form"]||"").trim(),I=!!String(B["Link Google Form"]||"").trim();return C!==I?C?1:-1:B._origIdx-x._origIdx}if(o==="name_asc")return String(x["Nama Test"]||"").localeCompare(String(B["Nama Test"]||""),"id",{numeric:!0});if(o==="class_asc"){const C=String(x.Kelas||"").localeCompare(String(B.Kelas||""),"id",{numeric:!0});return C!==0?C:B._origIdx-x._origIdx}if(o==="subject_asc"){const C=l(x).localeCompare(l(B),"id",{numeric:!0});return C!==0?C:B._origIdx-x._origIdx}return B._origIdx-x._origIdx});const p=h.length,c=Math.max(1,Math.ceil(p/n));d>c&&(d=c),d<1&&(d=1);const w=(d-1)*n,v=h.slice(w,w+n);if(v.length?m.innerHTML=v.map(x=>{const B=t.data.find(E=>String(E.ID)===String(x["ID Mapel"])),C=B?UTIL.escapeHtml(B["Nama Mapel"]):`<span class="text-muted">${UTIL.escapeHtml(x["ID Mapel"])}</span>`,I=x.Kelas?`<span class="badge bg-primary-subtle text-primary border border-primary-subtle">${UTIL.escapeHtml(x.Kelas)}</span>`:'<span class="text-muted small">-</span>',$=x.Paket?`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(x.Paket)}</span>`:'<span class="badge bg-light text-secondary border">Paket Utama</span>',T=!x.Status||["AKTIF","ACTIVE"].includes(String(x.Status).toUpperCase()),M=!!x["Link Google Form"];return`<tr>
                                <td><code class="fw-bold text-dark">${UTIL.escapeHtml(x["ID Test"])}</code></td>
                                <td>
                                    <div class="fw-bold">${UTIL.escapeHtml(x["Nama Test"])}</div>
                                    ${M?`<small><a href="${UTIL.escapeHtml(x["Link Google Form"])}" target="_blank" class="text-primary text-decoration-none"><i class="bi bi-link-45deg"></i> Link Master Form</a></small>`:'<small class="text-muted">Belum ada form</small>'}
                                </td>
                                <td>${C}</td>
                                <td>${I}</td>
                                <td>${$}</td>
                                <td>${UTIL.escapeHtml(x.Durasi||"-")} Menit</td>
                                <td><span class="badge-status ${T?"badge-status-active":"badge-status-inactive"}">
                                    <i class="bi bi-${T?"check":"x"}-circle-fill"></i> ${T?"Aktif":"Nonaktif"}
                                </span></td>
                                <td class="text-center">
                                    <div class="d-flex flex-wrap justify-content-center gap-1">
                                        <button class="btn btn-sm btn-primary btnOpenAIForTest" data-id="${UTIL.escapeHtml(x["ID Test"])}" title="Buat Soal dengan AI Gemini">
                                            <i class="bi bi-stars"></i> AI Soal
                                        </button>
                                        <button class="btn btn-sm btn-warning text-dark btnReviewQuestions" data-id="${UTIL.escapeHtml(x["ID Test"])}" data-name="${UTIL.escapeHtml(x["Nama Test"])}" title="Review & Edit Soal Ujian">
                                            <i class="bi bi-eye-fill"></i> Review
                                        </button>
                                        <button class="btn btn-sm ${M?"btn-outline-success":"btn-success"} btnGenerateForm" data-id="${UTIL.escapeHtml(x["ID Test"])}" data-name="${UTIL.escapeHtml(x["Nama Test"])}" title="${M?"Perbarui isi Google Form yang sudah ada dengan soal terbaru (link tetap sama) & perbarui 5 Dokumen":"Finalisasi: Buat Google Form & 5 Dokumen di Folder Spreadsheet"}">
                                            <i class="bi bi-${M?"arrow-repeat":"magic"}"></i> ${M?"Update Form":"Form"}
                                        </button>
                                        <button class="btn btn-sm btn-secondary btnViewDocs" data-id="${UTIL.escapeHtml(x["ID Test"])}" data-name="${UTIL.escapeHtml(x["Nama Test"])}" title="Buka 5 Dokumen Perangkat Ujian">
                                            <i class="bi bi-file-earmark-text-fill"></i> Dokumen
                                        </button>
                                        <button class="btn btn-sm btn-outline-success btnScheduleTest" data-id="${UTIL.escapeHtml(x["ID Test"])}" title="Jadwalkan Ujian Ini Bersama Beberapa Kelas">
                                            <i class="bi bi-calendar-plus"></i> Jadwal
                                        </button>
                                        <button class="btn btn-sm btn-info text-white btnViewScores" data-id="${UTIL.escapeHtml(x["ID Test"])}" data-name="${UTIL.escapeHtml(x["Nama Test"])}" title="Lihat Nilai Siswa">
                                            <i class="bi bi-bar-chart-fill"></i> Nilai
                                        </button>
                                        <button class="btn btn-sm btn-outline-primary btnEditTest" data-id="${UTIL.escapeHtml(x["ID Test"])}" title="Edit Identitas Test"><i class="bi bi-pencil-square"></i></button>
                                        <button class="btn btn-sm btn-outline-danger btnDeleteTest" data-id="${UTIL.escapeHtml(x["ID Test"])}" title="Hapus Test"><i class="bi bi-trash"></i></button>
                                    </div>
                                </td></tr>`}).join(""):m.innerHTML=`<tr><td colspan="8" class="text-center py-4 text-secondary">${s.length?"Tidak ada Bank Soal yang sesuai pencarian.":"Belum ada data Bank Soal / Test."}</td></tr>`,g)if(p===0)g.innerHTML="";else{const x=w+1,B=Math.min(w+v.length,p);let C="";for(let I=1;I<=c;I++){if(c>7&&I>2&&I<c-1&&Math.abs(I-d)>1){(I===3||I===c-2)&&(C+='<li class="page-item disabled"><span class="page-link">...</span></li>');continue}C+=`<li class="page-item ${I===d?"active":""}"><button type="button" class="page-link btnTestPage" data-page="${I}">${I}</button></li>`}g.innerHTML=`
                                <div class="small text-secondary">Menampilkan <strong>${x}-${B}</strong> dari <strong>${p}</strong> Bank Soal</div>
                                ${c>1?`
                                <nav aria-label="Halaman Bank Soal">
                                    <ul class="pagination pagination-sm mb-0">
                                        <li class="page-item ${d<=1?"disabled":""}"><button type="button" class="page-link btnTestPage" data-page="${d-1}">&laquo; Prev</button></li>
                                        ${C}
                                        <li class="page-item ${d>=c?"disabled":""}"><button type="button" class="page-link btnTestPage" data-page="${d+1}">Next &raquo;</button></li>
                                    </ul>
                                </nav>`:""}`,g.querySelectorAll(".btnTestPage").forEach(I=>{I.onclick=function(){const $=parseInt(this.dataset.page,10);$>=1&&$<=c&&$!==d&&(d=$,u())}})}y()};u();const f=document.getElementById("searchTests");f&&f.addEventListener("input",()=>{d=1,u()});const k=document.getElementById("sortTestsBy");k&&k.addEventListener("change",()=>{d=1,u()}),document.getElementById("btnCreateTest").onclick=()=>UI.openFormModal("test");const r=document.getElementById("btnCleanupDuplicateForms");r&&(r.onclick=()=>{UI.showConfirm({title:"Bersihkan Duplikat Form & Data Tak Terpakai",message:"Sistem akan memindai folder Arsip Ujian Portal di Drive untuk menghapus Google Form duplikat (menyisakan 1 yang aktif), serta menghapus soal & sheet respon yang Bank Soal-nya sudah dihapus.",confirmText:"Bersihkan Sekarang",variant:"danger"},()=>{UI.loading(!0),API.cleanupUnusedQuestions(m=>{UI.loading(!1),UI.toast(m&&m.message||"Pembersihan selesai."),m&&m.success&&UI.loadTests()})})});const b=document.getElementById("btnConvertAllFormsQuiz");b&&(b.onclick=()=>{UI.showConfirm({title:"Aktifkan Mode Quiz Semua Google Form",message:"Semua Google Form yang sudah dibuat akan langsung diubah menjadi Mode Quiz beserta poin soalnya tanpa mengubah link ujian yang sudah ada.",confirmText:"Aktifkan Mode Quiz",confirmClass:"btn-warning text-dark"},()=>{UI.loading(!0),API.convertAllFormsToQuiz(m=>{UI.loading(!1),UI.toast(m&&m.message||"Selesai mengaktifkan Mode Quiz.")})})}),document.getElementById("btnGoBatchSchedule").onclick=()=>UI.openBatchScheduleModal(),document.getElementById("btnInitTemplate").onclick=()=>{UI.showConfirm({title:"Buat Template Sheet SOAL",message:"Buat sheet template soal SOAL di Spreadsheet Anda?",confirmText:"Buat Template"},()=>{UI.loading(!0),API.initTemplate(m=>{UI.loading(!1),UI.toast(m.message)})})}})()})},openEditQuestionModal(e,t,a,s={}){const l=!!(s&&s.isTeacher);document.getElementById("editQ_rowIndex").value=e.rowIndex,document.getElementById("editQ_testId").value=t,document.getElementById("editQ_testName").value=a,document.getElementById("editQ_pertanyaan").value=e.pertanyaan||"",document.getElementById("editQ_tipe").value=e.tipe||"Pilihan Ganda",document.getElementById("editQ_gambar").value=e.gambar||"",document.getElementById("editQ_kunci").value=e.kunci||"",document.getElementById("editQ_poin").value=e.poin||10,document.getElementById("editQ_opsiA").value=e.opsiA||"",document.getElementById("editQ_opsiB").value=e.opsiB||"",document.getElementById("editQ_opsiC").value=e.opsiC||"",document.getElementById("editQ_opsiD").value=e.opsiD||"",document.getElementById("editQ_opsiE").value=e.opsiE||"",document.getElementById("editQ_indikator").value=e.indikator||"",document.getElementById("editQ_level").value=e.levelKognitif||"L2";const i=document.getElementById("editQ_file");i&&(i.value="");const n=document.getElementById("editQ_tipe"),d=document.getElementById("editQ_optionsWrapper"),y=()=>{if(!d||!n)return;const g=String(n.value||"").toLowerCase()==="esai";d.classList.toggle("d-none",g)};n&&(n.onchange=y),y();const u=document.getElementById("editQ_imgPreviewContainer"),f=document.getElementById("editQ_imgPreview");e.gambar?(f.src=UI.normalizeLogoUrl(e.gambar)||e.gambar,u.classList.remove("d-none")):(u.classList.add("d-none"),f.src=""),document.getElementById("btnPreviewEditQImg").onclick=()=>{const g=document.getElementById("editQ_gambar").value.trim();if(!g){u.classList.add("d-none"),f.src="",UI.toast("Masukkan URL gambar terlebih dahulu.");return}f.src=UI.normalizeLogoUrl(g)||g,u.classList.remove("d-none")},document.getElementById("btnClearEditQImg").onclick=()=>{document.getElementById("editQ_gambar").value="";const g=document.getElementById("editQ_file");g&&(g.value=""),u.classList.add("d-none"),f.src=""};const k=document.getElementById("btnUploadEditQImg");k&&(k.onclick=()=>{const g=document.getElementById("editQ_file"),S=g&&g.files&&g.files[0];if(!S){UI.toast("Pilih file gambar PNG/JPG/WEBP terlebih dahulu.");return}if(S.size>4*1024*1024){UI.toast("Ukuran gambar maksimal 4 MB.");return}const o=document.getElementById("editQ_rowIndex").value,h=new FileReader;h.onload=()=>{UI.loading(!0),(l?API.teacherUploadQuestionImage:API.uploadQuestionImage)(t,o,{fileName:S.name,mimeType:S.type||"image/png",dataUrl:String(h.result||"")},c=>{UI.loading(!1),UI.toast(c.message),c.success&&c.data&&c.data.url&&(document.getElementById("editQ_gambar").value=c.data.url,f.src=c.data.previewUrl||UI.normalizeLogoUrl(c.data.url)||c.data.url,u.classList.remove("d-none"))})},h.onerror=()=>UI.toast("Gagal membaca file gambar."),h.readAsDataURL(S)});const r=document.getElementById("btnGenEditQImg");r&&(r.onclick=()=>{const g=document.getElementById("editQ_pertanyaan").value.trim();if(!g){UI.toast("Isi Teks Pertanyaan terlebih dahulu agar AI bisa membuat gambar yang sesuai.");return}const S=document.getElementById("editQ_rowIndex").value;UI.loading(!0),(l?API.teacherGenerateQuestionImage:API.generateQuestionImage)(t,S,g,h=>{if(!h.success){UI.loading(!1),UI.toast(h.message);return}const p=h.data||{};if(p.mode==="SVG_PENDING"&&p.svgCode){UTIL.saveSvgQuestionImage(p,l,c=>{UI.loading(!1),c&&c.success&&c.data&&c.data.url?(document.getElementById("editQ_gambar").value=c.data.url,f.src=c.data.previewUrl||UI.normalizeLogoUrl(c.data.url)||c.data.url,u.classList.remove("d-none"),UI.toast("Gambar AI berhasil dibuat & disimpan ke folder Gambar Soal!")):UI.toast(c&&c.message||"Gagal menyimpan gambar ke Drive.")});return}UI.loading(!1),p.url&&(document.getElementById("editQ_gambar").value=p.url,f.src=p.previewUrl||UI.normalizeLogoUrl(p.url)||p.url,u.classList.remove("d-none")),UI.toast(h.message)})}),document.getElementById("btnSaveEditQuestion").onclick=()=>{const g=document.getElementById("editQ_rowIndex").value,S={Pertanyaan:document.getElementById("editQ_pertanyaan").value.trim(),Tipe:document.getElementById("editQ_tipe").value,Gambar:document.getElementById("editQ_gambar").value.trim(),"Kunci Jawaban":document.getElementById("editQ_kunci").value.trim(),Poin:Number(document.getElementById("editQ_poin").value)||10,"Opsi A":document.getElementById("editQ_opsiA").value.trim(),"Opsi B":document.getElementById("editQ_opsiB").value.trim(),"Opsi C":document.getElementById("editQ_opsiC").value.trim(),"Opsi D":document.getElementById("editQ_opsiD").value.trim(),"Opsi E":document.getElementById("editQ_opsiE").value.trim(),Indikator:document.getElementById("editQ_indikator").value.trim(),"Level Kognitif":document.getElementById("editQ_level").value};if(!S.Pertanyaan){UI.toast("Pertanyaan tidak boleh kosong.");return}UI.loading(!0);const o=h=>{if(UI.loading(!1),UI.toast(h.message),h.success){const p=document.getElementById("editQuestionModal"),c=bootstrap.Modal.getInstance(p);c&&c.hide(),l?UI.loadTeacherQuestionsPreview(t,a):UI.loadQuestionsReview(t,a)}};l?API.teacherUpdateQuestion(t,g,S,o):API.updateQuestion(g,S,o)};const b=document.getElementById("editQuestionModal");bootstrap.Modal.getOrCreateInstance(b).show(),UI._elevateStackedBackdrop(b)},openExamDocsModal(e,t){document.getElementById("examDocsModalTitle").textContent="Dokumen Perangkat Ujian: "+(t||e),document.getElementById("examDocsModalSubTitle").textContent="ID Test: "+e+" \u2022 Kisi-Kisi, Naskah Soal, Kunci, Penskoran, dan Rubrik Penilaian";const a=document.getElementById("examDocsModalBody");a.innerHTML=`
            <div class="text-center py-5">
                <div class="spinner-border text-success"></div>
                <div class="mt-2 text-secondary">Memeriksa dokumen perangkat ujian di Google Drive...</div>
            </div>`;const s=document.getElementById("examDocsModal");bootstrap.Modal.getOrCreateInstance(s).show(),UI._elevateStackedBackdrop(s);const i=d=>{if(!d||!d.hasDocuments){a.innerHTML=`
                    <div class="text-center py-4">
                        <i class="bi bi-file-earmark-plus text-success" style="font-size: 3rem;"></i>
                        <h5 class="fw-bold mt-2">Belum Ada Dokumen Terbentuk</h5>
                        <p class="text-muted small">Klik tombol di bawah ini untuk membuat otomatis 5 Dokumen Administrasi Ujian ke Google Drive.</p>
                        <button class="btn btn-success fw-bold px-4 py-2" id="btnCreateDocsNow">
                            <i class="bi bi-magic me-1"></i> Buat 5 Dokumen Sekarang
                        </button>
                    </div>`,document.getElementById("btnCreateDocsNow").onclick=()=>n();return}a.innerHTML=`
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
                            <strong>Arsip Kelas &amp; Perangkat: ${UTIL.escapeHtml(d.testName||t)}</strong>
                            <div class="small text-muted mt-1">Tersimpan di folder yang sama dengan Spreadsheet: <code>Arsip Ujian Portal / Kelas / Google Form &amp; Dokumen Ujian</code></div>
                        </div>
                        <div class="d-flex flex-wrap gap-2">
                            ${d.classFolderUrl?`<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.classFolderUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-primary"><i class="bi bi-folder2-open me-1"></i> Folder Kelas</a>`:""}
                            ${d.formsFolderUrl?`<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.formsFolderUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-success"><i class="bi bi-ui-checks me-1"></i> Folder Google Form</a>`:""}
                            ${d.imagesFolderUrl?`<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.imagesFolderUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-warning text-dark"><i class="bi bi-images me-1"></i> Folder Gambar Soal</a>`:""}
                            <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.folderUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-primary">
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
                        <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.masterDocUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-success fw-bold">
                            <i class="bi bi-file-earmark-text me-1"></i> Buka Master Doc
                        </a>
                    </div>
                </div>

                <div class="list-group shadow-sm">
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.kisiKisiUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-grid-3x3-gap-fill text-primary fs-5 me-2 align-middle"></i>
                            <strong>1. Kisi-Kisi Soal Ujian (Matrix Capaian &amp; Indikator)</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.soalUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-file-earmark-font-fill text-indigo fs-5 me-2 align-middle" style="color: #6366f1;"></i>
                            <strong>2. Lembar Naskah Soal Siap Cetak (Berkop Sekolah)</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.kunciUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-key-fill text-success fs-5 me-2 align-middle"></i>
                            <strong>3. Kunci Jawaban Lengkap</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.penskoranUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-calculator-fill text-warning fs-5 me-2 align-middle"></i>
                            <strong>4. Pedoman Penskoran &amp; Standar Konversi Nilai</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                    <a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(d.rubrikUrl))}" target="_blank" rel="noopener" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center p-3">
                        <div>
                            <i class="bi bi-card-checklist text-info fs-5 me-2 align-middle"></i>
                            <strong>5. Rubrik Penilaian Asesmen (Esai &amp; Soal Kompleks)</strong>
                        </div>
                        <span class="badge bg-light text-primary border"><i class="bi bi-box-arrow-up-right"></i> Buka</span>
                    </a>
                </div>`},n=()=>{UI.loading(!0),API.generateExamDocuments(e,d=>{UI.loading(!1),UI.toast(d.message),d.success&&d.data&&(d.data.hasDocuments=!0,i(d.data))})};document.getElementById("btnRegenerateDocs").onclick=()=>{UI.showConfirm({title:"Buat Ulang Dokumen Ujian",message:"Buat ulang seluruh 5 dokumen ujian ke Google Drive berdasarkan data soal terbaru saat ini?",confirmText:"Buat Ulang Dokumen"},()=>{n()})},API.getTestDocuments(e,d=>{if(!d.success){a.innerHTML=`<div class="alert alert-danger">${UTIL.escapeHtml(d.message)}</div>`;return}i(d.data)})},loadQuestionsReview(e,t){document.getElementById("reviewModalTitle").innerHTML=`<i class="bi bi-eye-fill text-warning me-2"></i>Review & Edit Soal Ujian: ${UTIL.escapeHtml(t||e)}`,document.getElementById("reviewModalSubTitle").textContent=`ID Test: ${e} \u2022 Periksa, regenerate per nomor, atau hapus soal di bawah ini sebelum membuat Google Form`,document.getElementById("reviewModalBody").innerHTML=`
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat daftar soal...</div>
            </div>`;const a=document.getElementById("reviewModal");bootstrap.Modal.getOrCreateInstance(a).show(),API.getQuestions(e,l=>{if(!l.success){document.getElementById("reviewModalBody").innerHTML=`<div class="alert alert-danger">${UTIL.escapeHtml(l.message)}</div>`;return}const i=l.data;if(!i||i.length===0){document.getElementById("reviewModalBody").innerHTML=`
                    <div class="alert alert-warning text-center py-4 mb-0">
                        <i class="bi bi-exclamation-circle fs-2 d-block mb-2"></i>
                        Belum ada soal untuk Test ID <strong>"${UTIL.escapeHtml(e)}"</strong> di sheet SOAL.<br>
                        Silakan buat soal terlebih dahulu lewat menu <strong>AI Generator</strong>.
                    </div>`;return}const n=i.some(r=>["MENJODOHKAN","ESAI","ESSAY"].includes(String(r.tipe||"").toUpperCase())),d=i.filter(r=>{if(String(r.gambar||"").trim())return!1;const b=String(r.pertanyaan||"");return/\b(gambar|ilustrasi|diagram|grafik|kurva|peta|denah|bagan|skema|foto|poster|infografis|kartun|komik|rambu|simbol|struktur|anatomi|rangkaian|siklus|bangun datar|bangun ruang|segitiga|lingkaran|kubus|balok|picture|image|photo|illustration|chart|graph|map|figure|notice|sign|caption|look at|observe|study|perhatikan|amati)\b/i.test(b)});let y=`
                ${n?'<div class="alert alert-info small py-2 mb-3"><i class="bi bi-info-circle-fill me-1"></i><strong>Catatan Penilaian:</strong> Soal tipe <em>Menjodohkan</em> / <em>Esai</em> pada Google Form perlu dikoreksi manual oleh guru (kecuali siswa mengerjakan lewat Mode Alternatif Portal GAS yang menilai Menjodohkan secara otomatis).</div>':""}
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 p-3 bg-light rounded-3 border">
                    <div>
                        <span class="fw-bold text-dark me-2 fs-6"><i class="bi bi-list-check text-primary"></i> Total ${i.length} Butir Soal</span>
                        <span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-check-all"></i> Siap Dibuat Dokumen &amp; Form</span>
                    </div>
                    <div class="d-flex flex-wrap gap-2 align-items-center">
                        <input type="search" id="searchReviewQ" class="form-control form-control-sm" style="width:200px;" placeholder="Cari soal / tipe...">
                        ${d.length?`<button type="button" class="btn btn-sm btn-primary fw-semibold" id="btnAdminAutoFillImgs"><i class="bi bi-images me-1"></i> Lengkapi ${d.length} Gambar Hilang</button>`:""}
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
                        </tr></thead><tbody id="tbodyReviewQ">`;i.forEach((r,b)=>{let m="";["Pilihan Ganda","Pilihan Ganda Kompleks"].includes(r.tipe)?m=`<div class="mt-1 small text-secondary"><strong>Opsi:</strong> A: ${UTIL.escapeHtml(r.opsiA||"-")} | B: ${UTIL.escapeHtml(r.opsiB||"-")} | C: ${UTIL.escapeHtml(r.opsiC||"-")} | D: ${UTIL.escapeHtml(r.opsiD||"-")}</div>`:r.tipe==="Menjodohkan"&&(m=`<div class="mt-1 small text-secondary"><strong>Format Kisi:</strong> ${UTIL.escapeHtml(r.pertanyaan.split("|").slice(1).join(" | "))}</div>`);const g=r.gambar?`<div class="mt-2"><img src="${UTIL.escapeHtml(r.gambar)}" alt="Gambar Soal" style="max-height:70px; max-width:140px; object-fit:contain; border-radius:6px; border:1px solid #cbd5e1;" onerror="this.style.display='none'"> <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle ms-1"><i class="bi bi-image"></i> Ada Gambar</span></div>`:"",S=r.indikator||r.levelKognitif?`<div class="mt-1 small text-muted">${r.levelKognitif?`<span class="badge bg-light text-dark border me-1">${UTIL.escapeHtml(r.levelKognitif)}</span>`:""}${r.indikator?UTIL.escapeHtml(r.indikator):""}</div>`:"";y+=`<tr>
                    <td class="fw-bold text-center">${b+1}</td>
                    <td>
                        <div class="fw-semibold text-dark">${UTIL.escapeHtml(r.pertanyaan.split("|")[0])}</div>
                        ${g}
                        ${m}
                        ${S}
                    </td>
                    <td><span class="badge bg-secondary">${UTIL.escapeHtml(r.tipe)}</span></td>
                    <td><code class="fw-bold text-success fs-6">${UTIL.escapeHtml(r.kunci)}</code></td>
                    <td><span class="badge bg-light text-dark border">${r.poin}</span></td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-warning text-dark btnEditQ" data-row="${r.rowIndex}" title="Edit Soal & Insert / Ubah Gambar">
                                <i class="bi bi-pencil-square"></i> Edit / Gambar
                            </button>
                            <button class="btn btn-outline-primary btnRegenQ" data-row="${r.rowIndex}" data-type="${UTIL.escapeHtml(r.tipe)}" data-level="${UTIL.escapeHtml(r.levelKognitif||"Campuran")}" title="Regenerate / Ganti Soal Ini dengan AI Baru">
                                <i class="bi bi-arrow-clockwise"></i> Ganti
                            </button>
                            <button class="btn btn-outline-danger btnDelQ" data-row="${r.rowIndex}" title="Hapus Soal Ini">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>`}),y+=`</tbody></table></div>
                <div class="mt-4 pt-3 border-top d-flex flex-wrap gap-2 justify-content-between align-items-center">
                    <div class="small text-muted"><i class="bi bi-shield-check text-success me-1"></i>Jika semua soal di atas sudah FIX dan sesuai, klik tombol hijau di sebelah kanan.</div>
                    <button type="button" id="btnGenerateFormFromReview" class="btn btn-success btn-lg fw-bold px-4 shadow-sm">
                        <i class="bi bi-magic me-2"></i>SOAL SUDAH FIX! BUAT GOOGLE FORM SEKARANG
                    </button>
                </div>`,document.getElementById("reviewModalBody").innerHTML=y,UTIL.bindTableSearch("searchReviewQ","#tbodyReviewQ"),document.getElementById("btnOpenDocsFromReview").onclick=()=>{UI.openExamDocsModal(e,t)};const u=document.getElementById("btnGenerateFormFromReview");u&&(u.onclick=()=>{UI.showConfirm({title:"Buat Google Form Kuis",message:`Buat Google Form Kuis untuk "${t||e}"?

Pastikan soal sudah diperiksa di sheet SOAL dengan ID Test = "${e}".`,confirmText:"Buat Form Sekarang",confirmClass:"btn-success"},()=>{const r=bootstrap.Modal.getInstance(document.getElementById("reviewModal"));r&&r.hide(),UI.loading(!0),API.generateForm(e,b=>{UI.loading(!1),UI.toast(b.message),b.success&&document.getElementById("menuTests").classList.contains("active")&&UI.loadTests()})})});const f=document.getElementById("btnAdminAutoFillImgs");f&&(f.onclick=()=>{const r=d.map(b=>({testId:e,rowIndex:b.rowIndex,promptText:String(b.pertanyaan||"").slice(0,260)}));f.disabled=!0,UTIL.processAllAiImages({pendingImages:[],remainingTasks:r,isTeacher:!1,onProgress:(b,m)=>{f.innerHTML=`<span class="spinner-border spinner-border-sm me-1"></span>Membuat Gambar (${b}/${m})...`},onDone:(b,m)=>{b>0?UI.toast(`${b} gambar soal berhasil dibuat & disimpan.`):m&&m.lastError?UI.toast(`Gagal membuat gambar: ${m.lastError}`):UI.toast("0 gambar soal berhasil dibuat."),UI.loadQuestionsReview(e,t)}})});const k=document.getElementById("btnAdminTrimQ");k&&(k.onclick=()=>{UI.showPrompt({title:"Batasi / Pangkas Jumlah Soal",label:`Saat ini ada ${i.length} soal. Sisakan berapa soal yang aktif? (Kelebihannya akan dihapus):`,value:String(Math.min(25,i.length)),placeholder:"Contoh: 25",errorText:"Masukkan angka jumlah soal yang valid."},r=>{const b=parseInt(r,10);if(isNaN(b)||b<0){UI.toast("Jumlah soal harus berupa angka >= 0.");return}UI.loading(!0),API.trimTestQuestions(e,b,m=>{UI.loading(!1),UI.toast(m&&m.message||"Selesai memangkas soal."),m&&m.success&&UI.loadQuestionsReview(e,t)})})}),document.querySelectorAll(".btnEditQ").forEach(r=>{r.onclick=function(){const b=this.dataset.row,m=i.find(g=>String(g.rowIndex)===String(b));m&&UI.openEditQuestionModal(m,e,t)}}),document.querySelectorAll(".btnRegenQ").forEach(r=>{r.onclick=function(){const b=this.dataset.row,m=this.dataset.type,g=this.dataset.level||"Campuran",S=UI._testMateriHints&&UI._testMateriHints[e]||t||"";UI.showConfirm({title:"Regenerate Soal via AI",message:`Regenerate nomor ini? AI Gemini akan membuatkan 1 soal baru tipe "${m}" sesuai Mapel & Tema ujian ini.`,confirmText:"Ganti Soal"},()=>{UI.loading(!0),API.regenerateSingleQuestion(b,e,S,m,"",g,o=>{UI.loading(!1),UI.toast(o.message),o.success&&UI.loadQuestionsReview(e,t)})})}}),document.querySelectorAll(".btnDelQ").forEach(r=>{r.onclick=function(){const b=this.dataset.row;UI.showConfirm({title:"Hapus Butir Soal",message:"Hapus soal ini dari sheet SOAL?",confirmText:"Hapus Soal",variant:"danger"},()=>{UI.loading(!0),API.deleteQuestion(b,m=>{UI.loading(!1),UI.toast(m.message),m.success&&UI.loadQuestionsReview(e,t)})})}})})},loadScores(e,t){document.getElementById("scoresModalTitle").textContent=`Nilai Ujian: ${t}`,document.getElementById("scoresModalSubTitle").textContent=`ID Test: ${e}`;const a=document.getElementById("btnExportCSV"),s=document.getElementById("inputSKM");a&&a.classList.add("d-none"),document.getElementById("scoresModalBody").innerHTML=`
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat data nilai...</div>
            </div>`,new bootstrap.Modal(document.getElementById("scoresModal")).show(),API.getTestScores(e,i=>{if(!i.success){document.getElementById("scoresModalBody").innerHTML=`<div class="alert alert-danger">${UTIL.escapeHtml(i.message)}</div>`;return}const n=i.data;if(!n||n.length===0){document.getElementById("scoresModalBody").innerHTML=`
                    <div class="text-center py-5 text-secondary">
                        <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                        Belum ada siswa yang mengumpulkan jawaban.
                    </div>`;return}a&&(a.classList.remove("d-none"),a.onclick=()=>{let y=`data:text/csv;charset=utf-8,No,Timestamp,Nama Lengkap,Kelas,No Peserta,Skor,Pelanggaran
`;n.forEach((k,r)=>{const b=`"${(k.name||"").replace(/"/g,'""')}"`,m=`"${(k.kelas||"").replace(/"/g,'""')}"`,g=`"${(k.noPeserta||"").replace(/"/g,'""')}"`;y+=`${r+1},"${k.timestamp}",${b},${m},${g},${k.score},${k.violations||0}
`});const u=encodeURI(y),f=document.createElement("a");f.setAttribute("href",u),f.setAttribute("download",`Nilai_${e}_${t.replace(/[^a-zA-Z0-9]/g,"_")}.csv`),document.body.appendChild(f),f.click(),document.body.removeChild(f)});const d=()=>{const y=parseFloat(s?s.value:75)||75;let u=0,f=-1,k=999,r=0;n.forEach(g=>{const S=parseFloat(g.score)||0;u+=S,S>f&&(f=S),S<k&&(k=S),S>=y&&r++});const b=(u/n.length).toFixed(1);k===999&&(k=0),f===-1&&(f=0);let m=`
                    <div class="row g-3 mb-4">
                        <div class="col-md-3 col-6">
                            <div class="p-3 bg-light rounded-3 text-center border">
                                <div class="text-muted small">Peserta Ujian</div>
                                <div class="fs-4 fw-bold text-dark">${n.length} Siswa</div>
                            </div>
                        </div>
                        <div class="col-md-3 col-6">
                            <div class="p-3 bg-light rounded-3 text-center border">
                                <div class="text-muted small">Rata-Rata Skor</div>
                                <div class="fs-4 fw-bold text-primary">${b}</div>
                            </div>
                        </div>
                        <div class="col-md-3 col-6">
                            <div class="p-3 bg-light rounded-3 text-center border">
                                <div class="text-muted small">Nilai Tertinggi / Terendah</div>
                                <div class="fs-4 fw-bold text-success">${f} <span class="text-muted fs-6">/ ${k}</span></div>
                            </div>
                        </div>
                        <div class="col-md-3 col-6">
                            <div class="p-3 bg-light rounded-3 text-center border">
                                <div class="text-muted small">Tuntas (SKM >= ${y})</div>
                                <div class="fs-4 fw-bold text-info">${r} <span class="text-muted fs-6">(${Math.round(r/n.length*100)}%)</span></div>
                            </div>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-hover align-middle">
                            <thead><tr>
                                <th>#</th><th>Waktu Pengumpulan</th><th>Durasi</th><th>Nama Lengkap</th><th>Kelas</th><th>No. Peserta</th><th class="text-center">Keamanan Ujian</th><th class="text-center">Skor</th>
                            </tr></thead><tbody>`;n.forEach((g,S)=>{const o=parseFloat(g.score)||0,h=o>=y?"score-badge-high":o>=y-15?"score-badge-mid":"score-badge-low",p=g.violations||0;let c='<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-shield-check me-1"></i>Aman (0)</span>';p>0&&p<=3?c=`<span class="badge bg-warning-subtle text-dark border border-warning"><i class="bi bi-exclamation-triangle-fill text-warning me-1"></i>${p} Pelanggaran</span>`:p>3&&(c=`<span class="badge bg-danger text-white border"><i class="bi bi-exclamation-octagon-fill me-1"></i>\u26A0\uFE0F ${p} Pelanggaran!</span>`),m+=`<tr>
                        <td>${S+1}</td>
                        <td><small class="text-muted">${UTIL.escapeHtml(g.timestamp||"-")}</small></td>
                        <td><small class="text-primary fw-semibold">${UTIL.escapeHtml(g.duration||"-")}</small></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(g.name||"-")}</td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(g.kelas||"-")}</span></td>
                        <td>${g.noPeserta?UTIL.escapeHtml(g.noPeserta):"<span class='text-muted'>-</span>"}</td>
                        <td class="text-center">${c}</td>
                        <td class="text-center"><span class="score-badge ${h}">${UTIL.escapeHtml(g.score??"-")}</span></td>
                    </tr>`}),m+="</tbody></table></div>",document.getElementById("scoresModalBody").innerHTML=m};d(),s&&(s.oninput=()=>d())})},loadScoreRecap(e){UI.loading(!0),UI.setActiveMenu("menuScores");const t=e!==void 0?e:document.getElementById("scoreRecapDateFilter")?document.getElementById("scoreRecapDateFilter").value:"";API.getDailyScoreRecap(t,a=>{if(UI.loading(!1),!a||!a.success){UI.toast(a&&a.message||"Gagal memuat rekap nilai harian.");return}const s=a.data||{},l=s.summary||{},i=s.exams||[],n=s.records||[],d=s.filterDate||"-",y=s.filterDateInput||"",u=Array.from(new Set(n.map(c=>c.kelas).filter(Boolean))).sort((c,w)=>c.localeCompare(w,"id",{numeric:!0})),f=i.length?i.map((c,w)=>`
                    <tr>
                        <td class="text-secondary">${w+1}</td>
                        <td>
                            <div class="fw-bold">${UTIL.escapeHtml(c.testName)}</div>
                            <small class="text-muted">${UTIL.escapeHtml(c.testId)} \u2022 ${UTIL.escapeHtml(c.subjectName)}</small>
                        </td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(c.kelasTarget||"-")}</span></td>
                        <td class="text-center fw-bold text-primary">${c.totalSubmitted}</td>
                        <td class="text-center fw-bold">${UTIL.escapeHtml(c.avgScore)}</td>
                        <td class="text-center text-success fw-semibold">${UTIL.escapeHtml(c.maxScore)}</td>
                        <td class="text-center text-danger fw-semibold">${UTIL.escapeHtml(c.minScore)}</td>
                        <td class="text-center">
                            <button type="button" class="btn btn-xs btn-outline-primary btnFilterByExamRecap" data-testid="${UTIL.escapeHtml(c.testId)}">
                                <i class="bi bi-funnel"></i> Lihat Siswa
                            </button>
                        </td>
                    </tr>`).join(""):'<tr><td colspan="8" class="text-center py-3 text-secondary">Belum ada ujian terjadwal atau respon pada tanggal ini.</td></tr>',k=`
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div>
                        <h4 class="m-0 fw-bold">Rekap Nilai &amp; Peserta Harian</h4>
                        <div class="text-secondary small">Lihat seluruh ujian dan daftar siswa yang sudah mengerjakan beserta nilainya pada tanggal yang dipilih.</div>
                    </div>
                    <div class="d-flex flex-wrap gap-2 align-items-center">
                        <input type="date" id="scoreRecapDateFilter" class="form-control form-control-sm" style="width:auto;" value="${UTIL.escapeHtml(y)}">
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
                            <div class="fs-5 fw-bold text-primary">${UTIL.escapeHtml(d)}</div>
                        </div>
                    </div>
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Total Ujian</div>
                            <div class="fs-4 fw-bold text-dark">${l.totalExams||0}</div>
                        </div>
                    </div>
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Sudah Mengerjakan</div>
                            <div class="fs-4 fw-bold text-success">${l.totalSubmitted||0}</div>
                        </div>
                    </div>
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Rata-rata Nilai</div>
                            <div class="fs-4 fw-bold text-info">${UTIL.escapeHtml(l.avgScore??"-")}</div>
                        </div>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-header bg-white py-3 fw-bold">
                        <i class="bi bi-journal-check text-primary me-1"></i> Ringkasan Per Ujian (${UTIL.escapeHtml(d)})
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
                            <tbody>${f}</tbody>
                        </table>
                    </div>
                </div>

                <div class="card border-0 shadow-sm rounded-4">
                    <div class="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <span class="fw-bold"><i class="bi bi-people-fill text-success me-1"></i> Daftar Siswa yang Sudah Mengerjakan &amp; Nilai</span>
                        <div class="d-flex flex-wrap gap-2 align-items-center">
                            <select id="scoreRecapExamFilter" class="form-select form-select-sm" style="width:auto; max-width:240px;">
                                <option value="">Semua Ujian (${i.length})</option>
                                ${i.map(c=>`<option value="${UTIL.escapeHtml(c.testId)}">${UTIL.escapeHtml(c.testName)} (${c.totalSubmitted})</option>`).join("")}
                            </select>
                            <select id="scoreRecapClassFilter" class="form-select form-select-sm" style="width:auto;">
                                <option value="">Semua Kelas</option>
                                ${u.map(c=>`<option value="${UTIL.escapeHtml(c)}">${UTIL.escapeHtml(c)}</option>`).join("")}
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
                </div>`;document.getElementById("pageTitle").textContent="Rekap Nilai",document.getElementById("adminContent").innerHTML=k;const r=document.getElementById("scoreRecapExamFilter"),b=document.getElementById("scoreRecapClassFilter"),m=document.getElementById("searchScoreRecap"),g=document.getElementById("tbodyScoreRecap"),S=()=>{const c=r?r.value:"",w=b?b.value:"",v=m?m.value.trim().toLowerCase():"",x=n.filter(B=>!(c&&B.testId!==c||w&&B.kelas!==w||v&&[B.studentName,B.kelas,B.noPeserta,B.testName,B.subjectName].join(" ").toLowerCase().indexOf(v)===-1));if(!x.length){g.innerHTML='<tr><td colspan="9" class="text-center py-4 text-secondary">Belum ada siswa yang mengerjakan pada filter ini.</td></tr>';return}g.innerHTML=x.map((B,C)=>{const I=B.numericScore!==null?B.numericScore:parseFloat(B.score)||0,$=I>=75?"score-badge-high":I>=60?"score-badge-mid":"score-badge-low",T=B.violations>0?`<span class="badge bg-warning-subtle text-dark border border-warning">${B.violations}x</span>`:'<span class="badge bg-success-subtle text-success border border-success-subtle">0</span>';return`<tr>
                        <td class="text-secondary">${C+1}</td>
                        <td><small class="text-muted">${UTIL.escapeHtml(B.time||"-")}</small></td>
                        <td><small class="text-primary fw-semibold">${UTIL.escapeHtml(B.duration||"-")}</small></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(B.studentName)}</td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(B.kelas||"-")}</span></td>
                        <td>${UTIL.escapeHtml(B.noPeserta||"-")}</td>
                        <td>
                            <div class="fw-semibold small">${UTIL.escapeHtml(B.testName)}</div>
                            <small class="text-muted">${UTIL.escapeHtml(B.subjectName)}</small>
                        </td>
                        <td class="text-center"><span class="score-badge ${$}">${UTIL.escapeHtml(B.score)}</span></td>
                        <td class="text-center">${T}</td>
                    </tr>`}).join("")};S(),r&&(r.onchange=S),b&&(b.onchange=S),m&&(m.oninput=S),document.querySelectorAll(".btnFilterByExamRecap").forEach(c=>{c.onclick=function(){r&&(r.value=this.dataset.testid||"",S(),g.scrollIntoView({behavior:"smooth",block:"nearest"}))}});const o=document.getElementById("scoreRecapDateFilter");document.getElementById("btnApplyScoreDate").onclick=()=>{UI.loadScoreRecap(o?o.value:"")},document.getElementById("btnTodayScoreDate").onclick=()=>{UI.loadScoreRecap("")};const h=document.getElementById("btnRepairResponSheets");h&&(h.onclick=()=>{UI.showConfirm({title:"Rapikan Kolom Sheet RESPON_",message:"Sistem akan memeriksa semua sheet RESPON_ di Spreadsheet dan meluruskan header/kolom Nilai, Nama Siswa, Kelas, dan Nomor Peserta yang bergeser. Lanjutkan?",confirmText:"Rapikan Sekarang",confirmClass:"btn-warning text-dark"},()=>{UI.loading(!0),API.repairResponseSheets(c=>{UI.loading(!1),UI.toast(c&&c.message||"Selesai memeriksa sheet."),c&&c.success&&UI.loadScoreRecap(o?o.value:t)})})});const p=document.getElementById("btnRegradeResponSheets");p&&(p.onclick=()=>{UI.showConfirm({title:"Nilai Ulang Skor Kosong",message:"Sistem akan menghitung ulang nilai siswa yang skornya masih kosong / '-' berdasarkan jawaban yang tersimpan dan kunci jawaban di sheet SOAL. Lanjutkan?",confirmText:"Nilai Ulang Sekarang",confirmClass:"btn-info text-dark"},()=>{UI.loading(!0),API.regradeResponseSheets(o?o.value:t,c=>{UI.loading(!1),UI.toast(c&&c.message||"Penilaian ulang selesai."),c&&c.success&&UI.loadScoreRecap(o?o.value:t)})})}),document.getElementById("btnDownloadScoreRecapExcel").onclick=()=>{const c=o?o.value:t;UI.loading(!0),API.exportDailyScoreRecapExcel(c,w=>{if(UI.loading(!1),!w||!w.success||!w.data||!w.data.base64){UI.toast(w&&w.message||"Gagal membuat file Excel.");return}try{const v=atob(w.data.base64),x=v.length,B=new Uint8Array(x);for(let T=0;T<x;T++)B[T]=v.charCodeAt(T);const C=new Blob([B],{type:w.data.mimeType||"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),I=URL.createObjectURL(C),$=document.createElement("a");$.href=I,$.download=w.data.fileName||"Rekap_Nilai.xlsx",document.body.appendChild($),$.click(),document.body.removeChild($),setTimeout(()=>URL.revokeObjectURL(I),1e3),UI.toast(w.message||"File Excel berhasil didownload.")}catch(v){UI.toast("Gagal mengunduh file Excel: "+v.message)}})}})}}),Object.assign(UI,{openBatchScheduleModal(e="",t={}){UI.loading(!0),API.getClasses(a=>{if(!a.success){UI.loading(!1),UI.toast("Gagal memuat kelas");return}API.getTests(s=>{if(UI.loading(!1),!s.success){UI.toast("Gagal memuat test");return}const l=a.data||[],i=s.data||[],n=document.getElementById("batchTestSelect");n.innerHTML='<option value="">-- Pilih Bank Soal / Test --</option>'+i.map(S=>{const o=[S.Kelas,S.Paket].filter(Boolean).join(" \u2022 ");return'<option value="'+UTIL.escapeHtml(S["ID Test"])+'">'+UTIL.escapeHtml(S["Nama Test"]+(o?" ["+o+"]":"")+" (ID: "+S["ID Test"]+")")+"</option>"}).join(""),e&&(n.value=e);const d=new Date,y=d.getFullYear(),u=String(d.getMonth()+1).padStart(2,"0"),f=String(d.getDate()).padStart(2,"0"),k=document.getElementById("batchHariKe");k&&(k.value=t&&t.hariKe!==void 0&&t.hariKe!==null?String(t.hariKe):"1"),document.getElementById("batchTanggal").value=t&&t.tanggal?t.tanggal:y+"-"+u+"-"+f;const r=document.getElementById("batchClassCheckboxes");r.innerHTML=l.length?l.map(S=>{const o=UTIL.escapeHtml(S.ID),h=String(S.ID||"").replace(/[^A-Za-z0-9_-]/g,"_");return`
                    <div class="col">
                        <div class="form-check p-2 border rounded-3 bg-white d-flex align-items-center h-100 shadow-sm">
                            <input class="form-check-input chkBatchClass ms-1 me-2" type="checkbox" value="${o}" id="chkBatchCls_${h}">
                            <label class="form-check-label small fw-semibold text-truncate mb-0" for="chkBatchCls_${h}" style="cursor: pointer;">
                                ${UTIL.escapeHtml(S["Nama Kelas"])}
                            </label>
                        </div>
                    </div>`}).join(""):'<div class="col-12 text-center py-2 text-secondary small">Belum ada data kelas.</div>';const b=()=>{const S=document.querySelectorAll(".chkBatchClass:checked").length;document.getElementById("batchSelectedBadge").textContent=S+" Kelas Terpilih";const o=document.getElementById("btnSubmitBatchSchedule");o&&(o.innerHTML='<i class="bi bi-lightning-charge-fill text-warning me-1"></i> Simpan '+S+" Jadwal Sekaligus")},m=S=>{const o=i.find(w=>String(w["ID Test"])===String(S)),h=o?String(o.Kelas||"").trim():"";if(!h)return;const p=h.match(/(\d+)\s*[-–]\s*(\d+)/),c=p?null:h.match(/\d+/);document.querySelectorAll(".chkBatchClass").forEach(w=>{const v=l.find(I=>String(I.ID)===String(w.value)),x=v?String(v["Nama Kelas"]||v.Nama||v.ID):"",B=x.match(/\d+/),C=parseInt(B?B[0]:w.value,10);if(/semua/i.test(h))w.checked=!0;else if(p&&!isNaN(C)){const I=parseInt(p[1],10),$=parseInt(p[2],10);w.checked=C>=I&&C<=$}else c&&!isNaN(C)?w.checked=C===parseInt(c[0],10):x.toLowerCase()===h.toLowerCase()&&(w.checked=!0)}),b()};n.onchange=()=>m(n.value),e&&m(e),document.querySelectorAll(".chkBatchClass").forEach(S=>{S.onchange=b}),document.querySelectorAll(".btnPreset").forEach(S=>{S.onclick=function(){const o=this.dataset.preset;document.querySelectorAll(".chkBatchClass").forEach(h=>{const p=l.find(B=>String(B.ID)===String(h.value)),w=(p?String(p["Nama Kelas"]||p.Nama||p.ID):"").match(/\d+/),v=parseInt(w?w[0]:h.value,10);let x=!1;o==="all"?x=!0:o==="none"?x=!1:o==="1-3"?x=v>=1&&v<=3:o==="4-5"?x=v>=4&&v<=5:o==="4-6"?x=v>=4&&v<=6:o==="7-10"?x=v>=7&&v<=10:o==="11-12"&&(x=v>=11&&v<=12),h.checked=x}),b()}}),b(),document.getElementById("btnSubmitBatchSchedule").onclick=()=>{const S=document.getElementById("batchTestSelect").value,o=document.getElementById("batchTipeUjian").value||"Utama",h=document.getElementById("batchHariKe")?document.getElementById("batchHariKe").value.trim():"",p=document.getElementById("batchTanggal").value,c=document.getElementById("batchJamMulai").value,w=document.getElementById("batchJamSelesai").value,v=[];if(document.querySelectorAll(".chkBatchClass:checked").forEach(x=>v.push(x.value)),!S){UI.toast("Pilih Ujian/Test terlebih dahulu.");return}if(!p){UI.toast("Tanggal ujian wajib diisi.");return}if(!c||!w){UI.toast("Jam mulai dan selesai wajib diisi.");return}if(!v.length){UI.toast("Pilih minimal 1 kelas.");return}UI.loading(!0),API.saveBatchSchedules({testId:S,classIds:v,hariKe:h,tanggal:p,jamMulai:c,jamSelesai:w,tipeUjian:o},x=>{if(UI.loading(!1),UI.toast(x.message),x.success){const B=document.getElementById("batchScheduleModal"),C=bootstrap.Modal.getInstance(B);C&&C.hide(),UI.loadSchedules()}})},new bootstrap.Modal(document.getElementById("batchScheduleModal")).show()})})},openDayChecklistModal(e={}){UI.loading(!0),API.getSchedulesBundle(t=>{if(UI.loading(!1),!t||!t.success){UI.toast(t&&t.message||"Gagal memuat data jadwal.");return}const a=t.data&&t.data.classes||[],s=t.data&&t.data.tests||[],l=t.data&&t.data.schedules||[],i=document.getElementById("dayChkHariKe"),n=document.getElementById("dayChkTanggal"),d=document.getElementById("dayChkJamMulai"),y=document.getElementById("dayChkJamSelesai"),u=document.getElementById("dayChkTipeUjian"),f=document.getElementById("dayChkMatchClassOnly"),k=document.getElementById("dayChkSearchTest"),r=document.getElementById("dayChkClassList"),b=document.getElementById("dayChkTestList"),m=new Date,g=m.getFullYear()+"-"+String(m.getMonth()+1).padStart(2,"0")+"-"+String(m.getDate()).padStart(2,"0");i&&(i.value=e&&e.hariKe?String(e.hariKe):"1"),n&&(n.value=e&&e.tanggal?e.tanggal:g),k&&(k.value="");const S=new Set,o=new Set,h=(B,C)=>{const I=String(B||"").trim();if(!I||/semua/i.test(I))return!0;const $=String(C||"").match(/\d+/),T=$?parseInt($[0],10):NaN,M=I.match(/(\d+)\s*[-–]\s*(\d+)/);if(M&&!isNaN(T))return T>=parseInt(M[1],10)&&T<=parseInt(M[2],10);const E=I.match(/\d+/);return E&&!isNaN(T)?T===parseInt(E[0],10):String(C||"").toLowerCase().includes(I.toLowerCase())||I.toLowerCase().includes(String(C||"").toLowerCase())},p=B=>{const C=new Set;return l.forEach(I=>{if(String(I["ID Test"])!==String(B)||S.size>0&&!S.has(String(I["ID Kelas"])))return;const $=String(I["Hari Ke"]||"").trim().replace(/\D/g,"");C.add($?`Hari Ke-${parseInt($,10)}`:"Lainnya")}),Array.from(C)},c=()=>{const B=S.size,C=o.size,I=B*C,$=i&&i.value.trim()||"1",T=document.getElementById("dayChkClassBadge"),M=document.getElementById("dayChkTestBadge"),E=document.getElementById("dayChkSummaryText"),A=document.getElementById("btnSubmitDayChecklist");T&&(T.textContent=`${B} Kelas`),M&&(M.textContent=`${C} Bank Soal`),E&&(E.textContent=`${C} Bank Soal \xD7 ${B} Kelas = ${I} Jadwal akan dibuat untuk Hari Ke-${$}`),A&&(A.innerHTML=`<i class="bi bi-check2-circle me-1"></i> Simpan ${I} Jadwal (Hari Ke-${UTIL.escapeHtml($)})`)},w=()=>{if(!a.length){r.innerHTML='<div class="col-12 text-center py-2 text-secondary small">Belum ada data kelas.</div>';return}r.innerHTML=a.map(B=>{const C=String(B.ID),I="dayChkCls_"+C.replace(/[^A-Za-z0-9_-]/g,"_"),$=S.has(C)?"checked":"";return`
                        <div class="col">
                            <label class="form-check p-2 border rounded-3 bg-white d-flex align-items-center h-100 shadow-sm mb-0" style="cursor:pointer;" for="${I}">
                                <input class="form-check-input chkDayClass ms-1 me-2 mt-0" type="checkbox" value="${UTIL.escapeHtml(C)}" id="${I}" ${$}>
                                <span class="small fw-semibold text-truncate">${UTIL.escapeHtml(B["Nama Kelas"]||C)}</span>
                            </label>
                        </div>`}).join(""),r.querySelectorAll(".chkDayClass").forEach(B=>{B.onchange=()=>{B.checked?S.add(B.value):S.delete(B.value),v(),c()}})},v=()=>{const B=(k?k.value:"").trim().toLowerCase(),C=f&&f.checked&&S.size>0,I=a.filter(T=>S.has(String(T.ID))).map(T=>String(T["Nama Kelas"]||T.ID)),$=s.filter(T=>!B||[T["Nama Test"],T["ID Test"],T.Kelas,T.Paket].join(" ").toLowerCase().includes(B)?C?I.some(E=>h(T.Kelas,E)):!0:!1);if(!$.length){b.innerHTML=`<div class="col-12 text-center py-4 text-secondary small">
                        ${C?'Tidak ada Bank Soal yang cocok dengan kelas terpilih. Matikan sakelar <strong>"Sesuai kelas terpilih saja"</strong> untuk melihat semua Bank Soal.':"Tidak ada Bank Soal yang ditemukan."}
                    </div>`;return}b.innerHTML=$.map(T=>{const M=String(T["ID Test"]),E="dayChkTst_"+M.replace(/[^A-Za-z0-9_-]/g,"_"),A=o.has(M)?"checked":"",P=p(M).map(j=>`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(j)}</span>`).join(" ");return`
                        <div class="col">
                            <label class="form-check p-2 border rounded-3 ${A?"border-primary bg-primary-subtle":"bg-light"} d-flex align-items-start gap-2 h-100 mb-0" style="cursor:pointer;" for="${E}">
                                <input class="form-check-input chkDayTest ms-1 mt-1" type="checkbox" value="${UTIL.escapeHtml(M)}" id="${E}" ${A}>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="fw-bold small text-dark text-truncate">${UTIL.escapeHtml(T["Nama Test"]||M)}</div>
                                    <div class="d-flex flex-wrap gap-1 mt-1">
                                        <span class="badge bg-white text-dark border">${UTIL.escapeHtml(M)}</span>
                                        ${T.Kelas?`<span class="badge bg-secondary-subtle text-dark border">${UTIL.escapeHtml(T.Kelas)}</span>`:""}
                                        ${T.Paket?`<span class="badge bg-warning-subtle text-dark border">${UTIL.escapeHtml(T.Paket)}</span>`:""}
                                        ${P}
                                    </div>
                                </div>
                            </label>
                        </div>`}).join(""),b.querySelectorAll(".chkDayTest").forEach(T=>{T.onchange=()=>{T.checked?o.add(T.value):o.delete(T.value);const M=T.closest("label");M&&(M.classList.toggle("border-primary",T.checked),M.classList.toggle("bg-primary-subtle",T.checked),M.classList.toggle("bg-light",!T.checked)),c()}})};document.getElementById("btnDayChkAllClasses").onclick=()=>{a.forEach(B=>S.add(String(B.ID))),w(),v(),c()},document.getElementById("btnDayChkNoneClasses").onclick=()=>{S.clear(),w(),v(),c()},document.getElementById("btnDayChkSelectAllTests").onclick=()=>{b.querySelectorAll(".chkDayTest").forEach(B=>o.add(B.value)),v(),c()},document.getElementById("btnDayChkClearTests").onclick=()=>{o.clear(),v(),c()},f&&(f.onchange=v),k&&(k.oninput=v),i&&(i.oninput=c),document.getElementById("btnSubmitDayChecklist").onclick=()=>{const B=i?i.value.trim():"",C=n?n.value:"",I=d?d.value:"",$=y?y.value:"",T=u?u.value:"Utama";if(!B){UI.toast("Hari Ke- wajib diisi.");return}if(!C){UI.toast("Tanggal ujian wajib diisi.");return}if(!I||!$){UI.toast("Jam mulai dan selesai wajib diisi.");return}if(!S.size){UI.toast("Pilih minimal 1 kelas peserta.");return}if(!o.size){UI.toast("Centang minimal 1 Bank Soal / Mapel.");return}UI.loading(!0),API.saveDayChecklistSchedules({hariKe:B,tanggal:C,jamMulai:I,jamSelesai:$,tipeUjian:T,classIds:Array.from(S),testIds:Array.from(o)},M=>{if(UI.loading(!1),UI.toast(M.message),M.success){const E=document.getElementById("dayChecklistScheduleModal"),A=bootstrap.Modal.getInstance(E);A&&A.hide(),UI.loadSchedules()}})},w(),v(),c(),new bootstrap.Modal(document.getElementById("dayChecklistScheduleModal")).show()})},loadSchedules(){UI.loading(!0),UI.setActiveMenu("menuSchedules"),API.getSchedulesBundle(e=>{if(UI.loading(!1),!e||!e.success){UI.toast(e&&e.message||"Gagal memuat jadwal");return}const t={success:!0,data:e.data.classes||[]},a={success:!0,data:e.data.tests||[]},s={success:!0,data:e.data.schedules||[]};(()=>{const l=s.data||[],i=p=>{const c=String(p??"").trim();if(!c)return"";const w=c.replace(/\D/g,"");return w?String(parseInt(w,10)):c},n=new Map;l.forEach(p=>{const c=i(p["Hari Ke"]);n.has(c)||n.set(c,[]),n.get(c).push(p)});const d=Array.from(n.keys()).sort((p,c)=>{if(!p&&c)return 1;if(p&&!c)return-1;const w=parseInt(p,10),v=parseInt(c,10);return!isNaN(w)&&!isNaN(v)?w-v:String(p).localeCompare(String(c))}),y=p=>{const c=t.data.find(E=>String(E.ID)===String(p["ID Kelas"])),w=a.data.find(E=>String(E["ID Test"])===String(p["ID Test"])),v=["AKTIF","ACTIVE"].includes(String(p.Status).toUpperCase()),x=p["Link Google Form"]||"",B=String(p["Link Terkunci"]||"").toUpperCase()==="YA",C=UTIL.escapeHtml(x),I=x?`<div><a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(x))}" target="_blank" rel="noopener" class="text-primary text-decoration-none"><i class="bi bi-link-45deg"></i> Link</a></div>
                               <span class="badge ${B?"bg-danger":"bg-success"}">${B?"Terkunci":"Terbuka"}</span>
                               ${p["Link Diisi Oleh"]?`<div class="small text-secondary">${UTIL.escapeHtml(p["Link Diisi Oleh"])}</div>`:""}`:'<span class="text-muted">Belum diisi</span>',$=String(p["Tipe Ujian"]||"Utama")==="Susulan"?'<span class="badge" style="background-color: #6b21a8; color: #fff;"><i class="bi bi-clock-history"></i> Susulan</span>':'<span class="badge bg-secondary text-white">Utama</span>',T=UTIL.escapeHtml(p.ID),M=v?"NONAKTIF":"AKTIF";return`<tr class="schedule-row-item">
                            <td><code class="fw-bold text-dark">${T}</code></td>
                            <td class="fw-bold">${UTIL.escapeHtml(w?w["Nama Test"]:p["ID Test"])}</td>
                            <td>${UTIL.escapeHtml(c?c["Nama Kelas"]:p["ID Kelas"])}</td>
                            <td>${UTIL.escapeHtml(p.Tanggal)}</td>
                            <td><code>${UTIL.escapeHtml(TIME_UTIL.normalize(p["Jam Mulai"]))} - ${UTIL.escapeHtml(TIME_UTIL.normalize(p["Jam Selesai"]))}</code></td>
                            <td>${$}</td>
                            <td>
                                <button type="button" class="btn btn-sm p-0 border-0 bg-transparent btnToggleScheduleStatus" data-id="${T}" data-next="${M}" title="Klik untuk ubah status">
                                    <span class="badge-status ${v?"badge-status-active":"badge-status-inactive"}">
                                        <i class="bi bi-${v?"check":"x"}-circle-fill"></i> ${v?"Aktif":"Nonaktif"}
                                    </span>
                                </button>
                            </td>
                            <td>${I}</td>
                            <td class="text-center">
                                ${B?"":`<button class="btn btn-sm btn-success btnFillScheduleLink me-1" data-id="${T}" data-link="${C}"><i class="bi bi-link-45deg"></i> Isi Link</button>`}
                                ${B?`<button class="btn btn-sm btn-outline-warning btnUnlockScheduleLink me-1" data-id="${T}"><i class="bi bi-unlock"></i> Buka Kunci</button>`:""}
                                <button class="btn btn-sm btn-outline-primary btnEditSchedule me-1" data-id="${T}"><i class="bi bi-pencil-square"></i> Edit</button>
                                <button class="btn btn-sm btn-outline-danger btnDeleteSchedule" data-id="${T}"><i class="bi bi-trash"></i> Hapus</button>
                            </td></tr>`};let u=`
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
                        </div>`;if(!l.length)u+='<div class="card border-0 shadow-sm"><div class="card-body text-center py-5 text-secondary">Belum ada jadwal ujian. Klik <strong>Ceklis Jadwal Per Hari</strong> untuk membuat jadwal per Hari Ke-.</div></div>';else{const p=new Date,c=p.getFullYear()+"-"+String(p.getMonth()+1).padStart(2,"0")+"-"+String(p.getDate()).padStart(2,"0"),w=d.map((v,x)=>{const B=n.get(v)||[],C=v?`Hari Ke-${UTIL.escapeHtml(v)}`:"Lainnya",I=new Map;B.forEach(T=>{const M=String(T["ID Kelas"]||"").trim();if(!M)return;I.has(M)||I.set(M,{total:0,active:0});const E=I.get(M);E.total++,["AKTIF","ACTIVE"].includes(String(T.Status).toUpperCase())&&E.active++});const $=Array.from(I.entries()).map(([T,M],E)=>{const A=t.data.find(D=>String(D.ID)===T),L=A?A["Nama Kelas"]:T,P=M.active===M.total&&M.total>0,j=`quickPair_${x}_${E}_${T.replace(/[^A-Za-z0-9_-]/g,"_")}`;return`
                                    <label class="btn btn-sm ${P?"btn-outline-success":"btn-outline-secondary"} d-inline-flex align-items-center gap-1 py-1 px-2 mb-0 bg-white text-dark" style="cursor:pointer;" for="${j}">
                                        <input class="form-check-input m-0 chkQuickPair" type="checkbox" data-day="${UTIL.escapeHtml(v)}" data-class="${UTIL.escapeHtml(T)}" id="${j}">
                                        <span class="fw-semibold">${UTIL.escapeHtml(L)}</span>
                                        <span class="badge ${P?"bg-success":M.active>0?"bg-warning text-dark":"bg-secondary"}">${M.active}/${M.total}</span>
                                    </label>`}).join("");return`
                                <div class="d-flex flex-wrap align-items-center gap-2 p-2 rounded border bg-white">
                                    <span class="badge ${v?"bg-primary":"bg-secondary"} px-2 py-1" style="min-width:92px;">${C}</span>
                                    <div class="d-flex flex-wrap gap-1 flex-grow-1">${$||'<span class="small text-muted">Belum ada kelas</span>'}</div>
                                </div>`}).join("");u+=`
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
                                    ${w}
                                </div>
                                <div class="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-2 pt-2 border-top border-primary-subtle">
                                    <div class="d-flex align-items-center gap-2">
                                        <label class="form-label small fw-semibold mb-0" for="quickDayClassDate">Tanggal Pelaksanaan:</label>
                                        <input type="date" id="quickDayClassDate" class="form-control form-control-sm" style="width:auto;" value="${c}">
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
                        </div>`,u+='<div id="scheduleGroupsWrap" class="d-flex flex-column gap-3">',d.forEach(v=>{const x=n.get(v)||[],B=x.filter(P=>["AKTIF","ACTIVE"].includes(String(P.Status).toUpperCase())).length,C=x.map(P=>DATE_UTIL.toInput(P.Tanggal)).find(Boolean)||"",I=Array.from(new Set(x.map(P=>String(P.Tanggal||"").trim()).filter(Boolean))),$=I.length===1?I[0]:I.length>1?I.join(", "):"Belum diatur",T=v?`Hari Ke-${UTIL.escapeHtml(v)}`:"Belum Masuk Hari Ke- (Lainnya)",M=UTIL.escapeHtml(v),E=v?"bg-primary-subtle border-primary-subtle":"bg-light border-secondary-subtle",A=new Map;x.forEach(P=>{const j=String(P["ID Kelas"]||"").trim();if(!j)return;A.has(j)||A.set(j,{total:0,active:0});const D=A.get(j);D.total++,["AKTIF","ACTIVE"].includes(String(P.Status).toUpperCase())&&D.active++});const L=Array.from(A.entries()).map(([P,j])=>{const D=t.data.find(_=>String(_.ID)===P),N=D?D["Nama Kelas"]:P,O=j.active===j.total&&j.total>0,Q=O?"NONAKTIF":"AKTIF";return`
                                    <div class="btn-group btn-group-sm" role="group">
                                        <button type="button" class="btn btn-outline-secondary py-0 px-2 btnFilterDayClass" data-day="${M}" data-class="${UTIL.escapeHtml(P)}" title="Filter tabel untuk kelas ini">
                                            ${UTIL.escapeHtml(N)} <span class="badge ${O?"bg-success":j.active>0?"bg-warning text-dark":"bg-secondary"} ms-1">${j.active}/${j.total}</span>
                                        </button>
                                        <button type="button" class="btn ${O?"btn-success":"btn-outline-success"} py-0 px-2 btnToggleDayClass" data-day="${M}" data-class="${UTIL.escapeHtml(P)}" data-next="${Q}" title="${O?"Nonaktifkan kelas ini di "+T:"Aktifkan kelas ini di "+T}">
                                            <i class="bi bi-${O?"toggle-on":"toggle-off"}"></i>
                                        </button>
                                    </div>`}).join("");u+=`
                                <div class="card border shadow-sm schedule-day-group" data-day="${M}">
                                    <div class="card-header ${E} d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                                        <div class="d-flex flex-wrap align-items-center gap-2">
                                            <span class="badge ${v?"bg-primary":"bg-secondary"} fs-6 px-3 py-2">${T}</span>
                                            <span class="badge bg-white text-dark border">${x.length} Jadwal</span>
                                            <span class="badge ${B>0?"bg-success":"bg-secondary"}">${B} Aktif</span>
                                            <span class="small text-secondary ms-1"><i class="bi bi-calendar-event me-1"></i>Tanggal: <strong>${UTIL.escapeHtml($)}</strong></span>
                                        </div>
                                        <div class="d-flex flex-wrap align-items-center gap-2">
                                            <div class="input-group input-group-sm" style="width:auto;">
                                                <input type="date" class="form-control schedule-day-date-input" value="${UTIL.escapeHtml(C)}" title="Pilih tanggal untuk ${T}">
                                                <button type="button" class="btn btn-primary fw-semibold btnApplyDayDate" data-day="${M}">
                                                    <i class="bi bi-calendar-check me-1"></i>Atur Tanggal
                                                </button>
                                            </div>
                                            <button type="button" class="btn btn-sm btn-success fw-semibold btnToggleDayStatus" data-day="${M}" data-status="AKTIF" title="Aktifkan semua jadwal di ${T}">
                                                <i class="bi bi-check-circle me-1"></i>Aktifkan Semua
                                            </button>
                                            <button type="button" class="btn btn-sm btn-outline-secondary fw-semibold btnToggleDayStatus" data-day="${M}" data-status="NONAKTIF" title="Nonaktifkan semua jadwal di ${T}">
                                                <i class="bi bi-x-circle me-1"></i>Nonaktifkan
                                            </button>
                                            <button type="button" class="btn btn-sm btn-outline-primary fw-semibold btnAddToDay" data-day="${M}" data-date="${UTIL.escapeHtml(C)}">
                                                <i class="bi bi-plus-lg"></i> Tambah
                                            </button>
                                        </div>
                                    </div>
                                    ${L?`<div class="px-3 py-2 bg-light border-bottom d-flex flex-wrap align-items-center gap-2">
                                        <span class="small fw-semibold text-secondary"><i class="bi bi-people me-1"></i>Aktifkan / Filter Per Kelas:</span>
                                        ${L}
                                    </div>`:""}
                                    <div class="table-responsive">
                                        <table class="table table-hover table-striped mb-0 align-middle">
                                            <thead><tr><th>ID</th><th>Ujian</th><th>Kelas</th><th>Tanggal</th><th>Waktu</th><th>Tipe</th><th>Status</th><th>Link Form</th><th class="text-center">Aksi</th></tr></thead>
                                            <tbody>
                                                ${x.map(y).join("")}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>`}),u+="</div>"}document.getElementById("pageTitle").textContent="Jadwal",document.getElementById("adminContent").innerHTML=u;const f=document.getElementById("searchSchedules");f&&f.addEventListener("input",()=>{const p=f.value.trim().toLowerCase();document.querySelectorAll(".schedule-day-group").forEach(c=>{let w=0;c.querySelectorAll(".schedule-row-item").forEach(v=>{const x=!p||v.textContent.toLowerCase().includes(p);v.classList.toggle("d-none",!x),x&&w++}),c.classList.toggle("d-none",p&&w===0)})}),document.getElementById("btnCreateSchedule").onclick=()=>UI.openFormModal("schedule"),document.getElementById("btnBatchSchedule").onclick=()=>UI.openBatchScheduleModal();const k=document.getElementById("btnDayChecklistSchedule");k&&(k.onclick=()=>UI.openDayChecklistModal());const r=document.getElementById("btnAutoScheduleWizard");r&&(r.onclick=()=>UI.openAutoScheduleWizardModal());const b=document.getElementById("btnPrintSchedules");b&&(b.onclick=()=>UI.openPrintScheduleModal(l,t.data,a.data,d)),document.querySelectorAll(".btnAddToDay").forEach(p=>{p.onclick=function(){UI.openDayChecklistModal({hariKe:this.dataset.day||"1",tanggal:this.dataset.date||""})}}),document.querySelectorAll(".btnApplyDayDate").forEach(p=>{p.onclick=function(){const c=this.closest(".schedule-day-group"),w=c?c.querySelector(".schedule-day-date-input"):null,v=w?w.value:"",x=this.dataset.day||"";if(!v){UI.toast("Pilih tanggal terlebih dahulu.");return}UI.loading(!0),API.updateScheduleDayDate(x,v,B=>{UI.loading(!1),UI.toast(B.message),B.success&&UI.loadSchedules()})}}),document.querySelectorAll(".btnToggleDayStatus").forEach(p=>{p.onclick=function(){const c=this.dataset.day||"",w=this.dataset.status||"AKTIF";UI.loading(!0),API.toggleScheduleDayStatus(c,w,v=>{UI.loading(!1),UI.toast(v.message),v.success&&UI.loadSchedules()})}}),document.querySelectorAll(".btnToggleDayClass").forEach(p=>{p.onclick=function(){const c=this.dataset.day||"",w=this.dataset.class||"",v=this.dataset.next||"AKTIF";UI.loading(!0),API.updateScheduleDayAndClass({hariKe:c,classIds:w?[w]:[],status:v},x=>{UI.loading(!1),UI.toast(x.message),x.success&&UI.loadSchedules()})}}),document.querySelectorAll(".btnFilterDayClass").forEach(p=>{p.onclick=function(){const c=this.closest(".schedule-day-group");if(!c)return;const w=this.dataset.class||"",v=this.classList.contains("active");c.querySelectorAll(".btnFilterDayClass").forEach(C=>C.classList.remove("active","btn-primary","text-white"));const x=t.data.find(C=>String(C.ID)===w),B=x?String(x["Nama Kelas"]||"").toLowerCase():w.toLowerCase();c.querySelectorAll(".schedule-row-item").forEach(C=>{if(v)C.classList.remove("d-none");else{const I=(C.children[2]?C.children[2].textContent:"").trim().toLowerCase();C.classList.toggle("d-none",I!==B)}}),v||this.classList.add("active","btn-primary","text-white")}});const m=()=>{const p=document.querySelectorAll(".chkQuickPair:checked").length,c=document.getElementById("quickDayClassSummary");c&&(c.textContent=`${p} Pilihan`)};document.querySelectorAll(".chkQuickPair").forEach(p=>{p.onchange=m});const g=document.getElementById("btnQuickResetPairs");g&&(g.onclick=()=>{document.querySelectorAll(".chkQuickPair").forEach(p=>{p.checked=!1}),m()});const S=p=>{const c=Array.from(document.querySelectorAll(".chkQuickPair:checked")).map(B=>({hariKe:B.dataset.day||"",classId:B.dataset.class||""})),w=document.getElementById("quickDayClassDate"),v=document.getElementById("quickApplyDateChk");if(!c.length){UI.toast("Centang minimal 1 kelas pada Hari Ke- yang diinginkan.");return}const x=v&&v.checked&&w?w.value:"";UI.loading(!0),API.updateScheduleDayAndClass({pairs:c,status:p,tanggal:x},B=>{UI.loading(!1),UI.toast(B.message),B.success&&UI.loadSchedules()})},o=document.getElementById("btnQuickActivateDayClass"),h=document.getElementById("btnQuickDeactivateDayClass");o&&(o.onclick=()=>S("AKTIF")),h&&(h.onclick=()=>S("NONAKTIF")),document.querySelectorAll(".btnToggleScheduleStatus").forEach(p=>{p.onclick=function(){const c=this.dataset.id,w=this.dataset.next||"AKTIF";UI.loading(!0),API.toggleScheduleStatus(c,w,v=>{UI.loading(!1),UI.toast(v.message),v.success&&UI.loadSchedules()})}}),document.querySelectorAll(".btnEditSchedule").forEach(p=>{p.onclick=function(){UI.openFormModal("schedule",s.data.find(c=>String(c.ID)===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteSchedule").forEach(p=>{p.onclick=function(){UI.openDeleteModal("schedule",this.dataset.id)}}),document.querySelectorAll(".btnUnlockScheduleLink").forEach(p=>{p.onclick=function(){const c=this.dataset.id;UI.showConfirm({title:"Buka Kunci Link Jadwal",message:"Buka kunci dan kosongkan link jadwal ini agar guru bisa mengisi ulang?",confirmText:"Buka Kunci",confirmClass:"btn-warning text-dark"},()=>{UI.loading(!0),API.unlockScheduleFormLink(c,w=>{UI.loading(!1),UI.toast(w.message),w.success&&UI.loadSchedules()})})}}),document.querySelectorAll(".btnFillScheduleLink").forEach(p=>{p.onclick=function(){const c=this.dataset.id,w=this.dataset.link||"";UI.showPrompt({title:"Isi Link Ujian Siswa",label:"Masukkan link ujian siswa dari Google Form:",value:w,placeholder:"https://docs.google.com/forms/...",errorText:"Link ujian siswa harus diisi."},v=>{UI.loading(!0),API.saveAdminScheduleFormLink(c,v,x=>{UI.loading(!1),UI.toast(x.message),x.success&&UI.loadSchedules()})})}})})()})},openPrintScheduleModal(e,t,a,s){const l=document.getElementById("printSchedStatus"),i=document.getElementById("printSchedDay"),n=document.getElementById("printSchedClass"),d=document.getElementById("printSchedulePreview");if(!l||!i||!n||!d)return;const y=m=>{const g=String(m??"").trim(),S=g.replace(/\D/g,"");return S?String(parseInt(S,10)):g};i.innerHTML='<option value="ALL">Semua Hari</option>'+(s||[]).map(m=>`<option value="${UTIL.escapeHtml(m)}">${m?"Hari Ke-"+UTIL.escapeHtml(m):"Belum Masuk Hari Ke-"}</option>`).join("");const u=Array.from(new Set((e||[]).map(m=>String(m["ID Kelas"]||"").trim()).filter(Boolean)));n.innerHTML='<option value="ALL">Semua Kelas</option>'+u.map(m=>{const g=(t||[]).find(S=>String(S.ID)===m);return`<option value="${UTIL.escapeHtml(m)}">${UTIL.escapeHtml(g?g["Nama Kelas"]:m)}</option>`}).join("");const f=document.getElementById("adminSchoolName")&&document.getElementById("adminSchoolName").textContent.trim()||"PORTAL TEST",k=()=>{const m=l.value,g=i.value,S=n.value,o=c=>{const w=(t||[]).find(v=>String(v.ID)===String(c["ID Kelas"]));return String(w?w["Nama Kelas"]||c["ID Kelas"]:c["ID Kelas"]||"")},h=(e||[]).filter(c=>{const w=["AKTIF","ACTIVE"].includes(String(c.Status).toUpperCase());return!(m==="AKTIF"&&!w||g!=="ALL"&&y(c["Hari Ke"])!==g||S!=="ALL"&&String(c["ID Kelas"]||"").trim()!==S)}).sort((c,w)=>{const v=o(c).localeCompare(o(w),"id",{numeric:!0,sensitivity:"base"});if(v!==0)return v;const x=parseInt(y(c["Hari Ke"])||"9999",10),B=parseInt(y(w["Hari Ke"])||"9999",10);return x!==B?x-B:String(c["Jam Mulai"]||"").localeCompare(String(w["Jam Mulai"]||""))});if(!h.length)return'<div class="text-center py-4 text-secondary">Tidak ada jadwal yang sesuai filter.</div>';const p=h.map(c=>{const w=o(c),v=(a||[]).find(C=>String(C["ID Test"])===String(c["ID Test"])),x=y(c["Hari Ke"]),B=x?`Hari Ke-${x}`:"-";return`<tr>
                    <td><strong>${UTIL.escapeHtml(B)}</strong></td>
                    <td>${UTIL.escapeHtml(c.Tanggal||"-")}</td>
                    <td>${UTIL.escapeHtml(w)}</td>
                    <td><strong>${UTIL.escapeHtml(v?v["Nama Test"]:c["ID Test"])}</strong></td>
                </tr>`}).join("");return`
                <div class="text-center mb-3">
                    <h5 class="fw-bold mb-1">${UTIL.escapeHtml(f)}</h5>
                    <div class="fw-semibold">JADWAL PELAKSANAAN UJIAN</div>
                    <div class="small text-secondary">Dicetak pada: ${new Date().toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"})}</div>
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
                    <tbody>${p}</tbody>
                </table>`},r=()=>{d.innerHTML=k()};l.onchange=r,i.onchange=r,n.onchange=r,r(),document.getElementById("btnExecutePrintSchedule").onclick=()=>{const m=k(),g=window.open("","_blank");if(!g){UI.toast("Popup diblokir browser. Izinkan popup untuk mencetak jadwal.");return}g.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Jadwal Ujian - ${UTIL.escapeHtml(f)}</title>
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
                </head><body>${m}</body></html>`),g.document.close(),setTimeout(()=>{g.focus(),g.print()},250)},new bootstrap.Modal(document.getElementById("printScheduleModal")).show()},openAutoScheduleWizardModal(){UI.loading(!0),API.getSchedulesBundle(e=>{if(!e||!e.success){UI.loading(!1),UI.toast(e&&e.message||"Gagal memuat data jadwal.");return}API.getSubjects(t=>{UI.loading(!1);const a=e.data&&e.data.classes||[],s=e.data&&e.data.tests||[],l=t&&t.success&&Array.isArray(t.data)?t.data:[],i=document.getElementById("wizStartDate"),n=document.getElementById("wizTotalDays"),d=document.getElementById("wizSkipSunday"),y=document.getElementById("wizJamMulai"),u=document.getElementById("wizJamSelesai"),f=document.getElementById("wizTipeUjian"),k=document.getElementById("wizCalcSubjectsList"),r=document.getElementById("wizClassList"),b=document.getElementById("wizPreviewWrap"),m=document.getElementById("wizPreviewBody"),g=document.getElementById("btnWizSaveAll"),S=new Date;i&&(i.value=S.getFullYear()+"-"+String(S.getMonth()+1).padStart(2,"0")+"-"+String(S.getDate()).padStart(2,"0")),b&&b.classList.add("d-none"),g&&g.classList.add("d-none");const o=new Set,h=T=>/\b(mtk|matematika|ipa|ipas|fisika|kimia|eko|ekonomi|akuntansi|hitung)\b/i.test(`${T.ID||""} ${T["Nama Mapel"]||""}`);l.forEach(T=>{h(T)&&o.add(String(T.ID))});const p=new Set(a.map(T=>String(T.ID))),c=()=>{const T=document.getElementById("wizCalcBadge"),M=document.getElementById("wizClassBadge");T&&(T.textContent=`${o.size} Mapel`),M&&(M.textContent=`${p.size} Kelas`)};k&&(k.innerHTML=l.length?l.map((T,M)=>{const E=String(T.ID),A=`wizCalc_${M}_${E.replace(/[^A-Za-z0-9_-]/g,"_")}`,L=o.has(E)?"checked":"";return`
                            <label class="btn btn-xs btn-outline-danger bg-white text-dark d-inline-flex align-items-center gap-1 py-1 px-2 mb-0" style="cursor:pointer;" for="${A}">
                                <input class="form-check-input m-0 chkWizCalc" type="checkbox" value="${UTIL.escapeHtml(E)}" id="${A}" ${L}>
                                <span class="small fw-semibold">${UTIL.escapeHtml(T["Nama Mapel"]||E)}</span>
                            </label>`}).join(""):'<span class="small text-muted">Belum ada data mapel.</span>',k.querySelectorAll(".chkWizCalc").forEach(T=>{T.onchange=()=>{T.checked?o.add(T.value):o.delete(T.value),c()}}));const w=()=>{r&&(r.innerHTML=a.length?a.map((T,M)=>{const E=String(T.ID),A=`wizCls_${M}_${E.replace(/[^A-Za-z0-9_-]/g,"_")}`,L=p.has(E)?"checked":"";return`
                            <label class="btn btn-xs btn-outline-primary bg-white text-dark d-inline-flex align-items-center gap-1 py-1 px-2 mb-0" style="cursor:pointer;" for="${A}">
                                <input class="form-check-input m-0 chkWizCls" type="checkbox" value="${UTIL.escapeHtml(E)}" id="${A}" ${L}>
                                <span class="small fw-semibold">${UTIL.escapeHtml(T["Nama Kelas"]||E)}</span>
                            </label>`}).join(""):'<span class="small text-muted">Belum ada data kelas.</span>',r.querySelectorAll(".chkWizCls").forEach(T=>{T.onchange=()=>{T.checked?p.add(T.value):p.delete(T.value),c()}}),c())};w(),document.getElementById("btnWizAllClasses").onclick=()=>{a.forEach(T=>p.add(String(T.ID))),w()},document.getElementById("btnWizNoneClasses").onclick=()=>{p.clear(),w()};const v=(T,M)=>{const E=String(T||"").trim();if(!E||/semua/i.test(E))return!0;const A=String(M||"").match(/\d+/),L=A?parseInt(A[0],10):NaN,P=E.match(/(\d+)\s*[-–]\s*(\d+)/);if(P&&!isNaN(L))return L>=parseInt(P[1],10)&&L<=parseInt(P[2],10);const j=E.match(/\d+/);return j&&!isNaN(L)?L===parseInt(j[0],10):String(M||"").toLowerCase().includes(E.toLowerCase())||E.toLowerCase().includes(String(M||"").toLowerCase())};let x=[],B={};const C=(T,M,E)=>{const A={},L=M?new Date(M+"T00:00:00"):new Date;for(let P=1;P<=T;P++)E&&L.getDay()===0&&L.setDate(L.getDate()+1),A[P]=L.getFullYear()+"-"+String(L.getMonth()+1).padStart(2,"0")+"-"+String(L.getDate()).padStart(2,"0"),L.setDate(L.getDate()+1);return A},I=T=>{if(!m||!b||!g)return;b.classList.remove("d-none"),g.classList.toggle("d-none",x.length===0);const M=document.getElementById("wizPlanSummaryBadge");if(M&&(M.textContent=`${x.length} Jadwal (${T} Hari)`),!x.length){m.innerHTML='<div class="alert alert-warning mb-0">Tidak ada Bank Soal yang cocok dengan kelas terpilih.</div>';return}let E="";for(let A=1;A<=T;A++){const L=x.map((D,N)=>({it:D,idx:N})).filter(D=>D.it.hariKe===A).sort((D,N)=>D.it.className.localeCompare(N.it.className,"id",{numeric:!0})),P=L.filter(D=>D.it.isCalc).length,j=Array.from({length:T},(D,N)=>`<option value="${N+1}" ${N+1===A?"selected":""}>Hari Ke-${N+1}</option>`).join("");E+=`
                            <div class="card border shadow-sm">
                                <div class="card-header bg-light d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="badge bg-primary px-3 py-1">Hari Ke-${A}</span>
                                        <span class="badge bg-white text-dark border">${L.length} Jadwal</span>
                                        ${P>0?`<span class="badge bg-danger-subtle text-danger border border-danger-subtle">${P} Hitungan</span>`:""}
                                    </div>
                                    <div class="d-flex align-items-center gap-2">
                                        <label class="small fw-semibold mb-0">Tanggal:</label>
                                        <input type="date" class="form-control form-control-sm wiz-day-date-input" data-day="${A}" value="${UTIL.escapeHtml(B[A]||"")}" style="width:auto;">
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover mb-0 align-middle">
                                        <thead class="table-light"><tr><th>Kelas</th><th>Mapel / Bank Soal</th><th>Sifat</th><th width="140">Pindah Hari</th></tr></thead>
                                        <tbody>
                                            ${L.length?L.map(({it:D,idx:N})=>`
                                                <tr>
                                                    <td class="fw-semibold">${UTIL.escapeHtml(D.className)}</td>
                                                    <td>${UTIL.escapeHtml(D.testName)}</td>
                                                    <td>${D.isCalc?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Hitungan</span>':'<span class="badge bg-secondary-subtle text-dark border">Non-Hitungan</span>'}</td>
                                                    <td><select class="form-select form-select-sm wiz-move-day" data-idx="${N}">${j}</select></td>
                                                </tr>
                                            `).join(""):'<tr><td colspan="4" class="text-center text-muted small py-2">Kosong</td></tr>'}
                                        </tbody>
                                    </table>
                                </div>
                            </div>`}m.innerHTML=E,m.querySelectorAll(".wiz-day-date-input").forEach(A=>{A.onchange=function(){const L=parseInt(this.dataset.day,10);B[L]=this.value}}),m.querySelectorAll(".wiz-move-day").forEach(A=>{A.onchange=function(){const L=parseInt(this.dataset.idx,10),P=parseInt(this.value,10);x[L]&&P>=1&&(x[L].hariKe=P,I(T))}})};document.getElementById("btnWizGeneratePlan").onclick=()=>{const T=Math.max(1,Math.min(30,parseInt(n?n.value:"5",10)||5)),M=i?i.value:"",E=d?d.checked:!0;if(!M){UI.toast("Tanggal Hari Ke-1 wajib diisi.");return}if(!p.size){UI.toast("Pilih minimal 1 kelas.");return}B=C(T,M,E);const A=a.filter(_=>p.has(String(_.ID))),L=[];if(A.forEach(_=>{const K=String(_.ID),H=String(_["Nama Kelas"]||K);s.forEach(U=>{if(U.Status&&!["AKTIF","ACTIVE"].includes(String(U.Status).toUpperCase())||!v(U.Kelas,H))return;const F=String(U["ID Mapel"]||"").trim(),R=l.find(q=>String(q.ID)===F),G=R?String(R["Nama Mapel"]||F):F||String(U["Nama Test"]||""),V=o.has(F)||!F&&h({"Nama Mapel":G});L.push({classId:K,className:H,testId:String(U["ID Test"]),testName:String(U["Nama Test"]||U["ID Test"]),subjectId:F||G,subjectName:G,isCalc:V,hariKe:1})})}),!L.length){x=[],I(T);return}const P=new Map;L.forEach(_=>{const K=_.subjectId;P.has(K)||P.set(K,{key:K,isCalc:_.isCalc,items:[],classSet:new Set});const H=P.get(K);H.items.push(_),H.classSet.add(_.classId),_.isCalc&&(H.isCalc=!0)});const j=Array.from(P.values()).sort((_,K)=>_.isCalc!==K.isCalc?_.isCalc?-1:1:K.classSet.size-_.classSet.size),D={},N={},O={},Q={};for(let _=1;_<=T;_++)O[_]=0,Q[_]=0;A.forEach(_=>{const K=String(_.ID);D[K]={},N[K]={};for(let H=1;H<=T;H++)D[K][H]=0,N[K][H]=0}),j.forEach(_=>{let K=1,H=1/0;for(let U=1;U<=T;U++){let F=0,R=0;_.classSet.forEach(V=>{const q=(N[V][U]||0)+(_.isCalc?1:0),J=(D[V][U]||0)+1;q>F&&(F=q),J>R&&(R=J)});const G=(_.isCalc?F>1?F*1e4:Q[U]*500:0)+R*100+O[U];G<H&&(H=G,K=U)}_.items.forEach(U=>{U.hariKe=K,D[U.classId][K]=(D[U.classId][K]||0)+1,U.isCalc&&(N[U.classId][K]=(N[U.classId][K]||0)+1),O[K]++}),_.isCalc&&Q[K]++}),T>1&&A.forEach(_=>{const K=String(_.ID);for(let H=0;H<20;H++){let U=1,F=1;for(let G=2;G<=T;G++)D[K][G]<D[K][U]&&(U=G),D[K][G]>D[K][F]&&(F=G);if(D[K][F]-D[K][U]<=1)break;let R=L.find(G=>G.classId===K&&G.hariKe===F&&!G.isCalc);if(!R&&(N[K][U]||0)===0&&(R=L.find(G=>G.classId===K&&G.hariKe===F)),!R)break;R.hariKe=U,D[K][F]--,D[K][U]++,R.isCalc&&(N[K][F]--,N[K][U]++)}}),x=L,I(T)},g&&(g.onclick=()=>{if(!x.length){UI.toast("Susun rancangan jadwal terlebih dahulu.");return}const T=y&&y.value||"08:00",M=u&&u.value||"09:30",E=f&&f.value||"Utama",A=x.map(L=>({hariKe:String(L.hariKe),tanggal:B[L.hariKe]||"",jamMulai:T,jamSelesai:M,classId:L.classId,testId:L.testId,tipeUjian:E}));UI.loading(!0),API.saveWizardSchedules({items:A},L=>{if(UI.loading(!1),UI.toast(L&&L.message||"Jadwal wizard tersimpan."),L&&L.success){const P=document.getElementById("autoScheduleWizardModal");P&&bootstrap.Modal.getInstance(P)&&bootstrap.Modal.getInstance(P).hide(),UI.loadSchedules()}})}),new bootstrap.Modal(document.getElementById("autoScheduleWizardModal")).show()})})}}),Object.assign(UI,{loadSettings(){UI.loading(!0),UI.setActiveMenu("menuSettings"),API.getSettings(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}const t=e.data||{},a=t["URL Portal Semua"]||t["URL Portal Petugas"]||window.location.href,s=t["URL Portal Siswa"]||UTIL.withPortalMode(a,"siswa"),l=t["URL Portal Guru"]||UTIL.withPortalMode(a,"guru"),i=t["URL Portal Semua"]||UTIL.withPortalMode(a,"all"),n=t["URL Portal Admin"]||UTIL.withPortalMode(a,"admin");document.getElementById("pageTitle").textContent="Pengaturan",document.getElementById("adminContent").innerHTML=`
                <div class="row justify-content-center">
                    <div class="col-lg-8">
                        <div class="card shadow-sm border-0 rounded-4">
                            <div class="card-body p-4">
                                <h4 class="fw-bold mb-4">Pengaturan Aplikasi</h4>
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">Nama Sekolah <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control" id="set_schoolName" value="${UTIL.escapeHtml(t["Nama Sekolah"]||"")}">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label fw-semibold">URL Logo Sekolah <span class="text-muted">(Opsional)</span></label>
                                    <input type="text" class="form-control" id="set_logo" value="${UTIL.escapeHtml(t.Logo||"")}" placeholder="https:&#47;&#47;...">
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
                                                <input type="text" class="form-control form-control-sm" id="studentPortalShareUrl" value="${UTIL.escapeHtml(s)}" readonly>
                                                <button type="button" class="btn btn-outline-primary btn-sm" id="btnCopyStudentUrl"><i class="bi bi-link-45deg"></i> Salin Link</button>
                                            </div>
                                        </div>
                                        <div class="mb-2">
                                            <label class="form-label fw-semibold small mb-1">PIN Siswa</label>
                                            <div class="input-group">
                                                <input type="text" class="form-control form-control-sm fw-bold" id="studentPortalSharePin" value="${UTIL.escapeHtml(t["Password Portal"]||"")}" readonly>
                                                <button type="button" class="btn btn-outline-primary btn-sm" id="btnCopyStudentPin"><i class="bi bi-key"></i> Salin PIN</button>
                                            </div>
                                        </div>
                                        <textarea class="form-control form-control-sm" id="studentPortalShareMessage" rows="4" readonly></textarea>
                                    </div>

                                    <div class="p-3 mb-3 rounded-3 border bg-white">
                                        <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle mb-1">2. Khusus Guru</span>
                                        <div class="text-secondary small mb-2">Khusus halaman login &amp; panel Guru (tanpa menu Siswa dan login Admin).</div>
                                        <div class="input-group">
                                            <input type="text" class="form-control form-control-sm" id="teacherPortalShareUrl" value="${UTIL.escapeHtml(l)}" readonly>
                                            <button type="button" class="btn btn-outline-primary btn-sm" id="btnCopyTeacherUrl"><i class="bi bi-link-45deg"></i> Salin Link</button>
                                        </div>
                                    </div>

                                    <div class="p-3 mb-2 rounded-3 border bg-white">
                                        <span class="badge bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle mb-1">3. Semuanya (Siswa, Guru &amp; Admin)</span>
                                        <div class="text-secondary small mb-2">Portal lengkap dengan pilihan akses Siswa, Guru, dan Admin (URL utama tanpa parameter juga membuka mode ini).</div>
                                        <div class="input-group">
                                            <input type="text" class="form-control form-control-sm" id="allPortalShareUrl" value="${UTIL.escapeHtml(i)}" readonly>
                                            <button type="button" class="btn btn-outline-primary btn-sm" id="btnCopyAllUrl"><i class="bi bi-link-45deg"></i> Salin Link</button>
                                        </div>
                                    </div>

                                    <div class="pt-2 mt-2 border-top">
                                        <div class="small text-secondary mb-1">Shortcut Khusus Admin (opsional):</div>
                                        <div class="input-group input-group-sm">
                                            <input type="text" class="form-control" id="adminPortalShareUrl" value="${UTIL.escapeHtml(n)}" readonly>
                                            <button type="button" class="btn btn-outline-secondary" id="btnCopyAdminUrl"><i class="bi bi-link-45deg"></i> Salin</button>
                                        </div>
                                    </div>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label fw-semibold">PIN Portal Siswa <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="set_portalPassword" value="${UTIL.escapeHtml(t["Password Portal"]||"")}">
                                        <button class="btn btn-outline-secondary fw-semibold" type="button" id="btnGenPortalPassword"><i class="bi bi-shuffle"></i> Acak PIN</button>
                                    </div>
                                    <div class="form-text text-muted">PIN yang digunakan oleh siswa untuk login masuk ke portal test.</div>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label fw-semibold">Sandi Buka Tab Baru (Siswa) <span class="text-danger">*</span></label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" id="set_newTabPassword" value="${UTIL.escapeHtml(t["Sandi Tab Baru"]||"123456")}">
                                        <button class="btn btn-outline-secondary fw-semibold" type="button" id="btnGenNewTabPassword"><i class="bi bi-shuffle"></i> Acak Sandi</button>
                                    </div>
                                    <div class="form-text text-muted">Sandi yang wajib dimasukkan saat siswa menekan tombol <strong>Buka Tab Baru</strong> pada halaman ujian.</div>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label fw-semibold">Batas Maksimal Pelanggaran Ujian (Anti-Contek)</label>
                                    <div class="input-group">
                                        <input type="number" class="form-control" id="set_maxViolations" min="0" max="99" value="${UTIL.escapeHtml(t["Maks Pelanggaran"]!==void 0&&t["Maks Pelanggaran"]!==""?t["Maks Pelanggaran"]:"3")}">
                                        <button type="button" class="btn btn-outline-primary fw-semibold" onclick="document.getElementById('set_maxViolations').value='0'">Tidak Dibatasi (0)</button>
                                        <button type="button" class="btn btn-outline-secondary fw-semibold" onclick="document.getElementById('set_maxViolations').value='3'">3x</button>
                                        <button type="button" class="btn btn-outline-secondary fw-semibold" onclick="document.getElementById('set_maxViolations').value='5'">5x</button>
                                        <button type="button" class="btn btn-outline-secondary fw-semibold" onclick="document.getElementById('set_maxViolations').value='10'">10x</button>
                                    </div>
                                    <div class="form-text text-muted">Isi <strong>0 (Tidak Dibatasi)</strong> jika pelanggaran hanya dicatat &amp; muncul peringatan tanpa mengunci ujian siswa. Isi <strong>1\u201399</strong> untuk mengunci otomatis saat batas tercapai.</div>
                                </div>
                                <div class="mb-4">
                                    <label class="form-label fw-semibold">Link Referensi Materi (Google Doc / Folder Drive)</label>
                                    <input type="url" class="form-control" id="set_materialRefUrl" value="${UTIL.escapeHtml(t["Link Referensi Materi"]||"")}" placeholder="https://docs.google.com/document/d/... atau https://drive.google.com/drive/folders/...">
                                    <div class="form-text text-muted">Tempel 1 link Google Doc daftar/isi materi atau Folder Drive berisi file materi. Saat Admin/Guru mengetik di AI Soal, judul materi &amp; ringkasannya otomatis dicari dari sini sesuai Kelas &amp; Mapel.</div>
                                </div>
                                <hr>
                                <h5 class="fw-bold mt-4 mb-3 text-secondary">Kredensial Administrator</h5>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Username Admin <span class="text-danger">*</span></label>
                                        <input type="text" class="form-control" id="set_adminUsername" value="${UTIL.escapeHtml(t["Username Admin"]||"")}">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label fw-semibold">Password Admin <span class="text-danger">*</span></label>
                                        <div class="input-group">
                                            <input type="password" class="form-control" id="set_adminPassword" value="${UTIL.escapeHtml(t["Password Admin"]||"")}">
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
                                    <input type="hidden" id="set_apiKeyMode" value="${UTIL.escapeHtml(t["Mode API Key"]||"TERPUSAT")}">
                                    <div class="btn-group w-100 mb-2" role="group">
                                        <button type="button" id="btnModeTerpusat" class="btn ${(t["Mode API Key"]||"TERPUSAT")!=="PER_GURU"?"btn-primary fw-bold":"btn-outline-primary"}">
                                            <i class="bi bi-building-lock me-1"></i> API Key Terpusat (Admin)
                                        </button>
                                        <button type="button" id="btnModePerGuru" class="btn ${t["Mode API Key"]==="PER_GURU"?"btn-primary fw-bold":"btn-outline-primary"}">
                                            <i class="bi bi-people-fill me-1"></i> API Key Masing-masing Guru
                                        </button>
                                    </div>
                                    <div id="apiKeyModeDesc" class="small text-secondary">
                                        ${t["Mode API Key"]==="PER_GURU"?"Setiap guru menggunakan Gemini API Key miliknya sendiri (diatur di akun Guru / Panel Guru).":"Semua Admin &amp; Guru menggunakan 1 API Key Terpusat milik sekolah di bawah ini."}
                                    </div>
                                </div>
                                <div class="mb-4">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <label class="form-label fw-semibold mb-0">Gemini API Key Terpusat (Admin) <span class="text-muted">(Opsional)</span></label>
                                        <button type="button" id="btnHashAllKeysNow" class="btn btn-xs btn-outline-success py-0 px-2 small">
                                            <i class="bi bi-shield-lock me-1"></i>Hash Ulang API Key Sheet
                                        </button>
                                    </div>
                                    <textarea class="form-control font-monospace" id="set_geminiKey" rows="3" placeholder="AIza... (bisa isi lebih dari 1 API Key, pisahkan per baris / Enter atau koma)">${UTIL.escapeHtml(t["Gemini API Key"]||"")}</textarea>
                                    <div class="form-text">
                                        Dapatkan API Key gratis di <a href="https:&#47;&#47;aistudio.google.com/app/apikey" target="_blank">Google AI Studio</a>.
                                        <strong>Multi-API Key:</strong> Isi 1 key per baris (atau pisahkan koma). Jika Key #1 kuotanya habis/limit, sistem otomatis berpindah ke Key #2, #3, dst.
                                        API Key otomatis di-<strong>hash SHA-256</strong> di Spreadsheet &amp; dienkripsi di Vault server.
                                        ${t["Gemini API Key Hash"]?`<div class="mt-1"><span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-shield-lock-fill me-1"></i>Terproteksi${Number(t["Gemini API Key Count"]||0)>1?` (${Number(t["Gemini API Key Count"])} API Key)`:""}</span> <code class="small">${UTIL.escapeHtml(t["Gemini API Key Hash"].slice(0,27))}...</code></div>`:""}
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
                </div>`;const d=()=>{const b=document.getElementById("studentPortalShareUrl").value.trim(),m=document.getElementById("set_portalPassword").value.trim();document.getElementById("studentPortalSharePin").value=m,document.getElementById("studentPortalShareMessage").value=`Link Portal Siswa:
${b}

PIN: ${m}

Silakan buka link, masukkan PIN, lalu isi Nama Lengkap sesuai data sekolah.`};document.getElementById("set_portalPassword").addEventListener("input",d),document.getElementById("btnCopyStudentUrl").onclick=()=>{UTIL.copyText(document.getElementById("studentPortalShareUrl").value,"Link portal khusus siswa berhasil disalin.")},document.getElementById("btnCopyTeacherUrl").onclick=()=>{UTIL.copyText(document.getElementById("teacherPortalShareUrl").value,"Link portal khusus guru berhasil disalin.")},document.getElementById("btnCopyAllUrl").onclick=()=>{UTIL.copyText(document.getElementById("allPortalShareUrl").value,"Link portal semuanya (Siswa, Guru & Admin) berhasil disalin.")},document.getElementById("btnCopyAdminUrl").onclick=()=>{UTIL.copyText(document.getElementById("adminPortalShareUrl").value,"Link shortcut khusus admin berhasil disalin.")},document.getElementById("btnCopyStudentPin").onclick=()=>{UTIL.copyText(document.getElementById("studentPortalSharePin").value,"PIN siswa berhasil disalin.")},document.getElementById("btnCopyStudentShare").onclick=()=>{d(),UTIL.copyText(document.getElementById("studentPortalShareMessage").value,"Pesan untuk siswa berhasil disalin.")},d(),document.getElementById("btnGenPortalPassword").onclick=()=>{const b="0123456789";let m="";for(let g=0;g<6;g++)m+=b.charAt(Math.floor(Math.random()*b.length));document.getElementById("set_portalPassword").value=m,d(),UI.toast("PIN Portal acak berhasil dibuat (tekan Simpan untuk menyimpan).")},document.getElementById("btnGenNewTabPassword").onclick=()=>{const b="0123456789";let m="";for(let g=0;g<6;g++)m+=b.charAt(Math.floor(Math.random()*b.length));document.getElementById("set_newTabPassword").value=m,UI.toast("Sandi Buka Tab Baru acak berhasil dibuat (tekan Simpan untuk menyimpan).")},document.getElementById("btnGenAdminPassword").onclick=()=>{const b="ABCDEFGHJKLMNOPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";let m="";for(let g=0;g<8;g++)m+=b.charAt(Math.floor(Math.random()*b.length));document.getElementById("set_adminPassword").value=m,document.getElementById("set_adminPassword").type="text",document.getElementById("btnToggleAdminPassword").innerHTML='<i class="bi bi-eye-slash"></i>',UI.toast("Password Admin acak berhasil dibuat (tekan Simpan untuk menyimpan).")},document.getElementById("btnToggleAdminPassword").onclick=()=>{const b=document.getElementById("set_adminPassword"),m=document.getElementById("btnToggleAdminPassword");b.type==="password"?(b.type="text",m.innerHTML='<i class="bi bi-eye-slash"></i>'):(b.type="password",m.innerHTML='<i class="bi bi-eye"></i>')};const y=b=>{const m=b==="PER_GURU";document.getElementById("set_apiKeyMode").value=m?"PER_GURU":"TERPUSAT";const g=document.getElementById("btnModeTerpusat"),S=document.getElementById("btnModePerGuru");g&&(g.className="btn "+(m?"btn-outline-primary":"btn-primary fw-bold")),S&&(S.className="btn "+(m?"btn-primary fw-bold":"btn-outline-primary"));const o=document.getElementById("apiKeyModeDesc");o&&(o.innerHTML=m?"Setiap guru menggunakan Gemini API Key miliknya sendiri (diatur di akun Guru / Panel Guru).":"Semua Admin &amp; Guru menggunakan 1 API Key Terpusat milik sekolah di bawah ini.")},u=b=>{UI.loading(!0),API.setApiKeyMode(b,m=>{UI.loading(!1),UI.toast(m.message),m.success&&m.data&&y(m.data.mode)})},f=document.getElementById("btnModeTerpusat"),k=document.getElementById("btnModePerGuru");f&&(f.onclick=()=>u("TERPUSAT")),k&&(k.onclick=()=>u("PER_GURU"));const r=document.getElementById("btnHashAllKeysNow");r&&(r.onclick=()=>{UI.loading(!0),API.hashAllApiKeys(b=>{UI.loading(!1),UI.toast(b.message),b.success&&UI.loadSettings()})}),document.getElementById("btnSaveSettings").onclick=()=>{const b={"Nama Sekolah":document.getElementById("set_schoolName").value.trim(),Logo:document.getElementById("set_logo").value.trim(),"Password Portal":document.getElementById("set_portalPassword").value.trim(),"Sandi Tab Baru":document.getElementById("set_newTabPassword").value.trim(),"Maks Pelanggaran":String(Math.max(0,parseInt(document.getElementById("set_maxViolations")&&document.getElementById("set_maxViolations").value||"3",10)||0)),"Link Referensi Materi":document.getElementById("set_materialRefUrl")?document.getElementById("set_materialRefUrl").value.trim():"","Username Admin":document.getElementById("set_adminUsername").value.trim(),"Password Admin":document.getElementById("set_adminPassword").value.trim(),"Gemini API Key":document.getElementById("set_geminiKey").value.trim(),"Mode API Key":document.getElementById("set_apiKeyMode").value.trim()||"TERPUSAT"};if(!b["Nama Sekolah"]||!b["Password Portal"]||!b["Sandi Tab Baru"]||!b["Username Admin"]||!b["Password Admin"]){UI.toast("Semua kolom bertanda * wajib diisi.");return}UI.loading(!0),API.saveSettings(b,m=>{UI.loading(!1),UI.toast(m.message),m.success&&UI.applySchoolInfo({schoolName:b["Nama Sekolah"],logo:b.Logo,maxViolations:b["Maks Pelanggaran"]})})}})},loadStudentChecklist(e,t){const a=(t||UI._activeChecklistGroup||"bedali").toLowerCase()==="kuttab"?"kuttab":"bedali";UI._activeChecklistGroup=a,UI.setActiveMenu("menuChecklist"),document.getElementById("pageTitle").innerText="Ceklist Kehadiran & Mapel Ujian",UI.loading(!0),API.getStudentChecklistData(!!e,a,s=>{if(UI.loading(!1),!s||!s.success){UI.toast(s&&s.message||"Gagal memuat data ceklist ujian.");return}try{UI.renderStudentChecklistView_(s.data||{})}catch(l){UI.toast("Gagal menampilkan ceklist: "+(l&&l.message?l.message:l))}})},ensureSheetJsLoaded_(e){if(window.XLSX){e(!0);return}const t=document.createElement("script");t.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",t.onload=()=>e(!0),t.onerror=()=>e(!1),document.head.appendChild(t)},parseRosterMatrix_(e){if(!Array.isArray(e)||!e.length)return[];let t=-1,a={no:-1,nisn:-1,nama:-1,lp:-1,tempat:-1,tgl:-1,kelas:-1,ket:-1};for(let i=0;i<Math.min(e.length,25);i++){const n=(e[i]||[]).map(u=>String(u||"").trim().toLowerCase()),d=n.findIndex(u=>u==="nama peserta"||u==="nama siswa"||u==="nama lengkap"||u==="nama"),y=n.findIndex(u=>u==="kelas"||u==="rombel"||u==="tingkat");if(d!==-1){t=i,a.nama=d,a.kelas=y,a.no=n.findIndex(u=>u==="no"||u==="no."||u==="nomor"),a.nisn=n.findIndex(u=>u==="nisn"||u==="nis"||u==="no peserta"),a.lp=n.findIndex(u=>u==="l/p"||u==="jk"||u==="jenis kelamin"),a.tempat=n.findIndex(u=>u.indexOf("tempat")!==-1),a.tgl=n.findIndex(u=>u.indexOf("tanggal")!==-1||u.indexOf("tgl")!==-1),a.ket=n.findIndex(u=>u.indexOf("ket")!==-1);break}}const s=[],l=t!==-1?t+1:0;for(let i=l;i<e.length;i++){const n=e[i]||[],d=a.nama!==-1?n[a.nama]:n[2]||n[1]||n[0],y=String(d||"").trim();if(!y)continue;const u=y.toLowerCase();if(u.indexOf("kepala pkbm")!==-1||u.indexOf("pengurus pondok")!==-1||u.indexOf("nyoto supriyadi")!==-1||t===-1&&(u==="nama"||u==="nama peserta"))continue;const f=a.kelas!==-1?n[a.kelas]:n[6]||n[3]||"",k=String(f||"").trim();!k&&!n[a.nisn]&&!n[a.no]&&u.indexOf("lawang")!==-1||s.push({no:a.no!==-1?String(n[a.no]||"").trim():String(s.length+1),nisn:a.nisn!==-1?String(n[a.nisn]||"").trim():"",nama:y,lp:a.lp!==-1?String(n[a.lp]||"").trim():"",tempatLahir:a.tempat!==-1?String(n[a.tempat]||"").trim():"",tanggalLahir:a.tgl!==-1?String(n[a.tgl]||"").trim():"",kelas:k,keterangan:a.ket!==-1?String(n[a.ket]||"").trim():""})}return s},parseRosterCsvOrTsv_(e){const t=String(e||"").split(/\r?\n/).filter(l=>l.trim()!=="");if(!t.length)return[];const a=t.some(l=>l.indexOf("	")!==-1)?"	":t.some(l=>l.indexOf(";")!==-1)?";":",",s=t.map(l=>{if(a==="	")return l.split("	");const i=[];let n="",d=!1;for(let y=0;y<l.length;y++){const u=l[y];u==='"'?d=!d:u===a&&!d?(i.push(n),n=""):n+=u}return i.push(n),i});return UI.parseRosterMatrix_(s)},renderStudentChecklistView_(e){const t=document.getElementById("adminContent"),a=e.rosterCount||0,s=e.doneStudents||0,l=e.notDoneStudents||0,i=e.pendingConfirm||[],n=e.autoAligned||[],d=e.checklistRows||[],y=e.rosterOptions||[],u=e.ssUrl||"",f=e.folderName||"Google Drive",k=new Set;d.forEach(E=>{E.kelas&&k.add(E.kelas)});const r=Array.from(k).sort((E,A)=>E.localeCompare(A,"id",{numeric:!0}));let b="";i.length>0&&(b=`
                <div class="card border-warning shadow-sm mb-4">
                    <div class="card-header bg-warning-subtle d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div>
                            <h6 class="mb-0 fw-bold text-dark"><i class="bi bi-person-exclamation text-warning"></i> Konfirmasi Penyelarasan Nama (${i.length})</h6>
                            <small class="text-muted">Nama siswa di ujian mirip atau belum cocok persis dengan daftar peserta. Konfirmasi sekali saja agar otomatis tersimpan.</small>
                        </div>
                        <button type="button" id="btnApproveAllGood" class="btn btn-sm btn-warning fw-bold text-dark">
                            <i class="bi bi-check2-all"></i> Setujui Semua Saran \u226575%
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
                                    ${i.map((E,A)=>{const L=E.candidates||[],P=L[0],j=L.map(N=>`<option value="${UTIL.escapeHtml(N.key)}" ${P&&P.key===N.key?"selected":""}>\u2605 ${UTIL.escapeHtml(N.nama)} (${UTIL.escapeHtml(N.kelas||"-")} \u2022 ${N.score}%)</option>`).join(""),D=y.map(N=>`<option value="${UTIL.escapeHtml(N.key)}">${UTIL.escapeHtml(N.nama)} (${UTIL.escapeHtml(N.kelas||"-")})</option>`).join("");return`
                                            <tr data-pending-idx="${A}">
                                                <td class="fw-semibold">${UTIL.escapeHtml(E.rawName)}</td>
                                                <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(E.rawClass||"-")}</span></td>
                                                <td><small class="text-muted">${UTIL.escapeHtml((E.subjects||[]).join(", "))}</small></td>
                                                <td>
                                                    <select class="form-select form-select-sm chk-target-select" data-idx="${A}">
                                                        <option value="">-- Pilih Nama Resmi --</option>
                                                        ${j?`<optgroup label="Saran Terdekat">${j}</optgroup>`:""}
                                                        <optgroup label="Semua Peserta">${D}</optgroup>
                                                    </select>
                                                </td>
                                                <td class="text-end text-nowrap">
                                                    <button type="button" class="btn btn-sm btn-success btn-chk-approve" data-idx="${A}" title="Simpan Penyelarasan ke Nama Resmi">
                                                        <i class="bi bi-check-lg"></i> Setujui
                                                    </button>
                                                    <button type="button" class="btn btn-sm btn-outline-primary btn-chk-addnew" data-idx="${A}" title="Tambahkan nama ini sebagai peserta baru di daftar">
                                                        <i class="bi bi-person-plus"></i> + Daftar
                                                    </button>
                                                    <button type="button" class="btn btn-sm btn-outline-secondary btn-chk-ignore" data-idx="${A}" title="Abaikan nama ini">
                                                        <i class="bi bi-x-lg"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `}).join("")}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            `);let m="";n.length>0&&(m=`
                <div class="mb-3">
                    <button class="btn btn-sm btn-outline-info" type="button" data-bs-toggle="collapse" data-bs-target="#collapseAutoAligned">
                        <i class="bi bi-magic"></i> ${n.length} Nama Otomatis Diselaraskan (Lihat)
                    </button>
                    <div class="collapse mt-2" id="collapseAutoAligned">
                        <div class="card card-body py-2 px-3 bg-light small">
                            <div class="row g-2">
                                ${n.map(E=>`
                                    <div class="col-md-6">
                                        <span class="text-muted">${UTIL.escapeHtml(E.rawName)} (${UTIL.escapeHtml(E.rawClass||"-")})</span>
                                        <i class="bi bi-arrow-right mx-1 text-primary"></i>
                                        <strong class="text-success">${UTIL.escapeHtml(E.targetName)}</strong>
                                        <span class="badge bg-info-subtle text-info-emphasis ms-1">${E.confidence}%</span>
                                    </div>
                                `).join("")}
                            </div>
                        </div>
                    </div>
                </div>
            `);const g=(e.group||UI._activeChecklistGroup||"bedali").toLowerCase()==="kuttab"?"kuttab":"bedali";UI._activeChecklistGroup=g;const S=e.groupLabel||(g==="kuttab"?"Kuttab":"Bedali"),o=e.ssName||(g==="kuttab"?"Ceklist_Ujian_Kuttab":"Ceklist_Ujian_Siswa");t.innerHTML=`
            <div class="card border-0 shadow-sm mb-3">
                <div class="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div>
                        <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                            <h5 class="mb-0 fw-bold"><i class="bi bi-card-checklist text-primary"></i> Ceklist Peserta &amp; Mapel Ujian</h5>
                            <div class="btn-group btn-group-sm" role="group">
                                <button type="button" class="btn ${g==="bedali"?"btn-primary fw-bold":"btn-outline-primary"} btn-chk-group" data-group="bedali">
                                    <i class="bi bi-building"></i> TKB Bedali
                                </button>
                                <button type="button" class="btn ${g==="kuttab"?"btn-primary fw-bold":"btn-outline-primary"} btn-chk-group" data-group="kuttab">
                                    <i class="bi bi-building"></i> TKB Kuttab
                                </button>
                            </div>
                        </div>
                        <small class="text-muted">Aktif: <strong>TKB ${UTIL.escapeHtml(S)}</strong> \u2022 Lokasi Spreadsheet: <strong>${UTIL.escapeHtml(f)} / ${UTIL.escapeHtml(o)}</strong></small>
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
                        ${u?`<a href="${UTIL.escapeHtml(u)}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-success fw-semibold"><i class="bi bi-box-arrow-up-right"></i> Buka Spreadsheet</a>`:""}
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
                        <div class="fs-3 fw-bold text-primary">${a}</div>
                    </div></div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card border-0 shadow-sm h-100"><div class="card-body">
                        <div class="text-muted small">Sudah Ujian (\u22651 Mapel)</div>
                        <div class="fs-3 fw-bold text-success">${s}</div>
                    </div></div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card border-0 shadow-sm h-100"><div class="card-body">
                        <div class="text-muted small">Belum Ujian</div>
                        <div class="fs-3 fw-bold text-danger">${l}</div>
                    </div></div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card border-0 shadow-sm h-100"><div class="card-body">
                        <div class="text-muted small">Perlu Konfirmasi Nama</div>
                        <div class="fs-3 fw-bold text-warning">${i.length}</div>
                    </div></div>
                </div>
            </div>

            ${e.daySummaries&&e.daySummaries.length?`
                <div class="card border-0 shadow-sm mb-3">
                    <div class="card-body py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                        <div class="d-flex flex-wrap align-items-center gap-2">
                            <span class="small fw-bold text-muted me-1"><i class="bi bi-calendar-event"></i> Belum per Hari:</span>
                            ${e.daySummaries.map(E=>`
                                <span class="badge ${E.pendingCount>0?"bg-warning-subtle text-dark border border-warning-subtle":"bg-success-subtle text-success border border-success-subtle"} px-2 py-1" title="Mapel: ${UTIL.escapeHtml((E.subjects||[]).join(", "))}">
                                    Hari ${E.dayIndex} (${UTIL.escapeHtml(E.shortDayDate)}): <strong>${E.pendingCount} belum</strong>
                                    ${E.subjects&&E.subjects.length?`<span class="fw-normal text-muted ms-1">[${UTIL.escapeHtml(E.subjects.slice(0,3).join(", "))}${E.subjects.length>3?", ...":""}]</span>`:""}
                                </span>
                            `).join("")}
                        </div>
                        <button type="button" id="btnResetChecklistDays" class="btn btn-xs btn-outline-secondary" title="Baca ulang Hari 1 & Hari 2 dari jadwal aktif terbaru">
                            <i class="bi bi-arrow-repeat"></i> Reset Hari Jadwal
                        </button>
                    </div>
                </div>
            `:""}

            <div class="card border-0 shadow-sm mb-4">
                <div class="card-body py-2 px-3">
                    <div class="row g-2 align-items-center">
                        <div class="col-md-auto">
                            <span class="small fw-bold text-dark"><i class="bi bi-palette text-primary me-1"></i>Link Spreadsheet Seni Budaya (${UTIL.escapeHtml(S)}):</span>
                        </div>
                        <div class="col-md">
                            <input type="url" id="chkSeniUrlInput" class="form-control form-control-sm" value="${UTIL.escapeHtml(e.seniSourceUrl||"")}" placeholder="Tempel link Google Spreadsheet respon Seni Budaya ${UTIL.escapeHtml(S)} di sini...">
                        </div>
                        <div class="col-md-auto d-flex gap-1">
                            <button type="button" id="btnSaveSeniUrl" class="btn btn-sm btn-primary fw-semibold">
                                <i class="bi bi-save"></i> Simpan Link Seni
                            </button>
                            ${e.seniSourceUrl?`<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(e.seniSourceUrl))}" target="_blank" rel="noopener" class="btn btn-sm btn-outline-secondary" title="Buka Spreadsheet Seni Budaya"><i class="bi bi-box-arrow-up-right"></i></a>`:""}
                        </div>
                    </div>
                </div>
            </div>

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

            ${b}
            ${m}

            <div class="card border-0 shadow-sm">
                <div class="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div class="d-flex align-items-center gap-2">
                        <h6 class="mb-0 fw-bold">Daftar Ceklist Siswa (${d.length})</h6>
                        ${a>0?`
                            <button type="button" id="btnToggleChecklistTable" class="btn btn-sm btn-primary fw-semibold">
                                <i class="bi bi-table"></i> Tampilkan Daftar (${d.length} Siswa)
                            </button>
                        `:""}
                    </div>
                    <div id="chkTableFiltersWrap" class="d-flex flex-wrap gap-2 d-none">
                        <input type="text" id="chkSearchInput" class="form-control form-control-sm" style="width:200px;" placeholder="Cari nama / NISN...">
                        <select id="chkClassFilter" class="form-select form-select-sm" style="width:150px;">
                            <option value="">Semua Kelas</option>
                            ${r.map(E=>`<option value="${UTIL.escapeHtml(E)}">${UTIL.escapeHtml(E)}</option>`).join("")}
                        </select>
                        <select id="chkStatusFilter" class="form-select form-select-sm" style="width:160px;">
                            <option value="">Semua Status</option>
                            <option value="DONE">Sudah Ujian</option>
                            <option value="NOT_DONE">Belum Ujian</option>
                        </select>
                    </div>
                </div>
                <div id="chkTableBodyWrap" class="card-body p-0 ${a===0?"":"d-none"}">
                    ${a===0?`
                        <div class="p-4 text-center text-muted">
                            Belum ada daftar peserta. Klik <strong>Import Excel / CSV</strong> atau <strong>Paste Daftar Nama</strong> di atas untuk memulai.
                        </div>
                    `:`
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
        `;let h=1;const p=10;let c=!1;const w=()=>{if(!c)return;const E=document.getElementById("chkTableBody");if(!E)return;const A=(document.getElementById("chkSearchInput")?.value||"").trim().toLowerCase(),L=document.getElementById("chkClassFilter")?.value||"",P=document.getElementById("chkStatusFilter")?.value||"",j=d.filter(H=>!(L&&H.kelas!==L||P==="DONE"&&H.totalDone===0||P==="NOT_DONE"&&H.totalDone>0||A&&H.nama.toLowerCase().indexOf(A)===-1&&(H.nisn||"").toLowerCase().indexOf(A)===-1)),D=j.length,N=Math.max(1,Math.ceil(D/p));h>N&&(h=N);const O=(h-1)*p,Q=j.slice(O,O+p),_=document.getElementById("chkPageInfo");_&&(_.textContent=D?`Menampilkan ${O+1}\u2013${Math.min(O+p,D)} dari ${D} siswa (Halaman ${h}/${N})`:"0 siswa ditemukan");const K=document.getElementById("chkPagination");if(K)if(N<=1)K.innerHTML="";else{let H=`<button type="button" class="btn btn-outline-secondary" data-pg="${h-1}" ${h<=1?"disabled":""}>&laquo; Prev</button>`;const U=Math.max(1,h-2),F=Math.min(N,U+4);for(let R=U;R<=F;R++)H+=`<button type="button" class="btn ${R===h?"btn-primary fw-bold":"btn-outline-secondary"}" data-pg="${R}">${R}</button>`;H+=`<button type="button" class="btn btn-outline-secondary" data-pg="${h+1}" ${h>=N?"disabled":""}>Next &raquo;</button>`,K.innerHTML=H,K.querySelectorAll("button[data-pg]").forEach(R=>{R.onclick=()=>{const G=parseInt(R.dataset.pg,10);!isNaN(G)&&G>=1&&G<=N&&(h=G,w())}})}if(!Q.length){E.innerHTML='<tr><td colspan="9" class="text-center text-muted py-4">Tidak ada peserta yang cocok dengan filter.</td></tr>';return}E.innerHTML=Q.map(H=>{const U=(H.doneList||[]).map(z=>`<span class="badge bg-success-subtle text-success-emphasis border border-success-subtle me-1 mb-1">\u2713 ${UTIL.escapeHtml(z.subjectName)} <span class="fw-normal">(${UTIL.escapeHtml(z.shortDayDate)})</span></span>`).join(""),F=(H.notDoneList||[]).map(z=>`<span class="badge bg-danger-subtle text-danger-emphasis border border-danger-subtle me-1 mb-1">\u2717 ${UTIL.escapeHtml(z)}</span>`).join(""),R=H.completionStatus||(H.totalDone===0?"Belum Mengerjakan":H.totalNotDone===0?"Lengkap":"Belum Lengkap"),G=R==="Lengkap"?"bg-success-subtle text-success border-success-subtle":R==="Belum Lengkap"?"bg-warning-subtle text-dark border-warning-subtle":"bg-danger-subtle text-danger border-danger-subtle",V=Number(H.day1PendingCount||0),q=Number(H.day2PendingCount||0),J=(H.day1PendingList||[]).join(", "),W=(H.day2PendingList||[]).join(", "),X=H.seniDone?`<span class="badge bg-success-subtle text-success border border-success-subtle">${UTIL.escapeHtml(H.seniLabel||"\u2713 Sudah")}</span>`:'<span class="badge bg-danger-subtle text-danger border border-danger-subtle">\u2717 Belum</span>';return`
                    <tr>
                        <td class="text-center text-muted">${UTIL.escapeHtml(H.no)}</td>
                        <td>
                            <div class="fw-semibold">${UTIL.escapeHtml(H.nama)}</div>
                            ${H.nisn?`<div class="small text-muted">${UTIL.escapeHtml(H.nisn)}</div>`:""}
                        </td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(H.kelas||"-")}</span></td>
                        <td><span class="badge border ${G}">${UTIL.escapeHtml(R)}</span></td>
                        <td class="text-center" title="${UTIL.escapeHtml(J||"Lengkap")}">
                            <span class="badge border ${V===0?"bg-success-subtle text-success border-success-subtle":"bg-warning-subtle text-dark border-warning-subtle"}">${V}</span>
                        </td>
                        <td class="text-center" title="${UTIL.escapeHtml(W||"Lengkap")}">
                            <span class="badge border ${q===0?"bg-success-subtle text-success border-success-subtle":"bg-warning-subtle text-dark border-warning-subtle"}">${q}</span>
                        </td>
                        <td class="text-center">${X}</td>
                        <td>${U||'<span class="text-muted small fst-italic">Belum ada ujian yang dikerjakan</span>'}</td>
                        <td>${F||'<span class="badge bg-success-subtle text-success border border-success-subtle">Lengkap</span>'}</td>
                    </tr>
                `}).join("")},v=document.getElementById("btnToggleChecklistTable"),x=document.getElementById("chkTableBodyWrap"),B=document.getElementById("chkTableFiltersWrap");v&&x&&(v.onclick=()=>{c=!c,x.classList.toggle("d-none",!c),B&&B.classList.toggle("d-none",!c),v.innerHTML=c?'<i class="bi bi-eye-slash"></i> Sembunyikan Daftar':`<i class="bi bi-table"></i> Tampilkan Daftar (${d.length} Siswa)`,v.className=c?"btn btn-sm btn-outline-secondary fw-semibold":"btn btn-sm btn-primary fw-semibold",c&&w()});const C=document.getElementById("btnSaveSeniUrl");C&&(C.onclick=()=>{const E=(document.getElementById("chkSeniUrlInput")?.value||"").trim();UI.loading(!0),API.saveChecklistSeniUrl(g,E,A=>{UI.loading(!1),UI.toast(A&&A.message||"Link Seni Budaya disimpan."),A&&A.success&&UI.renderStudentChecklistView_(A.data)})});const I=document.getElementById("btnResetChecklistDays");I&&(I.onclick=()=>{UI.loading(!0),API.resetChecklistDays(g,E=>{UI.loading(!1),UI.toast(E&&E.message||"Hari jadwal diperbarui."),E&&E.success&&UI.renderStudentChecklistView_(E.data)})}),["chkSearchInput","chkClassFilter","chkStatusFilter"].forEach(E=>{const A=document.getElementById(E);A&&A.addEventListener(E==="chkSearchInput"?"input":"change",()=>{h=1,w()})}),document.getElementById("btnRefreshChecklist").onclick=()=>UI.loadStudentChecklist(!0,g),t.querySelectorAll(".btn-chk-group").forEach(E=>{E.onclick=()=>{const A=E.dataset.group||"bedali";A!==g&&UI.loadStudentChecklist(!1,A)}});const $=document.getElementById("chkRosterFileInput");document.getElementById("btnImportRosterFile").onclick=()=>$.click(),$.onchange=()=>{const E=$.files&&$.files[0];if(!E)return;const A=(E.name.split(".").pop()||"").toLowerCase();if(A==="csv"||A==="tsv"||A==="txt"){const L=new FileReader;L.onload=P=>{const j=UI.parseRosterCsvOrTsv_(P.target.result);if(!j.length){UI.toast("Tidak ada data peserta yang terbaca dari file.");return}UI.loading(!0),API.saveStudentRoster(j,g,D=>{UI.loading(!1),UI.toast(D&&D.message||"Daftar peserta disimpan."),D&&D.success&&UI.renderStudentChecklistView_(D.data)})},L.readAsText(E)}else UI.loading(!0),UI.ensureSheetJsLoaded_(L=>{if(!L||!window.XLSX){UI.loading(!1),UI.toast("Gagal memuat pembaca Excel. Gunakan CSV atau Paste Daftar Nama.");return}const P=new FileReader;P.onload=j=>{try{const D=window.XLSX.read(new Uint8Array(j.target.result),{type:"array"}),N=D.Sheets[D.SheetNames[0]],O=window.XLSX.utils.sheet_to_json(N,{header:1,defval:""}),Q=UI.parseRosterMatrix_(O);if(!Q.length){UI.loading(!1),UI.toast("Tidak ada data peserta yang terbaca dari Excel.");return}API.saveStudentRoster(Q,g,_=>{UI.loading(!1),UI.toast(_&&_.message||"Daftar peserta disimpan."),_&&_.success&&UI.renderStudentChecklistView_(_.data)})}catch(D){UI.loading(!1),UI.toast("Gagal membaca file Excel: "+D.message)}},P.readAsArrayBuffer(E)})};const T=document.getElementById("chkPasteAreaWrap");document.getElementById("btnPasteRoster").onclick=()=>T.classList.toggle("d-none"),document.getElementById("btnCancelPasteRoster").onclick=()=>T.classList.add("d-none"),document.getElementById("btnSavePastedRoster").onclick=()=>{const E=document.getElementById("chkPasteTextarea").value||"",A=UI.parseRosterCsvOrTsv_(E);if(!A.length){UI.toast("Tidak ada baris peserta yang terbaca.");return}UI.loading(!0),API.saveStudentRoster(A,g,L=>{UI.loading(!1),UI.toast(L&&L.message||"Daftar peserta disimpan."),L&&L.success&&UI.renderStudentChecklistView_(L.data)})},document.getElementById("btnSyncChecklistSheet").onclick=()=>{UI.loading(!0),API.syncChecklistSpreadsheet(g,E=>{UI.loading(!1),UI.toast(E&&E.message||"Sinkronisasi selesai."),E&&E.success&&UI.loadStudentChecklist(!1,g)})},t.querySelectorAll(".btn-chk-approve").forEach(E=>{E.onclick=()=>{const A=parseInt(E.dataset.idx,10),L=i[A],P=t.querySelector(`.chk-target-select[data-idx="${A}"]`),j=P?P.value:"";if(!L||!j){UI.toast("Pilih nama resmi terlebih dahulu.");return}UI.loading(!0),API.resolveStudentNameAlias([{rawName:L.rawName,rawClass:L.rawClass,targetStudentKey:j,action:"MAP"}],g,D=>{UI.loading(!1),UI.toast(D&&D.message||"Penyelarasan disimpan."),D&&D.success&&UI.renderStudentChecklistView_(D.data)})}}),t.querySelectorAll(".btn-chk-addnew").forEach(E=>{E.onclick=()=>{const A=parseInt(E.dataset.idx,10),L=i[A];L&&(UI.loading(!0),API.resolveStudentNameAlias([{rawName:L.rawName,rawClass:L.rawClass,action:"ADD_NEW"}],g,P=>{UI.loading(!1),UI.toast(P&&P.message||"Peserta baru ditambahkan ke daftar."),P&&P.success&&UI.renderStudentChecklistView_(P.data)}))}}),t.querySelectorAll(".btn-chk-ignore").forEach(E=>{E.onclick=()=>{const A=parseInt(E.dataset.idx,10),L=i[A];L&&(UI.loading(!0),API.resolveStudentNameAlias([{rawName:L.rawName,rawClass:L.rawClass,action:"IGNORE"}],g,P=>{UI.loading(!1),UI.toast(P&&P.message||"Nama diabaikan."),P&&P.success&&UI.renderStudentChecklistView_(P.data)}))}});const M=document.getElementById("btnApproveAllGood");M&&(M.onclick=()=>{const E=[];if(i.forEach(A=>{const L=A.candidates&&A.candidates[0];L&&L.score>=75&&E.push({rawName:A.rawName,rawClass:A.rawClass,targetStudentKey:L.key,action:"MAP"})}),!E.length){UI.toast("Tidak ada saran dengan kemiripan \u226575%.");return}UI.loading(!0),API.resolveStudentNameAlias(E,g,A=>{UI.loading(!1),UI.toast(A&&A.message||"Penyelarasan massal disimpan."),A&&A.success&&UI.renderStudentChecklistView_(A.data)})})},loadFormKopSettings(){UI.loading(!0),UI.setActiveMenu("menuFormKop"),API.getSettings(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}const t=e.data||{},a=String(t["Nama Sekolah"]||"PORTAL TEST").trim(),s=String(t.Logo||"").trim(),l=String(t["Kop Form Aktif"]||"YA").trim().toUpperCase()!=="TIDAK",i=String(t["Kop Form Judul"]||"").trim(),n=String(t["Kop Form Subjudul"]||"").trim(),d=String(t["Kop Form Gambar"]||"").trim(),y=String(t["Kop Form Template"]||"").trim();document.getElementById("pageTitle").textContent="Kop Google Form",document.getElementById("adminContent").innerHTML=`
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
                                        <input class="form-check-input" type="checkbox" role="switch" id="kop_aktif" ${l?"checked":""}>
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
                                        <input type="text" class="form-control" id="kop_judul" value="${UTIL.escapeHtml(i)}" placeholder="${UTIL.escapeHtml(a)}">
                                        <div class="form-text">Kosongkan untuk memakai Nama Sekolah otomatis (${UTIL.escapeHtml(a)}).</div>
                                    </div>
                                    <div>
                                        <label class="form-label fw-semibold small">Subjudul / Alamat / Keterangan Kop</label>
                                        <textarea class="form-control" id="kop_subjudul" rows="3" placeholder="Contoh: Jl. Pendidikan No. 10 \u2022 Penilaian Akhir Semester Genap 2025/2026">${UTIL.escapeHtml(n)}</textarea>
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
                                            <input type="text" class="form-control" id="kop_gambar" value="${UTIL.escapeHtml(d)}">
                                            <button type="button" class="btn btn-outline-secondary btn-sm" id="btnUseSchoolLogoKop" title="Salin URL Logo Sekolah">${s?'<i class="bi bi-building me-1"></i>Pakai Logo':'<i class="bi bi-building"></i>'}</button>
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
                                        <input type="text" class="form-control" id="kop_template" value="${UTIL.escapeHtml(y)}">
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
                </div>`;const u=document.getElementById("kop_gambar");u&&(u.placeholder="https://drive.google.com/file/d/...");const f=document.getElementById("kop_template");f&&(f.placeholder="https://docs.google.com/forms/d/.../edit");const k=()=>{const r=document.getElementById("kop_aktif").checked,b=document.getElementById("kop_judul").value.trim()||a,m=document.getElementById("kop_subjudul").value.trim(),g=document.getElementById("kop_gambar").value.trim(),S=UI.normalizeLogoUrl(g);document.getElementById("kopPreviewDisabledBadge").classList.toggle("d-none",r),document.getElementById("kopPreviewTitle").textContent=r?`${b} \u2014 [Nama Ujian]`:"PORTAL TEST - [Nama Ujian]",document.getElementById("kopPreviewSub").textContent=r?m:"";const o=document.getElementById("kopPreviewImgBox"),h=document.getElementById("kopPreviewImg");r&&S?(h.onerror=()=>o.classList.add("d-none"),h.onload=()=>o.classList.remove("d-none"),h.src=S,o.classList.remove("d-none")):(h.removeAttribute("src"),o.classList.add("d-none"))};["kop_aktif","kop_judul","kop_subjudul","kop_gambar"].forEach(r=>{const b=document.getElementById(r);b&&b.addEventListener("input",k),b&&r==="kop_aktif"&&b.addEventListener("change",k)}),document.getElementById("btnUseSchoolLogoKop").onclick=()=>{if(!s){UI.toast("URL Logo Sekolah belum diisi di menu Pengaturan.");return}document.getElementById("kop_gambar").value=s,k(),UI.toast("URL Logo Sekolah disalin ke Link Gambar Kop.")},document.getElementById("btnClearKopImage").onclick=()=>{document.getElementById("kop_gambar").value="";const r=document.getElementById("kop_file");r&&(r.value=""),k()},document.getElementById("btnUploadKopImage").onclick=()=>{const r=document.getElementById("kop_file"),b=r&&r.files&&r.files[0];if(!b){UI.toast("Pilih file gambar PNG/JPG/WEBP terlebih dahulu.");return}if(b.size>4*1024*1024){UI.toast("Ukuran gambar terlalu besar. Maksimal 4 MB.");return}const m=new FileReader;m.onload=()=>{UI.loading(!0),API.uploadKopImage({fileName:b.name,mimeType:b.type||"image/png",dataUrl:String(m.result||"")},g=>{UI.loading(!1),UI.toast(g.message),g.success&&g.data&&g.data.url&&(document.getElementById("kop_gambar").value=g.data.url,k())})},m.onerror=()=>UI.toast("Gagal membaca file gambar."),m.readAsDataURL(b)},document.getElementById("btnCreateKopTemplate").onclick=()=>{UI.loading(!0),API.createKopTemplate(r=>{UI.loading(!1),UI.toast(r.message),r.success&&r.data&&r.data.templateUrl&&(document.getElementById("kop_template").value=r.data.templateUrl)})},document.getElementById("btnOpenKopTemplate").onclick=()=>{const r=document.getElementById("kop_template").value.trim(),b=UTIL.safeHttpUrl(r);if(b==="#"){UI.toast("Belum ada link Template Google Form. Klik 'Buat Template Kop Atas' terlebih dahulu.");return}window.open(b,"_blank","noopener")},document.getElementById("btnClearKopTemplate").onclick=()=>{document.getElementById("kop_template").value=""},document.getElementById("btnSaveFormKop").onclick=()=>{const r={"Kop Form Aktif":document.getElementById("kop_aktif").checked?"YA":"TIDAK","Kop Form Judul":document.getElementById("kop_judul").value.trim(),"Kop Form Subjudul":document.getElementById("kop_subjudul").value.trim(),"Kop Form Gambar":document.getElementById("kop_gambar").value.trim(),"Kop Form Template":document.getElementById("kop_template").value.trim()};UI.loading(!0),API.saveFormKopSettings(r,b=>{UI.loading(!1),UI.toast(b.message)})},k()})}}),Object.assign(UI,{loadAIGenerator(){UI.setActiveMenu("menuAI"),document.getElementById("pageTitle").textContent="AI Generator",document.getElementById("adminContent").innerHTML=`
            <div class="ai-panel mb-4">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <span class="ai-badge mb-2 d-inline-block">\u2728 AI Powered by Gemini</span>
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
            <div id="aiResult2"></div>`,UI.populateAiTestDropdown("aiTestSelect2","aiTestId2","aiMateri2"),UI.bindMaterialRefAutocomplete({inputId:"aiMateri2",detailId:"aiDetailTeks2",testInputId:"aiTestId2",testSelectId:"aiTestSelect2",btnId:"btnSearchRefAi2",dropdownId:"aiMateriSuggestions2",isTeacher:!1});const e=s=>{const l=s==="PER_GURU",i=document.getElementById("btnAiQuickTerpusat"),n=document.getElementById("btnAiQuickPerGuru"),d=document.getElementById("aiModeStatusLabel");i&&(i.className="btn "+(l?"btn-outline-light":"btn-light fw-bold")),n&&(n.className="btn "+(l?"btn-light fw-bold":"btn-outline-light")),d&&(d.textContent=l?"Mode: API Key Masing-masing Guru":"Mode: API Key Terpusat (Admin)")};API.getSettings(s=>{s&&s.success&&s.data&&e(s.data["Mode API Key"]||"TERPUSAT")});const t=document.getElementById("btnAiQuickTerpusat"),a=document.getElementById("btnAiQuickPerGuru");t&&(t.onclick=()=>API.setApiKeyMode("TERPUSAT",s=>{UI.toast(s.message),s.success&&e("TERPUSAT")})),a&&(a.onclick=()=>API.setApiKeyMode("PER_GURU",s=>{UI.toast(s.message),s.success&&e("PER_GURU")})),document.getElementById("btnRunAI2").onclick=()=>{const s=document.getElementById("aiTestId2").value.trim(),l=document.getElementById("aiMateri2").value.trim(),i=document.getElementById("aiJumlah2").value,n=[];if(document.querySelectorAll(".chkAiLevel2:checked").forEach(b=>n.push(b.value)),n.length===0){UI.toast("Pilih minimal 1 level kesulitan dengan mencentang kotaknya.");return}const d=n.length===4?"Campuran":n.join(", "),y=document.getElementById("aiDetailTeks2").value.trim(),u=document.getElementById("aiAutoImage2")?document.getElementById("aiAutoImage2").checked:!0,f=[];if(document.querySelectorAll(".chkAiTipe2:checked").forEach(b=>f.push(b.value)),f.length===0){UI.toast("Pilih minimal 1 tipe soal dengan mencentang kotaknya.");return}if(!s||!l){UI.toast("ID Test dan Materi harus diisi.");return}const k=f.length===5?"Campuran / Variasi":f.join(", ");UI._testMateriHints=UI._testMateriHints||{},UI._testMateriHints[s]=l;const r=document.getElementById("aiResult2");r.innerHTML=`<div class="text-center py-4"><div class="spinner-border text-primary"></div><div class="mt-2 text-white">AI sedang membuat soal level ${UTIL.escapeHtml(d)} (${f.length} tipe terpilih)${u?" + gambar AI bila perlu":""}, mohon tunggu...</div></div>`,API.generateQuestionsAI(s,l,i,k,y,d,u,b=>{if(!b.success){r.innerHTML=`<div class="alert alert-danger"><i class="bi bi-exclamation-triangle-fill me-2"></i>${UTIL.escapeHtml(b.message)}</div>`;return}const m=o=>{const h=Number(b.data&&b.data.directImageCount||0)+(o||0),p=b.data&&b.data.imagesFolderUrl?`<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(b.data.imagesFolderUrl))}" target="_blank" rel="noopener" class="btn btn-outline-success btn-sm fw-semibold me-1"><i class="bi bi-images me-1"></i> Folder Gambar (${h})</a>`:"";r.innerHTML=`
                        <div class="alert alert-success d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                            <div><i class="bi bi-check-circle-fill me-2 fs-5"></i><strong>${Number(b.data.count||0)} Soal Berhasil Digenerate!</strong> ${h?`${h} gambar soal tersimpan di folder Gambar Soal.`:"Soal telah tersimpan dan siap direview."}</div>
                            <div class="d-flex flex-wrap gap-1">
                                ${p}
                                <button type="button" id="btnOpenReviewAfterAI" class="btn btn-warning btn-sm fw-bold text-dark">
                                    <i class="bi bi-eye-fill me-1"></i> Buka Review & Kelola Soal
                                </button>
                            </div>
                        </div>`;const c=document.getElementById("btnOpenReviewAfterAI");c&&(c.onclick=()=>UI.loadQuestionsReview(s,l)),UI.loadQuestionsReview(s,l)},g=b.data&&b.data.pendingImages||[],S=b.data&&b.data.remainingImageTasks||[];if(g.length||S.length){UTIL.processAllAiImages({pendingImages:g,remainingTasks:S,isTeacher:!1,onProgress:(o,h)=>{r.innerHTML=`<div class="text-center py-3 text-white"><div class="spinner-border spinner-border-sm me-2"></div>Membuat &amp; menyimpan gambar soal otomatis (${o}/${h}) ke folder Gambar Soal...</div>`},onDone:o=>m(o)});return}m(0)})}},loadGuide(){UI.setActiveMenu("menuGuide"),document.getElementById("pageTitle").textContent="Panduan & FAQ",document.getElementById("adminContent").innerHTML=`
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
            </div>`}});const EVENT={bind(){document.getElementById("btnLogin").addEventListener("click",()=>UI.loginPortal()),document.getElementById("btnLogoutPortal").addEventListener("click",()=>UI.logoutPortal());const e=(o,h)=>{const p=document.getElementById(o);p&&p.addEventListener("keydown",c=>{c.key==="Enter"&&(c.preventDefault(),h())})};e("txtPassword",()=>UI.loginPortal()),e("txtTeacherUser",()=>UI.loginTeacher()),e("txtTeacherPassword",()=>UI.loginTeacher()),e("txtAdminUser",()=>UI.loginAdmin()),e("txtAdminPassword",()=>UI.loginAdmin()),document.querySelectorAll(".toggle-pass-btn").forEach(o=>{o.addEventListener("click",function(){const h=document.getElementById(this.dataset.target);if(!h)return;const p=h.type==="password";h.type=p?"text":"password",this.innerHTML=p?'<i class="bi bi-eye-slash"></i>':'<i class="bi bi-eye"></i>'})}),document.getElementById("cmbClass").addEventListener("change",function(){UI.loadTodayExams(this.value)});const t=document.getElementById("btnRefreshPortalExams");t&&t.addEventListener("click",()=>UI.loadPortal(!0));const a=document.getElementById("cmbSubject");a&&a.addEventListener("change",()=>UI.filterPortalExamsBySubject()),document.getElementById("txtStudentName").addEventListener("input",function(){const o=this.value.trim();o?(sessionStorage.setItem("studentName",o),this.classList.remove("is-invalid")):sessionStorage.removeItem("studentName")}),document.getElementById("btnOpenAdmin").addEventListener("click",()=>UI.show("adminLoginPage")),document.getElementById("btnBackPortal").addEventListener("click",()=>{if(PORTAL_ACCESS.mode==="petugas"){UI.show("teacherLoginPage");return}UI.show("loginPage")}),document.getElementById("btnAdminLogin").addEventListener("click",()=>UI.loginAdmin()),document.getElementById("btnLogoutAdmin").addEventListener("click",()=>UI.logoutAdmin()),document.getElementById("btnOpenTeacher").addEventListener("click",()=>UI.show("teacherLoginPage")),document.getElementById("btnTeacherOpenAdmin").addEventListener("click",()=>UI.show("adminLoginPage")),document.getElementById("btnBackTeacher").addEventListener("click",()=>UI.show("loginPage")),document.getElementById("btnTeacherLogin").addEventListener("click",()=>UI.loginTeacher()),document.getElementById("btnLogoutTeacher").addEventListener("click",()=>UI.logoutTeacher()),document.getElementById("btnSave").addEventListener("click",()=>UI.saveForm()),document.getElementById("btnDelete").addEventListener("click",()=>UI.confirmDelete()),document.getElementById("menuDashboard").addEventListener("click",()=>UI.loadDashboard()),document.getElementById("menuMonitorSchedules")?.addEventListener("click",()=>UI.loadScheduleMonitor()),document.getElementById("menuMonitorQuestions")?.addEventListener("click",()=>UI.loadQuestionMonitor()),document.getElementById("menuClasses").addEventListener("click",()=>UI.loadClasses()),document.getElementById("menuSubjects").addEventListener("click",()=>UI.loadSubjects()),document.getElementById("menuTests").addEventListener("click",()=>UI.loadTests()),document.getElementById("menuSchedules").addEventListener("click",()=>UI.loadSchedules()),document.getElementById("menuTeachers").addEventListener("click",()=>UI.loadTeachers()),document.getElementById("menuViolations").addEventListener("click",()=>UI.loadViolations());const s=document.getElementById("menuScores");s&&s.addEventListener("click",()=>UI.loadScoreRecap());const l=document.getElementById("menuChecklist");l&&l.addEventListener("click",()=>UI.loadStudentChecklist()),document.getElementById("menuSettings").addEventListener("click",()=>UI.loadSettings());const i=document.getElementById("menuFormKop");i&&i.addEventListener("click",()=>UI.loadFormKopSettings()),document.getElementById("menuAI").addEventListener("click",()=>UI.loadAIGenerator()),document.getElementById("menuGuide").addEventListener("click",()=>UI.loadGuide()),UI.bindMaterialRefAutocomplete({inputId:"aiMateri",detailId:"aiDetailTeks",testInputId:"aiTestId",testSelectId:"aiTestSelect",btnId:"btnSearchRefAi1",dropdownId:"aiMateriSuggestions1",isTeacher:!1});const n=document.getElementById("btnRunAI");n&&(n.onclick=()=>{const o=document.getElementById("aiTestId").value.trim(),h=document.getElementById("aiMateri").value.trim(),p=document.getElementById("aiJumlah").value,c=[];if(document.querySelectorAll(".chkAiLevel:checked").forEach($=>c.push($.value)),c.length===0){UI.toast("Pilih minimal 1 level kesulitan dengan mencentang kotaknya.");return}const w=c.length===4?"Campuran":c.join(", "),v=document.getElementById("aiDetailTeks")?document.getElementById("aiDetailTeks").value.trim():"",x=document.getElementById("aiAutoImage")?document.getElementById("aiAutoImage").checked:!0,B=[];if(document.querySelectorAll(".chkAiTipe:checked").forEach($=>B.push($.value)),B.length===0){UI.toast("Pilih minimal 1 tipe soal dengan mencentang kotaknya.");return}if(!o||!h){UI.toast("ID Test dan Materi harus diisi.");return}const C=B.length===5?"Campuran / Variasi":B.join(", ");UI._testMateriHints=UI._testMateriHints||{},UI._testMateriHints[o]=h;const I=document.getElementById("aiResult");I.innerHTML=`<div class="text-center py-3"><div class="spinner-border text-primary spinner-border-sm"></div><div class="mt-1 small">Generating level ${UTIL.escapeHtml(w)} (${B.length} tipe)${x?" + gambar AI bila perlu":""}...</div></div>`,API.generateQuestionsAI(o,h,p,C,v,w,x,$=>{if(!$.success){I.innerHTML=`<div class="alert alert-danger py-2 small">${UTIL.escapeHtml($.message)}</div>`;return}const T=()=>{const A=document.getElementById("aiModal");A&&bootstrap.Modal.getInstance(A)&&bootstrap.Modal.getInstance(A).hide(),UI.loadQuestionsReview(o,h)},M=$.data&&$.data.pendingImages||[],E=$.data&&$.data.remainingImageTasks||[];if(M.length||E.length){UTIL.processAllAiImages({pendingImages:M,remainingTasks:E,isTeacher:!1,onProgress:(A,L)=>{I.innerHTML=`<div class="text-center py-2 small text-primary"><div class="spinner-border spinner-border-sm me-1"></div>Membuat &amp; menyimpan gambar soal otomatis (${A}/${L}) ke folder Gambar Soal...</div>`},onDone:A=>{A>0&&UI.toast(`${A} gambar soal AI tersimpan otomatis di folder Gambar Soal.`),T()}});return}T()})});const d=document.getElementById("btnOpenExamExternal");d&&d.addEventListener("click",o=>{if(o.preventDefault(),!EXAM.currentExam||!EXAM.currentExam.externalUrl){UI.toast("Link form eksternal tidak tersedia.");return}const h=document.getElementById("examNewTabPasswordOverlay"),p=document.getElementById("inputNewTabPassword"),c=document.getElementById("newTabPasswordError"),w=document.getElementById("btnToggleNewTabPassword");p&&(p.value="",p.type="password"),w&&(w.innerHTML='<i class="bi bi-eye"></i>'),c&&(c.textContent="",c.classList.add("d-none")),h&&(h.classList.remove("d-none"),setTimeout(()=>{p&&p.focus()},60))});const y=document.getElementById("btnCancelNewTabPassword");y&&y.addEventListener("click",()=>{const o=document.getElementById("examNewTabPasswordOverlay");o&&o.classList.add("d-none")});const u=document.getElementById("btnToggleNewTabPassword");u&&u.addEventListener("click",()=>{const o=document.getElementById("inputNewTabPassword");o&&(o.type==="password"?(o.type="text",u.innerHTML='<i class="bi bi-eye-slash"></i>'):(o.type="password",u.innerHTML='<i class="bi bi-eye"></i>'))});const f=()=>{if(!EXAM.currentExam||!EXAM.currentExam.externalUrl)return;const o=document.getElementById("inputNewTabPassword"),h=document.getElementById("newTabPasswordError"),p=document.getElementById("btnConfirmNewTabPassword"),c=document.getElementById("examNewTabPasswordOverlay"),w=o?o.value.trim():"";if(!w){h&&(h.textContent="Sandi wajib diisi.",h.classList.remove("d-none")),o&&o.focus();return}h&&h.classList.add("d-none");const v=p?p.innerHTML:"";p&&(p.disabled=!0,p.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span> Memverifikasi...'),API.verifyNewTabPassword(w,x=>{if(p&&(p.disabled=!1,p.innerHTML=v),!x||!x.success){h&&(h.textContent=x&&x.message||"Sandi Buka Tab Baru salah.",h.classList.remove("d-none")),o&&(o.select(),o.focus());return}c&&c.classList.add("d-none"),ANTI_CHEAT.allowExternalFallback(),window.open(EXAM.currentExam.externalUrl,"_blank","noopener")||UI.toast("Popup diblokir browser. Izinkan popup atau gunakan tombol Salin Link.")})},k=document.getElementById("btnConfirmNewTabPassword");k&&k.addEventListener("click",f);const r=document.getElementById("inputNewTabPassword");r&&r.addEventListener("keydown",o=>{o.key==="Enter"&&(o.preventDefault(),f())});const b=document.getElementById("btnCopyExamLink");b&&b.addEventListener("click",()=>{if(!EXAM.currentExam||!EXAM.currentExam.externalUrl){UI.toast("Link ujian belum tersedia.");return}UTIL.copyText(EXAM.currentExam.externalUrl,"Link ujian disalin! Tempelkan di Chrome/Safari jika tidak muncul di sini.")});const m=document.getElementById("btnSwitchNativeExam");m&&m.addEventListener("click",()=>{const o=document.getElementById("nativeExamContainer");o&&o.classList.contains("d-none")?EXAM.openNativeMode():EXAM.showIframeMode()});const g=document.getElementById("btnDismissExamBanner");g&&g.addEventListener("click",()=>{const o=document.getElementById("examFallbackBanner");o&&o.classList.add("d-none")});const S=document.getElementById("btnExitFromAntiCheat");S&&S.addEventListener("click",()=>EXAM.close()),document.getElementById("btnExitExam").addEventListener("click",()=>{const o=document.getElementById("examExitConfirmOverlay");o?o.classList.remove("d-none"):EXAM.close()}),document.getElementById("btnCancelExitExam").addEventListener("click",()=>{const o=document.getElementById("examExitConfirmOverlay");o&&o.classList.add("d-none")}),document.getElementById("btnConfirmExitExam").addEventListener("click",()=>EXAM.close()),document.getElementById("btnResumeExam").addEventListener("click",()=>ANTI_CHEAT.resume())}};Object.assign(UI,{applyDeviceLayout(){const e=navigator.userAgent||"",t=/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(e),a=(()=>{const d=r=>/^(1|true|yes|ya|mobile|hp)$/i.test(String(r||"").trim()),y=["mobile","hp","m"];try{const r=new URLSearchParams(window.location.search||"");if(y.some(b=>d(r.get(b))))return!0}catch{}const u=PORTAL_ACCESS.lastLocation||{},f=u.parameter||{},k=u.parameters||{};return y.some(r=>d(f[r])||(k[r]||[]).some(d))})(),s=Math.min(window.screen&&window.screen.width||window.innerWidth||0,window.screen&&window.screen.height||window.innerHeight||0),l=Math.min(window.innerWidth||1/0,window.outerWidth||1/0),i=(navigator.maxTouchPoints||0)>0&&(s<=900||l<=1024),n=a||t||s<=820||i;document.body&&document.body.classList.toggle("force-mobile-auth",n)},showInitialPage(){const e=PORTAL_ACCESS.mode,t=(sessionStorage.getItem("portalLogin")==="1"||localStorage.getItem("portalLogin")==="1")&&!!API.portalToken(),a=sessionStorage.getItem("adminLogin")==="1"&&!!sessionStorage.getItem("adminToken"),s=sessionStorage.getItem("teacherLogin")==="1"&&!!sessionStorage.getItem("teacherToken");if(e==="siswa"){if(t){UI.loadPortal();return}UI.show("loginPage");return}if(e==="admin"){if(a){UI.show("adminPage"),UI.loadDashboard();return}UI.show("adminLoginPage");return}if(e==="guru"){if(s){UI.show("teacherPage"),UI.loadTeacherAssignments();return}UI.show("teacherLoginPage");return}if(e==="petugas"){if(a){UI.show("adminPage"),UI.loadDashboard();return}if(s){UI.show("teacherPage"),UI.loadTeacherAssignments();return}UI.show("teacherLoginPage");return}if(t){UI.loadPortal();return}if(s){UI.show("teacherPage"),UI.loadTeacherAssignments();return}if(a){UI.show("adminPage"),UI.loadDashboard();return}UI.show("loginPage")},init(){UI.applyDeviceLayout(),EVENT.bind();let e=!0;try{const t=localStorage.getItem("PORTAL_SCHOOL_INFO_CACHE");if(t){const a=JSON.parse(t);UI.applySchoolInfo(a),a&&a._ts&&Date.now()-a._ts<3e5&&(e=!1)}}catch{}PORTAL_ACCESS.init(()=>{UI.applyDeviceLayout(),UI.showInitialPage()}),e&&API.getSchool(t=>{if(!t||!t.success)return;const a=Object.assign({_ts:Date.now()},t.data||{});try{localStorage.setItem("PORTAL_SCHOOL_INFO_CACHE",JSON.stringify(a))}catch{}UI.applySchoolInfo(a)})}}),window.addEventListener("resize",()=>UI.applyDeviceLayout()),window.addEventListener("orientationchange",()=>setTimeout(()=>UI.applyDeviceLayout(),120)),window.visualViewport&&window.visualViewport.addEventListener("resize",()=>UI.applyDeviceLayout()),document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest(".ai-qty-preset");if(!t)return;const a=document.getElementById(t.dataset.target);a&&(a.value=t.dataset.val,a.dispatchEvent(new Event("input",{bubbles:!0})))}),document.addEventListener("DOMContentLoaded",()=>{UI.init()});
