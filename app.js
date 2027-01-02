const DATE_UTIL={toInput(e){if(!e)return"";const t=String(e).split("/");if(t.length===3)return`${t[2]}-${t[1].padStart(2,"0")}-${t[0].padStart(2,"0")}`;const a=new Date(e);return isNaN(a.getTime())?e:a.toISOString().split("T")[0]},toSpreadsheet(e){if(!e)return"";const t=String(e).split("-");return t.length===3?`${t[2]}/${t[1]}/${t[0]}`:e}},TIME_UTIL={normalize(e){if(!e)return"";if(!isNaN(e)&&Number(e)>0&&Number(e)<1){const a=Math.round(Number(e)*24*60),s=Math.floor(a/60),o=a%60;return`${String(s).padStart(2,"0")}:${String(o).padStart(2,"0")}`}const t=String(e).split(":");return t.length>=2?`${t[0].padStart(2,"0")}:${t[1].padStart(2,"0")}`:e}},PORTAL_ACCESS={mode:"all",lastLocation:null,normalize(e){const t=String(e||"").trim().toLowerCase();return["siswa","student","murid","peserta"].includes(t)?"siswa":["guru","teacher","pengajar"].includes(t)?"guru":["admin","administrator"].includes(t)?"admin":["petugas","admin-guru","adminguru","admin_guru","guru-admin","guru_admin","staff"].includes(t)?"petugas":(["all","semua","semuanya","umum"].includes(t),"all")},readValue(e){const t=e&&e.parameter||{},a=e&&e.parameters||{},s=["portal","mode","p","role"];for(const o of s){if(t[o])return t[o];if(a[o]&&a[o].length)return a[o][0]}try{const o=new URLSearchParams(window.location.search||"");for(const i of s){const n=o.get(i);if(n)return n}}catch{}if(document.body){const o=document.body.getAttribute("data-initial-portal");if(o&&!o.includes("<?"))return o}return""},setVisible(e,t){const a=document.getElementById(e);a&&a.classList.toggle("d-none",!t)},apply(e){this.mode=this.normalize(e),document.body.setAttribute("data-portal-mode",this.mode);const t=this.mode==="siswa",a=this.mode==="guru",s=this.mode==="admin",i=!["petugas","admin","guru"].includes(this.mode),n=!t&&!a,d=!t&&!s,y=this.mode==="all",u=this.mode==="all"||this.mode==="petugas";this.setVisible("loginPinGroup",i),this.setVisible("btnLogin",i),this.setVisible("loginRoleDivider",this.mode==="all"),this.setVisible("loginRoleActions",this.mode==="all"),this.setVisible("btnOpenAdmin",n),this.setVisible("loginAdminCol",n),this.setVisible("btnOpenTeacher",d),this.setVisible("loginTeacherCol",d),this.setVisible("btnTeacherOpenAdmin",n),this.setVisible("teacherOpenAdminCol",n),this.setVisible("btnBackTeacher",y),this.setVisible("teacherBackCol",y),this.setVisible("teacherAuthNavRow",n||y),this.setVisible("btnBackPortal",u);const f=document.getElementById("loginPortalTitle");f&&(t?f.textContent="PORTAL SISWA":s?f.textContent="PORTAL ADMIN":a?f.textContent="PORTAL GURU":this.mode==="petugas"?f.textContent="PORTAL ADMIN & GURU":f.textContent="PORTAL TEST")},init(e){const t=this.readValue(null);this.apply(t),e&&e();try{typeof google<"u"&&google&&google.script&&google.script.url&&google.script.url.getLocation&&google.script.url.getLocation(a=>{this.lastLocation=a||null;const s=this.readValue(a);this.normalize(s)!==this.mode&&(this.apply(s),e&&e())})}catch{}}},UI={loading(e=!0){document.getElementById("loading").classList.toggle("d-none",!e)},show(e){["loginPage","portalPage","teacherLoginPage","teacherPage","adminLoginPage","adminPage"].forEach(a=>{const s=document.getElementById(a);s&&(s.style.display="none")});const t=document.getElementById(e);t&&(t.style.display=["loginPage","teacherLoginPage","adminLoginPage"].includes(e)?"flex":"block")},toast(e){document.getElementById("toastMessage").textContent=e,new bootstrap.Toast(document.getElementById("appToast")).show()},_elevateStackedBackdrop(e){if(!e)return;e.classList.add("modal-stacked"),e.style.zIndex="10060";const t=()=>{const a=document.querySelectorAll(".modal-backdrop");a.length>1?a[a.length-1].classList.add("modal-stacked-backdrop"):a.length===1&&document.querySelectorAll(".modal.show").length>1&&a[0].classList.add("modal-stacked-backdrop"),e.style.zIndex="10060"};t(),setTimeout(t,25),setTimeout(t,120),e.dataset.stackBound||(e.dataset.stackBound="1",e.addEventListener("hidden.bs.modal",()=>{document.querySelectorAll(".modal-backdrop.modal-stacked-backdrop").forEach(a=>a.classList.remove("modal-stacked-backdrop")),document.querySelectorAll(".modal.show").length>0&&document.body.classList.add("modal-open")}))},showConfirm(e,t){const a=typeof e=="string"?{message:e}:e||{},s=document.getElementById("confirmActionModal"),o=document.getElementById("confirmActionHeader"),i=document.getElementById("confirmActionTitle"),n=document.getElementById("confirmActionMessage"),d=document.getElementById("confirmActionPhraseWrap"),y=document.getElementById("confirmActionPhraseLabel"),u=document.getElementById("confirmActionPhraseInput"),f=document.getElementById("confirmActionPhraseError"),S=document.getElementById("confirmActionOk"),r=a.variant==="danger";o.className="modal-header border-0 "+(r?"bg-danger text-white":"cbt-modal-header");const b=o.querySelector(".btn-close");b&&b.classList.toggle("btn-close-white",r),i.innerHTML=`<i class="bi ${r?"bi-exclamation-triangle-fill":"bi-question-circle-fill"} me-2"></i>${UTIL.escapeHtml(a.title||"Konfirmasi Tindakan")}`,n.textContent=a.message||"Apakah Anda yakin ingin melanjutkan tindakan ini?",S.className="btn fw-bold px-4 "+(r?"btn-danger":a.confirmClass||"btn-primary"),S.textContent=a.confirmText||"Ya, Lanjutkan";const c=String(a.requirePhrase||"").trim();c?(d.classList.remove("d-none"),y.textContent=`Ketik "${c}" untuk konfirmasi:`,u.value="",u.placeholder=c,u.classList.remove("is-invalid"),f.textContent=`Harus mengetik "${c}" dengan benar.`):(d.classList.add("d-none"),u.value="",u.classList.remove("is-invalid"));const h=bootstrap.Modal.getOrCreateInstance(s);S.onclick=()=>{if(c&&u.value.trim().toUpperCase()!==c.toUpperCase()){u.classList.add("is-invalid"),u.focus();return}h.hide(),typeof t=="function"&&t(c?u.value.trim().toUpperCase():!0)},h.show(),this._elevateStackedBackdrop(s),c&&setTimeout(()=>u.focus(),180)},showPrompt(e,t){const a=e||{},s=document.getElementById("promptInputModal"),o=document.getElementById("promptInputTitle"),i=document.getElementById("promptInputLabel"),n=document.getElementById("promptInputValue"),d=document.getElementById("promptInputError"),y=document.getElementById("promptInputOk");o.innerHTML=`<i class="bi bi-link-45deg me-2"></i>${UTIL.escapeHtml(a.title||"Masukkan Data")}`,i.textContent=a.label||"Nilai:",n.value=a.value||"",n.placeholder=a.placeholder||"https://...",n.classList.remove("is-invalid"),d.textContent=a.errorText||"Kolom ini wajib diisi.";const u=bootstrap.Modal.getOrCreateInstance(s),f=()=>{const S=n.value.trim();if(a.required!==!1&&!S){n.classList.add("is-invalid"),n.focus();return}u.hide(),typeof t=="function"&&t(S)};y.onclick=f,n.onkeydown=S=>{S.key==="Enter"&&(S.preventDefault(),f())},u.show(),this._elevateStackedBackdrop(s),setTimeout(()=>{n.focus(),n.select()},180)},setActiveMenu(e){["menuDashboard","menuMonitorSchedules","menuMonitorQuestions","menuClasses","menuSubjects","menuTests","menuSchedules","menuTeachers","menuViolations","menuScores","menuChecklist","menuSettings","menuFormKop","menuAI","menuGuide"].forEach(t=>{const a=document.getElementById(t);a&&a.classList.toggle("active",t===e)})},normalizeLogoUrl(e){const t=String(e||"").trim();if(!t)return"";if(/^data:image\//i.test(t))return t;const a=t.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i)||t.match(/[?&]id=([^&#]+)/i);return a&&a[1]?"https://drive.google.com/thumbnail?id="+encodeURIComponent(a[1])+"&sz=w240":/^[a-zA-Z0-9_-]{25,}$/.test(t)?"https://drive.google.com/thumbnail?id="+encodeURIComponent(t)+"&sz=w240":/^\/\//.test(t)?"https:"+t:/^https?:\/\//i.test(t)?t:""},createFallbackLogo(e){const t=String(e||"PORTAL TEST").trim().split(/\s+/).filter(Boolean),s=['<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">','<rect width="240" height="240" rx="38" fill="#0f766e"/>','<circle cx="190" cy="48" r="34" fill="#f59e0b" opacity=".9"/>','<path d="M36 174h168v20H36zM52 52h136v96H52z" fill="#ffffff" opacity=".18"/>','<text x="120" y="138" text-anchor="middle" font-family="Arial, sans-serif" font-size="76" font-weight="700" fill="#ffffff">',(t.length>=2?t[0][0]+t[1][0]:(t[0]||"PT").slice(0,2)).toUpperCase().replace(/[^A-Z0-9]/g,"")||"PT","</text>","</svg>"].join("");return"data:image/svg+xml;charset=UTF-8,"+encodeURIComponent(s)},applySchoolInfo(e={}){const t=String(e.schoolName||e["Nama Sekolah"]||"").trim()||"PORTAL TEST";if(e.maxViolations!==void 0&&e.maxViolations!==null&&e.maxViolations!==""){const n=parseInt(e.maxViolations,10);!isNaN(n)&&n>=0&&(ANTI_CHEAT.maxViolations=n)}const a=String(e.logo||e.Logo||"").trim(),s=UI.normalizeLogoUrl(a)||(a?UI.createFallbackLogo(t):"");["schoolName","portalSchoolName"].forEach(n=>{const d=document.getElementById(n);d&&(d.textContent=t)});const o=["schoolLogo","portalSchoolLogo","teacherSchoolLogo","adminSchoolLogo"].map(n=>document.getElementById(n)).filter(Boolean);if(!s){document.body.classList.remove("has-school-logo"),o.forEach(n=>{n.classList.add("d-none"),n.removeAttribute("src")});return}let i=0;document.body.classList.add("has-school-logo"),o.forEach(n=>{n.onload=()=>{n.classList.remove("d-none"),document.body.classList.add("has-school-logo")},n.onerror=()=>{i+=1,n.classList.add("d-none"),n.removeAttribute("src"),i>=o.length&&document.body.classList.remove("has-school-logo")},n.classList.add("d-none"),n.src=s})}},API={_mem:{},_inflight:{},_ttlMs:3e5,getMem(e){const t=this._mem[e];return t?Date.now()-t.ts>this._ttlMs?(delete this._mem[e],null):t.res:null},setMem(e,t){t&&t.success&&(this._mem[e]={ts:Date.now(),res:t})},clearMem(e){if(!e){this._mem={};return}e.forEach(t=>delete this._mem[t])},cachedCall(e,t,a){const s=this.getMem(e);if(s){a(s);return}if(this._inflight[e]){this._inflight[e].push(a);return}this._inflight[e]=[a],t(o=>{this.setMem(e,o);const i=this._inflight[e]||[];delete this._inflight[e],i.forEach(n=>n(o))})},adminToken(){return sessionStorage.getItem("adminToken")||""},teacherToken(){return sessionStorage.getItem("teacherToken")||""},portalToken(){return sessionStorage.getItem("portalToken")||localStorage.getItem("portalToken")||""},isAuthError(e){return/sesi tidak valid|sudah habis|silakan login ulang/i.test(String(e||""))},clearAuthSession(){["portalLogin","portalToken","studentName","portalSelectedClass","adminLogin","adminToken","teacherLogin","teacherToken","teacherId","teacherName"].forEach(e=>{sessionStorage.removeItem(e);try{localStorage.removeItem(e)}catch{}}),setTimeout(()=>UI.showInitialPage(),0)},runner(e,t){const a=!!(t&&t.skipAuthClear),s=n=>{!a&&n&&n.success===!1&&API.isAuthError(n.message)&&API.clearAuthSession(),e&&e(n)},o=n=>{UI.loading(!1);const y={success:!1,message:"Gagal menghubungi server: "+(n&&n.message?n.message:"Gagal menghubungi server Apps Script."),data:null};e?e(y):UI.toast(y.message)};if(typeof google<"u"&&google&&google.script&&google.script.run)return google.script.run.withSuccessHandler(s).withFailureHandler(o);const i="https://script.google.com/macros/s/AKfycbz5MEJHXHERYOEasar8_NTRL1OLdRAGmkIfRJokqX3AtYuhS-7gJP9O75e5k7GfXORSDA/exec";return new Proxy({},{get(n,d){return function(...y){fetch(i,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:String(d),args:y}),redirect:"follow"}).then(u=>{if(!u.ok)throw new Error("HTTP "+u.status);return u.text()}).then(u=>{let f=null;try{f=JSON.parse(u)}catch{throw new Error("Respons server bukan JSON valid.")}s(f)}).catch(u=>o(u))}}})},getSchool(e){API.runner(e).apiGetSchool()},logoutSession(e,t){API.runner(t||function(){}).apiLogoutSession(e)},getClientKey(){try{let e=localStorage.getItem("PORTAL_CLIENT_KEY");return e||(e="C"+Math.random().toString(36).slice(2)+Date.now().toString(36),localStorage.setItem("PORTAL_CLIENT_KEY",e)),e}catch{return"client"}},loginPortal(e,t){API.runner(t).apiLoginPortal(e,API.getClientKey())},loginAdmin(e,t,a){API.runner(a).apiLoginAdmin(e,t)},loginTeacher(e,t,a){API.runner(a).apiLoginTeacher(e,t)},teacherLoad(e,t){API.runner(t).apiTeacherLoad(API.teacherToken())},teacherGetQuestions(e,t){API.runner(t).apiTeacherGetQuestions(API.teacherToken(),e)},saveTeacherFormLink(e,t,a,s){API.runner(s).apiSaveTeacherFormLink(API.teacherToken(),t,a)},saveTeacherApiKey(e,t){API.runner(t).apiSaveTeacherApiKey(API.teacherToken(),e)},teacherGenerateQuestionsAI(e,t,a,s,o,i,n,d){typeof i=="function"?(d=i,i="Campuran",n=!0):typeof n=="function"&&(d=n,n=!0),API.runner(d).apiTeacherGenerateQuestionsAI(API.teacherToken(),e,t,a,s,o,i||"Campuran",n!==!1)},portalLoad(e){API.runner(e).apiPortalLoad(API.portalToken())},getTodayExams(e,t){API.runner(t).apiGetTodayExams(API.portalToken(),e)},getExamQuestions(e,t,a){API.runner(a).apiGetExamQuestions(API.portalToken(),e,t)},submitNativeExam(e,t){API.runner(t,{skipAuthClear:!0}).apiSubmitNativeExam(API.portalToken(),e)},dashboard(e){API.cachedCall("dashboard",t=>API.runner(t).apiDashboard(API.adminToken()),e)},getScheduleMonitor(e){API.cachedCall("scheduleMonitor",t=>API.runner(t).apiGetScheduleMonitor(API.adminToken()),e)},getQuestionMonitor(e){API.cachedCall("questionMonitor",t=>API.runner(t).apiGetQuestionMonitor(API.adminToken()),e)},getClasses(e){API.cachedCall("classes",t=>API.runner(t).apiGetClasses(API.adminToken()),e)},saveClass(e,t){API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]),API.runner(t).apiSaveClass(API.adminToken(),e)},updateClass(e,t,a){API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]),API.runner(a).apiUpdateClass(API.adminToken(),e,t)},deleteClass(e,t){API.clearMem(["dashboard","classes","schedulesBundle","testsBundle"]),API.runner(t).apiDeleteClass(API.adminToken(),e)},getSubjects(e){API.cachedCall("subjects",t=>API.runner(t).apiGetSubjects(API.adminToken()),e)},saveSubject(e,t){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(t).apiSaveSubject(API.adminToken(),e)},saveBatchSubjects(e,t){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(t).apiSaveBatchSubjects(API.adminToken(),e)},seedStandardSubjects(e){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(e).apiSeedStandardSubjects(API.adminToken())},mergeDuplicateSubjects(e){API.clearMem(["dashboard","subjects","testsBundle","schedulesBundle"]),API.runner(e).apiMergeDuplicateSubjects(API.adminToken())},updateSubject(e,t,a){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(a).apiUpdateSubject(API.adminToken(),e,t)},deleteSubject(e,t){API.clearMem(["dashboard","subjects","testsBundle"]),API.runner(t).apiDeleteSubject(API.adminToken(),e)},getTests(e){API.cachedCall("tests",t=>API.runner(t).apiGetTests(API.adminToken()),e)},getTestsBundle(e){API.cachedCall("testsBundle",t=>{API.runner(a=>{a&&a.success&&a.data&&(API.setMem("classes",{success:!0,data:a.data.classes||[]}),API.setMem("subjects",{success:!0,data:a.data.subjects||[]}),API.setMem("tests",{success:!0,data:a.data.tests||[]})),t(a)}).apiGetTestsBundle(API.adminToken())},e)},saveTest(e,t){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(t).apiSaveTest(API.adminToken(),e)},updateTest(e,t,a){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(a).apiUpdateTest(API.adminToken(),e,t)},deleteTest(e,t){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(t).apiDeleteTest(API.adminToken(),e)},cleanupUnusedQuestions(e){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(e).apiCleanupUnusedQuestions(API.adminToken())},trimTestQuestions(e,t,a){API.clearMem(["dashboard","tests","testsBundle","schedulesBundle"]),API.runner(a).apiTrimTestQuestions(API.adminToken(),e,t)},convertAllFormsToQuiz(e){API.runner(e).apiConvertAllFormsToQuiz(API.adminToken())},searchMaterialReferences(e,t,a,s){API.runner(s).apiSearchMaterialReferences(API.adminToken(),e,t,a)},teacherSearchMaterialReferences(e,t,a,s){API.runner(s).apiTeacherSearchMaterialReferences(API.teacherToken(),e,t,a)},teacherTrimTestQuestions(e,t,a){API.runner(a).apiTeacherTrimTestQuestions(API.teacherToken(),e,t)},getSchedules(e){API.runner(e).apiGetSchedules(API.adminToken())},getSchedulesBundle(e){API.cachedCall("schedulesBundle",t=>{API.runner(a=>{a&&a.success&&a.data&&(API.setMem("classes",{success:!0,data:a.data.classes||[]}),API.setMem("tests",{success:!0,data:a.data.tests||[]})),t(a)}).apiGetSchedulesBundle(API.adminToken())},e)},saveSchedule(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiSaveSchedule(API.adminToken(),e)},saveBatchSchedules(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiSaveBatchSchedules(API.adminToken(),e)},saveDayChecklistSchedules(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiSaveDayChecklistSchedules(API.adminToken(),e)},saveWizardSchedules(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiSaveWizardSchedules(API.adminToken(),e)},updateSchedule(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiUpdateSchedule(API.adminToken(),e,t)},deleteSchedule(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiDeleteSchedule(API.adminToken(),e)},updateScheduleDayDate(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiUpdateScheduleDayDate(API.adminToken(),e,t)},toggleScheduleDayStatus(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiToggleScheduleDayStatus(API.adminToken(),e,t)},toggleScheduleStatus(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiToggleScheduleStatus(API.adminToken(),e,t)},updateScheduleDayAndClass(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiUpdateScheduleDayAndClass(API.adminToken(),e)},unlockScheduleFormLink(e,t){API.clearMem(["dashboard","schedulesBundle"]),API.runner(t).apiUnlockScheduleFormLink(API.adminToken(),e)},saveAdminScheduleFormLink(e,t,a){API.clearMem(["dashboard","schedulesBundle"]),API.runner(a).apiSaveAdminScheduleFormLink(API.adminToken(),e,t)},getTeachers(e){API.cachedCall("teachers",t=>API.runner(t).apiGetTeachers(API.adminToken()),e)},saveTeacher(e,t){API.clearMem(["teachers","dashboard"]),API.runner(t).apiSaveTeacher(API.adminToken(),e)},updateTeacher(e,t,a){API.clearMem(["teachers","dashboard"]),API.runner(a).apiUpdateTeacher(API.adminToken(),e,t)},deleteTeacher(e,t){API.clearMem(["teachers","dashboard"]),API.runner(t).apiDeleteTeacher(API.adminToken(),e)},getSettings(e){API.cachedCall("settings",t=>API.runner(t).apiGetSettings(API.adminToken()),e)},saveSettings(e,t){API.clearMem(["settings"]),API.runner(t).apiSaveSettings(API.adminToken(),e)},setApiKeyMode(e,t){API.clearMem(["settings"]),API.runner(t).apiSetApiKeyMode(API.adminToken(),e)},hashAllApiKeys(e){API.clearMem(["settings"]),API.runner(e).apiHashAllApiKeys(API.adminToken())},getViolationSummary(e,t){typeof e=="function"&&(t=e,e=""),API.runner(t).apiGetViolationSummary(API.adminToken(),e)},clearViolationLogs(e,t){API.runner(t).apiClearViolationLogs(API.adminToken(),e)},resetExamData(e,t){API.runner(t).apiResetExamData(API.adminToken(),e)},generateForm(e,t){API.clearMem(["tests","testsBundle","schedulesBundle"]),API.runner(t).apiGenerateForm(API.adminToken(),e)},initTemplate(e){API.runner(e).apiInitializeTemplateSheet(API.adminToken())},getTestScores(e,t){API.runner(t).apiGetTestScores(API.adminToken(),e)},getDailyScoreRecap(e,t){API.runner(t).apiGetDailyScoreRecap(API.adminToken(),e||"")},exportDailyScoreRecapExcel(e,t){API.runner(t).apiExportDailyScoreRecapExcel(API.adminToken(),e||"")},repairResponseSheets(e){API.clearMem(["dashboard"]),API.runner(e).apiRepairResponseSheets(API.adminToken())},regradeResponseSheets(e,t){API.clearMem(["dashboard"]),API.runner(t).apiRegradeResponseSheets(API.adminToken(),e||"")},getStudentChecklistData(e,t){typeof e=="function"&&(t=e,e=!1),API.runner(t).apiGetStudentChecklistData(API.adminToken(),!!e)},saveStudentRoster(e,t){API.runner(t).apiSaveStudentRoster(API.adminToken(),e||[])},resolveStudentNameAlias(e,t){API.runner(t).apiResolveStudentNameAlias(API.adminToken(),e||[])},syncChecklistSpreadsheet(e){API.runner(e).apiSyncChecklistSpreadsheet(API.adminToken())},resetChecklistDays(e){API.runner(e).apiResetChecklistDays(API.adminToken())},generateQuestionsAI(e,t,a,s,o,i,n,d){typeof i=="function"?(d=i,i="Campuran",n=!0):typeof n=="function"&&(d=n,n=!0),API.runner(d).apiGenerateQuestionsAI(API.adminToken(),e,t,a,s,o,i||"Campuran",n!==!1)},logCheating(e,t,a,s){API.runner(s).apiLogCheating(API.portalToken(),e,t,a)},verifyNewTabPassword(e,t){API.runner(t).apiVerifyNewTabPassword(API.portalToken(),e)},getQuestions(e,t){API.runner(t).apiGetQuestions(API.adminToken(),e)},updateQuestion(e,t,a){API.runner(a).apiUpdateQuestion(API.adminToken(),e,t)},getTestDocuments(e,t){API.runner(t).apiGetTestDocuments(API.adminToken(),e)},generateExamDocuments(e,t){API.runner(t).apiGenerateExamDocuments(API.adminToken(),e)},deleteQuestion(e,t){API.runner(t).apiDeleteQuestion(API.adminToken(),e)},regenerateSingleQuestion(e,t,a,s,o,i,n){typeof i=="function"&&(n=i,i="Campuran"),API.runner(n).apiRegenerateSingleQuestion(API.adminToken(),e,t,a,s,o,i||"Campuran")},generateQuestionImage(e,t,a,s){API.runner(s).apiGenerateQuestionImage(API.adminToken(),e,t,a)},uploadQuestionImage(e,t,a,s){API.runner(s).apiUploadQuestionImage(API.adminToken(),e,t,a)},teacherGenerateQuestionImage(e,t,a,s){API.runner(s).apiTeacherGenerateQuestionImage(API.teacherToken(),e,t,a)},teacherUploadQuestionImage(e,t,a,s){API.runner(s).apiTeacherUploadQuestionImage(API.teacherToken(),e,t,a)},teacherUpdateQuestion(e,t,a,s){API.runner(s).apiTeacherUpdateQuestion(API.teacherToken(),e,t,a)},teacherDeleteQuestion(e,t,a){API.runner(a).apiTeacherDeleteQuestion(API.teacherToken(),e,t)},teacherRegenerateSingleQuestion(e,t,a,s,o,i,n){typeof i=="function"&&(n=i,i="Campuran"),API.runner(n).apiTeacherRegenerateSingleQuestion(API.teacherToken(),e,t,a,s,o,i||"Campuran")},saveFormKopSettings(e,t){API.clearMem(["settings"]),API.runner(t).apiSaveFormKopSettings(API.adminToken(),e)},uploadKopImage(e,t){API.runner(t).apiUploadKopImage(API.adminToken(),e)},createKopTemplate(e){API.clearMem(["settings"]),API.runner(e).apiCreateKopTemplate(API.adminToken())}},UTIL={clearExams(){UI._portalClassExams=[];const e=document.getElementById("portalSubjectGroup");e&&e.classList.add("d-none");const t=document.getElementById("portalSubjectHelper");t&&(t.textContent="Otomatis menampilkan mapel aktif sesuai jadwal kelas terpilih.");const a=document.getElementById("portalExamListTitle");a&&(a.textContent="Daftar Ujian Hari Ini");const s=document.getElementById("examList");s&&(s.innerHTML=`
                <div class="text-center py-5 text-secondary">
                    <i class="bi bi-arrow-left-circle fs-1 text-primary opacity-50 d-block mb-2"></i>
                    <div class="fw-semibold">Silakan pilih Kelas terlebih dahulu</div>
                    <div class="small">Jadwal mapel aktif sesuai kelas akan tampil otomatis di sini.</div>
                </div>`)},resetPortal(){const e=document.getElementById("cmbClass");e&&(e.value="");const t=document.getElementById("txtStudentName");if(t){let a=sessionStorage.getItem("studentName")||"";if(!a)try{a=localStorage.getItem("studentName")||""}catch{}t.value=a,a&&sessionStorage.setItem("studentName",a),t.classList.remove("is-invalid"),t.dataset.persistBound||(t.dataset.persistBound="1",t.addEventListener("input",()=>{const s=t.value.trim();if(s){sessionStorage.setItem("studentName",s);try{localStorage.setItem("studentName",s)}catch{}}else{sessionStorage.removeItem("studentName");try{localStorage.removeItem("studentName")}catch{}}Array.isArray(UI._portalClassExams)&&UI._portalClassExams.length&&UI.filterPortalExamsBySubject()}))}this.clearExams()},getStudentName(){const e=document.getElementById("txtStudentName"),t=e?e.value.trim():"";if(t){sessionStorage.setItem("studentName",t);try{localStorage.setItem("studentName",t)}catch{}}return t},_todayStorageKey(){const e=new Date;return e.getFullYear()+"-"+String(e.getMonth()+1).padStart(2,"0")+"-"+String(e.getDate()).padStart(2,"0")},_doneKey(e,t,a){const s=String(a||this.getStudentName()||"").trim().toLowerCase();return this._todayStorageKey()+"||"+String(e||"")+"||"+String(t||"")+"||"+s},markExamDone(e,t,a){try{const s=localStorage.getItem("PORTAL_DONE_EXAMS_V1"),o=s?JSON.parse(s):{},i=this._doneKey(e,t,a&&a.studentName);o[i]=Object.assign({ts:Date.now()},a||{}),localStorage.setItem("PORTAL_DONE_EXAMS_V1",JSON.stringify(o))}catch{}},getExamDoneInfo(e,t,a){try{const s=localStorage.getItem("PORTAL_DONE_EXAMS_V1");if(!s)return null;const o=JSON.parse(s),i=this._doneKey(e,t,a);return o[i]||null}catch{return null}},_draftKey(e,t,a){return"PORTAL_DRAFT_"+this._todayStorageKey()+"_"+String(e||"")+"_"+String(t||"")+"_"+String(a||"").trim().toLowerCase().slice(0,40)},saveExamDraft(e,t,a,s){try{const o=this._draftKey(e,t,a);localStorage.setItem(o,JSON.stringify(Object.assign({ts:Date.now()},s||{})))}catch{}},loadExamDraft(e,t,a){try{const s=localStorage.getItem(this._draftKey(e,t,a));if(!s)return null;const o=JSON.parse(s);return!o||o.ts&&Date.now()-o.ts>12*3600*1e3?null:o}catch{return null}},clearExamDraft(e,t,a){try{localStorage.removeItem(this._draftKey(e,t,a))}catch{}},formatDurationHMS(e){const t=Math.max(0,Math.floor(Number(e)||0)),a=Math.floor(t/3600),s=Math.floor(t%3600/60),o=t%60;return`${a} jam ${s} menit ${o} detik`},getPortalCache(e,t=18e4){try{const a=localStorage.getItem(e);if(!a)return null;const s=JSON.parse(a);return!s||s.date!==this._todayStorageKey()||Date.now()-(s.ts||0)>t?null:s.data}catch{return null}},setPortalCache(e,t){try{localStorage.setItem(e,JSON.stringify({date:this._todayStorageKey(),ts:Date.now(),data:t}))}catch{}},clearPortalLocalCaches(){try{Object.keys(localStorage).forEach(e=>{(e==="PORTAL_LOAD_CACHE_V1"||e.indexOf("PORTAL_EXAMS_CACHE_V1_")===0)&&localStorage.removeItem(e)})}catch{}},escapeHtml(e){return(e==null?"":String(e)).replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"})[a])},safeHttpUrl(e){const t=String(e||"").trim();return t&&/^https?:\/\//i.test(t)?t:"#"},resolveExamImageUrls(e){const t=String(e||"").trim();if(!t)return null;if(/^data:image\//i.test(t))return{primary:t,fallback1:"",fallback2:""};const a=t.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i)||t.match(/lh3\.googleusercontent\.com\/d\/([^/?#=]+)/i)||t.match(/[?&]id=([^&#]+)/i),s=a&&a[1]?a[1]:/^[a-zA-Z0-9_-]{25,}$/.test(t)?t:"";if(s){const i=encodeURIComponent(s);return{primary:"https://drive.google.com/thumbnail?id="+i+"&sz=w1000",fallback1:"https://lh3.googleusercontent.com/d/"+i+"=w1000",fallback2:"https://drive.google.com/uc?export=view&id="+i}}const o=this.safeHttpUrl(t);return o!=="#"?{primary:o,fallback1:"",fallback2:""}:null},withPortalMode(e,t){const a=String(e||"").trim();if(!a)return"";try{const s=new URL(a,window.location.href);return s.hash="",s.searchParams.set("portal",t),s.toString()}catch{const o=a.split("#")[0],i=o.includes("?")?"&":"?";return`${o}${i}portal=${encodeURIComponent(t)}`}},svgToPngDataUrl(e,t=640,a=380){return new Promise((s,o)=>{try{const i=new Blob([String(e||"")],{type:"image/svg+xml;charset=utf-8"}),n=URL.createObjectURL(i),d=new Image;d.onload=()=>{try{const y=document.createElement("canvas");y.width=t,y.height=a;const u=y.getContext("2d");u.fillStyle="#ffffff",u.fillRect(0,0,t,a),u.drawImage(d,0,0,t,a),URL.revokeObjectURL(n),s(y.toDataURL("image/png"))}catch(y){URL.revokeObjectURL(n),o(y)}},d.onerror=y=>{URL.revokeObjectURL(n),o(y||new Error("Gagal merender ilustrasi SVG"))},d.src=n}catch(i){o(i)}})},saveSvgQuestionImage(e,t,a){const s=t?API.teacherUploadQuestionImage:API.uploadQuestionImage;UTIL.svgToPngDataUrl(e.svgCode).then(o=>{s(e.testId,e.rowIndex,{fileName:e.fileName||"gambar-soal.png",mimeType:"image/png",dataUrl:o},a)}).catch(()=>{const o=btoa(unescape(encodeURIComponent(String(e.svgCode||""))));s(e.testId,e.rowIndex,{fileName:(e.fileName||"gambar-soal").replace(/\.png$/i,"")+".svg",mimeType:"image/svg+xml",base64:o},a)})},processPendingAiImages(e,t,a){const s=Array.isArray(e)?e:[];if(!s.length){a&&a(0);return}let o=0,i=0;const n=()=>{if(o>=s.length){a&&a(i);return}const d=s[o++];UTIL.saveSvgQuestionImage(d,t,y=>{y&&y.success&&i++,n()})};n()},processAllAiImages(e){const t=e||{},a=Array.isArray(t.pendingImages)?t.pendingImages:[],s=Array.isArray(t.remainingTasks)?t.remainingTasks:[],o=!!t.isTeacher,i=typeof t.onProgress=="function"?t.onProgress:null,n=typeof t.onDone=="function"?t.onDone:null,d=a.length+s.length;if(!d){n&&n(0);return}let y=0,u=0,f="",S=0;const r=o?API.teacherGenerateQuestionImage:API.generateQuestionImage,b=(h,w=!1)=>{if(h>=s.length){n&&n(y,{failedCount:u,lastError:f});return}const l=s[h];i&&i(S+1,d),r(l.testId,l.rowIndex,l.promptText,k=>{if(k&&k.success&&k.data){if(k.data.mode==="SVG_PENDING"){UTIL.saveSvgQuestionImage(k.data,o,g=>{g&&g.success?y++:(u++,g&&g.message&&(f=g.message)),S++,setTimeout(()=>b(h+1,!1),350)});return}(k.data.url||k.data.mode==="DIRECT_DRIVE")&&y++,S++,setTimeout(()=>b(h+1,!1),350);return}if(k&&k.message&&(f=k.message),!w){setTimeout(()=>b(h,!0),1200);return}u++,S++,setTimeout(()=>b(h+1,!1),350)})},c=h=>{if(h>=a.length){b(0);return}i&&i(S+1,d),UTIL.saveSvgQuestionImage(a[h],o,w=>{w&&w.success?y++:(u++,w&&w.message&&(f=w.message)),S++,c(h+1)})};c(0)},copyText(e,t){const a=String(e||"").trim();if(!a){UI.toast("Belum ada teks yang bisa disalin.");return}const s=()=>UI.toast(t||"Berhasil disalin."),o=()=>{const i=document.createElement("textarea");i.value=a,i.setAttribute("readonly","readonly"),i.style.position="fixed",i.style.left="-9999px",i.style.top="0",document.body.appendChild(i),i.focus(),i.select();try{document.execCommand("copy"),s()}catch{UI.toast("Gagal menyalin otomatis. Silakan salin manual.")}document.body.removeChild(i)};navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(a).then(s).catch(o):o()},splitValues(e){return String(e||"").split(/[,\n;]/).map(t=>t.trim()).filter(Boolean)},isMobile(){return(navigator.maxTouchPoints||0)>0||"ontouchstart"in window||window.matchMedia("(max-width: 900px), (pointer: coarse)").matches||/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)},bindTap(e,t){e&&e.addEventListener("click",function(a){t.call(this,a)})},bindTableSearch(e,t){const a=document.getElementById(e);a&&(a.oninput=function(){const s=String(this.value||"").trim().toLowerCase();document.querySelectorAll(t+" tr").forEach(o=>{if(o.querySelector("td[colspan]"))return;const i=(o.textContent||"").toLowerCase();o.style.display=!s||i.indexOf(s)!==-1?"":"none"})})}},ANTI_CHEAT={_lastViolationTime:0,_lastServerLogTime:0,active:!1,violations:0,maxViolations:3,locked:!1,externalGraceUntil:0,examName:"",studentName:"",_boundVisibilityChange:null,_boundBlur:null,start(e){this.stop(),this.active=!0,this.violations=0,this.locked=!1,this.externalGraceUntil=0,this.examName=e;const t=UTIL.isMobile();this._boundVisibilityChange=this._onVisibilityChange.bind(this),this._boundBlur=this._onBlur.bind(this),document.addEventListener("visibilitychange",this._boundVisibilityChange),document.addEventListener("contextmenu",this._blockContextMenu),document.addEventListener("selectstart",this._blockSelect),document.addEventListener("copy",this._blockCopy),!t&&(document.addEventListener("keydown",this._blockHotkeys),window.addEventListener("blur",this._boundBlur))},allowExternalFallback(){this.externalGraceUntil=Date.now()+3e4,API.logCheating(this.studentName||"Siswa",this.examName,"Info: Membuka Link Alternatif Tab Baru",()=>{})},stop(){this.active=!1,this.locked=!1,this.violations=0,this.externalGraceUntil=0,document.removeEventListener("contextmenu",this._blockContextMenu),document.removeEventListener("selectstart",this._blockSelect),document.removeEventListener("copy",this._blockCopy),document.removeEventListener("keydown",this._blockHotkeys),this._boundVisibilityChange&&document.removeEventListener("visibilitychange",this._boundVisibilityChange),this._boundBlur&&window.removeEventListener("blur",this._boundBlur),document.getElementById("antiCheatOverlay").style.display="none";const e=document.getElementById("btnResumeExam"),t=document.getElementById("btnExitFromAntiCheat");e&&e.classList.remove("d-none"),t&&t.classList.add("d-none")},_isEditableTarget(e){const t=e&&e.target;return!!(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.tagName==="SELECT"||t.isContentEditable))},_blockContextMenu(e){ANTI_CHEAT._isEditableTarget(e)||e.preventDefault()},_blockSelect(e){ANTI_CHEAT._isEditableTarget(e)||e.preventDefault()},_blockCopy(e){ANTI_CHEAT._isEditableTarget(e)||e.preventDefault()},_blockHotkeys(e){(e.ctrlKey&&["c","v","u","s","a","p"].includes(e.key.toLowerCase())||e.key==="F12"||e.key==="F11"||e.ctrlKey&&e.shiftKey&&["i","j","c"].includes(e.key.toLowerCase()))&&e.preventDefault()},_onVisibilityChange(){!ANTI_CHEAT.active||ANTI_CHEAT.locked||Date.now()<ANTI_CHEAT.externalGraceUntil||document.visibilityState==="hidden"&&ANTI_CHEAT._registerViolation("Berpindah Tab/Aplikasi")},_onBlur(){!ANTI_CHEAT.active||ANTI_CHEAT.locked||Date.now()<ANTI_CHEAT.externalGraceUntil||document.activeElement&&document.activeElement.id==="examIframe"||ANTI_CHEAT._registerViolation("Keluar dari Jendela Ujian")},_registerViolation(e){const t=Date.now();if(t-this._lastViolationTime<1500)return;this._lastViolationTime=t,this.violations++,document.getElementById("cheatCount").textContent=this.violations,document.getElementById("cheatWarningBadge").classList.remove("d-none"),document.getElementById("antiCheatCountDisplay").textContent=this.violations,t-this._lastServerLogTime>=5e3&&(this._lastServerLogTime=t,API.logCheating(this.studentName||"Siswa",this.examName,e,()=>{}));const a=document.getElementById("btnResumeExam"),s=document.getElementById("btnExitFromAntiCheat"),o=document.getElementById("antiCheatWarningMsg"),i=Number(this.maxViolations);i>0&&this.violations>=i?(this.locked=!0,a&&a.classList.add("d-none"),s&&s.classList.remove("d-none"),o&&(o.textContent=`Batas maksimal pelanggaran (${i}x) tercapai. Ujian dikunci otomatis. Silakan keluar dan hubungi pengawas.`)):i===0?(this.locked=!1,a&&a.classList.remove("d-none"),s&&s.classList.add("d-none"),o&&(o.textContent=`Peringatan pelanggaran ke-${this.violations} (${e}): Harap fokus mengerjakan ujian dan tidak meninggalkan halaman ini.`)):(a&&a.classList.remove("d-none"),s&&s.classList.add("d-none"),o&&(o.textContent=`Peringatan ${this.violations} dari ${i}: Harap fokus mengerjakan ujian dan tidak meninggalkan halaman ini.`)),document.getElementById("antiCheatOverlay").style.display="flex"},resume(){this.locked||(document.getElementById("antiCheatOverlay").style.display="none")}},EXAM={currentExam:null,toEmbeddedFormUrl(e){const t=UTIL.safeHttpUrl(e);if(t==="#")return"#";try{const a=new URL(t);if(/docs\.google\.com/i.test(a.hostname)&&/\/forms\//i.test(a.pathname))return a.pathname=a.pathname.replace(/\/forms\/u\/\d+\//i,"/forms/"),/\/edit$/i.test(a.pathname)&&(a.pathname=a.pathname.replace(/\/edit$/i,"/viewform")),a.searchParams.set("embedded","true"),a.toString()}catch{}return t},toExternalFormUrl(e){const t=UTIL.safeHttpUrl(e);if(t==="#")return"#";try{const a=new URL(t);if(/docs\.google\.com/i.test(a.hostname)&&/\/forms\//i.test(a.pathname))return a.pathname=a.pathname.replace(/\/forms\/u\/\d+\//i,"/forms/"),/\/edit$/i.test(a.pathname)&&(a.pathname=a.pathname.replace(/\/edit$/i,"/viewform")),a.searchParams.delete("embedded"),a.toString()}catch{}return t},open(e,t,a){const s=e&&typeof e=="object"?e:{formUrl:e,testName:t},o=s.formUrl||"",i=!!s.hasQuestions,n=o?UTIL.safeHttpUrl(o):"#",d=i;if(n==="#"&&!i){UI.toast("Link ujian siswa dan bank soal belum tersedia.");return}if(s.testId&&UTIL.getExamDoneInfo(s.testId,s.classId,a)){UI.toast("Ujian ini sudah Anda kerjakan dan tidak dapat dibuka ulang.");return}this.currentExam={testId:s.testId||"",classId:s.classId||"",className:s.className||"",examName:t||s.examName||s.testName||"Ujian",studentName:a||"",externalUrl:n!=="#"?this.toExternalFormUrl(n):"",embeddedUrl:n!=="#"?this.toEmbeddedFormUrl(n):"",hasQuestions:i,startedAt:Date.now()},this._elapsedTimerId&&clearInterval(this._elapsedTimerId);const y=()=>{const l=document.getElementById("examElapsedTimer");if(!l||!this.currentExam)return;const k=Math.max(0,Math.floor((Date.now()-(this.currentExam.startedAt||Date.now()))/1e3)),g=Math.floor(k/3600),m=Math.floor(k%3600/60),I=k%60;l.innerHTML=`<i class="bi bi-stopwatch me-1"></i>${g}j ${m}m ${I}d`};y(),this._elapsedTimerId=setInterval(y,1e3),ANTI_CHEAT.examName=this.currentExam.examName,ANTI_CHEAT.studentName=this.currentExam.studentName,document.getElementById("examIframeTitle").textContent=this.currentExam.examName,document.getElementById("examIframeContainer").style.display="flex",document.body.classList.add("exam-open"),document.getElementById("cheatWarningBadge").classList.add("d-none"),document.getElementById("cheatCount").textContent="0",document.getElementById("btnResumeExam").style.display="";const u=document.getElementById("examExitConfirmOverlay");u&&u.classList.add("d-none");const f=document.getElementById("examSubmitConfirmOverlay");f&&f.classList.add("d-none");const S=document.getElementById("examNewTabPasswordOverlay");S&&S.classList.add("d-none");const r=document.getElementById("btnOpenExamExternal"),b=document.getElementById("btnCopyExamLink"),c=document.getElementById("btnSwitchNativeExam"),h=document.getElementById("examFallbackBanner");if(this.currentExam.externalUrl?(r&&r.classList.remove("d-none"),b&&b.classList.remove("d-none"),h&&h.classList.remove("d-none")):(r&&r.classList.add("d-none"),b&&b.classList.add("d-none"),h&&h.classList.add("d-none")),c&&(c.classList.toggle("d-none",!i||d),c.innerHTML='<i class="bi bi-window-stack"></i> Mode Portal'),d?this.openNativeMode():this.showIframeMode(),ANTI_CHEAT.start(this.currentExam.examName),UTIL.isMobile())return;const w=document.getElementById("examIframeContainer");try{w.requestFullscreen?Promise.resolve(w.requestFullscreen()).catch(()=>{}):w.webkitRequestFullscreen&&w.webkitRequestFullscreen()}catch{}},showIframeMode(){const e=document.getElementById("examIframe"),t=document.getElementById("nativeExamContainer"),a=document.getElementById("btnSwitchNativeExam");t&&t.classList.add("d-none"),e&&this.currentExam&&(e.classList.remove("d-none"),e.src=this.currentExam.embeddedUrl),a&&this.currentExam&&this.currentExam.hasQuestions&&(a.innerHTML='<i class="bi bi-window-stack"></i> Mode Portal',a.classList.remove("d-none"))},openNativeMode(){const e=this.currentExam;if(!e||!e.testId){UI.toast("Bank soal ujian ini tidak tersedia untuk mode portal.");return}const t=document.getElementById("examIframe"),a=document.getElementById("nativeExamContainer"),s=document.getElementById("btnSwitchNativeExam"),o=document.getElementById("examFallbackBanner");t&&(t.src="",t.classList.add("d-none")),o&&o.classList.add("d-none"),s&&(s.classList.toggle("d-none",!e.embeddedUrl),s.innerHTML='<i class="bi bi-google"></i> Kembali ke Form'),a&&(a.classList.remove("d-none"),a.innerHTML=`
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
                                <div class="small text-secondary">Peserta: <strong>${UTIL.escapeHtml(t.studentName||"-")}</strong> \xE2\u20AC\xA2 Kelas: <strong>${UTIL.escapeHtml(t.className||t.classId||"-")}</strong></div>
                            </div>
                            <span class="badge bg-info text-dark fs-6">${e.length} Soal</span>
                        </div>
                        <div class="mt-3">
                            <label class="form-label small fw-semibold text-secondary mb-1">Nomor Peserta (Opsional)</label>
                            <input type="text" id="nativeExamNoPeserta" class="form-control form-control-sm" style="max-width:260px;" placeholder="Masukkan nomor peserta jika ada">
                        </div>
                    </div>
                </div>`;e.forEach((y,u)=>{const f=String(y.tipe||"Pilihan Ganda"),S=f.toUpperCase(),r=UTIL.resolveExamImageUrls(y.gambar),b=r?`<div class="my-2 text-center"><img src="${UTIL.escapeHtml(r.primary)}" data-fb1="${UTIL.escapeHtml(r.fallback1)}" data-fb2="${UTIL.escapeHtml(r.fallback2)}" data-fb-step="0" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="Gambar soal" style="max-height:280px; max-width:100%; border-radius:10px; border:1px solid #cbd5e1;" onerror="var s=Number(this.dataset.fbStep||0);if(s===0&&this.dataset.fb1){this.dataset.fbStep='1';this.src=this.dataset.fb1;}else if(s<=1&&this.dataset.fb2){this.dataset.fbStep='2';this.src=this.dataset.fb2;}else{this.style.display='none';}"></div>`:"";let c="";if(S==="PILIHAN GANDA"||S==="BENAR/SALAH"||S==="BENAR SALAH")c=(S.indexOf("BENAR")!==-1?[["A",y.opsiA||"Benar"],["B",y.opsiB||"Salah"]]:[["A",y.opsiA],["B",y.opsiB],["C",y.opsiC],["D",y.opsiD],["E",y.opsiE]].filter(l=>l[1])).map(([l,k])=>`
                    <label class="native-opt-label">
                        <input class="form-check-input mt-1 native-q-radio" type="radio" name="native_q_${u}" value="${l}">
                        <span><strong>${l}.</strong> ${UTIL.escapeHtml(k)}</span>
                    </label>`).join("");else if(S==="PILIHAN GANDA KOMPLEKS")c='<div class="small text-muted mb-2">Bisa memilih lebih dari satu jawaban:</div>'+[["A",y.opsiA],["B",y.opsiB],["C",y.opsiC],["D",y.opsiD],["E",y.opsiE]].filter(l=>l[1]).map(([l,k])=>`
                    <label class="native-opt-label">
                        <input class="form-check-input mt-1 native-q-check" type="checkbox" name="native_q_${u}" value="${l}">
                        <span><strong>${l}.</strong> ${UTIL.escapeHtml(k)}</span>
                    </label>`).join("");else if(S==="MENJODOHKAN"){const l=String(y.pertanyaan||"").split("|").map(g=>g.trim()).filter(Boolean).slice(1),k=[["A",y.opsiA],["B",y.opsiB],["C",y.opsiC],["D",y.opsiD],["E",y.opsiE]].filter(g=>g[1]);c=l.map((g,m)=>`
                    <div class="row g-2 align-items-center mb-2">
                        <div class="col-md-6 small fw-semibold">${UTIL.escapeHtml(g)}</div>
                        <div class="col-md-6">
                            <select class="form-select form-select-sm native-q-match" data-q="${u}" data-row="${m+1}">
                                <option value="">-- Pilih Pasangan --</option>
                                ${k.map(([I,x])=>`<option value="${I}">${I}. ${UTIL.escapeHtml(x)}</option>`).join("")}
                            </select>
                        </div>
                    </div>`).join("")}else c=`<textarea class="form-control native-q-essay" data-q="${u}" rows="4" placeholder="Tulis jawaban esai Anda di sini..."></textarea>`;const h=S==="MENJODOHKAN"&&String(y.pertanyaan||"").split("|")[0]||y.pertanyaan;s+=`
                <div class="native-q-card notranslate" translate="no" data-q-index="${u}" data-q-type="${UTIL.escapeHtml(f)}">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="badge bg-primary">Soal No. ${u+1}</span>
                    </div>
                    <div class="fw-semibold mb-2">${UTIL.escapeHtml(h)}</div>
                    ${b}
                    <div class="mt-2">${c}</div>
                </div>`}),s+=`
                <div class="card border-0 shadow-sm rounded-4 mt-3">
                    <div class="card-body p-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div class="small text-secondary">Periksa kembali seluruh jawaban sebelum mengirim.</div>
                        <button type="button" id="btnSubmitNativeExam" class="btn btn-success btn-lg fw-bold px-4">
                            <i class="bi bi-send-check-fill me-1"></i> Kirim Jawaban Ujian
                        </button>
                    </div>
                </div>
            </div>`,a.innerHTML=s;const o=()=>e.map((y,u)=>{const f=String(y.tipe||"Pilihan Ganda").toUpperCase();if(f==="PILIHAN GANDA"||f==="BENAR/SALAH"||f==="BENAR SALAH"){const r=a.querySelector(`input[name="native_q_${u}"]:checked`);return r?r.value:""}if(f==="PILIHAN GANDA KOMPLEKS")return Array.from(a.querySelectorAll(`input[name="native_q_${u}"]:checked`)).map(r=>r.value).join(", ");if(f==="MENJODOHKAN")return Array.from(a.querySelectorAll(`.native-q-match[data-q="${u}"]`)).map(r=>`${r.dataset.row}:${r.value||"-"}`).join(", ");const S=a.querySelector(`.native-q-essay[data-q="${u}"]`);return S?S.value.trim():""}),i=UTIL.loadExamDraft(t.testId,t.classId,t.studentName);if(i){i.startedAt&&t&&(t.startedAt=i.startedAt);const y=document.getElementById("nativeExamNoPeserta");y&&i.noPeserta&&(y.value=i.noPeserta),Array.isArray(i.answers)&&e.forEach((f,S)=>{const r=String(i.answers[S]||"");if(!r)return;const b=String(f.tipe||"Pilihan Ganda").toUpperCase();if(b==="PILIHAN GANDA"||b==="BENAR/SALAH"||b==="BENAR SALAH"){const c=window.CSS&&CSS.escape?CSS.escape(r):r.replace(/"/g,'\\"'),h=a.querySelector(`input[name="native_q_${S}"][value="${c}"]`);h&&(h.checked=!0)}else if(b==="PILIHAN GANDA KOMPLEKS")r.split(",").map(h=>h.trim()).filter(Boolean).forEach(h=>{const w=window.CSS&&CSS.escape?CSS.escape(h):h.replace(/"/g,'\\"'),l=a.querySelector(`input[name="native_q_${S}"][value="${w}"]`);l&&(l.checked=!0)});else if(b==="MENJODOHKAN")r.split(",").map(c=>c.trim()).forEach(c=>{const h=c.split(":");if(h.length===2&&h[1]&&h[1]!=="-"){const w=a.querySelector(`.native-q-match[data-q="${S}"][data-row="${h[0].trim()}"]`);w&&(w.value=h[1].trim())}});else{const c=a.querySelector(`.native-q-essay[data-q="${S}"]`);c&&(c.value=r)}});const u=document.getElementById("nativeDraftStatus");u&&(u.innerHTML='<i class="bi bi-cloud-check-fill me-1"></i>Draft Jawaban Dipulihkan')}let n=null;const d=()=>{const y=document.getElementById("nativeExamNoPeserta");UTIL.saveExamDraft(t.testId,t.classId,t.studentName,{startedAt:t.startedAt||Date.now(),noPeserta:y?y.value.trim():"",answers:o()});const u=document.getElementById("nativeDraftStatus");u&&(u.innerHTML='<i class="bi bi-check2-circle me-1"></i>Tersimpan di HP')};a.onchange=()=>d(),a.oninput=()=>{clearTimeout(n),n=setTimeout(d,350)},document.getElementById("btnSubmitNativeExam").onclick=()=>{const y=o(),u=y.filter(w=>String(w||"").trim()!=="").length,f=e.length,S=()=>{const w=document.getElementById("nativeExamNoPeserta"),l=Math.max(1,Math.round((Date.now()-(t&&t.startedAt||Date.now()))/1e3)),k={testId:t.testId,classId:t.classId,studentName:t.studentName,kelasName:t.className,noPeserta:w?w.value.trim():"",durationSeconds:l,durationText:UTIL.formatDurationHMS(l),answers:y},g=(m=1)=>{UI.loading(!0),API.submitNativeExam(k,I=>{const x=String(I&&I.message||"");if((!I||!I.success&&/sibuk|lock|timeout|server|coba lagi|gagal menghubungi|network|quota/i.test(x))&&m<4){const $=m*1200+Math.floor(Math.random()*1300);UI.toast(`Antrean padat, mencoba kirim ulang (${m+1}/4)... Jawaban aman di HP.`),setTimeout(()=>g(m+1),$);return}if(UI.loading(!1),!I||!I.success){UI.toast((x||"Gagal mengirim jawaban.")+" Jawaban Anda tetap tersimpan di HP, silakan klik Kirim lagi.");return}const E=I.data||{};UTIL.clearExamDraft(t.testId,t.classId,t.studentName),UTIL.markExamDone(t.testId,t.classId,{score:E.score,hasEssay:!!E.hasEssay,studentName:t.studentName}),UI.toast("Jawaban berhasil dikirim! Kembali ke halaman pilih mapel..."),EXAM.close(),UI.filterPortalExamsBySubject()})};g(1)},r=document.getElementById("examSubmitConfirmOverlay"),b=document.getElementById("examSubmitConfirmSummary"),c=document.getElementById("btnCancelSubmitExam"),h=document.getElementById("btnConfirmSubmitExam");r&&c&&h?(b&&(b.innerHTML=`Terjawab <strong>${u}</strong> dari <strong>${f}</strong> soal.<br>Yakin ingin mengirim jawaban ujian sekarang? Jawaban tidak dapat diubah setelah dikirim.`),c.onclick=()=>r.classList.add("d-none"),h.onclick=()=>{r.classList.add("d-none"),S()},r.classList.remove("d-none")):window.confirm(`Terjawab ${u} dari ${f} soal. Yakin ingin mengirim jawaban ujian sekarang?`)&&S()}},close(){this._elapsedTimerId&&(clearInterval(this._elapsedTimerId),this._elapsedTimerId=null);const e=document.getElementById("examExitConfirmOverlay");e&&e.classList.add("d-none");const t=document.getElementById("examSubmitConfirmOverlay");t&&t.classList.add("d-none"),ANTI_CHEAT.stop(),document.getElementById("examIframeContainer").style.display="none",document.getElementById("examIframe").src="";const a=document.getElementById("nativeExamContainer");if(a&&(a.innerHTML="",a.classList.add("d-none")),this.currentExam=null,document.body.classList.remove("exam-open"),document.fullscreenElement&&document.exitFullscreen)try{Promise.resolve(document.exitFullscreen()).catch(()=>{})}catch{}}};Object.assign(UI,{renderClasses(e){const t=document.getElementById("cmbClass"),a=Array.isArray(e)?e:[];if(!a.length){t.innerHTML='<option value="">-- Belum ada kelas dengan jadwal aktif hari ini --</option>';return}t.innerHTML='<option value="">-- Pilih Kelas (Jadwal Aktif) --</option>'+a.map(s=>`<option value="${UTIL.escapeHtml(s.ID)}">${UTIL.escapeHtml(s.Nama)}</option>`).join("")},renderExams(e){const t=document.getElementById("examList");if(t.innerHTML="",!e||e.length===0){t.innerHTML=`
                <div class="alert alert-warning border-0 rounded-3 shadow-sm py-4 text-center">
                    <i class="bi bi-info-circle-fill fs-3 d-block mb-2"></i>
                    Tidak ada ujian yang dijadwalkan untuk kelas Anda hari ini.
                </div>`;return}const a=new Date,s=i=>String(i).padStart(2,"0"),o=s(a.getHours())+":"+s(a.getMinutes());t.innerHTML=e.map(i=>{const n=TIME_UTIL.normalize(i.startTime),d=TIME_UTIL.normalize(i.endTime);let y=i.status||"aktif";i.status||(n&&o<n?y="belum":d&&o>d&&(y="selesai"));let u="",f="";const S=i.type==="Susulan"?"Susulan":"Utama",r=i.type==="Susulan"?"background-color: #6b21a8;":"background-color: #64748b;",b=!!i.hasQuestions,c=!!i.formUrl||b;if(y==="belum")u=`
                    <button class="btn btn-secondary w-100 mt-3" disabled>
                        BELUM DIMULAI <i class="bi bi-hourglass-split ms-1"></i>
                    </button>`,f='<span class="badge bg-warning text-dark"><i class="bi bi-clock-fill"></i> Belum Mulai</span>';else if(y==="selesai")u=`
                    <button class="btn btn-danger-subtle text-danger w-100 mt-3" disabled>
                        WAKTU HABIS <i class="bi bi-x-circle-fill ms-1"></i>
                    </button>`,f='<span class="badge bg-danger"><i class="bi bi-x-circle-fill"></i> Sudah Selesai</span>';else if(!c)u=`
                    <button class="btn btn-warning-subtle text-dark w-100 mt-3" disabled>
                        LINK UJIAN BELUM DIISI <i class="bi bi-exclamation-circle-fill ms-1"></i>
                    </button>`,f='<span class="badge bg-warning text-dark"><i class="bi bi-link-45deg"></i> Menunggu Link</span>';else{const w=UTIL.getExamDoneInfo(i.id,i.classId),l=i.formUrl?S:`${S} \xE2\u20AC\xA2 Mode Portal`;w?(u=`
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
                            data-name="${UTIL.escapeHtml((i.testName||"")+" ("+S+")")}">
                            MULAI UJIAN (${UTIL.escapeHtml(l)}) <i class="bi bi-arrow-right-short fs-5"></i>
                        </button>`,f='<span class="badge bg-success"><i class="bi bi-play-circle-fill"></i> Aktif</span>')}return`
                <div class="exam-card ${y==="aktif"&&c&&!!UTIL.getExamDoneInfo(i.id,i.classId)?"exam-card-done":""}">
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
                                <span class="badge text-white" style="${r}">${UTIL.escapeHtml(S)}</span>
                                ${f}
                            </div>
                        </div>
                    </div>
                    <div class="exam-meta">
                        <div class="exam-meta-item"><i class="bi bi-calendar-event"></i> Hari Ini</div>
                        <div class="exam-meta-item"><i class="bi bi-hourglass-split"></i> ${UTIL.escapeHtml(n)} s.d ${UTIL.escapeHtml(d)}</div>
                    </div>
                    ${u}
                </div>`}).join(""),document.querySelectorAll(".btnExam").forEach(i=>{UTIL.bindTap(i,function(){const n=this.dataset.url||"",d=this.dataset.name,y=UTIL.getStudentName();if(!y){const u=document.getElementById("txtStudentName");u&&(u.classList.add("is-invalid"),u.focus()),UI.toast("Nama lengkap harus diisi sebelum mulai ujian.");return}EXAM.open({formUrl:n,testId:this.dataset.testId||"",classId:this.dataset.classId||"",className:this.dataset.className||"",hasQuestions:this.dataset.hasQuestions==="1",examName:d},d,y)})})},loadPortal(e=!1){const t=a=>{UI.applySchoolInfo(a&&a.school||{}),UI.renderClasses(a&&a.classes||[]),UTIL.resetPortal(),UI.show("portalPage");try{const s=localStorage.getItem("portalSelectedClass")||"",o=document.getElementById("cmbClass");s&&o&&Array.from(o.options).some(i=>i.value===s)&&(o.value=s,UI.loadTodayExams(s,e))}catch{}};if(!e){const a=UTIL.getPortalCache("PORTAL_LOAD_CACHE_V1",18e4);if(a&&Array.isArray(a.classes)){t(a);return}}UI.loading(!0),API.portalLoad(a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}UTIL.setPortalCache("PORTAL_LOAD_CACHE_V1",a.data||{}),t(a.data||{})})},loginPortal(){const e=document.getElementById("txtPassword").value.trim();if(!e){UI.toast("PIN Portal harus diisi.");return}UI.loading(!0),API.loginPortal(e,t=>{if(UI.loading(!1),!t.success){UI.toast(t.message);return}sessionStorage.setItem("portalLogin","1"),sessionStorage.setItem("portalToken",t.data.token);try{localStorage.setItem("portalLogin","1"),localStorage.setItem("portalToken",t.data.token)}catch{}UI.loadPortal()})},logoutPortal(){const e=API.portalToken();e&&API.logoutSession(e),["portalLogin","portalToken","studentName","portalSelectedClass"].forEach(a=>{sessionStorage.removeItem(a);try{localStorage.removeItem(a)}catch{}}),UTIL.clearPortalLocalCaches(),document.getElementById("txtPassword").value="";const t=document.getElementById("txtStudentName");t&&(t.value="",t.classList.remove("is-invalid")),UTIL.resetPortal(),UI.showInitialPage()},filterPortalExamsBySubject(){const e=Array.isArray(UI._portalClassExams)?UI._portalClassExams:[];UI.renderExams(e)},loadTodayExams(e,t=!1){if(!e){try{localStorage.removeItem("portalSelectedClass")}catch{}UTIL.clearExams();return}try{localStorage.setItem("portalSelectedClass",String(e))}catch{}const a=document.getElementById("cmbClass"),s=a&&a.selectedOptions&&a.selectedOptions[0]?a.selectedOptions[0].textContent.trim():"",o=i=>{UI._portalClassExams=i;const n=document.getElementById("portalExamListTitle");n&&(n.textContent=s?`Mapel Aktif Terjadwal \xE2\u20AC\u201D ${s}`:"Daftar Ujian Hari Ini");const d=document.getElementById("portalSubjectGroup"),y=document.getElementById("portalSubjectHelper");if(d){const u=[];i.forEach(f=>{const S=String(f.subjectId||"").trim(),r=String(f.subjectName||"").trim();!S||!r||u.some(b=>b.id===S)||u.push({id:S,name:r})}),d.classList.remove("d-none"),y&&(y.textContent=u.length?`${u.length} mapel aktif dijadwalkan untuk ${s||"kelas ini"}.`:`Belum ada mapel aktif pada jadwal ${s||"kelas ini"} hari ini.`)}UI.filterPortalExamsBySubject()};if(!t){const i=UTIL.getPortalCache("PORTAL_EXAMS_CACHE_V1_"+e,18e4);if(Array.isArray(i)){const n=new Date,d=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");if(!i.some(u=>u.status==="belum"&&u.startTime&&d>=TIME_UTIL.normalize(u.startTime))){o(i);return}}}UI.loading(!0),API.getTodayExams(e,i=>{if(UI.loading(!1),!i.success){UI.toast(i.message);return}const n=Array.isArray(i.data)?i.data:[];UTIL.setPortalCache("PORTAL_EXAMS_CACHE_V1_"+e,n),o(n)})}}),Object.assign(UI,{loginTeacher(){const e=document.getElementById("txtTeacherUser").value.trim(),t=document.getElementById("txtTeacherPassword").value.trim();if(!e||!t){UI.toast("Username dan Password guru harus diisi.");return}UI.loading(!0),API.loginTeacher(e,t,a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}sessionStorage.setItem("teacherLogin","1"),sessionStorage.setItem("teacherToken",a.data.token),sessionStorage.setItem("teacherId",a.data.id),sessionStorage.setItem("teacherName",a.data.name),UI.show("teacherPage"),UI.loadTeacherAssignments()})},logoutTeacher(){const e=sessionStorage.getItem("teacherToken");e&&API.logoutSession(e),sessionStorage.removeItem("teacherLogin"),sessionStorage.removeItem("teacherToken"),sessionStorage.removeItem("teacherId"),sessionStorage.removeItem("teacherName"),document.getElementById("txtTeacherUser").value="",document.getElementById("txtTeacherPassword").value="",UI.showInitialPage()},loadTeacherAssignments(){const e=sessionStorage.getItem("teacherId"),t=sessionStorage.getItem("teacherToken");if(!e||!t){UI.show("teacherLoginPage");return}UI.loading(!0),API.teacherLoad(e,a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}const s=a.data.teacher||{},o=a.data.tasks||[],i=a.data.assignedTests||[],n=a.data.apiKeyMode||"TERPUSAT",d=!!a.data.hasTeacherApiKey,y=a.data.teacherApiKeyHash||"",u=!!a.data.hasCentralApiKey;document.getElementById("teacherWelcome").textContent=`Halo, ${s.name||"Guru"}. Kelola link ujian & API Key Gemini akun Anda.`;const f=n==="PER_GURU"?'<span class="badge bg-primary"><i class="bi bi-person-lock me-1"></i>Mode: Masing-masing Guru</span>':'<span class="badge bg-success"><i class="bi bi-building-lock me-1"></i>Mode: Terpusat (Admin)</span>',S=d?`<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-shield-lock-fill me-1"></i>Tersimpan &amp; Ter-hash SHA-256</span> ${y?`<code class="small ms-1">${UTIL.escapeHtml(y.slice(0,24))}...</code>`:""}`:'<span class="badge bg-warning-subtle text-dark border border-warning-subtle">Belum diisi</span>';let r=`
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
                                <div class="mb-2">${S}</div>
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
                                            ${i.map(l=>`<option value="${UTIL.escapeHtml(l.testId)}">${UTIL.escapeHtml(l.testName)} \xE2\u20AC\xA2 ${UTIL.escapeHtml(l.subjectName)}${l.kelas?" \xE2\u20AC\xA2 "+UTIL.escapeHtml(l.kelas):""}${l.paket?" \xE2\u20AC\xA2 "+UTIL.escapeHtml(l.paket):""} (${UTIL.escapeHtml(l.testId)})</option>`).join("")}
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
                </div>`;if(!o.length)r+=`
                    <div class="alert alert-info border-0 shadow-sm">
                        Belum ada jadwal yang cocok dengan mapel dan kelas yang ditugaskan.
                    </div>`;else{const l=o.slice().sort((k,g)=>{const m=!!String(k.scheduleFormUrl||k.formUrl||"").trim(),I=!!String(g.scheduleFormUrl||g.formUrl||"").trim();return m!==I?m?1:-1:0});r+='<div class="row g-3">',l.forEach((k,g)=>{const m=`teacherFormLink_${g}`,I=k.locked,x=UTIL.escapeHtml(k.scheduleFormUrl||k.formUrl||"");r+=`
                    <div class="col-lg-6">
                        <div class="card border-0 shadow-sm rounded-4 h-100">
                            <div class="card-body p-4">
                                <div class="d-flex justify-content-between gap-2 align-items-start mb-3">
                                    <div>
                                        <h5 class="fw-bold mb-1">${UTIL.escapeHtml(k.subjectName)}</h5>
                                        <div class="text-secondary">${UTIL.escapeHtml(k.testName)}</div>
                                    </div>
                                    <span class="badge ${I?"bg-danger":"bg-success"}">${I?"Terkunci":"Terbuka"}</span>
                                </div>
                                <div class="d-flex flex-wrap gap-2 mb-3">
                                    <span class="badge bg-light text-dark border"><i class="bi bi-door-open"></i> ${UTIL.escapeHtml(k.className)}</span>
                                    <span class="badge bg-light text-dark border"><i class="bi bi-calendar3"></i> ${UTIL.escapeHtml(k.date)}</span>
                                    <span class="badge bg-light text-dark border"><i class="bi bi-clock"></i> ${UTIL.escapeHtml(k.startTime)} - ${UTIL.escapeHtml(k.endTime)}</span>
                                    <span class="badge bg-light text-dark border">${UTIL.escapeHtml(k.type)}</span>
                                </div>
                                <label class="form-label fw-semibold">Link Ujian Siswa</label>
                                <input id="${m}" type="url" class="form-control" value="${x}" placeholder="https:&#47;&#47;docs.google.com/forms/d/e/.../viewform" ${I?"disabled":""}>
                                ${I?'<div class="form-text text-danger">Link sudah dikunci setelah disimpan. Admin dapat membuka ulang jika perlu.</div>':'<div class="form-text">Gunakan link Responden (<code>/viewform</code>, hindari <code>/edit</code>) &amp; nonaktifkan "Batasi 1 tanggapan" agar terbuka lancar di aplikasi. Setelah disimpan, link terkunci otomatis.</div>'}
                                <div class="d-flex justify-content-between align-items-center mt-3">
                                    <small class="text-secondary">${k.filledBy?`Diisi oleh ${UTIL.escapeHtml(k.filledBy)} ${UTIL.escapeHtml(k.filledAt||"")}`:"Belum dikunci oleh guru"}</small>
                                    <button type="button" class="btn btn-primary btnSaveTeacherLink" data-schedule-id="${UTIL.escapeHtml(k.scheduleId)}" data-input-id="${m}" ${I?"disabled":""}>
                                        <i class="bi bi-save"></i> Simpan
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>`}),r+="</div>"}document.getElementById("teacherContent").innerHTML=r;const b=document.getElementById("btnToggleTeacherApiKey");b&&(b.onclick=()=>{const l=document.getElementById("txtTeacherGeminiKey");if(!l)return;const k=l.type==="password";l.type=k?"text":"password",b.innerHTML=k?'<i class="bi bi-eye-slash"></i>':'<i class="bi bi-eye"></i>'});const c=document.getElementById("btnSaveTeacherApiKey");c&&(c.onclick=()=>{const l=document.getElementById("txtTeacherGeminiKey").value.trim();UI.loading(!0),API.saveTeacherApiKey(l,k=>{UI.loading(!1),UI.toast(k.message),k.success&&UI.loadTeacherAssignments()})});const h=document.getElementById("btnTeacherPreviewQ");h&&(h.onclick=()=>{const l=document.getElementById("teacherAiTestSelect"),k=l?l.value:"",g=l&&l.selectedOptions[0]?l.selectedOptions[0].textContent:k;if(!k){UI.toast("Pilih Test terlebih dahulu.");return}UI.loadTeacherQuestionsPreview(k,g)}),UI.bindMaterialRefAutocomplete({inputId:"teacherAiMateri",detailId:"teacherAiDetailTeks",testSelectId:"teacherAiTestSelect",btnId:"btnSearchRefTeacher",dropdownId:"teacherAiMateriSuggestions",isTeacher:!0});const w=document.getElementById("btnTeacherRunAI");w&&(w.onclick=()=>{const l=document.getElementById("teacherAiTestSelect"),k=l?l.value:"",g=l&&l.selectedOptions[0]?l.selectedOptions[0].textContent:k,m=document.getElementById("teacherAiMateri").value.trim(),I=document.getElementById("teacherAiDetailTeks")?document.getElementById("teacherAiDetailTeks").value.trim():"",x=[];if(document.querySelectorAll(".chkTeacherAiLevel:checked").forEach(M=>x.push(M.value)),x.length===0){UI.toast("Pilih minimal 1 level kesulitan soal dengan mencentang kotaknya.");return}const T=x.length===4?"Campuran":x.join(", "),E=document.getElementById("teacherAiJumlah").value,$=document.getElementById("teacherAiAutoImage")?document.getElementById("teacherAiAutoImage").checked:!0;if(!k||!m){UI.toast("Pilih Test dan isi Materi soal.");return}UI._testMateriHints=UI._testMateriHints||{},UI._testMateriHints[k]=m;const p=[];if(document.querySelectorAll(".chkTeacherAiTipe:checked").forEach(M=>p.push(M.value)),!p.length){UI.toast("Centang minimal 1 tipe soal.");return}const B=p.length===5?"Campuran / Variasi":p.join(", "),v=document.getElementById("teacherAiStatus"),A=document.getElementById("btnTeacherRunAI");A&&(A.disabled=!0),v.innerHTML='<span class="text-warning"><i class="bi bi-hourglass-split me-1"></i>Menghasilkan soal level '+UTIL.escapeHtml(T)+($?" + gambar AI bila perlu":"")+" via Gemini AI...</span>",API.teacherGenerateQuestionsAI(k,m,E,B,I,T,$,M=>{if(A&&(A.disabled=!1),!M.success){v.innerHTML='<div class="alert alert-danger py-1 px-2 mb-0">'+UTIL.escapeHtml(M.message)+"</div>";return}const C=N=>{const H=Number(M.data&&M.data.directImageCount||0)+(N||0),U=H?` (${H} gambar soal tersimpan di folder Gambar Soal)`:"";v.innerHTML=`<div class="alert alert-success py-1 px-2 mb-0 d-flex flex-wrap justify-content-between align-items-center gap-2"><span><i class="bi bi-check-circle-fill me-1"></i>${UTIL.escapeHtml(M.message+U)}</span><button type="button" id="btnTeacherOpenAfterAI" class="btn btn-sm btn-warning fw-bold text-dark py-0 px-2">Lihat &amp; Edit Soal</button></div>`;const j=document.getElementById("btnTeacherOpenAfterAI");j&&(j.onclick=()=>UI.loadTeacherQuestionsPreview(k,g)),UI.toast(M.message+U),UI.loadTeacherQuestionsPreview(k,g)},L=M.data&&M.data.pendingImages||[],P=M.data&&M.data.remainingImageTasks||[];if(L.length||P.length){UTIL.processAllAiImages({pendingImages:L,remainingTasks:P,isTeacher:!0,onProgress:(N,H)=>{v.innerHTML=`<span class="text-info"><i class="bi bi-images me-1"></i>Membuat &amp; menyimpan gambar soal otomatis (${N}/${H}) ke folder Gambar Soal...</span>`},onDone:N=>C(N)});return}C(0)})}),document.querySelectorAll(".btnSaveTeacherLink").forEach(l=>{l.onclick=function(){const k=this.dataset.scheduleId,g=document.getElementById(this.dataset.inputId),m=g?g.value.trim():"";if(!m){UI.toast("Link ujian siswa harus diisi.");return}UI.showConfirm({title:"Simpan & Kunci Link Ujian",message:"Simpan link ujian dan kunci agar tidak bisa diubah lagi oleh guru?",confirmText:"Simpan & Kunci"},()=>{UI.loading(!0),API.saveTeacherFormLink(e,k,m,I=>{UI.loading(!1),UI.toast(I.message),I.success&&UI.loadTeacherAssignments()})})}})})},loadTeacherQuestionsPreview(e,t){document.getElementById("reviewModalTitle").innerHTML=`<i class="bi bi-eye-fill text-warning me-2"></i>Kelola &amp; Pratinjau Soal Guru: ${UTIL.escapeHtml(t||e)}`,document.getElementById("reviewModalSubTitle").textContent=`ID Test: ${e} \xE2\u20AC\xA2 Periksa, edit teks/gambar, regenerate, atau hapus soal pada sheet SOAL`,document.getElementById("reviewModalBody").innerHTML=`
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat daftar soal...</div>
            </div>`,bootstrap.Modal.getOrCreateInstance(document.getElementById("reviewModal")).show(),API.teacherGetQuestions(e,s=>{if(!s||!s.success){document.getElementById("reviewModalBody").innerHTML=`<div class="alert alert-danger">${UTIL.escapeHtml(s&&s.message||"Gagal memuat soal.")}</div>`;return}const o=s.data||[];if(!o.length){document.getElementById("reviewModalBody").innerHTML=`
                    <div class="alert alert-warning text-center py-4 mb-0">
                        Belum ada soal untuk Test ID <strong>"${UTIL.escapeHtml(e)}"</strong> di sheet SOAL.
                    </div>`;return}const i=o.filter(f=>{if(String(f.gambar||"").trim())return!1;const S=String(f.pertanyaan||"");return/\b(gambar|ilustrasi|diagram|grafik|kurva|peta|denah|bagan|skema|foto|poster|infografis|kartun|komik|rambu|simbol|struktur|anatomi|rangkaian|siklus|bangun datar|bangun ruang|segitiga|lingkaran|kubus|balok|picture|image|photo|illustration|chart|graph|map|figure|notice|sign|caption|look at|observe|study|perhatikan|amati)\b/i.test(S)});let n=`<div class="mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2"><span class="fw-bold"><i class="bi bi-list-check text-primary me-1"></i>Total ${o.length} Butir Soal</span><div class="d-flex flex-wrap gap-2 align-items-center">${i.length?`<button type="button" id="btnTeacherAutoFillImgs" class="btn btn-sm btn-primary fw-semibold"><i class="bi bi-images me-1"></i>Lengkapi ${i.length} Gambar Hilang</button>`:""}<button type="button" id="btnTeacherTrimQ" class="btn btn-sm btn-outline-danger fw-semibold"><i class="bi bi-scissors me-1"></i>Batasi / Pangkas Soal</button><span class="badge bg-info text-dark">Mode Kelola Soal Guru</span></div></div><div class="table-responsive"><table class="table table-hover align-middle border"><thead class="table-light"><tr><th width="50">No</th><th>Pertanyaan</th><th width="130">Tipe</th><th>Kunci</th><th width="65">Poin</th><th width="150" class="text-center">Aksi</th></tr></thead><tbody>`;o.forEach((f,S)=>{let r="";["Pilihan Ganda","Pilihan Ganda Kompleks"].includes(f.tipe)?r=`<div class="small text-secondary mt-1">A: ${UTIL.escapeHtml(f.opsiA||"-")} | B: ${UTIL.escapeHtml(f.opsiB||"-")} | C: ${UTIL.escapeHtml(f.opsiC||"-")} | D: ${UTIL.escapeHtml(f.opsiD||"-")}</div>`:f.tipe==="Menjodohkan"&&(r=`<div class="small text-secondary mt-1"><strong>Format Kisi:</strong> ${UTIL.escapeHtml((f.pertanyaan||"").split("|").slice(1).join(" | "))}</div>`);const b=f.gambar?`<div class="mt-2"><img src="${UTIL.escapeHtml(UI.normalizeLogoUrl(f.gambar)||f.gambar)}" alt="Gambar Soal" style="max-height:70px; max-width:140px; object-fit:contain; border-radius:6px; border:1px solid #cbd5e1;" onerror="this.style.display='none'"> <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle ms-1"><i class="bi bi-image"></i> Ada Gambar</span></div>`:"",c=f.indikator||f.levelKognitif?`<div class="mt-1 small text-muted">${f.levelKognitif?`<span class="badge bg-light text-dark border me-1">${UTIL.escapeHtml(f.levelKognitif)}</span>`:""}${f.indikator?UTIL.escapeHtml(f.indikator):""}</div>`:"";n+=`<tr><td class="fw-bold text-center">${S+1}</td><td><div class="fw-semibold">${UTIL.escapeHtml((f.pertanyaan||"").split("|")[0])}</div>${b}${r}${c}</td><td><span class="badge bg-secondary">${UTIL.escapeHtml(f.tipe)}</span></td><td><code class="fw-bold text-success">${UTIL.escapeHtml(f.kunci)}</code></td><td>${Number(f.poin||10)}</td><td class="text-center"><div class="btn-group btn-group-sm"><button class="btn btn-outline-warning text-dark btnTeacherEditQ" data-row="${f.rowIndex}" title="Edit Soal &amp; Gambar"><i class="bi bi-pencil-square"></i> Edit / Gambar</button><button class="btn btn-outline-primary btnTeacherRegenQ" data-row="${f.rowIndex}" data-type="${UTIL.escapeHtml(f.tipe)}" data-level="${UTIL.escapeHtml(f.levelKognitif||"Campuran")}" title="Ganti Soal via AI"><i class="bi bi-arrow-clockwise"></i></button><button class="btn btn-outline-danger btnTeacherDelQ" data-row="${f.rowIndex}" title="Hapus Soal"><i class="bi bi-trash"></i></button></div></td></tr>`}),n+="</tbody></table></div>";const d=document.getElementById("reviewModalBody");d.innerHTML=n;const y=document.getElementById("btnTeacherAutoFillImgs");y&&(y.onclick=()=>{const f=i.map(S=>({testId:e,rowIndex:S.rowIndex,promptText:String(S.pertanyaan||"").slice(0,260)}));y.disabled=!0,UTIL.processAllAiImages({pendingImages:[],remainingTasks:f,isTeacher:!0,onProgress:(S,r)=>{y.innerHTML=`<span class="spinner-border spinner-border-sm me-1"></span>Membuat Gambar (${S}/${r})...`},onDone:(S,r)=>{S>0?UI.toast(`${S} gambar soal berhasil dibuat & disimpan.`):r&&r.lastError?UI.toast(`Gagal membuat gambar: ${r.lastError}`):UI.toast("0 gambar soal berhasil dibuat."),UI.loadTeacherQuestionsPreview(e,t)}})});const u=document.getElementById("btnTeacherTrimQ");u&&(u.onclick=()=>{UI.showPrompt({title:"Batasi / Pangkas Jumlah Soal",label:`Saat ini ada ${o.length} soal. Sisakan berapa soal yang aktif? (Kelebihannya akan dihapus):`,value:String(Math.min(25,o.length)),placeholder:"Contoh: 25",errorText:"Masukkan angka jumlah soal yang valid."},f=>{const S=parseInt(f,10);if(isNaN(S)||S<0){UI.toast("Jumlah soal harus berupa angka >= 0.");return}UI.loading(!0),API.teacherTrimTestQuestions(e,S,r=>{UI.loading(!1),UI.toast(r&&r.message||"Selesai memangkas soal."),r&&r.success&&UI.loadTeacherQuestionsPreview(e,t)})})}),d.querySelectorAll(".btnTeacherEditQ").forEach(f=>{f.onclick=function(){const S=this.dataset.row,r=o.find(b=>String(b.rowIndex)===String(S));r&&UI.openEditQuestionModal(r,e,t,{isTeacher:!0})}}),d.querySelectorAll(".btnTeacherRegenQ").forEach(f=>{f.onclick=function(){const S=this.dataset.row,r=this.dataset.type,b=this.dataset.level||"Campuran",c=UI._testMateriHints&&UI._testMateriHints[e]||t||"";UI.showConfirm({title:"Regenerate Soal via AI",message:`Ganti nomor ini? AI Gemini akan membuatkan 1 soal baru tipe "${r}" sesuai Mapel & Tema ujian ini.`,confirmText:"Ganti Soal"},()=>{UI.loading(!0),API.teacherRegenerateSingleQuestion(S,e,c,r,"",b,h=>{UI.loading(!1),UI.toast(h.message),h.success&&UI.loadTeacherQuestionsPreview(e,t)})})}}),d.querySelectorAll(".btnTeacherDelQ").forEach(f=>{f.onclick=function(){const S=this.dataset.row;UI.showConfirm({title:"Hapus Butir Soal",message:"Hapus soal ini dari sheet SOAL?",confirmText:"Hapus Soal",variant:"danger"},()=>{UI.loading(!0),API.teacherDeleteQuestion(e,S,r=>{UI.loading(!1),UI.toast(r.message),r.success&&UI.loadTeacherQuestionsPreview(e,t)})})}})})}}),Object.assign(UI,{loginAdmin(){const e=document.getElementById("txtAdminUser").value.trim(),t=document.getElementById("txtAdminPassword").value.trim();if(!e||!t){UI.toast("Username dan Password harus diisi.");return}UI.loading(!0),API.loginAdmin(e,t,a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}sessionStorage.setItem("adminLogin","1"),sessionStorage.setItem("adminToken",a.data.token),UI.show("adminPage"),UI.loadDashboard()})},logoutAdmin(){const e=sessionStorage.getItem("adminToken");e&&API.logoutSession(e),sessionStorage.removeItem("adminLogin"),sessionStorage.removeItem("adminToken"),document.getElementById("txtAdminUser").value="",document.getElementById("txtAdminPassword").value="",UI.showInitialPage()},loadDashboard(){UI.loading(!0),UI.setActiveMenu("menuDashboard"),API.dashboard(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}const t=new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});document.getElementById("pageTitle").textContent="Dashboard",document.getElementById("adminContent").innerHTML=`
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div class="small text-muted">Ringkasan cepat sistem ujian \xE2\u20AC\xA2 Diperbarui ${UTIL.escapeHtml(t)}</div>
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
                </div>`;const a=document.getElementById("btnRefreshDashboard");a&&(a.onclick=()=>{API.clearMem(["dashboard"]),UI.loadDashboard()});const s=document.getElementById("btnShortcutMonitorSched");s&&(s.onclick=()=>UI.loadScheduleMonitor());const o=document.getElementById("btnShortcutMonitorQ");o&&(o.onclick=()=>UI.loadQuestionMonitor())})},loadScheduleMonitor(){UI.loading(!0),UI.setActiveMenu("menuMonitorSchedules"),document.getElementById("pageTitle").textContent="Monitoring Jadwal Kelas",API.getScheduleMonitor(e=>{if(UI.loading(!1),!e||!e.success){UI.toast(e&&e.message||"Gagal memuat monitoring jadwal.");return}const t=e.data.monitorList||[],a=new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"});let s="";t.length?t.forEach(i=>{let n="";i.status==="Aktif"?n='<span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2"><i class="bi bi-play-circle-fill me-1"></i> Sedang Berlangsung</span>':i.status==="Belum Mulai"?n='<span class="badge bg-warning-subtle text-dark border border-warning-subtle px-3 py-2"><i class="bi bi-hourglass-split me-1"></i> Belum Mulai</span>':n='<span class="badge bg-secondary-subtle text-secondary border border-secondary px-3 py-2"><i class="bi bi-check-circle-fill me-1"></i> Selesai</span>';const d=i.type==="Susulan"?'<span class="badge" style="background-color: #6b21a8; color: #fff;"><i class="bi bi-clock-history"></i> Susulan</span>':'<span class="badge bg-secondary text-white">Utama</span>';s+=`<tr data-status="${UTIL.escapeHtml(i.status)}">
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
                </div>`;const o=()=>{const i=(document.getElementById("searchSchedMonitor")?.value||"").trim().toLowerCase(),n=document.getElementById("filterSchedMonitorStatus")?.value||"all";document.querySelectorAll("#tbodySchedMonitor tr").forEach(d=>{const y=d.getAttribute("data-status");if(y===null)return;const u=!i||d.textContent.toLowerCase().includes(i),f=n==="all"||y===n;d.style.display=u&&f?"":"none"})};document.getElementById("searchSchedMonitor")?.addEventListener("input",o),document.getElementById("filterSchedMonitorStatus")?.addEventListener("change",o),document.getElementById("btnRefreshSchedMonitor").onclick=()=>{API.clearMem(["scheduleMonitor","dashboard"]),UI.loadScheduleMonitor()}})},loadQuestionMonitor(){UI.loading(!0),UI.setActiveMenu("menuMonitorQuestions"),document.getElementById("pageTitle").textContent="Monitor Kelas & Mapel Bank Soal",API.getQuestionMonitor(e=>{if(UI.loading(!1),!e||!e.success){UI.toast(e&&e.message||"Gagal memuat monitor bank soal.");return}const t=e.data.classQuestionMonitor||[],a=e.data.testQuestionMonitor||[],s=Number(e.data.totalQuestions||0),o=Number(e.data.classesWithQuestionsCount||0),i=Number(e.data.testsWithQuestionsCount||0);let n="";t.length?t.forEach(l=>{const k=l.readyTests.length?l.readyTests.map(I=>`
                            <button type="button" class="btn btn-xs btn-outline-success me-1 mb-1 btnDashReviewQ" data-id="${UTIL.escapeHtml(I.testId)}" data-name="${UTIL.escapeHtml(I.testName)}" title="Klik untuk melihat/review soal">
                                <i class="bi bi-check-circle-fill me-1"></i><strong>${UTIL.escapeHtml(I.subjectName)}</strong> (${UTIL.escapeHtml(I.testName)}) &bull; <span class="fw-bold">${I.questionCount} soal</span>${I.hasForm?' <i class="bi bi-file-earmark-check text-primary ms-1" title="Google Form sudah dibuat"></i>':""}
                            </button>`).join(""):'<span class="text-muted small fst-italic">Belum ada mapel dengan soal</span>',g=l.emptyTests.length?`<div class="mt-1 small text-warning-emphasis">${l.emptyTests.map(I=>`<span class="badge bg-warning-subtle text-dark border border-warning-subtle me-1 mb-1">${UTIL.escapeHtml(I.subjectName)} (${UTIL.escapeHtml(I.testId)} \xE2\u20AC\xA2 0 soal)</span>`).join("")}</div>`:"",m=l.hasQuestions?`<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1"><i class="bi bi-check2-circle me-1"></i>Sudah Ada Soal (${l.readySubjects.length} Mapel)</span>`:'<span class="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-2 py-1"><i class="bi bi-dash-circle me-1"></i>Belum Ada Soal</span>';n+=`<tr data-has-q="${l.hasQuestions?"1":"0"}">
                        <td class="fw-bold text-dark">
                            ${UTIL.escapeHtml(l.className)}
                            ${l.isRegistered?"":'<div><span class="badge bg-light text-secondary border" style="font-size:10px;">Label di Test</span></div>'}
                        </td>
                        <td>${k}${g}</td>
                        <td class="text-center fw-bold ${l.totalQuestions>0?"text-primary":"text-muted"}">${l.totalQuestions}</td>
                        <td>${m}</td>
                    </tr>`}):n='<tr><td colspan="4" class="text-center py-4 text-secondary">Belum ada data kelas maupun bank soal yang terdaftar.</td></tr>';let d="";a.length?a.forEach(l=>{const k=l.questionCount>0,g=l.hasForm?'<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-check-lg"></i> Ada Form</span>':'<span class="badge bg-light text-secondary border">Belum</span>',m=k?`<span class="badge bg-success-subtle text-success border border-success-subtle">Ada Soal (${l.questionCount})</span>`:'<span class="badge bg-warning-subtle text-dark border border-warning-subtle">0 Soal</span>';d+=`<tr data-has-q="${k?"1":"0"}">
                        <td><code class="fw-bold">${UTIL.escapeHtml(l.testId)}</code></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(l.subjectName)}</td>
                        <td>${UTIL.escapeHtml(l.testName)}${l.paket?` <span class="badge bg-info-subtle text-info-emphasis border">${UTIL.escapeHtml(l.paket)}</span>`:""}</td>
                        <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle">${UTIL.escapeHtml(l.classLabel)}</span></td>
                        <td class="text-center fw-bold ${k?"text-success":"text-muted"}">${l.questionCount}</td>
                        <td>${g}</td>
                        <td>${m}</td>
                        <td class="text-center">
                            <button type="button" class="btn btn-xs btn-outline-primary btnDashReviewQ" data-id="${UTIL.escapeHtml(l.testId)}" data-name="${UTIL.escapeHtml(l.testName)}"><i class="bi bi-eye"></i> Lihat</button>
                        </td>
                    </tr>`}):d='<tr><td colspan="8" class="text-center py-4 text-secondary">Belum ada Bank Soal / Test yang dibuat.</td></tr>',document.getElementById("adminContent").innerHTML=`
                <div class="card border-0 shadow-sm rounded-4 mb-4">
                    <div class="card-body p-4">
                        <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
                            <div>
                                <h5 class="fw-bold m-0 text-dark"><i class="bi bi-journal-check text-primary me-2"></i>Monitor Kelas &amp; Mapel yang Sudah Ada Soal</h5>
                                <div class="d-flex flex-wrap gap-2 mt-2 align-items-center">
                                    <span class="badge bg-success-subtle text-success border border-success-subtle">${o} Kelas Sudah Ada Soal</span>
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
                </div>`;const y=document.getElementById("btnRefreshQMonitor");y&&(y.onclick=()=>{API.clearMem(["questionMonitor","dashboard"]),UI.loadQuestionMonitor()});const u=document.getElementById("btnCleanupUnusedQuestions");u&&(u.onclick=()=>{const l=Number(e.data.orphanQuestionsCount||0),k=Number(e.data.unusedResponseSheetsCount||0);UI.showConfirm({title:"Bersihkan Soal, Form & Sheet Tidak Terpakai",message:`Hapus ${l} butir soal sisa, ${k} sheet respon tidak terpakai beserta Google Form & gambarnya di Drive? Data milik Bank Soal yang masih aktif tidak akan tersentuh.`,confirmText:"Bersihkan Sekarang",variant:"danger"},()=>{UI.loading(!0),API.cleanupUnusedQuestions(g=>{UI.loading(!1),UI.toast(g&&g.message||"Pembersihan soal selesai."),g&&g.success&&(API.clearMem(["questionMonitor","dashboard"]),UI.loadQuestionMonitor())})})});const f=document.getElementById("btnTabMonitorClass"),S=document.getElementById("btnTabMonitorSubject"),r=document.getElementById("dashMonitorClassWrap"),b=document.getElementById("dashMonitorSubjectWrap");f&&S&&r&&b&&(f.onclick=()=>{r.classList.remove("d-none"),b.classList.add("d-none"),f.className="btn btn-primary fw-semibold",S.className="btn btn-outline-primary fw-semibold"},S.onclick=()=>{b.classList.remove("d-none"),r.classList.add("d-none"),S.className="btn btn-primary fw-semibold",f.className="btn btn-outline-primary fw-semibold"});const c=()=>{const l=(document.getElementById("searchDashQuestionMonitor")?.value||"").trim().toLowerCase(),k=document.getElementById("filterDashQuestionStatus")?.value||"all";["#tbodyDashClassMonitor","#tbodyDashSubjectMonitor"].forEach(g=>{document.querySelectorAll(`${g} tr`).forEach(m=>{const I=m.getAttribute("data-has-q");if(I===null)return;const x=!l||m.textContent.toLowerCase().includes(l),T=k==="all"||k==="ready"&&I==="1"||k==="empty"&&I==="0";m.style.display=x&&T?"":"none"})})},h=document.getElementById("searchDashQuestionMonitor"),w=document.getElementById("filterDashQuestionStatus");h&&h.addEventListener("input",c),w&&w.addEventListener("change",c),document.querySelectorAll(".btnDashReviewQ").forEach(l=>{l.onclick=function(){UI.loadQuestionsReview(this.dataset.id,this.dataset.name)}})})},loadViolations(e){UI.loading(!0),UI.setActiveMenu("menuViolations");const t=e!==void 0?e:document.getElementById("violationDateFilter")?document.getElementById("violationDateFilter").value:"";API.getViolationSummary(t,a=>{if(UI.loading(!1),!a.success){UI.toast(a.message);return}const s=a.data||{},o=s.summary||[],i=s.records||s.recent||[],n=s.totalViolations||0,d=s.totalStudents||0,y=s.totalExams||0,u=s.totalAllViolations||n,f=s.filterDate||"-",S=s.filterDateInput||"",r=p=>`"${String(p??"").replace(/"/g,'""')}"`,b=()=>{if(!i.length){UI.toast("Tidak ada data pelanggaran untuk diexport.");return}const p=["No,Tanggal Aktif,Tanggal & Waktu,Nama Lengkap,Ujian,Pelanggaran,Baris Sheet"];i.forEach((M,C)=>{p.push([C+1,r(M.logDate||f),r(M.time||""),r(M.studentName||""),r(M.examName||""),r(M.type||""),M.rowNumber||""].join(","))});const B=String(f).replace(/[^0-9]/g,"-")||"tanggal-aktif",v="data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+p.join(`
`)),A=document.createElement("a");A.setAttribute("href",v),A.setAttribute("download",`Pelanggaran_${B}.csv`),document.body.appendChild(A),A.click(),document.body.removeChild(A)},c=p=>!p||!p.length?'<span class="text-secondary">-</span>':p.map(B=>`
                    <span class="badge bg-light text-dark border me-1 mb-1">
                        ${UTIL.escapeHtml(B.type||"-")} <span class="text-danger">${B.count}</span>
                    </span>`).join(""),h=(p,B)=>!p||!p.length?UTIL.escapeHtml(B||"-"):p.map(v=>`
                    <span class="badge bg-light text-dark border me-1 mb-1">
                        ${UTIL.escapeHtml(v.examName||"-")} <span class="text-primary">${v.count}x</span>
                    </span>`).join("");let w="";o.length?o.forEach((p,B)=>{const v=p.count>=3?"bg-danger":p.count>=2?"bg-warning text-dark":"bg-secondary";w+=`
                        <tr>
                            <td class="text-secondary">${B+1}</td>
                            <td class="fw-semibold">${UTIL.escapeHtml(p.studentName)}</td>
                            <td>${h(p.exams,p.examName)}</td>
                            <td><span class="badge ${v}">${p.count}x</span></td>
                            <td><code>${UTIL.escapeHtml(p.lastTime||"-")}</code></td>
                            <td>${UTIL.escapeHtml(p.lastType||"-")}</td>
                            <td>${c(p.types)}</td>
                        </tr>`}):w=`
                    <tr>
                        <td colspan="7" class="text-center py-4 text-secondary">
                            <i class="bi bi-check-circle me-1"></i> Belum ada pelanggaran pada tanggal aktif ini.
                        </td>
                    </tr>`;let l="";i.length?i.forEach((p,B)=>{l+=`
                        <tr>
                            <td class="text-center">
                                <input class="form-check-input chkViolationRow" type="checkbox" value="${p.rowNumber}">
                            </td>
                            <td class="text-secondary">${B+1}</td>
                            <td><code>${UTIL.escapeHtml(p.time||"-")}</code></td>
                            <td class="fw-semibold">${UTIL.escapeHtml(p.studentName)}</td>
                            <td>${UTIL.escapeHtml(p.examName)}</td>
                            <td><span class="badge bg-danger-subtle text-danger border border-danger-subtle">${UTIL.escapeHtml(p.type||"-")}</span></td>
                        </tr>`}):l=`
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
                        <input id="violationDateFilter" type="date" class="form-control" style="max-width: 170px;" value="${UTIL.escapeHtml(S)}">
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
                            <span class="badge bg-light text-secondary border">${o.length} rekap</span>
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
                                <tbody>${w}</tbody>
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
                                <tbody>${l}</tbody>
                            </table>
                        </div>
                    </div>
                </div>`,document.getElementById("btnRefreshViolations").onclick=()=>UI.loadViolations(),document.getElementById("btnViolationToday").onclick=()=>UI.loadViolations(""),document.getElementById("violationDateFilter").onchange=function(){UI.loadViolations(this.value)},document.getElementById("btnExportViolations").onclick=b;const k=document.getElementById("chkResetAll"),g=Array.from(document.querySelectorAll(".chkResetData")),m=document.getElementById("btnRunViolationReset"),I=()=>{const p=g.filter(B=>B.checked).length;m.disabled=p===0,k&&(k.checked=p===g.length&&g.length>0,k.indeterminate=p>0&&p<g.length)};k&&(k.onchange=function(){g.forEach(p=>{p.checked=this.checked}),I()}),g.forEach(p=>{p.onchange=I}),m.onclick=()=>{const p={resetAll:k?k.checked&&!k.indeterminate:!1,resetLinks:document.getElementById("chkResetLinks").checked,resetSchedules:document.getElementById("chkResetSchedules").checked,resetLogs:document.getElementById("chkResetLogs").checked};if(!p.resetLinks&&!p.resetSchedules&&!p.resetLogs){UI.toast("Centang minimal satu data yang akan direset.");return}const v=g.filter(A=>A.checked).map(A=>A.dataset.label||A.id).map(A=>`- ${A}`).join(`
`);UI.showConfirm({title:"Reset Data Ujian",message:`Reset data berikut?
${v}

Data yang sudah direset tidak bisa dikembalikan otomatis.`,confirmText:"Reset Data Sekarang",variant:"danger",requirePhrase:"RESET"},A=>{p.confirmPhrase=A,UI.loading(!0),API.resetExamData(p,M=>{UI.loading(!1),UI.toast(M.message),M.success&&UI.loadViolations(S)})})};const x=document.getElementById("chkViolationSelectAll"),T=document.getElementById("btnClearSelectedViolations"),E=Array.from(document.querySelectorAll(".chkViolationRow")),$=()=>{const p=E.filter(B=>B.checked).length;T.disabled=p===0,T.innerHTML=`<i class="bi bi-trash"></i> Clear Terpilih${p?` (${p})`:""}`,x&&(x.checked=E.length>0&&p===E.length,x.indeterminate=p>0&&p<E.length)};x&&(x.onchange=function(){E.forEach(p=>{p.checked=this.checked}),$()}),E.forEach(p=>{p.onchange=$}),T.onclick=()=>{const p=E.filter(B=>B.checked).map(B=>Number(B.value)).filter(Boolean);if(!p.length){UI.toast("Centang minimal satu data pelanggaran.");return}UI.showConfirm({title:"Hapus Log Pelanggaran",message:`Hapus ${p.length} data pelanggaran yang dicentang?`,confirmText:"Hapus Terpilih",variant:"danger"},()=>{UI.loading(!0),API.clearViolationLogs(p,B=>{UI.loading(!1),UI.toast(B.message),B.success&&UI.loadViolations(S)})})}})}});let currentModule="",currentEditId=null,formBootstrapModal=null,deleteBootstrapModal=null,deleteTargetId=null;const FORM_METADATA={class:{title:"Kelas",idKey:"ID",fields:{ID:{label:"ID Kelas",type:"text",required:!1,placeholder:"Contoh: CLS001 (kosongkan = otomatis)"},"Nama Kelas":{label:"Nama Kelas",type:"text",required:!0,placeholder:"Contoh: Kelas 10-A"},Status:{label:"Status",type:"select",options:["Active","Inactive"],required:!0}}},subject:{title:"Mata Pelajaran",idKey:"ID",fields:{ID:{label:"ID Mapel",type:"text",required:!1,placeholder:"Contoh: MAP001 (kosongkan = otomatis)"},"Nama Mapel":{label:"Nama Mata Pelajaran",type:"text",required:!0,placeholder:"Contoh: Matematika Wajib"},Status:{label:"Status",type:"select",options:["Aktif","Nonaktif"],required:!0}}},teacher:{title:"Guru",idKey:"ID Guru",fields:{"ID Guru":{label:"ID Guru",type:"text",required:!1,placeholder:"Contoh: GURU001 (kosongkan = otomatis)"},"Nama Guru":{label:"Nama Guru",type:"text",required:!0,placeholder:"Nama lengkap guru"},Username:{label:"Username Login",type:"text",required:!0,placeholder:"Contoh: guru_matematika"},Password:{label:"Password Login",type:"password",required:!1,placeholder:"Wajib saat tambah; biarkan ******** saat edit jika tetap"},"ID Mapel":{label:"Mapel Ditugaskan",type:"checkbox-dynamic",fetchOptions:API.getSubjects,valueField:"ID",labelField:"Nama Mapel",required:!0,helper:"Guru bisa ditugaskan ke lebih dari satu mapel."},"ID Kelas":{label:"Kelas Ditugaskan",type:"checkbox-dynamic",fetchOptions:API.getClasses,valueField:"ID",labelField:"Nama Kelas",required:!0,helper:"Guru bisa ditugaskan ke lebih dari satu kelas."},"Gemini API Key":{label:"Gemini API Key Guru (Opsional)",type:"password",required:!1,placeholder:"AIza... (Otomatis di-hash SHA-256 & disimpan di Vault)"},Status:{label:"Status",type:"select",options:["Aktif","Nonaktif"],required:!0}}},test:{title:"Test / Bank Soal",idKey:"ID Test",helperBanner:"Pilih Kelas terlebih dahulu, lalu pilih Mata Pelajaran yang belum memiliki Bank Soal. Penulisan Nama Test tetap otomatis berformat Nama Mapel - Kelas.",fields:{"ID Test":{label:"ID Test / Kode Soal",type:"text",required:!1,placeholder:"Contoh: TST001 (kosongkan = otomatis)"},Kelas:{label:"Kelas / Tingkat Sasaran",type:"text-presets",fetchOptions:API.getClasses,valueField:"Nama Kelas",presets:["Kelas 1-3","Kelas 4-5","Kelas 4-6","Kelas 7-10","Kelas 11-12","Semua Kelas"],required:!0,placeholder:"Pilih atau ketik Kelas terlebih dahulu (misal: Kelas 11)"},"ID Mapel":{label:"Mata Pelajaran",type:"select-dynamic",fetchOptions:API.getSubjects,valueField:"ID",labelField:"Nama Mapel",required:!0},"Nama Test":{label:"Nama Test / Judul Soal (Otomatis Mapel + Kelas)",type:"text",required:!0,placeholder:"Terisi otomatis: Nama Mapel - Kelas"},Paket:{label:"Paket Soal",type:"text-presets",presets:["Paket Utama","Paket A","Paket B","Paket C","Susulan","Remedial"],required:!0,placeholder:"Contoh: Paket A, Paket Utama, atau Susulan"},Durasi:{label:"Durasi (Menit)",type:"number",required:!1,placeholder:"Contoh: 90"},"Link Google Form":{label:"Link Master/Admin",type:"url",required:!1,placeholder:"Otomatis terisi saat klik Buat Form (boleh dikosongkan)"},Status:{label:"Status",type:"select",options:["Aktif","Nonaktif"],required:!0}}},schedule:{title:"Jadwal Ujian",idKey:"ID",fields:{ID:{label:"ID Jadwal",type:"text",required:!1,placeholder:"Contoh: JDW001 (kosongkan = otomatis)"},"Hari Ke":{label:"Hari Ke- (Kelompok)",type:"number",required:!1,placeholder:"Contoh: 1, 2, 3"},Tanggal:{label:"Tanggal Ujian",type:"date",required:!0},"Jam Mulai":{label:"Jam Mulai",type:"time",required:!0},"Jam Selesai":{label:"Jam Selesai",type:"time",required:!0},"ID Kelas":{label:"Kelas Peserta",type:"select-dynamic",fetchOptions:API.getClasses,valueField:"ID",labelField:"Nama Kelas",extraTopOption:{value:"__ALL__",label:"\xE2\u02DC\u2026 Semua Kelas Aktif (Buat Jadwal untuk Semua Kelas)"},required:!0},"ID Test":{label:"Bank Soal / Test",type:"select-dynamic",fetchOptions:API.getTests,valueField:"ID Test",labelField:"Nama Test",labelFormatter:e=>`${e["Nama Test"]}${e.Kelas?" \xE2\u20AC\xA2 "+e.Kelas:""}${e.Paket?" \xE2\u20AC\xA2 "+e.Paket:""} (${e["ID Test"]})`,required:!0},"Tipe Ujian":{label:"Tipe Ujian",type:"select",options:["Utama","Susulan"],required:!0},"Link Google Form":{label:"Link Ujian Siswa",type:"url",required:!1,placeholder:"Kosongkan untuk mewarisi link master Test, atau tempel link /viewform"},"Link Terkunci":{label:"Status Kunci Link",type:"select",options:["TIDAK","YA"],required:!1},Status:{label:"Status Jadwal",type:"select",options:["AKTIF","NONAKTIF"],required:!0}}}};Object.assign(UI,{openFormModal(e,t=null){currentModule=e,currentEditId=t?t[FORM_METADATA[e].idKey]:null;const a=FORM_METADATA[e];document.getElementById("formTitle").textContent=(currentEditId?"Ubah ":"Tambah ")+a.title;const s=document.getElementById("dynamicForm"),o=[];let i=a.helperBanner?`<div class="alert alert-info small py-2 mb-3"><i class="bi bi-info-circle-fill me-1"></i>${UTIL.escapeHtml(a.helperBanner)}</div>`:"";if(Object.keys(a.fields).forEach(n=>{const d=a.fields[n],u=n===a.idKey&&currentEditId?"disabled":"";let f=t&&t[n]!==void 0?t[n]:"";!t&&e==="test"&&(n==="Status"?f="Aktif":n==="Paket"&&(f="Paket Utama")),d.type==="date"&&t?f=DATE_UTIL.toInput(f):d.type==="time"&&t&&(f=TIME_UTIL.normalize(f));const S=UTIL.escapeHtml(n);let r="";if(d.type==="select")r=`<select class="form-select" id="form_${S}" ${u}>
                    <option value="">-- Pilih --</option>
                    ${d.options.map(b=>`<option value="${UTIL.escapeHtml(b)}" ${String(b)===String(f)?"selected":""}>${UTIL.escapeHtml(b)}</option>`).join("")}
                </select>`;else if(d.type==="select-dynamic")r=`<select class="form-select" id="form_${S}" ${u}><option value="">-- Memuat... --</option></select>`,o.push(()=>{const b=document.getElementById(`form_${n}`);b&&d.fetchOptions(c=>{if(!c||!c.success){b.innerHTML='<option value="">Gagal memuat</option>';return}const h=!currentEditId&&d.extraTopOption&&d.extraTopOption.value?`<option value="${UTIL.escapeHtml(d.extraTopOption.value)}">${UTIL.escapeHtml(d.extraTopOption.label||d.extraTopOption.value)}</option>`:"";b.innerHTML=`<option value="">-- Pilih ${UTIL.escapeHtml(d.label)} --</option>`+h+c.data.map(w=>{const l=w[d.valueField],k=w[d.labelField]||l||"",g=typeof d.labelFormatter=="function"?d.labelFormatter(w):k;return`<option value="${UTIL.escapeHtml(l)}" data-label="${UTIL.escapeHtml(k)}" ${String(l)===String(f)?"selected":""}>${UTIL.escapeHtml(g)}</option>`}).join(""),typeof b._onOptionsLoaded=="function"&&b._onOptionsLoaded()})});else if(d.type==="text-presets"){const b=n.replace(/[^A-Za-z0-9_-]/g,"_"),c=(d.presets||[]).map(h=>`<button type="button" class="btn btn-xs btn-outline-secondary py-0 px-2 small preset-chip" data-target="form_${S}" data-val="${UTIL.escapeHtml(h)}">${UTIL.escapeHtml(h)}</button>`).join("");r=`
                    <input type="text" class="form-control" id="form_${S}" placeholder="${UTIL.escapeHtml(d.placeholder||"")}" value="${UTIL.escapeHtml(f)}" ${u}>
                    <div class="d-flex flex-wrap gap-1 mt-2 align-items-center" id="presets_${b}">
                        <span class="small text-muted me-1">Pilihan cepat:</span>
                        ${c}
                        <span class="dynamic-preset-chips d-inline-flex flex-wrap gap-1"></span>
                    </div>`,o.push(()=>{const h=document.getElementById(`presets_${b}`);if(!h)return;const w=()=>{h.querySelectorAll(".preset-chip").forEach(l=>{l.onclick=()=>{const k=document.getElementById(l.dataset.target);k&&(k.value=l.dataset.val,k.classList.remove("is-invalid"),k.dispatchEvent(new Event("input",{bubbles:!0})))}})};w(),typeof d.fetchOptions=="function"&&d.fetchOptions(l=>{if(!l||!l.success||!Array.isArray(l.data))return;const k=h.querySelector(".dynamic-preset-chips");if(!k)return;const g=d.valueField||"Nama Kelas";k.innerHTML=l.data.slice(0,14).map(m=>{const I=m[g]||m.ID||"";return I?`<button type="button" class="btn btn-xs btn-outline-primary py-0 px-2 small preset-chip" data-target="form_${S}" data-val="${UTIL.escapeHtml(I)}">${UTIL.escapeHtml(I)}</button>`:""}).join(""),w()})})}else if(d.type==="checkbox-dynamic"){const b=UTIL.splitValues(f).map(c=>c.toLowerCase());r=`
                    <div class="multi-check-group dynamic-input" id="form_${S}">
                        <div class="text-secondary small">Memuat pilihan...</div>
                    </div>
                    ${d.helper?`<div class="form-text">${UTIL.escapeHtml(d.helper)}</div>`:""}`,o.push(()=>{const c=document.getElementById(`form_${n}`);c&&d.fetchOptions(h=>{if(!h||!h.success){c.innerHTML='<div class="text-danger small">Gagal memuat pilihan.</div>';return}const w=(h.data||[]).filter(l=>{const k=String(l.Status||"").trim().toUpperCase();return!k||["ACTIVE","AKTIF"].includes(k)});if(!w.length){c.innerHTML='<div class="text-secondary small">Belum ada pilihan aktif.</div>';return}c.innerHTML=w.map((l,k)=>{const g=String(l[d.valueField]||"").trim(),m=l[d.labelField]||g,I=`chk_${e}_${n.replace(/[^A-Za-z0-9_-]/g,"_")}_${k}`,x=b.includes(g.toLowerCase())?"checked":"";return`
                                <label class="multi-check-item" for="${I}">
                                    <input class="form-check-input multi-check-option" type="checkbox" id="${I}" value="${UTIL.escapeHtml(g)}" ${x}>
                                    <span>
                                        <span class="fw-semibold">${UTIL.escapeHtml(m)}</span>
                                        <small class="text-secondary d-block">${UTIL.escapeHtml(g)}</small>
                                    </span>
                                </label>`}).join("")})})}else e==="test"&&n==="Nama Test"?r=`
                    <div class="input-group">
                        <input type="text" class="form-control" id="form_${S}" placeholder="${UTIL.escapeHtml(d.placeholder||"")}" value="${UTIL.escapeHtml(f)}" ${u}>
                        <button type="button" class="btn btn-outline-primary fw-semibold" id="btnAutoTestName" title="Isi otomatis kombinasi Nama Mapel + Kelas">
                            <i class="bi bi-magic me-1"></i>Auto
                        </button>
                    </div>
                    <div class="form-text small">Terisi otomatis tanpa diketik saat memilih <strong>Mata Pelajaran</strong> &amp; <strong>Kelas</strong>.</div>`:r=`<input type="${UTIL.escapeHtml(d.type)}" class="form-control" id="form_${S}" placeholder="${UTIL.escapeHtml(d.placeholder||"")}" value="${UTIL.escapeHtml(f)}" ${u}>`;i+=`
                <div class="mb-3">
                    <label class="form-label fw-semibold">${UTIL.escapeHtml(d.label)} ${d.required?'<span class="text-danger">*</span>':'<span class="text-muted">(Opsional)</span>'}</label>
                    ${r}
                </div>`}),s.innerHTML=i,e==="test"){const n=document.getElementById("form_ID Mapel"),d=document.getElementById("form_Kelas"),y=document.getElementById("form_Nama Test"),u=document.getElementById("btnAutoTestName");y&&(y.dataset.manualEdited=t&&String(y.value||"").trim()?"1":"0",y.addEventListener("input",x=>{x&&x.isTrusted&&(y.dataset.manualEdited=y.value.trim()?"1":"0")}));let f=[],S=[],r=new Map,b=null;n&&n.parentElement&&(b=document.createElement("div"),b.id="testMapelFilterInfo",b.className="form-text small text-secondary",n.parentElement.appendChild(b));const c=x=>String(x||"").toLowerCase().replace(/\s+/g," ").trim(),h=()=>{r=new Map;const x=t?String(t["ID Test"]||"").trim():"";S.forEach(T=>{if(x&&String(T["ID Test"]||"").trim()===x)return;const E=c(T.Kelas),$=String(T["ID Mapel"]||"").trim();!E||!$||(r.has(E)||r.set(E,new Set),r.get(E).add($))})},w=(x=!1)=>{if(!y||!x&&y.dataset.manualEdited==="1"&&y.value.trim())return;let T="";if(n&&n.value){const p=n.selectedOptions&&n.selectedOptions[0];T=p?String(p.dataset.label||p.textContent||"").trim():"",T.startsWith("--")&&(T="")}const E=d?String(d.value||"").trim():"",$=[T,E].filter(Boolean).join(" - ");($||x)&&(y.value=$,$&&y.classList.remove("is-invalid"))},l=()=>{if(!n||!f.length)return;const x=c(d?d.value:""),T=t?String(t["ID Mapel"]||"").trim():"",E=n.value||T||"",$=x?r.get(x)||new Set:new Set,p=!currentEditId&&x?f.filter(B=>!$.has(B.value)):f;if(!p.length&&!currentEditId&&x?n.innerHTML='<option value="">-- Semua mapel sudah memiliki Bank Soal untuk kelas ini --</option>':n.innerHTML='<option value="">-- Pilih Mata Pelajaran --</option>'+p.map(B=>`<option value="${UTIL.escapeHtml(B.value)}" data-label="${UTIL.escapeHtml(B.label)}" ${String(B.value)===String(E)?"selected":""}>${UTIL.escapeHtml(B.text)}</option>`).join(""),b)if(!currentEditId&&x){const B=f.length-p.length;b.textContent=`Menampilkan ${p.length} mapel yang belum ada Bank Soal untuk "${d.value.trim()}"${B>0?` (${B} mapel sudah terdaftar disembunyikan)`:""}.`}else currentEditId?b.textContent="":b.textContent="Pilih Kelas di atas terlebih dahulu untuk menyaring mapel yang belum dibuatkan Bank Soal."},k=x=>{S=Array.isArray(x)?x:[],h(),l(),w(!1)};if(n&&(n._onOptionsLoaded=()=>{f=Array.from(n.options).filter(x=>x.value).map(x=>({value:x.value,label:x.dataset.label||x.textContent||x.value,text:x.textContent||x.value})),l(),w(!1)},n.addEventListener("change",()=>w(!1))),d){const x=()=>{l(),w(!1)};d.addEventListener("input",x),d.addEventListener("change",x)}u&&(u.onclick=()=>{y&&(y.dataset.manualEdited="0"),w(!0)});const g=API.getMem("tests"),m=API.getMem("subjects"),I=API.getMem("classes");!g||!m||!I?API.getTestsBundle(x=>{o.forEach(T=>T()),x&&x.success&&x.data&&k(x.data.tests||[])}):(o.forEach(x=>x()),k(g.data||[]))}else o.forEach(n=>n());formBootstrapModal||(formBootstrapModal=new bootstrap.Modal(document.getElementById("formModal"))),formBootstrapModal.show()},saveForm(){const e=FORM_METADATA[currentModule];if(currentModule==="test"){const o=document.getElementById("form_Nama Test"),i=document.getElementById("form_ID Mapel"),n=document.getElementById("form_Kelas");if(o&&!String(o.value||"").trim()){const d=i&&i.selectedOptions&&i.selectedOptions[0],y=d&&i.value?String(d.dataset.label||d.textContent||"").trim():"",u=n?String(n.value||"").trim():"",f=[y,u].filter(Boolean).join(" - ");f&&(o.value=f)}}const t={};let a=!0;if(Object.keys(e.fields).forEach(o=>{const i=document.getElementById(`form_${o}`);if(!i)return;const n=e.fields[o];let d="";n.type==="checkbox-dynamic"?d=Array.from(i.querySelectorAll(".multi-check-option:checked")).map(u=>u.value.trim()).filter(Boolean).join(","):d=(i.value||"").trim();const y=currentModule==="teacher"&&!currentEditId&&o==="Password";(n.required||y)&&d===""?(a=!1,i.classList.add("is-invalid")):i.classList.remove("is-invalid"),n.type==="date"&&(d=DATE_UTIL.toSpreadsheet(d)),t[o]=d}),!a){UI.toast("Mohon lengkapi semua kolom wajib.");return}currentEditId&&(t[e.idKey]=currentEditId),UI.loading(!0);const s=o=>{UI.loading(!1),UI.toast(o.message),o.success&&(formBootstrapModal.hide(),UI.refreshActiveModule())};currentEditId?currentModule==="class"?API.updateClass(currentEditId,t,s):currentModule==="subject"?API.updateSubject(currentEditId,t,s):currentModule==="teacher"?API.updateTeacher(currentEditId,t,s):currentModule==="test"?API.updateTest(currentEditId,t,s):currentModule==="schedule"&&API.updateSchedule(currentEditId,t,s):currentModule==="class"?API.saveClass(t,s):currentModule==="subject"?API.saveSubject(t,s):currentModule==="teacher"?API.saveTeacher(t,s):currentModule==="test"?API.saveTest(t,s):currentModule==="schedule"&&API.saveSchedule(t,s)},openDeleteModal(e,t){currentModule=e,deleteTargetId=t,deleteBootstrapModal||(deleteBootstrapModal=new bootstrap.Modal(document.getElementById("deleteModal"))),deleteBootstrapModal.show()},confirmDelete(){if(!deleteTargetId)return;UI.loading(!0);const e=t=>{UI.loading(!1),UI.toast(t.message),t.success&&(deleteBootstrapModal.hide(),UI.refreshActiveModule())};currentModule==="class"?API.deleteClass(deleteTargetId,e):currentModule==="subject"?API.deleteSubject(deleteTargetId,e):currentModule==="teacher"?API.deleteTeacher(deleteTargetId,e):currentModule==="test"?API.deleteTest(deleteTargetId,e):currentModule==="schedule"&&API.deleteSchedule(deleteTargetId,e)},refreshActiveModule(){const e=document.getElementById("pageTitle").textContent;e==="Kelas"?UI.loadClasses():e==="Mata Pelajaran"?UI.loadSubjects():e==="Test"?UI.loadTests():e==="Jadwal"?UI.loadSchedules():e==="Guru"?UI.loadTeachers():e==="Pelanggaran"?UI.loadViolations():e==="Dashboard"&&UI.loadDashboard()}}),Object.assign(UI,{loadClasses(){UI.loading(!0),UI.setActiveMenu("menuClasses"),API.getClasses(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}let t=`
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
                        <tbody id="tbodySubjects">`;e.data.length?e.data.forEach(o=>{const i=["ACTIVE","AKTIF"].includes(String(o.Status).toUpperCase());t+=`<tr>
                        <td><code class="fw-bold text-dark">${UTIL.escapeHtml(o.ID)}</code></td>
                        <td>${UTIL.escapeHtml(o["Nama Mapel"])}</td>
                        <td><span class="badge-status ${i?"badge-status-active":"badge-status-inactive"}">
                            <i class="bi bi-${i?"check":"x"}-circle-fill"></i> ${i?"Aktif":"Nonaktif"}
                        </span></td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-outline-primary btnEditSubject me-1" data-id="${UTIL.escapeHtml(o.ID)}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger btnDeleteSubject" data-id="${UTIL.escapeHtml(o.ID)}"><i class="bi bi-trash"></i> Hapus</button>
                        </td></tr>`}):t+='<tr><td colspan="4" class="text-center py-4 text-secondary">Belum ada data.</td></tr>',t+="</tbody></table></div>",document.getElementById("pageTitle").textContent="Mata Pelajaran",document.getElementById("adminContent").innerHTML=t,UTIL.bindTableSearch("searchSubjects","#tbodySubjects"),document.getElementById("btnCreateSubject").onclick=()=>UI.openFormModal("subject"),document.getElementById("btnSeedStandardSubjects").onclick=()=>{UI.loading(!0),API.seedStandardSubjects(o=>{UI.loading(!1),UI.toast(o.message),o.success&&UI.loadSubjects()})};const a=document.getElementById("btnMergeDuplicateSubjects");a&&(a.onclick=()=>{UI.showConfirm({title:"Gabungkan Mata Pelajaran Duplikat",message:"Mapel yang sama atau bersinonim (misalnya IPA dengan Ilmu Pengetahuan Alam, IPS dengan Ilmu Pengetahuan Sosial) akan digabungkan menjadi satu, dan seluruh Bank Soal/Guru terkait otomatis diperbarui.",confirmText:"Gabungkan Sekarang",confirmClass:"btn-warning text-dark"},()=>{UI.loading(!0),API.mergeDuplicateSubjects(o=>{UI.loading(!1),UI.toast(o&&o.message||"Selesai menggabungkan mapel."),o&&o.success&&UI.loadSubjects()})})});const s=document.getElementById("batchSubjectsCard");document.getElementById("btnBatchSubjects").onclick=()=>s.classList.toggle("d-none"),document.getElementById("btnCloseBatchSubjects").onclick=()=>s.classList.add("d-none"),document.getElementById("btnCancelBatchSubjects").onclick=()=>s.classList.add("d-none"),document.getElementById("btnSubmitBatchSubjects").onclick=()=>{const o=document.getElementById("txtBatchSubjects").value||"",i=[];if(o.split(/\r?\n/).forEach(n=>{const d=n.trim();if(!d)return;let y=d.split(/\t+|\s*\|\s*/).map(u=>u.trim()).filter(Boolean);if(y.length>=3&&/^\d+$/.test(y[0])&&(y=y.slice(1)),y.length<2){const u=d.match(/^(?:\d+\s+)?([A-Za-z0-9_-]+)\s+(.+)$/);u&&(y=[u[1],u[2]])}y.length>=2&&i.push({ID:y[0],"Nama Mapel":y.slice(1).join(" "),Status:"Aktif"})}),!i.length){UI.toast("Format belum terbaca. Gunakan format: KODE [Tab atau |] NAMA MAPEL per baris.");return}UI.loading(!0),API.saveBatchSubjects(i,n=>{UI.loading(!1),UI.toast(n.message),n.success&&UI.loadSubjects()})},document.querySelectorAll(".btnEditSubject").forEach(o=>{o.onclick=function(){UI.openFormModal("subject",e.data.find(i=>String(i.ID)===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteSubject").forEach(o=>{o.onclick=function(){UI.openDeleteModal("subject",this.dataset.id)}})})}}),Object.assign(UI,{loadTeachers(){UI.loading(!0),UI.setActiveMenu("menuTeachers"),API.getTeachers(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}let t=`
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
                        <tbody id="tbodyTeachers">`;e.data.length?e.data.forEach(a=>{const s=["ACTIVE","AKTIF"].includes(String(a.Status||"").toUpperCase()),o=i=>{const n=UTIL.splitValues(i);return n.length?n.map(d=>`<span class="badge bg-light text-dark border me-1 mb-1">${UTIL.escapeHtml(d)}</span>`).join(""):'<span class="text-muted">-</span>'};t+=`<tr>
                        <td><code class="fw-bold text-dark">${UTIL.escapeHtml(a["ID Guru"])}</code></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(a["Nama Guru"])}</td>
                        <td>${UTIL.escapeHtml(a.Username)}</td>
                        <td>${o(a["ID Mapel"])}</td>
                        <td>${o(a["ID Kelas"])}</td>
                        <td>${a["Gemini API Key"]?`<span class="badge bg-success-subtle text-success border border-success-subtle" title="${UTIL.escapeHtml(a["Gemini API Key Hash"]||"")}"><i class="bi bi-shield-lock-fill me-1"></i>Ter-hash</span>`:'<span class="badge bg-light text-secondary border">Belum diisi</span>'}</td>
                        <td><span class="badge-status ${s?"badge-status-active":"badge-status-inactive"}">
                            <i class="bi bi-${s?"check":"x"}-circle-fill"></i> ${s?"Aktif":"Nonaktif"}
                        </span></td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-outline-primary btnEditTeacher me-1" data-id="${UTIL.escapeHtml(a["ID Guru"])}"><i class="bi bi-pencil-square"></i> Edit</button>
                            <button class="btn btn-sm btn-outline-danger btnDeleteTeacher" data-id="${UTIL.escapeHtml(a["ID Guru"])}"><i class="bi bi-trash"></i> Hapus</button>
                        </td>
                    </tr>`}):t+='<tr><td colspan="8" class="text-center py-4 text-secondary">Belum ada akun guru.</td></tr>',t+="</tbody></table></div>",document.getElementById("pageTitle").textContent="Guru",document.getElementById("adminContent").innerHTML=t,UTIL.bindTableSearch("searchTeachers","#tbodyTeachers"),document.getElementById("btnCreateTeacher").onclick=()=>UI.openFormModal("teacher"),document.querySelectorAll(".btnEditTeacher").forEach(a=>{a.onclick=function(){UI.openFormModal("teacher",e.data.find(s=>String(s["ID Guru"])===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteTeacher").forEach(a=>{a.onclick=function(){UI.openDeleteModal("teacher",this.dataset.id)}})})}}),Object.assign(UI,{bindMaterialRefAutocomplete(e){const t=document.getElementById(e.inputId),a=e.detailId?document.getElementById(e.detailId):null,s=e.testInputId?document.getElementById(e.testInputId):null,o=e.testSelectId?document.getElementById(e.testSelectId):null,i=e.btnId?document.getElementById(e.btnId):null,n=document.getElementById(e.dropdownId);if(!t||!n)return;let d=null,y=0,u="both";const f=()=>{const b=s?s.value.trim():"",c=o?o.value.trim():"";return b||c||""},S=()=>{n.classList.add("d-none")},r=b=>{const c=t.value.trim(),w=t.dataset.autoFilled==="1"?"":c,l=f();if(!b&&w.length<2){S();return}const k=++y;n.innerHTML='<div class="list-group-item small text-secondary py-2"><span class="spinner-border spinner-border-sm me-2"></span>Mencari materi di Google Doc sesuai Bank Soal...</div>',n.classList.remove("d-none"),(e.isTeacher?API.teacherSearchMaterialReferences:API.searchMaterialReferences)(w,l,u,m=>{if(k!==y)return;if(!m||!m.success){n.innerHTML=`<div class="list-group-item small text-danger py-2">${UTIL.escapeHtml(m&&m.message||"Gagal membaca referensi.")}</div>`;return}const I=m.data||{};if(!I.configured){n.innerHTML=`<div class="list-group-item small text-warning-emphasis bg-warning-subtle py-2">
                        <i class="bi bi-info-circle me-1"></i>Link Referensi Materi belum diatur. Isi di menu <strong>Admin \xE2\u2020\u2019 Pengaturan</strong>.
                    </div>`;return}const x=I.context||{},T=[x.subjectName,x.className||x.kelas].filter(Boolean).join(" \xE2\u20AC\xA2 "),E=`
                    <div class="list-group-item bg-primary-subtle text-primary-emphasis py-2 px-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <span class="small fw-bold"><i class="bi bi-funnel-fill me-1"></i>${T?"Acuan: "+UTIL.escapeHtml(T):"Referensi Google Doc"}</span>
                        <select class="form-select form-select-sm ref-filter-mode-select" style="width:auto; font-size:11px; padding:2px 24px 2px 8px;">
                            <option value="both" ${u==="both"?"selected":""}>Mapel &amp; Kelas</option>
                            <option value="mapel" ${u==="mapel"?"selected":""}>Berdasarkan Mapel</option>
                            <option value="kelas" ${u==="kelas"?"selected":""}>Berdasarkan Kelas</option>
                            <option value="all" ${u==="all"?"selected":""}>Semua Materi</option>
                        </select>
                    </div>`,$=()=>{const B=n.querySelector(".ref-filter-mode-select");B&&(B.onclick=v=>v.stopPropagation(),B.onchange=v=>{v.stopPropagation(),u=B.value||"both",r(!0)})},p=I.items||[];if(!p.length){n.innerHTML=E+'<div class="list-group-item small text-secondary py-2">Tidak ditemukan judul materi untuk filter ini. Coba ganti pilihan ke <strong>Berdasarkan Mapel</strong> / <strong>Berdasarkan Kelas</strong> / <strong>Semua Materi</strong>.</div>',$();return}n.innerHTML=E+p.map((B,v)=>{const A=B.contextPath||B.sourceName||"";return`
                    <button type="button" class="list-group-item list-group-item-action py-2 text-start mat-ref-item" data-idx="${v}">
                        ${A?`<div class="mb-1"><span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(A)}</span></div>`:""}
                        <div class="fw-bold small text-dark">${UTIL.escapeHtml(B.title||"")}</div>
                        ${B.snippet?`<div class="text-secondary mt-1" style="font-size:11px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${UTIL.escapeHtml(B.snippet)}</div>`:""}
                    </button>`}).join(""),$(),n.querySelectorAll(".mat-ref-item").forEach(B=>{B.onclick=()=>{const v=p[Number(B.dataset.idx)];v&&(t.value=v.title||"",t.dataset.autoFilled="0",a&&v.snippet&&!a.value.trim()&&(a.value=v.snippet),S(),UI.toast("Judul materi dipilih dari Google Doc referensi."))}})})};t.addEventListener("input",()=>{t.dataset.autoFilled="0",clearTimeout(d),d=setTimeout(()=>r(!1),450)}),t.addEventListener("focus",()=>{f()&&(!t.value.trim()||t.dataset.autoFilled==="1")&&r(!0)}),i&&(i.onclick=()=>r(!0)),document.addEventListener("click",b=>{!n.contains(b.target)&&b.target!==t&&b.target!==i&&S()})},populateAiTestDropdown(e,t,a,s=null){const o=document.getElementById(e),i=document.getElementById(t),n=document.getElementById(a);o&&API.getSubjects(d=>{const y=d&&d.success&&Array.isArray(d.data)?d.data:[];API.getTests(u=>{if(!u||!u.success||!Array.isArray(u.data)){o.innerHTML='<option value="">Gagal memuat daftar Test</option>';return}const f=u.data;o.innerHTML='<option value="">-- Pilih Bank Soal / Test (Opsional) --</option>'+f.map(r=>{const b=y.find(w=>String(w.ID)===String(r["ID Mapel"])),c=b?b["Nama Mapel"]:r["ID Mapel"]||"",h=`${r["ID Test"]} \xE2\u20AC\u201D ${r["Nama Test"]}${c?" ("+c+")":""}${r.Kelas?" \xE2\u20AC\xA2 "+r.Kelas:""}${r.Paket?" \xE2\u20AC\xA2 "+r.Paket:""}`;return`<option value="${UTIL.escapeHtml(r["ID Test"])}">${UTIL.escapeHtml(h)}</option>`}).join("");const S=r=>{const b=f.find(c=>String(c["ID Test"])===String(r));if(b&&(i&&(i.value=b["ID Test"]),n)){const c=y.find(l=>String(l.ID)===String(b["ID Mapel"])),h=c?c["Nama Mapel"]:"",w=[b["Nama Test"],h,b.Kelas,b.Paket].filter(Boolean).join(" - ");(!n.value.trim()||n.dataset.autoFilled==="1")&&(n.value=w,n.dataset.autoFilled="1")}};o.onchange=()=>S(o.value),s&&s["ID Test"]&&(o.value=s["ID Test"],S(s["ID Test"]))})})},openAIModalForTest(e){const t=document.getElementById("aiTestId"),a=document.getElementById("aiMateri"),s=document.getElementById("aiDetailTeks"),o=document.getElementById("aiResult");o&&(o.innerHTML=""),t&&(t.value=e&&e["ID Test"]||""),a&&(a.value="",a.dataset.autoFilled="1"),s&&(s.value=""),UI.populateAiTestDropdown("aiTestSelect","aiTestId","aiMateri",e),bootstrap.Modal.getOrCreateInstance(document.getElementById("aiModal")).show()},loadTests(){UI.loading(!0),UI.setActiveMenu("menuTests"),API.getTestsBundle(e=>{if(UI.loading(!1),!e||!e.success){UI.toast(e&&e.message||"Gagal memuat data Test");return}const t={success:!0,data:e.data.subjects||[]},a={success:!0,data:e.data.tests||[]};(()=>{const s=(a.data||[]).map((c,h)=>Object.assign({},c,{_origIdx:h})),o=c=>{const h=t.data.find(w=>String(w.ID)===String(c["ID Mapel"]));return String(h?h["Nama Mapel"]||c["ID Mapel"]||"":c["ID Mapel"]||"")};let i=`
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div>
                            <h4 class="m-0 fw-bold">Bank Soal / Test Ujian</h4>
                            <div class="text-secondary small">Buat paket soal berdasarkan Mapel, Kelas, dan Paket tanpa perlu jadwal dulu \xE2\u20AC\u201D jadwalkan bersama kapan saja nanti di menu Jadwal.</div>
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
                    <div id="testsPaginationWrap" class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-2"></div>`;document.getElementById("pageTitle").textContent="Test",document.getElementById("adminContent").innerHTML=i;const n=10;let d=1;const y=()=>{document.querySelectorAll(".btnOpenAIForTest").forEach(c=>{c.onclick=function(){const h=a.data.find(w=>String(w["ID Test"])===String(this.dataset.id));UI.openAIModalForTest(h||{"ID Test":this.dataset.id})}}),document.querySelectorAll(".btnScheduleTest").forEach(c=>{c.onclick=function(){UI.openBatchScheduleModal(this.dataset.id)}}),document.querySelectorAll(".btnReviewQuestions").forEach(c=>{c.onclick=function(){UI.loadQuestionsReview(this.dataset.id,this.dataset.name)}}),document.querySelectorAll(".btnGenerateForm").forEach(c=>{c.onclick=function(){const h=this.dataset.id,w=this.dataset.name;UI.showConfirm({title:"Buat Google Form Kuis",message:`Buat Google Form Kuis untuk "${w}"?

Pastikan soal sudah diperiksa/direview di sheet SOAL dengan ID Test = "${h}".`,confirmText:"Buat Form Sekarang",confirmClass:"btn-success"},()=>{UI.loading(!0),API.generateForm(h,l=>{UI.loading(!1),UI.toast(l.message),l.success&&UI.loadTests()})})}}),document.querySelectorAll(".btnViewScores").forEach(c=>{c.onclick=function(){UI.loadScores(this.dataset.id,this.dataset.name)}}),document.querySelectorAll(".btnViewDocs").forEach(c=>{c.onclick=function(){UI.openExamDocsModal(this.dataset.id,this.dataset.name)}}),document.querySelectorAll(".btnEditTest").forEach(c=>{c.onclick=function(){UI.openFormModal("test",a.data.find(h=>String(h["ID Test"])===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteTest").forEach(c=>{c.onclick=function(){UI.openDeleteModal("test",this.dataset.id)}})},u=()=>{const c=document.getElementById("tbodyTests"),h=document.getElementById("testsPaginationWrap");if(!c)return;const w=(document.getElementById("searchTests")?.value||"").trim().toLowerCase(),l=document.getElementById("sortTestsBy")?.value||"newest";let k=s.filter(T=>w?[T["ID Test"],T["Nama Test"],o(T),T.Kelas,T.Paket,T.Status].join(" ").toLowerCase().indexOf(w)!==-1:!0);k=k.slice().sort((T,E)=>{if(l==="newest")return E._origIdx-T._origIdx;if(l==="oldest")return T._origIdx-E._origIdx;if(l==="no_link"){const $=!!String(T["Link Google Form"]||"").trim(),p=!!String(E["Link Google Form"]||"").trim();return $!==p?$?1:-1:E._origIdx-T._origIdx}if(l==="name_asc")return String(T["Nama Test"]||"").localeCompare(String(E["Nama Test"]||""),"id",{numeric:!0});if(l==="class_asc"){const $=String(T.Kelas||"").localeCompare(String(E.Kelas||""),"id",{numeric:!0});return $!==0?$:E._origIdx-T._origIdx}if(l==="subject_asc"){const $=o(T).localeCompare(o(E),"id",{numeric:!0});return $!==0?$:E._origIdx-T._origIdx}return E._origIdx-T._origIdx});const g=k.length,m=Math.max(1,Math.ceil(g/n));d>m&&(d=m),d<1&&(d=1);const I=(d-1)*n,x=k.slice(I,I+n);if(x.length?c.innerHTML=x.map(T=>{const E=t.data.find(M=>String(M.ID)===String(T["ID Mapel"])),$=E?UTIL.escapeHtml(E["Nama Mapel"]):`<span class="text-muted">${UTIL.escapeHtml(T["ID Mapel"])}</span>`,p=T.Kelas?`<span class="badge bg-primary-subtle text-primary border border-primary-subtle">${UTIL.escapeHtml(T.Kelas)}</span>`:'<span class="text-muted small">-</span>',B=T.Paket?`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(T.Paket)}</span>`:'<span class="badge bg-light text-secondary border">Paket Utama</span>',v=!T.Status||["AKTIF","ACTIVE"].includes(String(T.Status).toUpperCase()),A=!!T["Link Google Form"];return`<tr>
                                <td><code class="fw-bold text-dark">${UTIL.escapeHtml(T["ID Test"])}</code></td>
                                <td>
                                    <div class="fw-bold">${UTIL.escapeHtml(T["Nama Test"])}</div>
                                    ${A?`<small><a href="${UTIL.escapeHtml(T["Link Google Form"])}" target="_blank" class="text-primary text-decoration-none"><i class="bi bi-link-45deg"></i> Link Master Form</a></small>`:'<small class="text-muted">Belum ada form</small>'}
                                </td>
                                <td>${$}</td>
                                <td>${p}</td>
                                <td>${B}</td>
                                <td>${UTIL.escapeHtml(T.Durasi||"-")} Menit</td>
                                <td><span class="badge-status ${v?"badge-status-active":"badge-status-inactive"}">
                                    <i class="bi bi-${v?"check":"x"}-circle-fill"></i> ${v?"Aktif":"Nonaktif"}
                                </span></td>
                                <td class="text-center">
                                    <div class="d-flex flex-wrap justify-content-center gap-1">
                                        <button class="btn btn-sm btn-primary btnOpenAIForTest" data-id="${UTIL.escapeHtml(T["ID Test"])}" title="Buat Soal dengan AI Gemini">
                                            <i class="bi bi-stars"></i> AI Soal
                                        </button>
                                        <button class="btn btn-sm btn-warning text-dark btnReviewQuestions" data-id="${UTIL.escapeHtml(T["ID Test"])}" data-name="${UTIL.escapeHtml(T["Nama Test"])}" title="Review & Edit Soal Ujian">
                                            <i class="bi bi-eye-fill"></i> Review
                                        </button>
                                        <button class="btn btn-sm ${A?"btn-outline-success":"btn-success"} btnGenerateForm" data-id="${UTIL.escapeHtml(T["ID Test"])}" data-name="${UTIL.escapeHtml(T["Nama Test"])}" title="${A?"Perbarui isi Google Form yang sudah ada dengan soal terbaru (link tetap sama) & perbarui 5 Dokumen":"Finalisasi: Buat Google Form & 5 Dokumen di Folder Spreadsheet"}">
                                            <i class="bi bi-${A?"arrow-repeat":"magic"}"></i> ${A?"Update Form":"Form"}
                                        </button>
                                        <button class="btn btn-sm btn-secondary btnViewDocs" data-id="${UTIL.escapeHtml(T["ID Test"])}" data-name="${UTIL.escapeHtml(T["Nama Test"])}" title="Buka 5 Dokumen Perangkat Ujian">
                                            <i class="bi bi-file-earmark-text-fill"></i> Dokumen
                                        </button>
                                        <button class="btn btn-sm btn-outline-success btnScheduleTest" data-id="${UTIL.escapeHtml(T["ID Test"])}" title="Jadwalkan Ujian Ini Bersama Beberapa Kelas">
                                            <i class="bi bi-calendar-plus"></i> Jadwal
                                        </button>
                                        <button class="btn btn-sm btn-info text-white btnViewScores" data-id="${UTIL.escapeHtml(T["ID Test"])}" data-name="${UTIL.escapeHtml(T["Nama Test"])}" title="Lihat Nilai Siswa">
                                            <i class="bi bi-bar-chart-fill"></i> Nilai
                                        </button>
                                        <button class="btn btn-sm btn-outline-primary btnEditTest" data-id="${UTIL.escapeHtml(T["ID Test"])}" title="Edit Identitas Test"><i class="bi bi-pencil-square"></i></button>
                                        <button class="btn btn-sm btn-outline-danger btnDeleteTest" data-id="${UTIL.escapeHtml(T["ID Test"])}" title="Hapus Test"><i class="bi bi-trash"></i></button>
                                    </div>
                                </td></tr>`}).join(""):c.innerHTML=`<tr><td colspan="8" class="text-center py-4 text-secondary">${s.length?"Tidak ada Bank Soal yang sesuai pencarian.":"Belum ada data Bank Soal / Test."}</td></tr>`,h)if(g===0)h.innerHTML="";else{const T=I+1,E=Math.min(I+x.length,g);let $="";for(let p=1;p<=m;p++){if(m>7&&p>2&&p<m-1&&Math.abs(p-d)>1){(p===3||p===m-2)&&($+='<li class="page-item disabled"><span class="page-link">...</span></li>');continue}$+=`<li class="page-item ${p===d?"active":""}"><button type="button" class="page-link btnTestPage" data-page="${p}">${p}</button></li>`}h.innerHTML=`
                                <div class="small text-secondary">Menampilkan <strong>${T}-${E}</strong> dari <strong>${g}</strong> Bank Soal</div>
                                ${m>1?`
                                <nav aria-label="Halaman Bank Soal">
                                    <ul class="pagination pagination-sm mb-0">
                                        <li class="page-item ${d<=1?"disabled":""}"><button type="button" class="page-link btnTestPage" data-page="${d-1}">&laquo; Prev</button></li>
                                        ${$}
                                        <li class="page-item ${d>=m?"disabled":""}"><button type="button" class="page-link btnTestPage" data-page="${d+1}">Next &raquo;</button></li>
                                    </ul>
                                </nav>`:""}`,h.querySelectorAll(".btnTestPage").forEach(p=>{p.onclick=function(){const B=parseInt(this.dataset.page,10);B>=1&&B<=m&&B!==d&&(d=B,u())}})}y()};u();const f=document.getElementById("searchTests");f&&f.addEventListener("input",()=>{d=1,u()});const S=document.getElementById("sortTestsBy");S&&S.addEventListener("change",()=>{d=1,u()}),document.getElementById("btnCreateTest").onclick=()=>UI.openFormModal("test");const r=document.getElementById("btnCleanupDuplicateForms");r&&(r.onclick=()=>{UI.showConfirm({title:"Bersihkan Duplikat Form & Data Tak Terpakai",message:"Sistem akan memindai folder Arsip Ujian Portal di Drive untuk menghapus Google Form duplikat (menyisakan 1 yang aktif), serta menghapus soal & sheet respon yang Bank Soal-nya sudah dihapus.",confirmText:"Bersihkan Sekarang",variant:"danger"},()=>{UI.loading(!0),API.cleanupUnusedQuestions(c=>{UI.loading(!1),UI.toast(c&&c.message||"Pembersihan selesai."),c&&c.success&&UI.loadTests()})})});const b=document.getElementById("btnConvertAllFormsQuiz");b&&(b.onclick=()=>{UI.showConfirm({title:"Aktifkan Mode Quiz Semua Google Form",message:"Semua Google Form yang sudah dibuat akan langsung diubah menjadi Mode Quiz beserta poin soalnya tanpa mengubah link ujian yang sudah ada.",confirmText:"Aktifkan Mode Quiz",confirmClass:"btn-warning text-dark"},()=>{UI.loading(!0),API.convertAllFormsToQuiz(c=>{UI.loading(!1),UI.toast(c&&c.message||"Selesai mengaktifkan Mode Quiz.")})})}),document.getElementById("btnGoBatchSchedule").onclick=()=>UI.openBatchScheduleModal(),document.getElementById("btnInitTemplate").onclick=()=>{UI.showConfirm({title:"Buat Template Sheet SOAL",message:"Buat sheet template soal SOAL di Spreadsheet Anda?",confirmText:"Buat Template"},()=>{UI.loading(!0),API.initTemplate(c=>{UI.loading(!1),UI.toast(c.message)})})}})()})},openEditQuestionModal(e,t,a,s={}){const o=!!(s&&s.isTeacher);document.getElementById("editQ_rowIndex").value=e.rowIndex,document.getElementById("editQ_testId").value=t,document.getElementById("editQ_testName").value=a,document.getElementById("editQ_pertanyaan").value=e.pertanyaan||"",document.getElementById("editQ_tipe").value=e.tipe||"Pilihan Ganda",document.getElementById("editQ_gambar").value=e.gambar||"",document.getElementById("editQ_kunci").value=e.kunci||"",document.getElementById("editQ_poin").value=e.poin||10,document.getElementById("editQ_opsiA").value=e.opsiA||"",document.getElementById("editQ_opsiB").value=e.opsiB||"",document.getElementById("editQ_opsiC").value=e.opsiC||"",document.getElementById("editQ_opsiD").value=e.opsiD||"",document.getElementById("editQ_opsiE").value=e.opsiE||"",document.getElementById("editQ_indikator").value=e.indikator||"",document.getElementById("editQ_level").value=e.levelKognitif||"L2";const i=document.getElementById("editQ_file");i&&(i.value="");const n=document.getElementById("editQ_tipe"),d=document.getElementById("editQ_optionsWrapper"),y=()=>{if(!d||!n)return;const h=String(n.value||"").toLowerCase()==="esai";d.classList.toggle("d-none",h)};n&&(n.onchange=y),y();const u=document.getElementById("editQ_imgPreviewContainer"),f=document.getElementById("editQ_imgPreview");e.gambar?(f.src=UI.normalizeLogoUrl(e.gambar)||e.gambar,u.classList.remove("d-none")):(u.classList.add("d-none"),f.src=""),document.getElementById("btnPreviewEditQImg").onclick=()=>{const h=document.getElementById("editQ_gambar").value.trim();if(!h){u.classList.add("d-none"),f.src="",UI.toast("Masukkan URL gambar terlebih dahulu.");return}f.src=UI.normalizeLogoUrl(h)||h,u.classList.remove("d-none")},document.getElementById("btnClearEditQImg").onclick=()=>{document.getElementById("editQ_gambar").value="";const h=document.getElementById("editQ_file");h&&(h.value=""),u.classList.add("d-none"),f.src=""};const S=document.getElementById("btnUploadEditQImg");S&&(S.onclick=()=>{const h=document.getElementById("editQ_file"),w=h&&h.files&&h.files[0];if(!w){UI.toast("Pilih file gambar PNG/JPG/WEBP terlebih dahulu.");return}if(w.size>4*1024*1024){UI.toast("Ukuran gambar maksimal 4 MB.");return}const l=document.getElementById("editQ_rowIndex").value,k=new FileReader;k.onload=()=>{UI.loading(!0),(o?API.teacherUploadQuestionImage:API.uploadQuestionImage)(t,l,{fileName:w.name,mimeType:w.type||"image/png",dataUrl:String(k.result||"")},m=>{UI.loading(!1),UI.toast(m.message),m.success&&m.data&&m.data.url&&(document.getElementById("editQ_gambar").value=m.data.url,f.src=m.data.previewUrl||UI.normalizeLogoUrl(m.data.url)||m.data.url,u.classList.remove("d-none"))})},k.onerror=()=>UI.toast("Gagal membaca file gambar."),k.readAsDataURL(w)});const r=document.getElementById("btnGenEditQImg");r&&(r.onclick=()=>{const h=document.getElementById("editQ_pertanyaan").value.trim();if(!h){UI.toast("Isi Teks Pertanyaan terlebih dahulu agar AI bisa membuat gambar yang sesuai.");return}const w=document.getElementById("editQ_rowIndex").value;UI.loading(!0),(o?API.teacherGenerateQuestionImage:API.generateQuestionImage)(t,w,h,k=>{if(!k.success){UI.loading(!1),UI.toast(k.message);return}const g=k.data||{};if(g.mode==="SVG_PENDING"&&g.svgCode){UTIL.saveSvgQuestionImage(g,o,m=>{UI.loading(!1),m&&m.success&&m.data&&m.data.url?(document.getElementById("editQ_gambar").value=m.data.url,f.src=m.data.previewUrl||UI.normalizeLogoUrl(m.data.url)||m.data.url,u.classList.remove("d-none"),UI.toast("Gambar AI berhasil dibuat & disimpan ke folder Gambar Soal!")):UI.toast(m&&m.message||"Gagal menyimpan gambar ke Drive.")});return}UI.loading(!1),g.url&&(document.getElementById("editQ_gambar").value=g.url,f.src=g.previewUrl||UI.normalizeLogoUrl(g.url)||g.url,u.classList.remove("d-none")),UI.toast(k.message)})}),document.getElementById("btnSaveEditQuestion").onclick=()=>{const h=document.getElementById("editQ_rowIndex").value,w={Pertanyaan:document.getElementById("editQ_pertanyaan").value.trim(),Tipe:document.getElementById("editQ_tipe").value,Gambar:document.getElementById("editQ_gambar").value.trim(),"Kunci Jawaban":document.getElementById("editQ_kunci").value.trim(),Poin:Number(document.getElementById("editQ_poin").value)||10,"Opsi A":document.getElementById("editQ_opsiA").value.trim(),"Opsi B":document.getElementById("editQ_opsiB").value.trim(),"Opsi C":document.getElementById("editQ_opsiC").value.trim(),"Opsi D":document.getElementById("editQ_opsiD").value.trim(),"Opsi E":document.getElementById("editQ_opsiE").value.trim(),Indikator:document.getElementById("editQ_indikator").value.trim(),"Level Kognitif":document.getElementById("editQ_level").value};if(!w.Pertanyaan){UI.toast("Pertanyaan tidak boleh kosong.");return}UI.loading(!0);const l=k=>{if(UI.loading(!1),UI.toast(k.message),k.success){const g=document.getElementById("editQuestionModal"),m=bootstrap.Modal.getInstance(g);m&&m.hide(),o?UI.loadTeacherQuestionsPreview(t,a):UI.loadQuestionsReview(t,a)}};o?API.teacherUpdateQuestion(t,h,w,l):API.updateQuestion(h,w,l)};const b=document.getElementById("editQuestionModal");bootstrap.Modal.getOrCreateInstance(b).show(),UI._elevateStackedBackdrop(b)},openExamDocsModal(e,t){document.getElementById("examDocsModalTitle").textContent="Dokumen Perangkat Ujian: "+(t||e),document.getElementById("examDocsModalSubTitle").textContent="ID Test: "+e+" \xE2\u20AC\xA2 Kisi-Kisi, Naskah Soal, Kunci, Penskoran, dan Rubrik Penilaian";const a=document.getElementById("examDocsModalBody");a.innerHTML=`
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
                </div>`},n=()=>{UI.loading(!0),API.generateExamDocuments(e,d=>{UI.loading(!1),UI.toast(d.message),d.success&&d.data&&(d.data.hasDocuments=!0,i(d.data))})};document.getElementById("btnRegenerateDocs").onclick=()=>{UI.showConfirm({title:"Buat Ulang Dokumen Ujian",message:"Buat ulang seluruh 5 dokumen ujian ke Google Drive berdasarkan data soal terbaru saat ini?",confirmText:"Buat Ulang Dokumen"},()=>{n()})},API.getTestDocuments(e,d=>{if(!d.success){a.innerHTML=`<div class="alert alert-danger">${UTIL.escapeHtml(d.message)}</div>`;return}i(d.data)})},loadQuestionsReview(e,t){document.getElementById("reviewModalTitle").innerHTML=`<i class="bi bi-eye-fill text-warning me-2"></i>Review & Edit Soal Ujian: ${UTIL.escapeHtml(t||e)}`,document.getElementById("reviewModalSubTitle").textContent=`ID Test: ${e} \xE2\u20AC\xA2 Periksa, regenerate per nomor, atau hapus soal di bawah ini sebelum membuat Google Form`,document.getElementById("reviewModalBody").innerHTML=`
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat daftar soal...</div>
            </div>`;const a=document.getElementById("reviewModal");bootstrap.Modal.getOrCreateInstance(a).show(),API.getQuestions(e,o=>{if(!o.success){document.getElementById("reviewModalBody").innerHTML=`<div class="alert alert-danger">${UTIL.escapeHtml(o.message)}</div>`;return}const i=o.data;if(!i||i.length===0){document.getElementById("reviewModalBody").innerHTML=`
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
                        </tr></thead><tbody id="tbodyReviewQ">`;i.forEach((r,b)=>{let c="";["Pilihan Ganda","Pilihan Ganda Kompleks"].includes(r.tipe)?c=`<div class="mt-1 small text-secondary"><strong>Opsi:</strong> A: ${UTIL.escapeHtml(r.opsiA||"-")} | B: ${UTIL.escapeHtml(r.opsiB||"-")} | C: ${UTIL.escapeHtml(r.opsiC||"-")} | D: ${UTIL.escapeHtml(r.opsiD||"-")}</div>`:r.tipe==="Menjodohkan"&&(c=`<div class="mt-1 small text-secondary"><strong>Format Kisi:</strong> ${UTIL.escapeHtml(r.pertanyaan.split("|").slice(1).join(" | "))}</div>`);const h=r.gambar?`<div class="mt-2"><img src="${UTIL.escapeHtml(r.gambar)}" alt="Gambar Soal" style="max-height:70px; max-width:140px; object-fit:contain; border-radius:6px; border:1px solid #cbd5e1;" onerror="this.style.display='none'"> <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle ms-1"><i class="bi bi-image"></i> Ada Gambar</span></div>`:"",w=r.indikator||r.levelKognitif?`<div class="mt-1 small text-muted">${r.levelKognitif?`<span class="badge bg-light text-dark border me-1">${UTIL.escapeHtml(r.levelKognitif)}</span>`:""}${r.indikator?UTIL.escapeHtml(r.indikator):""}</div>`:"";y+=`<tr>
                    <td class="fw-bold text-center">${b+1}</td>
                    <td>
                        <div class="fw-semibold text-dark">${UTIL.escapeHtml(r.pertanyaan.split("|")[0])}</div>
                        ${h}
                        ${c}
                        ${w}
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

Pastikan soal sudah diperiksa di sheet SOAL dengan ID Test = "${e}".`,confirmText:"Buat Form Sekarang",confirmClass:"btn-success"},()=>{const r=bootstrap.Modal.getInstance(document.getElementById("reviewModal"));r&&r.hide(),UI.loading(!0),API.generateForm(e,b=>{UI.loading(!1),UI.toast(b.message),b.success&&document.getElementById("menuTests").classList.contains("active")&&UI.loadTests()})})});const f=document.getElementById("btnAdminAutoFillImgs");f&&(f.onclick=()=>{const r=d.map(b=>({testId:e,rowIndex:b.rowIndex,promptText:String(b.pertanyaan||"").slice(0,260)}));f.disabled=!0,UTIL.processAllAiImages({pendingImages:[],remainingTasks:r,isTeacher:!1,onProgress:(b,c)=>{f.innerHTML=`<span class="spinner-border spinner-border-sm me-1"></span>Membuat Gambar (${b}/${c})...`},onDone:(b,c)=>{b>0?UI.toast(`${b} gambar soal berhasil dibuat & disimpan.`):c&&c.lastError?UI.toast(`Gagal membuat gambar: ${c.lastError}`):UI.toast("0 gambar soal berhasil dibuat."),UI.loadQuestionsReview(e,t)}})});const S=document.getElementById("btnAdminTrimQ");S&&(S.onclick=()=>{UI.showPrompt({title:"Batasi / Pangkas Jumlah Soal",label:`Saat ini ada ${i.length} soal. Sisakan berapa soal yang aktif? (Kelebihannya akan dihapus):`,value:String(Math.min(25,i.length)),placeholder:"Contoh: 25",errorText:"Masukkan angka jumlah soal yang valid."},r=>{const b=parseInt(r,10);if(isNaN(b)||b<0){UI.toast("Jumlah soal harus berupa angka >= 0.");return}UI.loading(!0),API.trimTestQuestions(e,b,c=>{UI.loading(!1),UI.toast(c&&c.message||"Selesai memangkas soal."),c&&c.success&&UI.loadQuestionsReview(e,t)})})}),document.querySelectorAll(".btnEditQ").forEach(r=>{r.onclick=function(){const b=this.dataset.row,c=i.find(h=>String(h.rowIndex)===String(b));c&&UI.openEditQuestionModal(c,e,t)}}),document.querySelectorAll(".btnRegenQ").forEach(r=>{r.onclick=function(){const b=this.dataset.row,c=this.dataset.type,h=this.dataset.level||"Campuran",w=UI._testMateriHints&&UI._testMateriHints[e]||t||"";UI.showConfirm({title:"Regenerate Soal via AI",message:`Regenerate nomor ini? AI Gemini akan membuatkan 1 soal baru tipe "${c}" sesuai Mapel & Tema ujian ini.`,confirmText:"Ganti Soal"},()=>{UI.loading(!0),API.regenerateSingleQuestion(b,e,w,c,"",h,l=>{UI.loading(!1),UI.toast(l.message),l.success&&UI.loadQuestionsReview(e,t)})})}}),document.querySelectorAll(".btnDelQ").forEach(r=>{r.onclick=function(){const b=this.dataset.row;UI.showConfirm({title:"Hapus Butir Soal",message:"Hapus soal ini dari sheet SOAL?",confirmText:"Hapus Soal",variant:"danger"},()=>{UI.loading(!0),API.deleteQuestion(b,c=>{UI.loading(!1),UI.toast(c.message),c.success&&UI.loadQuestionsReview(e,t)})})}})})},loadScores(e,t){document.getElementById("scoresModalTitle").textContent=`Nilai Ujian: ${t}`,document.getElementById("scoresModalSubTitle").textContent=`ID Test: ${e}`;const a=document.getElementById("btnExportCSV"),s=document.getElementById("inputSKM");a&&a.classList.add("d-none"),document.getElementById("scoresModalBody").innerHTML=`
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <div class="mt-2 text-secondary">Memuat data nilai...</div>
            </div>`,new bootstrap.Modal(document.getElementById("scoresModal")).show(),API.getTestScores(e,i=>{if(!i.success){document.getElementById("scoresModalBody").innerHTML=`<div class="alert alert-danger">${UTIL.escapeHtml(i.message)}</div>`;return}const n=i.data;if(!n||n.length===0){document.getElementById("scoresModalBody").innerHTML=`
                    <div class="text-center py-5 text-secondary">
                        <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                        Belum ada siswa yang mengumpulkan jawaban.
                    </div>`;return}a&&(a.classList.remove("d-none"),a.onclick=()=>{let y=`data:text/csv;charset=utf-8,No,Timestamp,Nama Lengkap,Kelas,No Peserta,Skor,Pelanggaran
`;n.forEach((S,r)=>{const b=`"${(S.name||"").replace(/"/g,'""')}"`,c=`"${(S.kelas||"").replace(/"/g,'""')}"`,h=`"${(S.noPeserta||"").replace(/"/g,'""')}"`;y+=`${r+1},"${S.timestamp}",${b},${c},${h},${S.score},${S.violations||0}
`});const u=encodeURI(y),f=document.createElement("a");f.setAttribute("href",u),f.setAttribute("download",`Nilai_${e}_${t.replace(/[^a-zA-Z0-9]/g,"_")}.csv`),document.body.appendChild(f),f.click(),document.body.removeChild(f)});const d=()=>{const y=parseFloat(s?s.value:75)||75;let u=0,f=-1,S=999,r=0;n.forEach(h=>{const w=parseFloat(h.score)||0;u+=w,w>f&&(f=w),w<S&&(S=w),w>=y&&r++});const b=(u/n.length).toFixed(1);S===999&&(S=0),f===-1&&(f=0);let c=`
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
                                <div class="fs-4 fw-bold text-success">${f} <span class="text-muted fs-6">/ ${S}</span></div>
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
                            </tr></thead><tbody>`;n.forEach((h,w)=>{const l=parseFloat(h.score)||0,k=l>=y?"score-badge-high":l>=y-15?"score-badge-mid":"score-badge-low",g=h.violations||0;let m='<span class="badge bg-success-subtle text-success border border-success-subtle"><i class="bi bi-shield-check me-1"></i>Aman (0)</span>';g>0&&g<=3?m=`<span class="badge bg-warning-subtle text-dark border border-warning"><i class="bi bi-exclamation-triangle-fill text-warning me-1"></i>${g} Pelanggaran</span>`:g>3&&(m=`<span class="badge bg-danger text-white border"><i class="bi bi-exclamation-octagon-fill me-1"></i>\xE2\u0161\xA0\xEF\xB8\x8F ${g} Pelanggaran!</span>`),c+=`<tr>
                        <td>${w+1}</td>
                        <td><small class="text-muted">${UTIL.escapeHtml(h.timestamp||"-")}</small></td>
                        <td><small class="text-primary fw-semibold">${UTIL.escapeHtml(h.duration||"-")}</small></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(h.name||"-")}</td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(h.kelas||"-")}</span></td>
                        <td>${h.noPeserta?UTIL.escapeHtml(h.noPeserta):"<span class='text-muted'>-</span>"}</td>
                        <td class="text-center">${m}</td>
                        <td class="text-center"><span class="score-badge ${k}">${UTIL.escapeHtml(h.score??"-")}</span></td>
                    </tr>`}),c+="</tbody></table></div>",document.getElementById("scoresModalBody").innerHTML=c};d(),s&&(s.oninput=()=>d())})},loadScoreRecap(e){UI.loading(!0),UI.setActiveMenu("menuScores");const t=e!==void 0?e:document.getElementById("scoreRecapDateFilter")?document.getElementById("scoreRecapDateFilter").value:"";API.getDailyScoreRecap(t,a=>{if(UI.loading(!1),!a||!a.success){UI.toast(a&&a.message||"Gagal memuat rekap nilai harian.");return}const s=a.data||{},o=s.summary||{},i=s.exams||[],n=s.records||[],d=s.filterDate||"-",y=s.filterDateInput||"",u=Array.from(new Set(n.map(m=>m.kelas).filter(Boolean))).sort((m,I)=>m.localeCompare(I,"id",{numeric:!0})),f=i.length?i.map((m,I)=>`
                    <tr>
                        <td class="text-secondary">${I+1}</td>
                        <td>
                            <div class="fw-bold">${UTIL.escapeHtml(m.testName)}</div>
                            <small class="text-muted">${UTIL.escapeHtml(m.testId)} \xE2\u20AC\xA2 ${UTIL.escapeHtml(m.subjectName)}</small>
                        </td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(m.kelasTarget||"-")}</span></td>
                        <td class="text-center fw-bold text-primary">${m.totalSubmitted}</td>
                        <td class="text-center fw-bold">${UTIL.escapeHtml(m.avgScore)}</td>
                        <td class="text-center text-success fw-semibold">${UTIL.escapeHtml(m.maxScore)}</td>
                        <td class="text-center text-danger fw-semibold">${UTIL.escapeHtml(m.minScore)}</td>
                        <td class="text-center">
                            <button type="button" class="btn btn-xs btn-outline-primary btnFilterByExamRecap" data-testid="${UTIL.escapeHtml(m.testId)}">
                                <i class="bi bi-funnel"></i> Lihat Siswa
                            </button>
                        </td>
                    </tr>`).join(""):'<tr><td colspan="8" class="text-center py-3 text-secondary">Belum ada ujian terjadwal atau respon pada tanggal ini.</td></tr>',S=`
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
                            <div class="fs-4 fw-bold text-dark">${o.totalExams||0}</div>
                        </div>
                    </div>
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Sudah Mengerjakan</div>
                            <div class="fs-4 fw-bold text-success">${o.totalSubmitted||0}</div>
                        </div>
                    </div>
                    <div class="col-md-3 col-6">
                        <div class="p-3 rounded-4 border bg-white shadow-sm text-center">
                            <div class="small text-secondary">Rata-rata Nilai</div>
                            <div class="fs-4 fw-bold text-info">${UTIL.escapeHtml(o.avgScore??"-")}</div>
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
                                ${i.map(m=>`<option value="${UTIL.escapeHtml(m.testId)}">${UTIL.escapeHtml(m.testName)} (${m.totalSubmitted})</option>`).join("")}
                            </select>
                            <select id="scoreRecapClassFilter" class="form-select form-select-sm" style="width:auto;">
                                <option value="">Semua Kelas</option>
                                ${u.map(m=>`<option value="${UTIL.escapeHtml(m)}">${UTIL.escapeHtml(m)}</option>`).join("")}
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
                </div>`;document.getElementById("pageTitle").textContent="Rekap Nilai",document.getElementById("adminContent").innerHTML=S;const r=document.getElementById("scoreRecapExamFilter"),b=document.getElementById("scoreRecapClassFilter"),c=document.getElementById("searchScoreRecap"),h=document.getElementById("tbodyScoreRecap"),w=()=>{const m=r?r.value:"",I=b?b.value:"",x=c?c.value.trim().toLowerCase():"",T=n.filter(E=>!(m&&E.testId!==m||I&&E.kelas!==I||x&&[E.studentName,E.kelas,E.noPeserta,E.testName,E.subjectName].join(" ").toLowerCase().indexOf(x)===-1));if(!T.length){h.innerHTML='<tr><td colspan="9" class="text-center py-4 text-secondary">Belum ada siswa yang mengerjakan pada filter ini.</td></tr>';return}h.innerHTML=T.map((E,$)=>{const p=E.numericScore!==null?E.numericScore:parseFloat(E.score)||0,B=p>=75?"score-badge-high":p>=60?"score-badge-mid":"score-badge-low",v=E.violations>0?`<span class="badge bg-warning-subtle text-dark border border-warning">${E.violations}x</span>`:'<span class="badge bg-success-subtle text-success border border-success-subtle">0</span>';return`<tr>
                        <td class="text-secondary">${$+1}</td>
                        <td><small class="text-muted">${UTIL.escapeHtml(E.time||"-")}</small></td>
                        <td><small class="text-primary fw-semibold">${UTIL.escapeHtml(E.duration||"-")}</small></td>
                        <td class="fw-semibold">${UTIL.escapeHtml(E.studentName)}</td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(E.kelas||"-")}</span></td>
                        <td>${UTIL.escapeHtml(E.noPeserta||"-")}</td>
                        <td>
                            <div class="fw-semibold small">${UTIL.escapeHtml(E.testName)}</div>
                            <small class="text-muted">${UTIL.escapeHtml(E.subjectName)}</small>
                        </td>
                        <td class="text-center"><span class="score-badge ${B}">${UTIL.escapeHtml(E.score)}</span></td>
                        <td class="text-center">${v}</td>
                    </tr>`}).join("")};w(),r&&(r.onchange=w),b&&(b.onchange=w),c&&(c.oninput=w),document.querySelectorAll(".btnFilterByExamRecap").forEach(m=>{m.onclick=function(){r&&(r.value=this.dataset.testid||"",w(),h.scrollIntoView({behavior:"smooth",block:"nearest"}))}});const l=document.getElementById("scoreRecapDateFilter");document.getElementById("btnApplyScoreDate").onclick=()=>{UI.loadScoreRecap(l?l.value:"")},document.getElementById("btnTodayScoreDate").onclick=()=>{UI.loadScoreRecap("")};const k=document.getElementById("btnRepairResponSheets");k&&(k.onclick=()=>{UI.showConfirm({title:"Rapikan Kolom Sheet RESPON_",message:"Sistem akan memeriksa semua sheet RESPON_ di Spreadsheet dan meluruskan header/kolom Nilai, Nama Siswa, Kelas, dan Nomor Peserta yang bergeser. Lanjutkan?",confirmText:"Rapikan Sekarang",confirmClass:"btn-warning text-dark"},()=>{UI.loading(!0),API.repairResponseSheets(m=>{UI.loading(!1),UI.toast(m&&m.message||"Selesai memeriksa sheet."),m&&m.success&&UI.loadScoreRecap(l?l.value:t)})})});const g=document.getElementById("btnRegradeResponSheets");g&&(g.onclick=()=>{UI.showConfirm({title:"Nilai Ulang Skor Kosong",message:"Sistem akan menghitung ulang nilai siswa yang skornya masih kosong / '-' berdasarkan jawaban yang tersimpan dan kunci jawaban di sheet SOAL. Lanjutkan?",confirmText:"Nilai Ulang Sekarang",confirmClass:"btn-info text-dark"},()=>{UI.loading(!0),API.regradeResponseSheets(l?l.value:t,m=>{UI.loading(!1),UI.toast(m&&m.message||"Penilaian ulang selesai."),m&&m.success&&UI.loadScoreRecap(l?l.value:t)})})}),document.getElementById("btnDownloadScoreRecapExcel").onclick=()=>{const m=l?l.value:t;UI.loading(!0),API.exportDailyScoreRecapExcel(m,I=>{if(UI.loading(!1),!I||!I.success||!I.data||!I.data.base64){UI.toast(I&&I.message||"Gagal membuat file Excel.");return}try{const x=atob(I.data.base64),T=x.length,E=new Uint8Array(T);for(let v=0;v<T;v++)E[v]=x.charCodeAt(v);const $=new Blob([E],{type:I.data.mimeType||"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),p=URL.createObjectURL($),B=document.createElement("a");B.href=p,B.download=I.data.fileName||"Rekap_Nilai.xlsx",document.body.appendChild(B),B.click(),document.body.removeChild(B),setTimeout(()=>URL.revokeObjectURL(p),1e3),UI.toast(I.message||"File Excel berhasil didownload.")}catch(x){UI.toast("Gagal mengunduh file Excel: "+x.message)}})}})}}),Object.assign(UI,{openBatchScheduleModal(e="",t={}){UI.loading(!0),API.getClasses(a=>{if(!a.success){UI.loading(!1),UI.toast("Gagal memuat kelas");return}API.getTests(s=>{if(UI.loading(!1),!s.success){UI.toast("Gagal memuat test");return}const o=a.data||[],i=s.data||[],n=document.getElementById("batchTestSelect");n.innerHTML='<option value="">-- Pilih Bank Soal / Test --</option>'+i.map(w=>{const l=[w.Kelas,w.Paket].filter(Boolean).join(" \xE2\u20AC\xA2 ");return'<option value="'+UTIL.escapeHtml(w["ID Test"])+'">'+UTIL.escapeHtml(w["Nama Test"]+(l?" ["+l+"]":"")+" (ID: "+w["ID Test"]+")")+"</option>"}).join(""),e&&(n.value=e);const d=new Date,y=d.getFullYear(),u=String(d.getMonth()+1).padStart(2,"0"),f=String(d.getDate()).padStart(2,"0"),S=document.getElementById("batchHariKe");S&&(S.value=t&&t.hariKe!==void 0&&t.hariKe!==null?String(t.hariKe):"1"),document.getElementById("batchTanggal").value=t&&t.tanggal?t.tanggal:y+"-"+u+"-"+f;const r=document.getElementById("batchClassCheckboxes");r.innerHTML=o.length?o.map(w=>{const l=UTIL.escapeHtml(w.ID),k=String(w.ID||"").replace(/[^A-Za-z0-9_-]/g,"_");return`
                    <div class="col">
                        <div class="form-check p-2 border rounded-3 bg-white d-flex align-items-center h-100 shadow-sm">
                            <input class="form-check-input chkBatchClass ms-1 me-2" type="checkbox" value="${l}" id="chkBatchCls_${k}">
                            <label class="form-check-label small fw-semibold text-truncate mb-0" for="chkBatchCls_${k}" style="cursor: pointer;">
                                ${UTIL.escapeHtml(w["Nama Kelas"])}
                            </label>
                        </div>
                    </div>`}).join(""):'<div class="col-12 text-center py-2 text-secondary small">Belum ada data kelas.</div>';const b=()=>{const w=document.querySelectorAll(".chkBatchClass:checked").length;document.getElementById("batchSelectedBadge").textContent=w+" Kelas Terpilih";const l=document.getElementById("btnSubmitBatchSchedule");l&&(l.innerHTML='<i class="bi bi-lightning-charge-fill text-warning me-1"></i> Simpan '+w+" Jadwal Sekaligus")},c=w=>{const l=i.find(I=>String(I["ID Test"])===String(w)),k=l?String(l.Kelas||"").trim():"";if(!k)return;const g=k.match(/(\d+)\s*[-â€“]\s*(\d+)/),m=g?null:k.match(/\d+/);document.querySelectorAll(".chkBatchClass").forEach(I=>{const x=o.find(p=>String(p.ID)===String(I.value)),T=x?String(x["Nama Kelas"]||x.Nama||x.ID):"",E=T.match(/\d+/),$=parseInt(E?E[0]:I.value,10);if(/semua/i.test(k))I.checked=!0;else if(g&&!isNaN($)){const p=parseInt(g[1],10),B=parseInt(g[2],10);I.checked=$>=p&&$<=B}else m&&!isNaN($)?I.checked=$===parseInt(m[0],10):T.toLowerCase()===k.toLowerCase()&&(I.checked=!0)}),b()};n.onchange=()=>c(n.value),e&&c(e),document.querySelectorAll(".chkBatchClass").forEach(w=>{w.onchange=b}),document.querySelectorAll(".btnPreset").forEach(w=>{w.onclick=function(){const l=this.dataset.preset;document.querySelectorAll(".chkBatchClass").forEach(k=>{const g=o.find(E=>String(E.ID)===String(k.value)),I=(g?String(g["Nama Kelas"]||g.Nama||g.ID):"").match(/\d+/),x=parseInt(I?I[0]:k.value,10);let T=!1;l==="all"?T=!0:l==="none"?T=!1:l==="1-3"?T=x>=1&&x<=3:l==="4-5"?T=x>=4&&x<=5:l==="4-6"?T=x>=4&&x<=6:l==="7-10"?T=x>=7&&x<=10:l==="11-12"&&(T=x>=11&&x<=12),k.checked=T}),b()}}),b(),document.getElementById("btnSubmitBatchSchedule").onclick=()=>{const w=document.getElementById("batchTestSelect").value,l=document.getElementById("batchTipeUjian").value||"Utama",k=document.getElementById("batchHariKe")?document.getElementById("batchHariKe").value.trim():"",g=document.getElementById("batchTanggal").value,m=document.getElementById("batchJamMulai").value,I=document.getElementById("batchJamSelesai").value,x=[];if(document.querySelectorAll(".chkBatchClass:checked").forEach(T=>x.push(T.value)),!w){UI.toast("Pilih Ujian/Test terlebih dahulu.");return}if(!g){UI.toast("Tanggal ujian wajib diisi.");return}if(!m||!I){UI.toast("Jam mulai dan selesai wajib diisi.");return}if(!x.length){UI.toast("Pilih minimal 1 kelas.");return}UI.loading(!0),API.saveBatchSchedules({testId:w,classIds:x,hariKe:k,tanggal:g,jamMulai:m,jamSelesai:I,tipeUjian:l},T=>{if(UI.loading(!1),UI.toast(T.message),T.success){const E=document.getElementById("batchScheduleModal"),$=bootstrap.Modal.getInstance(E);$&&$.hide(),UI.loadSchedules()}})},new bootstrap.Modal(document.getElementById("batchScheduleModal")).show()})})},openDayChecklistModal(e={}){UI.loading(!0),API.getSchedulesBundle(t=>{if(UI.loading(!1),!t||!t.success){UI.toast(t&&t.message||"Gagal memuat data jadwal.");return}const a=t.data&&t.data.classes||[],s=t.data&&t.data.tests||[],o=t.data&&t.data.schedules||[],i=document.getElementById("dayChkHariKe"),n=document.getElementById("dayChkTanggal"),d=document.getElementById("dayChkJamMulai"),y=document.getElementById("dayChkJamSelesai"),u=document.getElementById("dayChkTipeUjian"),f=document.getElementById("dayChkMatchClassOnly"),S=document.getElementById("dayChkSearchTest"),r=document.getElementById("dayChkClassList"),b=document.getElementById("dayChkTestList"),c=new Date,h=c.getFullYear()+"-"+String(c.getMonth()+1).padStart(2,"0")+"-"+String(c.getDate()).padStart(2,"0");i&&(i.value=e&&e.hariKe?String(e.hariKe):"1"),n&&(n.value=e&&e.tanggal?e.tanggal:h),S&&(S.value="");const w=new Set,l=new Set,k=(E,$)=>{const p=String(E||"").trim();if(!p||/semua/i.test(p))return!0;const B=String($||"").match(/\d+/),v=B?parseInt(B[0],10):NaN,A=p.match(/(\d+)\s*[-â€“]\s*(\d+)/);if(A&&!isNaN(v))return v>=parseInt(A[1],10)&&v<=parseInt(A[2],10);const M=p.match(/\d+/);return M&&!isNaN(v)?v===parseInt(M[0],10):String($||"").toLowerCase().includes(p.toLowerCase())||p.toLowerCase().includes(String($||"").toLowerCase())},g=E=>{const $=new Set;return o.forEach(p=>{if(String(p["ID Test"])!==String(E)||w.size>0&&!w.has(String(p["ID Kelas"])))return;const B=String(p["Hari Ke"]||"").trim().replace(/\D/g,"");$.add(B?`Hari Ke-${parseInt(B,10)}`:"Lainnya")}),Array.from($)},m=()=>{const E=w.size,$=l.size,p=E*$,B=i&&i.value.trim()||"1",v=document.getElementById("dayChkClassBadge"),A=document.getElementById("dayChkTestBadge"),M=document.getElementById("dayChkSummaryText"),C=document.getElementById("btnSubmitDayChecklist");v&&(v.textContent=`${E} Kelas`),A&&(A.textContent=`${$} Bank Soal`),M&&(M.textContent=`${$} Bank Soal \xC3\u2014 ${E} Kelas = ${p} Jadwal akan dibuat untuk Hari Ke-${B}`),C&&(C.innerHTML=`<i class="bi bi-check2-circle me-1"></i> Simpan ${p} Jadwal (Hari Ke-${UTIL.escapeHtml(B)})`)},I=()=>{if(!a.length){r.innerHTML='<div class="col-12 text-center py-2 text-secondary small">Belum ada data kelas.</div>';return}r.innerHTML=a.map(E=>{const $=String(E.ID),p="dayChkCls_"+$.replace(/[^A-Za-z0-9_-]/g,"_"),B=w.has($)?"checked":"";return`
                        <div class="col">
                            <label class="form-check p-2 border rounded-3 bg-white d-flex align-items-center h-100 shadow-sm mb-0" style="cursor:pointer;" for="${p}">
                                <input class="form-check-input chkDayClass ms-1 me-2 mt-0" type="checkbox" value="${UTIL.escapeHtml($)}" id="${p}" ${B}>
                                <span class="small fw-semibold text-truncate">${UTIL.escapeHtml(E["Nama Kelas"]||$)}</span>
                            </label>
                        </div>`}).join(""),r.querySelectorAll(".chkDayClass").forEach(E=>{E.onchange=()=>{E.checked?w.add(E.value):w.delete(E.value),x(),m()}})},x=()=>{const E=(S?S.value:"").trim().toLowerCase(),$=f&&f.checked&&w.size>0,p=a.filter(v=>w.has(String(v.ID))).map(v=>String(v["Nama Kelas"]||v.ID)),B=s.filter(v=>!E||[v["Nama Test"],v["ID Test"],v.Kelas,v.Paket].join(" ").toLowerCase().includes(E)?$?p.some(M=>k(v.Kelas,M)):!0:!1);if(!B.length){b.innerHTML=`<div class="col-12 text-center py-4 text-secondary small">
                        ${$?'Tidak ada Bank Soal yang cocok dengan kelas terpilih. Matikan sakelar <strong>"Sesuai kelas terpilih saja"</strong> untuk melihat semua Bank Soal.':"Tidak ada Bank Soal yang ditemukan."}
                    </div>`;return}b.innerHTML=B.map(v=>{const A=String(v["ID Test"]),M="dayChkTst_"+A.replace(/[^A-Za-z0-9_-]/g,"_"),C=l.has(A)?"checked":"",P=g(A).map(N=>`<span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">${UTIL.escapeHtml(N)}</span>`).join(" ");return`
                        <div class="col">
                            <label class="form-check p-2 border rounded-3 ${C?"border-primary bg-primary-subtle":"bg-light"} d-flex align-items-start gap-2 h-100 mb-0" style="cursor:pointer;" for="${M}">
                                <input class="form-check-input chkDayTest ms-1 mt-1" type="checkbox" value="${UTIL.escapeHtml(A)}" id="${M}" ${C}>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="fw-bold small text-dark text-truncate">${UTIL.escapeHtml(v["Nama Test"]||A)}</div>
                                    <div class="d-flex flex-wrap gap-1 mt-1">
                                        <span class="badge bg-white text-dark border">${UTIL.escapeHtml(A)}</span>
                                        ${v.Kelas?`<span class="badge bg-secondary-subtle text-dark border">${UTIL.escapeHtml(v.Kelas)}</span>`:""}
                                        ${v.Paket?`<span class="badge bg-warning-subtle text-dark border">${UTIL.escapeHtml(v.Paket)}</span>`:""}
                                        ${P}
                                    </div>
                                </div>
                            </label>
                        </div>`}).join(""),b.querySelectorAll(".chkDayTest").forEach(v=>{v.onchange=()=>{v.checked?l.add(v.value):l.delete(v.value);const A=v.closest("label");A&&(A.classList.toggle("border-primary",v.checked),A.classList.toggle("bg-primary-subtle",v.checked),A.classList.toggle("bg-light",!v.checked)),m()}})};document.getElementById("btnDayChkAllClasses").onclick=()=>{a.forEach(E=>w.add(String(E.ID))),I(),x(),m()},document.getElementById("btnDayChkNoneClasses").onclick=()=>{w.clear(),I(),x(),m()},document.getElementById("btnDayChkSelectAllTests").onclick=()=>{b.querySelectorAll(".chkDayTest").forEach(E=>l.add(E.value)),x(),m()},document.getElementById("btnDayChkClearTests").onclick=()=>{l.clear(),x(),m()},f&&(f.onchange=x),S&&(S.oninput=x),i&&(i.oninput=m),document.getElementById("btnSubmitDayChecklist").onclick=()=>{const E=i?i.value.trim():"",$=n?n.value:"",p=d?d.value:"",B=y?y.value:"",v=u?u.value:"Utama";if(!E){UI.toast("Hari Ke- wajib diisi.");return}if(!$){UI.toast("Tanggal ujian wajib diisi.");return}if(!p||!B){UI.toast("Jam mulai dan selesai wajib diisi.");return}if(!w.size){UI.toast("Pilih minimal 1 kelas peserta.");return}if(!l.size){UI.toast("Centang minimal 1 Bank Soal / Mapel.");return}UI.loading(!0),API.saveDayChecklistSchedules({hariKe:E,tanggal:$,jamMulai:p,jamSelesai:B,tipeUjian:v,classIds:Array.from(w),testIds:Array.from(l)},A=>{if(UI.loading(!1),UI.toast(A.message),A.success){const M=document.getElementById("dayChecklistScheduleModal"),C=bootstrap.Modal.getInstance(M);C&&C.hide(),UI.loadSchedules()}})},I(),x(),m(),new bootstrap.Modal(document.getElementById("dayChecklistScheduleModal")).show()})},loadSchedules(){UI.loading(!0),UI.setActiveMenu("menuSchedules"),API.getSchedulesBundle(e=>{if(UI.loading(!1),!e||!e.success){UI.toast(e&&e.message||"Gagal memuat jadwal");return}const t={success:!0,data:e.data.classes||[]},a={success:!0,data:e.data.tests||[]},s={success:!0,data:e.data.schedules||[]};(()=>{const o=s.data||[],i=g=>{const m=String(g??"").trim();if(!m)return"";const I=m.replace(/\D/g,"");return I?String(parseInt(I,10)):m},n=new Map;o.forEach(g=>{const m=i(g["Hari Ke"]);n.has(m)||n.set(m,[]),n.get(m).push(g)});const d=Array.from(n.keys()).sort((g,m)=>{if(!g&&m)return 1;if(g&&!m)return-1;const I=parseInt(g,10),x=parseInt(m,10);return!isNaN(I)&&!isNaN(x)?I-x:String(g).localeCompare(String(m))}),y=g=>{const m=t.data.find(M=>String(M.ID)===String(g["ID Kelas"])),I=a.data.find(M=>String(M["ID Test"])===String(g["ID Test"])),x=["AKTIF","ACTIVE"].includes(String(g.Status).toUpperCase()),T=g["Link Google Form"]||"",E=String(g["Link Terkunci"]||"").toUpperCase()==="YA",$=UTIL.escapeHtml(T),p=T?`<div><a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(T))}" target="_blank" rel="noopener" class="text-primary text-decoration-none"><i class="bi bi-link-45deg"></i> Link</a></div>
                               <span class="badge ${E?"bg-danger":"bg-success"}">${E?"Terkunci":"Terbuka"}</span>
                               ${g["Link Diisi Oleh"]?`<div class="small text-secondary">${UTIL.escapeHtml(g["Link Diisi Oleh"])}</div>`:""}`:'<span class="text-muted">Belum diisi</span>',B=String(g["Tipe Ujian"]||"Utama")==="Susulan"?'<span class="badge" style="background-color: #6b21a8; color: #fff;"><i class="bi bi-clock-history"></i> Susulan</span>':'<span class="badge bg-secondary text-white">Utama</span>',v=UTIL.escapeHtml(g.ID),A=x?"NONAKTIF":"AKTIF";return`<tr class="schedule-row-item">
                            <td><code class="fw-bold text-dark">${v}</code></td>
                            <td class="fw-bold">${UTIL.escapeHtml(I?I["Nama Test"]:g["ID Test"])}</td>
                            <td>${UTIL.escapeHtml(m?m["Nama Kelas"]:g["ID Kelas"])}</td>
                            <td>${UTIL.escapeHtml(g.Tanggal)}</td>
                            <td><code>${UTIL.escapeHtml(TIME_UTIL.normalize(g["Jam Mulai"]))} - ${UTIL.escapeHtml(TIME_UTIL.normalize(g["Jam Selesai"]))}</code></td>
                            <td>${B}</td>
                            <td>
                                <button type="button" class="btn btn-sm p-0 border-0 bg-transparent btnToggleScheduleStatus" data-id="${v}" data-next="${A}" title="Klik untuk ubah status">
                                    <span class="badge-status ${x?"badge-status-active":"badge-status-inactive"}">
                                        <i class="bi bi-${x?"check":"x"}-circle-fill"></i> ${x?"Aktif":"Nonaktif"}
                                    </span>
                                </button>
                            </td>
                            <td>${p}</td>
                            <td class="text-center">
                                ${E?"":`<button class="btn btn-sm btn-success btnFillScheduleLink me-1" data-id="${v}" data-link="${$}"><i class="bi bi-link-45deg"></i> Isi Link</button>`}
                                ${E?`<button class="btn btn-sm btn-outline-warning btnUnlockScheduleLink me-1" data-id="${v}"><i class="bi bi-unlock"></i> Buka Kunci</button>`:""}
                                <button class="btn btn-sm btn-outline-primary btnEditSchedule me-1" data-id="${v}"><i class="bi bi-pencil-square"></i> Edit</button>
                                <button class="btn btn-sm btn-outline-danger btnDeleteSchedule" data-id="${v}"><i class="bi bi-trash"></i> Hapus</button>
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
                        </div>`;if(!o.length)u+='<div class="card border-0 shadow-sm"><div class="card-body text-center py-5 text-secondary">Belum ada jadwal ujian. Klik <strong>Ceklis Jadwal Per Hari</strong> untuk membuat jadwal per Hari Ke-.</div></div>';else{const g=new Date,m=g.getFullYear()+"-"+String(g.getMonth()+1).padStart(2,"0")+"-"+String(g.getDate()).padStart(2,"0"),I=d.map((x,T)=>{const E=n.get(x)||[],$=x?`Hari Ke-${UTIL.escapeHtml(x)}`:"Lainnya",p=new Map;E.forEach(v=>{const A=String(v["ID Kelas"]||"").trim();if(!A)return;p.has(A)||p.set(A,{total:0,active:0});const M=p.get(A);M.total++,["AKTIF","ACTIVE"].includes(String(v.Status).toUpperCase())&&M.active++});const B=Array.from(p.entries()).map(([v,A],M)=>{const C=t.data.find(H=>String(H.ID)===v),L=C?C["Nama Kelas"]:v,P=A.active===A.total&&A.total>0,N=`quickPair_${T}_${M}_${v.replace(/[^A-Za-z0-9_-]/g,"_")}`;return`
                                    <label class="btn btn-sm ${P?"btn-outline-success":"btn-outline-secondary"} d-inline-flex align-items-center gap-1 py-1 px-2 mb-0 bg-white text-dark" style="cursor:pointer;" for="${N}">
                                        <input class="form-check-input m-0 chkQuickPair" type="checkbox" data-day="${UTIL.escapeHtml(x)}" data-class="${UTIL.escapeHtml(v)}" id="${N}">
                                        <span class="fw-semibold">${UTIL.escapeHtml(L)}</span>
                                        <span class="badge ${P?"bg-success":A.active>0?"bg-warning text-dark":"bg-secondary"}">${A.active}/${A.total}</span>
                                    </label>`}).join("");return`
                                <div class="d-flex flex-wrap align-items-center gap-2 p-2 rounded border bg-white">
                                    <span class="badge ${x?"bg-primary":"bg-secondary"} px-2 py-1" style="min-width:92px;">${$}</span>
                                    <div class="d-flex flex-wrap gap-1 flex-grow-1">${B||'<span class="small text-muted">Belum ada kelas</span>'}</div>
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
                                    ${I}
                                </div>
                                <div class="d-flex flex-wrap align-items-center justify-content-end gap-2 mt-2 pt-2 border-top border-primary-subtle">
                                    <div class="d-flex align-items-center gap-2">
                                        <label class="form-label small fw-semibold mb-0" for="quickDayClassDate">Tanggal Pelaksanaan:</label>
                                        <input type="date" id="quickDayClassDate" class="form-control form-control-sm" style="width:auto;" value="${m}">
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
                        </div>`,u+='<div id="scheduleGroupsWrap" class="d-flex flex-column gap-3">',d.forEach(x=>{const T=n.get(x)||[],E=T.filter(P=>["AKTIF","ACTIVE"].includes(String(P.Status).toUpperCase())).length,$=T.map(P=>DATE_UTIL.toInput(P.Tanggal)).find(Boolean)||"",p=Array.from(new Set(T.map(P=>String(P.Tanggal||"").trim()).filter(Boolean))),B=p.length===1?p[0]:p.length>1?p.join(", "):"Belum diatur",v=x?`Hari Ke-${UTIL.escapeHtml(x)}`:"Belum Masuk Hari Ke- (Lainnya)",A=UTIL.escapeHtml(x),M=x?"bg-primary-subtle border-primary-subtle":"bg-light border-secondary-subtle",C=new Map;T.forEach(P=>{const N=String(P["ID Kelas"]||"").trim();if(!N)return;C.has(N)||C.set(N,{total:0,active:0});const H=C.get(N);H.total++,["AKTIF","ACTIVE"].includes(String(P.Status).toUpperCase())&&H.active++});const L=Array.from(C.entries()).map(([P,N])=>{const H=t.data.find(K=>String(K.ID)===P),U=H?H["Nama Kelas"]:P,j=N.active===N.total&&N.total>0,Q=j?"NONAKTIF":"AKTIF";return`
                                    <div class="btn-group btn-group-sm" role="group">
                                        <button type="button" class="btn btn-outline-secondary py-0 px-2 btnFilterDayClass" data-day="${A}" data-class="${UTIL.escapeHtml(P)}" title="Filter tabel untuk kelas ini">
                                            ${UTIL.escapeHtml(U)} <span class="badge ${j?"bg-success":N.active>0?"bg-warning text-dark":"bg-secondary"} ms-1">${N.active}/${N.total}</span>
                                        </button>
                                        <button type="button" class="btn ${j?"btn-success":"btn-outline-success"} py-0 px-2 btnToggleDayClass" data-day="${A}" data-class="${UTIL.escapeHtml(P)}" data-next="${Q}" title="${j?"Nonaktifkan kelas ini di "+v:"Aktifkan kelas ini di "+v}">
                                            <i class="bi bi-${j?"toggle-on":"toggle-off"}"></i>
                                        </button>
                                    </div>`}).join("");u+=`
                                <div class="card border shadow-sm schedule-day-group" data-day="${A}">
                                    <div class="card-header ${M} d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                                        <div class="d-flex flex-wrap align-items-center gap-2">
                                            <span class="badge ${x?"bg-primary":"bg-secondary"} fs-6 px-3 py-2">${v}</span>
                                            <span class="badge bg-white text-dark border">${T.length} Jadwal</span>
                                            <span class="badge ${E>0?"bg-success":"bg-secondary"}">${E} Aktif</span>
                                            <span class="small text-secondary ms-1"><i class="bi bi-calendar-event me-1"></i>Tanggal: <strong>${UTIL.escapeHtml(B)}</strong></span>
                                        </div>
                                        <div class="d-flex flex-wrap align-items-center gap-2">
                                            <div class="input-group input-group-sm" style="width:auto;">
                                                <input type="date" class="form-control schedule-day-date-input" value="${UTIL.escapeHtml($)}" title="Pilih tanggal untuk ${v}">
                                                <button type="button" class="btn btn-primary fw-semibold btnApplyDayDate" data-day="${A}">
                                                    <i class="bi bi-calendar-check me-1"></i>Atur Tanggal
                                                </button>
                                            </div>
                                            <button type="button" class="btn btn-sm btn-success fw-semibold btnToggleDayStatus" data-day="${A}" data-status="AKTIF" title="Aktifkan semua jadwal di ${v}">
                                                <i class="bi bi-check-circle me-1"></i>Aktifkan Semua
                                            </button>
                                            <button type="button" class="btn btn-sm btn-outline-secondary fw-semibold btnToggleDayStatus" data-day="${A}" data-status="NONAKTIF" title="Nonaktifkan semua jadwal di ${v}">
                                                <i class="bi bi-x-circle me-1"></i>Nonaktifkan
                                            </button>
                                            <button type="button" class="btn btn-sm btn-outline-primary fw-semibold btnAddToDay" data-day="${A}" data-date="${UTIL.escapeHtml($)}">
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
                                                ${T.map(y).join("")}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>`}),u+="</div>"}document.getElementById("pageTitle").textContent="Jadwal",document.getElementById("adminContent").innerHTML=u;const f=document.getElementById("searchSchedules");f&&f.addEventListener("input",()=>{const g=f.value.trim().toLowerCase();document.querySelectorAll(".schedule-day-group").forEach(m=>{let I=0;m.querySelectorAll(".schedule-row-item").forEach(x=>{const T=!g||x.textContent.toLowerCase().includes(g);x.classList.toggle("d-none",!T),T&&I++}),m.classList.toggle("d-none",g&&I===0)})}),document.getElementById("btnCreateSchedule").onclick=()=>UI.openFormModal("schedule"),document.getElementById("btnBatchSchedule").onclick=()=>UI.openBatchScheduleModal();const S=document.getElementById("btnDayChecklistSchedule");S&&(S.onclick=()=>UI.openDayChecklistModal());const r=document.getElementById("btnAutoScheduleWizard");r&&(r.onclick=()=>UI.openAutoScheduleWizardModal());const b=document.getElementById("btnPrintSchedules");b&&(b.onclick=()=>UI.openPrintScheduleModal(o,t.data,a.data,d)),document.querySelectorAll(".btnAddToDay").forEach(g=>{g.onclick=function(){UI.openDayChecklistModal({hariKe:this.dataset.day||"1",tanggal:this.dataset.date||""})}}),document.querySelectorAll(".btnApplyDayDate").forEach(g=>{g.onclick=function(){const m=this.closest(".schedule-day-group"),I=m?m.querySelector(".schedule-day-date-input"):null,x=I?I.value:"",T=this.dataset.day||"";if(!x){UI.toast("Pilih tanggal terlebih dahulu.");return}UI.loading(!0),API.updateScheduleDayDate(T,x,E=>{UI.loading(!1),UI.toast(E.message),E.success&&UI.loadSchedules()})}}),document.querySelectorAll(".btnToggleDayStatus").forEach(g=>{g.onclick=function(){const m=this.dataset.day||"",I=this.dataset.status||"AKTIF";UI.loading(!0),API.toggleScheduleDayStatus(m,I,x=>{UI.loading(!1),UI.toast(x.message),x.success&&UI.loadSchedules()})}}),document.querySelectorAll(".btnToggleDayClass").forEach(g=>{g.onclick=function(){const m=this.dataset.day||"",I=this.dataset.class||"",x=this.dataset.next||"AKTIF";UI.loading(!0),API.updateScheduleDayAndClass({hariKe:m,classIds:I?[I]:[],status:x},T=>{UI.loading(!1),UI.toast(T.message),T.success&&UI.loadSchedules()})}}),document.querySelectorAll(".btnFilterDayClass").forEach(g=>{g.onclick=function(){const m=this.closest(".schedule-day-group");if(!m)return;const I=this.dataset.class||"",x=this.classList.contains("active");m.querySelectorAll(".btnFilterDayClass").forEach($=>$.classList.remove("active","btn-primary","text-white"));const T=t.data.find($=>String($.ID)===I),E=T?String(T["Nama Kelas"]||"").toLowerCase():I.toLowerCase();m.querySelectorAll(".schedule-row-item").forEach($=>{if(x)$.classList.remove("d-none");else{const p=($.children[2]?$.children[2].textContent:"").trim().toLowerCase();$.classList.toggle("d-none",p!==E)}}),x||this.classList.add("active","btn-primary","text-white")}});const c=()=>{const g=document.querySelectorAll(".chkQuickPair:checked").length,m=document.getElementById("quickDayClassSummary");m&&(m.textContent=`${g} Pilihan`)};document.querySelectorAll(".chkQuickPair").forEach(g=>{g.onchange=c});const h=document.getElementById("btnQuickResetPairs");h&&(h.onclick=()=>{document.querySelectorAll(".chkQuickPair").forEach(g=>{g.checked=!1}),c()});const w=g=>{const m=Array.from(document.querySelectorAll(".chkQuickPair:checked")).map(E=>({hariKe:E.dataset.day||"",classId:E.dataset.class||""})),I=document.getElementById("quickDayClassDate"),x=document.getElementById("quickApplyDateChk");if(!m.length){UI.toast("Centang minimal 1 kelas pada Hari Ke- yang diinginkan.");return}const T=x&&x.checked&&I?I.value:"";UI.loading(!0),API.updateScheduleDayAndClass({pairs:m,status:g,tanggal:T},E=>{UI.loading(!1),UI.toast(E.message),E.success&&UI.loadSchedules()})},l=document.getElementById("btnQuickActivateDayClass"),k=document.getElementById("btnQuickDeactivateDayClass");l&&(l.onclick=()=>w("AKTIF")),k&&(k.onclick=()=>w("NONAKTIF")),document.querySelectorAll(".btnToggleScheduleStatus").forEach(g=>{g.onclick=function(){const m=this.dataset.id,I=this.dataset.next||"AKTIF";UI.loading(!0),API.toggleScheduleStatus(m,I,x=>{UI.loading(!1),UI.toast(x.message),x.success&&UI.loadSchedules()})}}),document.querySelectorAll(".btnEditSchedule").forEach(g=>{g.onclick=function(){UI.openFormModal("schedule",s.data.find(m=>String(m.ID)===String(this.dataset.id)))}}),document.querySelectorAll(".btnDeleteSchedule").forEach(g=>{g.onclick=function(){UI.openDeleteModal("schedule",this.dataset.id)}}),document.querySelectorAll(".btnUnlockScheduleLink").forEach(g=>{g.onclick=function(){const m=this.dataset.id;UI.showConfirm({title:"Buka Kunci Link Jadwal",message:"Buka kunci dan kosongkan link jadwal ini agar guru bisa mengisi ulang?",confirmText:"Buka Kunci",confirmClass:"btn-warning text-dark"},()=>{UI.loading(!0),API.unlockScheduleFormLink(m,I=>{UI.loading(!1),UI.toast(I.message),I.success&&UI.loadSchedules()})})}}),document.querySelectorAll(".btnFillScheduleLink").forEach(g=>{g.onclick=function(){const m=this.dataset.id,I=this.dataset.link||"";UI.showPrompt({title:"Isi Link Ujian Siswa",label:"Masukkan link ujian siswa dari Google Form:",value:I,placeholder:"https://docs.google.com/forms/...",errorText:"Link ujian siswa harus diisi."},x=>{UI.loading(!0),API.saveAdminScheduleFormLink(m,x,T=>{UI.loading(!1),UI.toast(T.message),T.success&&UI.loadSchedules()})})}})})()})},openPrintScheduleModal(e,t,a,s){const o=document.getElementById("printSchedStatus"),i=document.getElementById("printSchedDay"),n=document.getElementById("printSchedClass"),d=document.getElementById("printSchedulePreview");if(!o||!i||!n||!d)return;const y=c=>{const h=String(c??"").trim(),w=h.replace(/\D/g,"");return w?String(parseInt(w,10)):h};i.innerHTML='<option value="ALL">Semua Hari</option>'+(s||[]).map(c=>`<option value="${UTIL.escapeHtml(c)}">${c?"Hari Ke-"+UTIL.escapeHtml(c):"Belum Masuk Hari Ke-"}</option>`).join("");const u=Array.from(new Set((e||[]).map(c=>String(c["ID Kelas"]||"").trim()).filter(Boolean)));n.innerHTML='<option value="ALL">Semua Kelas</option>'+u.map(c=>{const h=(t||[]).find(w=>String(w.ID)===c);return`<option value="${UTIL.escapeHtml(c)}">${UTIL.escapeHtml(h?h["Nama Kelas"]:c)}</option>`}).join("");const f=document.getElementById("adminSchoolName")&&document.getElementById("adminSchoolName").textContent.trim()||"PORTAL TEST",S=()=>{const c=o.value,h=i.value,w=n.value,l=m=>{const I=(t||[]).find(x=>String(x.ID)===String(m["ID Kelas"]));return String(I?I["Nama Kelas"]||m["ID Kelas"]:m["ID Kelas"]||"")},k=(e||[]).filter(m=>{const I=["AKTIF","ACTIVE"].includes(String(m.Status).toUpperCase());return!(c==="AKTIF"&&!I||h!=="ALL"&&y(m["Hari Ke"])!==h||w!=="ALL"&&String(m["ID Kelas"]||"").trim()!==w)}).sort((m,I)=>{const x=l(m).localeCompare(l(I),"id",{numeric:!0,sensitivity:"base"});if(x!==0)return x;const T=parseInt(y(m["Hari Ke"])||"9999",10),E=parseInt(y(I["Hari Ke"])||"9999",10);return T!==E?T-E:String(m["Jam Mulai"]||"").localeCompare(String(I["Jam Mulai"]||""))});if(!k.length)return'<div class="text-center py-4 text-secondary">Tidak ada jadwal yang sesuai filter.</div>';const g=k.map(m=>{const I=l(m),x=(a||[]).find($=>String($["ID Test"])===String(m["ID Test"])),T=y(m["Hari Ke"]),E=T?`Hari Ke-${T}`:"-";return`<tr>
                    <td><strong>${UTIL.escapeHtml(E)}</strong></td>
                    <td>${UTIL.escapeHtml(m.Tanggal||"-")}</td>
                    <td>${UTIL.escapeHtml(I)}</td>
                    <td><strong>${UTIL.escapeHtml(x?x["Nama Test"]:m["ID Test"])}</strong></td>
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
                    <tbody>${g}</tbody>
                </table>`},r=()=>{d.innerHTML=S()};o.onchange=r,i.onchange=r,n.onchange=r,r(),document.getElementById("btnExecutePrintSchedule").onclick=()=>{const c=S(),h=window.open("","_blank");if(!h){UI.toast("Popup diblokir browser. Izinkan popup untuk mencetak jadwal.");return}h.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>Jadwal Ujian - ${UTIL.escapeHtml(f)}</title>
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
                </head><body>${c}</body></html>`),h.document.close(),setTimeout(()=>{h.focus(),h.print()},250)},new bootstrap.Modal(document.getElementById("printScheduleModal")).show()},openAutoScheduleWizardModal(){UI.loading(!0),API.getSchedulesBundle(e=>{if(!e||!e.success){UI.loading(!1),UI.toast(e&&e.message||"Gagal memuat data jadwal.");return}API.getSubjects(t=>{UI.loading(!1);const a=e.data&&e.data.classes||[],s=e.data&&e.data.tests||[],o=t&&t.success&&Array.isArray(t.data)?t.data:[],i=document.getElementById("wizStartDate"),n=document.getElementById("wizTotalDays"),d=document.getElementById("wizSkipSunday"),y=document.getElementById("wizJamMulai"),u=document.getElementById("wizJamSelesai"),f=document.getElementById("wizTipeUjian"),S=document.getElementById("wizCalcSubjectsList"),r=document.getElementById("wizClassList"),b=document.getElementById("wizPreviewWrap"),c=document.getElementById("wizPreviewBody"),h=document.getElementById("btnWizSaveAll"),w=new Date;i&&(i.value=w.getFullYear()+"-"+String(w.getMonth()+1).padStart(2,"0")+"-"+String(w.getDate()).padStart(2,"0")),b&&b.classList.add("d-none"),h&&h.classList.add("d-none");const l=new Set,k=v=>/\b(mtk|matematika|ipa|ipas|fisika|kimia|eko|ekonomi|akuntansi|hitung)\b/i.test(`${v.ID||""} ${v["Nama Mapel"]||""}`);o.forEach(v=>{k(v)&&l.add(String(v.ID))});const g=new Set(a.map(v=>String(v.ID))),m=()=>{const v=document.getElementById("wizCalcBadge"),A=document.getElementById("wizClassBadge");v&&(v.textContent=`${l.size} Mapel`),A&&(A.textContent=`${g.size} Kelas`)};S&&(S.innerHTML=o.length?o.map((v,A)=>{const M=String(v.ID),C=`wizCalc_${A}_${M.replace(/[^A-Za-z0-9_-]/g,"_")}`,L=l.has(M)?"checked":"";return`
                            <label class="btn btn-xs btn-outline-danger bg-white text-dark d-inline-flex align-items-center gap-1 py-1 px-2 mb-0" style="cursor:pointer;" for="${C}">
                                <input class="form-check-input m-0 chkWizCalc" type="checkbox" value="${UTIL.escapeHtml(M)}" id="${C}" ${L}>
                                <span class="small fw-semibold">${UTIL.escapeHtml(v["Nama Mapel"]||M)}</span>
                            </label>`}).join(""):'<span class="small text-muted">Belum ada data mapel.</span>',S.querySelectorAll(".chkWizCalc").forEach(v=>{v.onchange=()=>{v.checked?l.add(v.value):l.delete(v.value),m()}}));const I=()=>{r&&(r.innerHTML=a.length?a.map((v,A)=>{const M=String(v.ID),C=`wizCls_${A}_${M.replace(/[^A-Za-z0-9_-]/g,"_")}`,L=g.has(M)?"checked":"";return`
                            <label class="btn btn-xs btn-outline-primary bg-white text-dark d-inline-flex align-items-center gap-1 py-1 px-2 mb-0" style="cursor:pointer;" for="${C}">
                                <input class="form-check-input m-0 chkWizCls" type="checkbox" value="${UTIL.escapeHtml(M)}" id="${C}" ${L}>
                                <span class="small fw-semibold">${UTIL.escapeHtml(v["Nama Kelas"]||M)}</span>
                            </label>`}).join(""):'<span class="small text-muted">Belum ada data kelas.</span>',r.querySelectorAll(".chkWizCls").forEach(v=>{v.onchange=()=>{v.checked?g.add(v.value):g.delete(v.value),m()}}),m())};I(),document.getElementById("btnWizAllClasses").onclick=()=>{a.forEach(v=>g.add(String(v.ID))),I()},document.getElementById("btnWizNoneClasses").onclick=()=>{g.clear(),I()};const x=(v,A)=>{const M=String(v||"").trim();if(!M||/semua/i.test(M))return!0;const C=String(A||"").match(/\d+/),L=C?parseInt(C[0],10):NaN,P=M.match(/(\d+)\s*[-â€“]\s*(\d+)/);if(P&&!isNaN(L))return L>=parseInt(P[1],10)&&L<=parseInt(P[2],10);const N=M.match(/\d+/);return N&&!isNaN(L)?L===parseInt(N[0],10):String(A||"").toLowerCase().includes(M.toLowerCase())||M.toLowerCase().includes(String(A||"").toLowerCase())};let T=[],E={};const $=(v,A,M)=>{const C={},L=A?new Date(A+"T00:00:00"):new Date;for(let P=1;P<=v;P++)M&&L.getDay()===0&&L.setDate(L.getDate()+1),C[P]=L.getFullYear()+"-"+String(L.getMonth()+1).padStart(2,"0")+"-"+String(L.getDate()).padStart(2,"0"),L.setDate(L.getDate()+1);return C},p=v=>{if(!c||!b||!h)return;b.classList.remove("d-none"),h.classList.toggle("d-none",T.length===0);const A=document.getElementById("wizPlanSummaryBadge");if(A&&(A.textContent=`${T.length} Jadwal (${v} Hari)`),!T.length){c.innerHTML='<div class="alert alert-warning mb-0">Tidak ada Bank Soal yang cocok dengan kelas terpilih.</div>';return}let M="";for(let C=1;C<=v;C++){const L=T.map((H,U)=>({it:H,idx:U})).filter(H=>H.it.hariKe===C).sort((H,U)=>H.it.className.localeCompare(U.it.className,"id",{numeric:!0})),P=L.filter(H=>H.it.isCalc).length,N=Array.from({length:v},(H,U)=>`<option value="${U+1}" ${U+1===C?"selected":""}>Hari Ke-${U+1}</option>`).join("");M+=`
                            <div class="card border shadow-sm">
                                <div class="card-header bg-light d-flex flex-wrap justify-content-between align-items-center gap-2 py-2 px-3">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="badge bg-primary px-3 py-1">Hari Ke-${C}</span>
                                        <span class="badge bg-white text-dark border">${L.length} Jadwal</span>
                                        ${P>0?`<span class="badge bg-danger-subtle text-danger border border-danger-subtle">${P} Hitungan</span>`:""}
                                    </div>
                                    <div class="d-flex align-items-center gap-2">
                                        <label class="small fw-semibold mb-0">Tanggal:</label>
                                        <input type="date" class="form-control form-control-sm wiz-day-date-input" data-day="${C}" value="${UTIL.escapeHtml(E[C]||"")}" style="width:auto;">
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover mb-0 align-middle">
                                        <thead class="table-light"><tr><th>Kelas</th><th>Mapel / Bank Soal</th><th>Sifat</th><th width="140">Pindah Hari</th></tr></thead>
                                        <tbody>
                                            ${L.length?L.map(({it:H,idx:U})=>`
                                                <tr>
                                                    <td class="fw-semibold">${UTIL.escapeHtml(H.className)}</td>
                                                    <td>${UTIL.escapeHtml(H.testName)}</td>
                                                    <td>${H.isCalc?'<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Hitungan</span>':'<span class="badge bg-secondary-subtle text-dark border">Non-Hitungan</span>'}</td>
                                                    <td><select class="form-select form-select-sm wiz-move-day" data-idx="${U}">${N}</select></td>
                                                </tr>
                                            `).join(""):'<tr><td colspan="4" class="text-center text-muted small py-2">Kosong</td></tr>'}
                                        </tbody>
                                    </table>
                                </div>
                            </div>`}c.innerHTML=M,c.querySelectorAll(".wiz-day-date-input").forEach(C=>{C.onchange=function(){const L=parseInt(this.dataset.day,10);E[L]=this.value}}),c.querySelectorAll(".wiz-move-day").forEach(C=>{C.onchange=function(){const L=parseInt(this.dataset.idx,10),P=parseInt(this.value,10);T[L]&&P>=1&&(T[L].hariKe=P,p(v))}})};document.getElementById("btnWizGeneratePlan").onclick=()=>{const v=Math.max(1,Math.min(30,parseInt(n?n.value:"5",10)||5)),A=i?i.value:"",M=d?d.checked:!0;if(!A){UI.toast("Tanggal Hari Ke-1 wajib diisi.");return}if(!g.size){UI.toast("Pilih minimal 1 kelas.");return}E=$(v,A,M);const C=a.filter(K=>g.has(String(K.ID))),L=[];if(C.forEach(K=>{const D=String(K.ID),G=String(K["Nama Kelas"]||D);s.forEach(_=>{if(_.Status&&!["AKTIF","ACTIVE"].includes(String(_.Status).toUpperCase())||!x(_.Kelas,G))return;const R=String(_["ID Mapel"]||"").trim(),O=o.find(V=>String(V.ID)===R),F=O?String(O["Nama Mapel"]||R):R||String(_["Nama Test"]||""),q=l.has(R)||!R&&k({"Nama Mapel":F});L.push({classId:D,className:G,testId:String(_["ID Test"]),testName:String(_["Nama Test"]||_["ID Test"]),subjectId:R||F,subjectName:F,isCalc:q,hariKe:1})})}),!L.length){T=[],p(v);return}const P=new Map;L.forEach(K=>{const D=K.subjectId;P.has(D)||P.set(D,{key:D,isCalc:K.isCalc,items:[],classSet:new Set});const G=P.get(D);G.items.push(K),G.classSet.add(K.classId),K.isCalc&&(G.isCalc=!0)});const N=Array.from(P.values()).sort((K,D)=>K.isCalc!==D.isCalc?K.isCalc?-1:1:D.classSet.size-K.classSet.size),H={},U={},j={},Q={};for(let K=1;K<=v;K++)j[K]=0,Q[K]=0;C.forEach(K=>{const D=String(K.ID);H[D]={},U[D]={};for(let G=1;G<=v;G++)H[D][G]=0,U[D][G]=0}),N.forEach(K=>{let D=1,G=1/0;for(let _=1;_<=v;_++){let R=0,O=0;K.classSet.forEach(q=>{const V=(U[q][_]||0)+(K.isCalc?1:0),J=(H[q][_]||0)+1;V>R&&(R=V),J>O&&(O=J)});const F=(K.isCalc?R>1?R*1e4:Q[_]*500:0)+O*100+j[_];F<G&&(G=F,D=_)}K.items.forEach(_=>{_.hariKe=D,H[_.classId][D]=(H[_.classId][D]||0)+1,_.isCalc&&(U[_.classId][D]=(U[_.classId][D]||0)+1),j[D]++}),K.isCalc&&Q[D]++}),v>1&&C.forEach(K=>{const D=String(K.ID);for(let G=0;G<20;G++){let _=1,R=1;for(let F=2;F<=v;F++)H[D][F]<H[D][_]&&(_=F),H[D][F]>H[D][R]&&(R=F);if(H[D][R]-H[D][_]<=1)break;let O=L.find(F=>F.classId===D&&F.hariKe===R&&!F.isCalc);if(!O&&(U[D][_]||0)===0&&(O=L.find(F=>F.classId===D&&F.hariKe===R)),!O)break;O.hariKe=_,H[D][R]--,H[D][_]++,O.isCalc&&(U[D][R]--,U[D][_]++)}}),T=L,p(v)},h&&(h.onclick=()=>{if(!T.length){UI.toast("Susun rancangan jadwal terlebih dahulu.");return}const v=y&&y.value||"08:00",A=u&&u.value||"09:30",M=f&&f.value||"Utama",C=T.map(L=>({hariKe:String(L.hariKe),tanggal:E[L.hariKe]||"",jamMulai:v,jamSelesai:A,classId:L.classId,testId:L.testId,tipeUjian:M}));UI.loading(!0),API.saveWizardSchedules({items:C},L=>{if(UI.loading(!1),UI.toast(L&&L.message||"Jadwal wizard tersimpan."),L&&L.success){const P=document.getElementById("autoScheduleWizardModal");P&&bootstrap.Modal.getInstance(P)&&bootstrap.Modal.getInstance(P).hide(),UI.loadSchedules()}})}),new bootstrap.Modal(document.getElementById("autoScheduleWizardModal")).show()})})}}),Object.assign(UI,{loadSettings(){UI.loading(!0),UI.setActiveMenu("menuSettings"),API.getSettings(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}const t=e.data||{},a=t["URL Portal Semua"]||t["URL Portal Petugas"]||window.location.href,s=t["URL Portal Siswa"]||UTIL.withPortalMode(a,"siswa"),o=t["URL Portal Guru"]||UTIL.withPortalMode(a,"guru"),i=t["URL Portal Semua"]||UTIL.withPortalMode(a,"all"),n=t["URL Portal Admin"]||UTIL.withPortalMode(a,"admin");document.getElementById("pageTitle").textContent="Pengaturan",document.getElementById("adminContent").innerHTML=`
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
                                            <input type="text" class="form-control form-control-sm" id="teacherPortalShareUrl" value="${UTIL.escapeHtml(o)}" readonly>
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
                                    <div class="form-text text-muted">Isi <strong>0 (Tidak Dibatasi)</strong> jika pelanggaran hanya dicatat &amp; muncul peringatan tanpa mengunci ujian siswa. Isi <strong>1\xE2\u20AC\u201C99</strong> untuk mengunci otomatis saat batas tercapai.</div>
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
                </div>`;const d=()=>{const b=document.getElementById("studentPortalShareUrl").value.trim(),c=document.getElementById("set_portalPassword").value.trim();document.getElementById("studentPortalSharePin").value=c,document.getElementById("studentPortalShareMessage").value=`Link Portal Siswa:
${b}

PIN: ${c}

Silakan buka link, masukkan PIN, lalu isi Nama Lengkap sesuai data sekolah.`};document.getElementById("set_portalPassword").addEventListener("input",d),document.getElementById("btnCopyStudentUrl").onclick=()=>{UTIL.copyText(document.getElementById("studentPortalShareUrl").value,"Link portal khusus siswa berhasil disalin.")},document.getElementById("btnCopyTeacherUrl").onclick=()=>{UTIL.copyText(document.getElementById("teacherPortalShareUrl").value,"Link portal khusus guru berhasil disalin.")},document.getElementById("btnCopyAllUrl").onclick=()=>{UTIL.copyText(document.getElementById("allPortalShareUrl").value,"Link portal semuanya (Siswa, Guru & Admin) berhasil disalin.")},document.getElementById("btnCopyAdminUrl").onclick=()=>{UTIL.copyText(document.getElementById("adminPortalShareUrl").value,"Link shortcut khusus admin berhasil disalin.")},document.getElementById("btnCopyStudentPin").onclick=()=>{UTIL.copyText(document.getElementById("studentPortalSharePin").value,"PIN siswa berhasil disalin.")},document.getElementById("btnCopyStudentShare").onclick=()=>{d(),UTIL.copyText(document.getElementById("studentPortalShareMessage").value,"Pesan untuk siswa berhasil disalin.")},d(),document.getElementById("btnGenPortalPassword").onclick=()=>{const b="0123456789";let c="";for(let h=0;h<6;h++)c+=b.charAt(Math.floor(Math.random()*b.length));document.getElementById("set_portalPassword").value=c,d(),UI.toast("PIN Portal acak berhasil dibuat (tekan Simpan untuk menyimpan).")},document.getElementById("btnGenNewTabPassword").onclick=()=>{const b="0123456789";let c="";for(let h=0;h<6;h++)c+=b.charAt(Math.floor(Math.random()*b.length));document.getElementById("set_newTabPassword").value=c,UI.toast("Sandi Buka Tab Baru acak berhasil dibuat (tekan Simpan untuk menyimpan).")},document.getElementById("btnGenAdminPassword").onclick=()=>{const b="ABCDEFGHJKLMNOPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";let c="";for(let h=0;h<8;h++)c+=b.charAt(Math.floor(Math.random()*b.length));document.getElementById("set_adminPassword").value=c,document.getElementById("set_adminPassword").type="text",document.getElementById("btnToggleAdminPassword").innerHTML='<i class="bi bi-eye-slash"></i>',UI.toast("Password Admin acak berhasil dibuat (tekan Simpan untuk menyimpan).")},document.getElementById("btnToggleAdminPassword").onclick=()=>{const b=document.getElementById("set_adminPassword"),c=document.getElementById("btnToggleAdminPassword");b.type==="password"?(b.type="text",c.innerHTML='<i class="bi bi-eye-slash"></i>'):(b.type="password",c.innerHTML='<i class="bi bi-eye"></i>')};const y=b=>{const c=b==="PER_GURU";document.getElementById("set_apiKeyMode").value=c?"PER_GURU":"TERPUSAT";const h=document.getElementById("btnModeTerpusat"),w=document.getElementById("btnModePerGuru");h&&(h.className="btn "+(c?"btn-outline-primary":"btn-primary fw-bold")),w&&(w.className="btn "+(c?"btn-primary fw-bold":"btn-outline-primary"));const l=document.getElementById("apiKeyModeDesc");l&&(l.innerHTML=c?"Setiap guru menggunakan Gemini API Key miliknya sendiri (diatur di akun Guru / Panel Guru).":"Semua Admin &amp; Guru menggunakan 1 API Key Terpusat milik sekolah di bawah ini.")},u=b=>{UI.loading(!0),API.setApiKeyMode(b,c=>{UI.loading(!1),UI.toast(c.message),c.success&&c.data&&y(c.data.mode)})},f=document.getElementById("btnModeTerpusat"),S=document.getElementById("btnModePerGuru");f&&(f.onclick=()=>u("TERPUSAT")),S&&(S.onclick=()=>u("PER_GURU"));const r=document.getElementById("btnHashAllKeysNow");r&&(r.onclick=()=>{UI.loading(!0),API.hashAllApiKeys(b=>{UI.loading(!1),UI.toast(b.message),b.success&&UI.loadSettings()})}),document.getElementById("btnSaveSettings").onclick=()=>{const b={"Nama Sekolah":document.getElementById("set_schoolName").value.trim(),Logo:document.getElementById("set_logo").value.trim(),"Password Portal":document.getElementById("set_portalPassword").value.trim(),"Sandi Tab Baru":document.getElementById("set_newTabPassword").value.trim(),"Maks Pelanggaran":String(Math.max(0,parseInt(document.getElementById("set_maxViolations")&&document.getElementById("set_maxViolations").value||"3",10)||0)),"Link Referensi Materi":document.getElementById("set_materialRefUrl")?document.getElementById("set_materialRefUrl").value.trim():"","Username Admin":document.getElementById("set_adminUsername").value.trim(),"Password Admin":document.getElementById("set_adminPassword").value.trim(),"Gemini API Key":document.getElementById("set_geminiKey").value.trim(),"Mode API Key":document.getElementById("set_apiKeyMode").value.trim()||"TERPUSAT"};if(!b["Nama Sekolah"]||!b["Password Portal"]||!b["Sandi Tab Baru"]||!b["Username Admin"]||!b["Password Admin"]){UI.toast("Semua kolom bertanda * wajib diisi.");return}UI.loading(!0),API.saveSettings(b,c=>{UI.loading(!1),UI.toast(c.message),c.success&&UI.applySchoolInfo({schoolName:b["Nama Sekolah"],logo:b.Logo,maxViolations:b["Maks Pelanggaran"]})})}})},loadStudentChecklist(e){UI.setActiveMenu("menuChecklist"),document.getElementById("pageTitle").innerText="Ceklist Kehadiran & Mapel Ujian",UI.loading(!0),API.getStudentChecklistData(!!e,t=>{if(UI.loading(!1),!t||!t.success){UI.toast(t&&t.message||"Gagal memuat data ceklist ujian.");return}try{UI.renderStudentChecklistView_(t.data||{})}catch(a){UI.toast("Gagal menampilkan ceklist: "+(a&&a.message?a.message:a))}})},ensureSheetJsLoaded_(e){if(window.XLSX){e(!0);return}const t=document.createElement("script");t.src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js",t.onload=()=>e(!0),t.onerror=()=>e(!1),document.head.appendChild(t)},parseRosterMatrix_(e){if(!Array.isArray(e)||!e.length)return[];let t=-1,a={no:-1,nisn:-1,nama:-1,lp:-1,tempat:-1,tgl:-1,kelas:-1,ket:-1};for(let i=0;i<Math.min(e.length,25);i++){const n=(e[i]||[]).map(u=>String(u||"").trim().toLowerCase()),d=n.findIndex(u=>u==="nama peserta"||u==="nama siswa"||u==="nama lengkap"||u==="nama"),y=n.findIndex(u=>u==="kelas"||u==="rombel"||u==="tingkat");if(d!==-1){t=i,a.nama=d,a.kelas=y,a.no=n.findIndex(u=>u==="no"||u==="no."||u==="nomor"),a.nisn=n.findIndex(u=>u==="nisn"||u==="nis"||u==="no peserta"),a.lp=n.findIndex(u=>u==="l/p"||u==="jk"||u==="jenis kelamin"),a.tempat=n.findIndex(u=>u.indexOf("tempat")!==-1),a.tgl=n.findIndex(u=>u.indexOf("tanggal")!==-1||u.indexOf("tgl")!==-1),a.ket=n.findIndex(u=>u.indexOf("ket")!==-1);break}}const s=[],o=t!==-1?t+1:0;for(let i=o;i<e.length;i++){const n=e[i]||[],d=a.nama!==-1?n[a.nama]:n[2]||n[1]||n[0],y=String(d||"").trim();if(!y)continue;const u=y.toLowerCase();if(u.indexOf("kepala pkbm")!==-1||u.indexOf("pengurus pondok")!==-1||u.indexOf("nyoto supriyadi")!==-1||t===-1&&(u==="nama"||u==="nama peserta"))continue;const f=a.kelas!==-1?n[a.kelas]:n[6]||n[3]||"",S=String(f||"").trim();!S&&!n[a.nisn]&&!n[a.no]&&u.indexOf("lawang")!==-1||s.push({no:a.no!==-1?String(n[a.no]||"").trim():String(s.length+1),nisn:a.nisn!==-1?String(n[a.nisn]||"").trim():"",nama:y,lp:a.lp!==-1?String(n[a.lp]||"").trim():"",tempatLahir:a.tempat!==-1?String(n[a.tempat]||"").trim():"",tanggalLahir:a.tgl!==-1?String(n[a.tgl]||"").trim():"",kelas:S,keterangan:a.ket!==-1?String(n[a.ket]||"").trim():""})}return s},parseRosterCsvOrTsv_(e){const t=String(e||"").split(/\r?\n/).filter(o=>o.trim()!=="");if(!t.length)return[];const a=t.some(o=>o.indexOf("	")!==-1)?"	":t.some(o=>o.indexOf(";")!==-1)?";":",",s=t.map(o=>{if(a==="	")return o.split("	");const i=[];let n="",d=!1;for(let y=0;y<o.length;y++){const u=o[y];u==='"'?d=!d:u===a&&!d?(i.push(n),n=""):n+=u}return i.push(n),i});return UI.parseRosterMatrix_(s)},renderStudentChecklistView_(e){const t=document.getElementById("adminContent"),a=e.rosterCount||0,s=e.doneStudents||0,o=e.notDoneStudents||0,i=e.pendingConfirm||[],n=e.autoAligned||[],d=e.checklistRows||[],y=e.rosterOptions||[],u=e.ssUrl||"",f=e.folderName||"Google Drive",S=new Set;d.forEach(p=>{p.kelas&&S.add(p.kelas)});const r=Array.from(S).sort((p,B)=>p.localeCompare(B,"id",{numeric:!0}));let b="";i.length>0&&(b=`
                <div class="card border-warning shadow-sm mb-4">
                    <div class="card-header bg-warning-subtle d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <div>
                            <h6 class="mb-0 fw-bold text-dark"><i class="bi bi-person-exclamation text-warning"></i> Konfirmasi Penyelarasan Nama (${i.length})</h6>
                            <small class="text-muted">Nama siswa di ujian mirip atau belum cocok persis dengan daftar peserta. Konfirmasi sekali saja agar otomatis tersimpan.</small>
                        </div>
                        <button type="button" id="btnApproveAllGood" class="btn btn-sm btn-warning fw-bold text-dark">
                            <i class="bi bi-check2-all"></i> Setujui Semua Saran \xE2\u2030\xA575%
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
                                    ${i.map((p,B)=>{const v=p.candidates||[],A=v[0],M=v.map(L=>`<option value="${UTIL.escapeHtml(L.key)}" ${A&&A.key===L.key?"selected":""}>\xE2\u02DC\u2026 ${UTIL.escapeHtml(L.nama)} (${UTIL.escapeHtml(L.kelas||"-")} \xE2\u20AC\xA2 ${L.score}%)</option>`).join(""),C=y.map(L=>`<option value="${UTIL.escapeHtml(L.key)}">${UTIL.escapeHtml(L.nama)} (${UTIL.escapeHtml(L.kelas||"-")})</option>`).join("");return`
                                            <tr data-pending-idx="${B}">
                                                <td class="fw-semibold">${UTIL.escapeHtml(p.rawName)}</td>
                                                <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(p.rawClass||"-")}</span></td>
                                                <td><small class="text-muted">${UTIL.escapeHtml((p.subjects||[]).join(", "))}</small></td>
                                                <td>
                                                    <select class="form-select form-select-sm chk-target-select" data-idx="${B}">
                                                        <option value="">-- Pilih Nama Resmi --</option>
                                                        ${M?`<optgroup label="Saran Terdekat">${M}</optgroup>`:""}
                                                        <optgroup label="Semua Peserta">${C}</optgroup>
                                                    </select>
                                                </td>
                                                <td class="text-end text-nowrap">
                                                    <button type="button" class="btn btn-sm btn-success btn-chk-approve" data-idx="${B}" title="Simpan Penyelarasan ke Nama Resmi">
                                                        <i class="bi bi-check-lg"></i> Setujui
                                                    </button>
                                                    <button type="button" class="btn btn-sm btn-outline-primary btn-chk-addnew" data-idx="${B}" title="Tambahkan nama ini sebagai peserta baru di daftar">
                                                        <i class="bi bi-person-plus"></i> + Daftar
                                                    </button>
                                                    <button type="button" class="btn btn-sm btn-outline-secondary btn-chk-ignore" data-idx="${B}" title="Abaikan nama ini">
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
            `);let c="";n.length>0&&(c=`
                <div class="mb-3">
                    <button class="btn btn-sm btn-outline-info" type="button" data-bs-toggle="collapse" data-bs-target="#collapseAutoAligned">
                        <i class="bi bi-magic"></i> ${n.length} Nama Otomatis Diselaraskan (Lihat)
                    </button>
                    <div class="collapse mt-2" id="collapseAutoAligned">
                        <div class="card card-body py-2 px-3 bg-light small">
                            <div class="row g-2">
                                ${n.map(p=>`
                                    <div class="col-md-6">
                                        <span class="text-muted">${UTIL.escapeHtml(p.rawName)} (${UTIL.escapeHtml(p.rawClass||"-")})</span>
                                        <i class="bi bi-arrow-right mx-1 text-primary"></i>
                                        <strong class="text-success">${UTIL.escapeHtml(p.targetName)}</strong>
                                        <span class="badge bg-info-subtle text-info-emphasis ms-1">${p.confidence}%</span>
                                    </div>
                                `).join("")}
                            </div>
                        </div>
                    </div>
                </div>
            `),t.innerHTML=`
            <div class="card border-0 shadow-sm mb-3">
                <div class="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div>
                        <h5 class="mb-1 fw-bold"><i class="bi bi-card-checklist text-primary"></i> Ceklist Otomatis Peserta &amp; Mapel Ujian</h5>
                        <small class="text-muted">Lokasi Spreadsheet: <strong>${UTIL.escapeHtml(f)} / Ceklist_Ujian_Siswa</strong></small>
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
                        <div class="text-muted small">Sudah Ujian (\xE2\u2030\xA51 Mapel)</div>
                        <div class="fs-3 fw-bold text-success">${s}</div>
                    </div></div>
                </div>
                <div class="col-6 col-md-3">
                    <div class="card border-0 shadow-sm h-100"><div class="card-body">
                        <div class="text-muted small">Belum Ujian</div>
                        <div class="fs-3 fw-bold text-danger">${o}</div>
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
                <div class="card border-0 shadow-sm mb-4">
                    <div class="card-body py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                        <div class="d-flex flex-wrap align-items-center gap-2">
                            <span class="small fw-bold text-muted me-1"><i class="bi bi-calendar-event"></i> Belum per Hari:</span>
                            ${e.daySummaries.map(p=>`
                                <span class="badge ${p.pendingCount>0?"bg-warning-subtle text-dark border border-warning-subtle":"bg-success-subtle text-success border border-success-subtle"} px-2 py-1" title="Mapel: ${UTIL.escapeHtml((p.subjects||[]).join(", "))}">
                                    Hari ${p.dayIndex} (${UTIL.escapeHtml(p.shortDayDate)}): <strong>${p.pendingCount} belum</strong>
                                    ${p.subjects&&p.subjects.length?`<span class="fw-normal text-muted ms-1">[${UTIL.escapeHtml(p.subjects.slice(0,3).join(", "))}${p.subjects.length>3?", ...":""}]</span>`:""}
                                </span>
                            `).join("")}
                        </div>
                        <button type="button" id="btnResetChecklistDays" class="btn btn-xs btn-outline-secondary" title="Baca ulang Hari 1 & Hari 2 dari jadwal aktif terbaru">
                            <i class="bi bi-arrow-repeat"></i> Reset Hari Jadwal
                        </button>
                    </div>
                </div>
            `:""}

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
            ${c}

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
                            ${r.map(p=>`<option value="${UTIL.escapeHtml(p)}">${UTIL.escapeHtml(p)}</option>`).join("")}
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
        `;let h=1;const w=10;let l=!1;const k=()=>{if(!l)return;const p=document.getElementById("chkTableBody");if(!p)return;const B=(document.getElementById("chkSearchInput")?.value||"").trim().toLowerCase(),v=document.getElementById("chkClassFilter")?.value||"",A=document.getElementById("chkStatusFilter")?.value||"",M=d.filter(j=>!(v&&j.kelas!==v||A==="DONE"&&j.totalDone===0||A==="NOT_DONE"&&j.totalDone>0||B&&j.nama.toLowerCase().indexOf(B)===-1&&(j.nisn||"").toLowerCase().indexOf(B)===-1)),C=M.length,L=Math.max(1,Math.ceil(C/w));h>L&&(h=L);const P=(h-1)*w,N=M.slice(P,P+w),H=document.getElementById("chkPageInfo");H&&(H.textContent=C?`Menampilkan ${P+1}\xE2\u20AC\u201C${Math.min(P+w,C)} dari ${C} siswa (Halaman ${h}/${L})`:"0 siswa ditemukan");const U=document.getElementById("chkPagination");if(U)if(L<=1)U.innerHTML="";else{let j=`<button type="button" class="btn btn-outline-secondary" data-pg="${h-1}" ${h<=1?"disabled":""}>&laquo; Prev</button>`;const Q=Math.max(1,h-2),K=Math.min(L,Q+4);for(let D=Q;D<=K;D++)j+=`<button type="button" class="btn ${D===h?"btn-primary fw-bold":"btn-outline-secondary"}" data-pg="${D}">${D}</button>`;j+=`<button type="button" class="btn btn-outline-secondary" data-pg="${h+1}" ${h>=L?"disabled":""}>Next &raquo;</button>`,U.innerHTML=j,U.querySelectorAll("button[data-pg]").forEach(D=>{D.onclick=()=>{const G=parseInt(D.dataset.pg,10);!isNaN(G)&&G>=1&&G<=L&&(h=G,k())}})}if(!N.length){p.innerHTML='<tr><td colspan="9" class="text-center text-muted py-4">Tidak ada peserta yang cocok dengan filter.</td></tr>';return}p.innerHTML=N.map(j=>{const Q=(j.doneList||[]).map(V=>`<span class="badge bg-success-subtle text-success-emphasis border border-success-subtle me-1 mb-1">\xE2\u0153\u201C ${UTIL.escapeHtml(V.subjectName)} <span class="fw-normal">(${UTIL.escapeHtml(V.shortDayDate)})</span></span>`).join(""),K=(j.notDoneList||[]).map(V=>`<span class="badge bg-danger-subtle text-danger-emphasis border border-danger-subtle me-1 mb-1">\xE2\u0153\u2014 ${UTIL.escapeHtml(V)}</span>`).join(""),D=j.completionStatus||(j.totalDone===0?"Belum Mengerjakan":j.totalNotDone===0?"Lengkap":"Belum Lengkap"),G=D==="Lengkap"?"bg-success-subtle text-success border-success-subtle":D==="Belum Lengkap"?"bg-warning-subtle text-dark border-warning-subtle":"bg-danger-subtle text-danger border-danger-subtle",_=Number(j.day1PendingCount||0),R=Number(j.day2PendingCount||0),O=(j.day1PendingList||[]).join(", "),F=(j.day2PendingList||[]).join(", "),q=j.seniDone?`<span class="badge bg-success-subtle text-success border border-success-subtle">${UTIL.escapeHtml(j.seniLabel||"\xE2\u0153\u201C Sudah")}</span>`:'<span class="badge bg-danger-subtle text-danger border border-danger-subtle">\xE2\u0153\u2014 Belum</span>';return`
                    <tr>
                        <td class="text-center text-muted">${UTIL.escapeHtml(j.no)}</td>
                        <td>
                            <div class="fw-semibold">${UTIL.escapeHtml(j.nama)}</div>
                            ${j.nisn?`<div class="small text-muted">${UTIL.escapeHtml(j.nisn)}</div>`:""}
                        </td>
                        <td><span class="badge bg-light text-dark border">${UTIL.escapeHtml(j.kelas||"-")}</span></td>
                        <td><span class="badge border ${G}">${UTIL.escapeHtml(D)}</span></td>
                        <td class="text-center" title="${UTIL.escapeHtml(O||"Lengkap")}">
                            <span class="badge border ${_===0?"bg-success-subtle text-success border-success-subtle":"bg-warning-subtle text-dark border-warning-subtle"}">${_}</span>
                        </td>
                        <td class="text-center" title="${UTIL.escapeHtml(F||"Lengkap")}">
                            <span class="badge border ${R===0?"bg-success-subtle text-success border-success-subtle":"bg-warning-subtle text-dark border-warning-subtle"}">${R}</span>
                        </td>
                        <td class="text-center">${q}</td>
                        <td>${Q||'<span class="text-muted small fst-italic">Belum ada ujian yang dikerjakan</span>'}</td>
                        <td>${K||'<span class="badge bg-success-subtle text-success border border-success-subtle">Lengkap</span>'}</td>
                    </tr>
                `}).join("")},g=document.getElementById("btnToggleChecklistTable"),m=document.getElementById("chkTableBodyWrap"),I=document.getElementById("chkTableFiltersWrap");g&&m&&(g.onclick=()=>{l=!l,m.classList.toggle("d-none",!l),I&&I.classList.toggle("d-none",!l),g.innerHTML=l?'<i class="bi bi-eye-slash"></i> Sembunyikan Daftar':`<i class="bi bi-table"></i> Tampilkan Daftar (${d.length} Siswa)`,g.className=l?"btn btn-sm btn-outline-secondary fw-semibold":"btn btn-sm btn-primary fw-semibold",l&&k()});const x=document.getElementById("btnResetChecklistDays");x&&(x.onclick=()=>{UI.loading(!0),API.resetChecklistDays(p=>{UI.loading(!1),UI.toast(p&&p.message||"Hari jadwal diperbarui."),p&&p.success&&UI.renderStudentChecklistView_(p.data)})}),["chkSearchInput","chkClassFilter","chkStatusFilter"].forEach(p=>{const B=document.getElementById(p);B&&B.addEventListener(p==="chkSearchInput"?"input":"change",()=>{h=1,k()})}),document.getElementById("btnRefreshChecklist").onclick=()=>UI.loadStudentChecklist(!0);const T=document.getElementById("chkRosterFileInput");document.getElementById("btnImportRosterFile").onclick=()=>T.click(),T.onchange=()=>{const p=T.files&&T.files[0];if(!p)return;const B=(p.name.split(".").pop()||"").toLowerCase();if(B==="csv"||B==="tsv"||B==="txt"){const v=new FileReader;v.onload=A=>{const M=UI.parseRosterCsvOrTsv_(A.target.result);if(!M.length){UI.toast("Tidak ada data peserta yang terbaca dari file.");return}UI.loading(!0),API.saveStudentRoster(M,C=>{UI.loading(!1),UI.toast(C&&C.message||"Daftar peserta disimpan."),C&&C.success&&UI.renderStudentChecklistView_(C.data)})},v.readAsText(p)}else UI.loading(!0),UI.ensureSheetJsLoaded_(v=>{if(!v||!window.XLSX){UI.loading(!1),UI.toast("Gagal memuat pembaca Excel. Gunakan CSV atau Paste Daftar Nama.");return}const A=new FileReader;A.onload=M=>{try{const C=window.XLSX.read(new Uint8Array(M.target.result),{type:"array"}),L=C.Sheets[C.SheetNames[0]],P=window.XLSX.utils.sheet_to_json(L,{header:1,defval:""}),N=UI.parseRosterMatrix_(P);if(!N.length){UI.loading(!1),UI.toast("Tidak ada data peserta yang terbaca dari Excel.");return}API.saveStudentRoster(N,H=>{UI.loading(!1),UI.toast(H&&H.message||"Daftar peserta disimpan."),H&&H.success&&UI.renderStudentChecklistView_(H.data)})}catch(C){UI.loading(!1),UI.toast("Gagal membaca file Excel: "+C.message)}},A.readAsArrayBuffer(p)})};const E=document.getElementById("chkPasteAreaWrap");document.getElementById("btnPasteRoster").onclick=()=>E.classList.toggle("d-none"),document.getElementById("btnCancelPasteRoster").onclick=()=>E.classList.add("d-none"),document.getElementById("btnSavePastedRoster").onclick=()=>{const p=document.getElementById("chkPasteTextarea").value||"",B=UI.parseRosterCsvOrTsv_(p);if(!B.length){UI.toast("Tidak ada baris peserta yang terbaca.");return}UI.loading(!0),API.saveStudentRoster(B,v=>{UI.loading(!1),UI.toast(v&&v.message||"Daftar peserta disimpan."),v&&v.success&&UI.renderStudentChecklistView_(v.data)})},document.getElementById("btnSyncChecklistSheet").onclick=()=>{UI.loading(!0),API.syncChecklistSpreadsheet(p=>{UI.loading(!1),UI.toast(p&&p.message||"Sinkronisasi selesai."),p&&p.success&&UI.loadStudentChecklist()})},t.querySelectorAll(".btn-chk-approve").forEach(p=>{p.onclick=()=>{const B=parseInt(p.dataset.idx,10),v=i[B],A=t.querySelector(`.chk-target-select[data-idx="${B}"]`),M=A?A.value:"";if(!v||!M){UI.toast("Pilih nama resmi terlebih dahulu.");return}UI.loading(!0),API.resolveStudentNameAlias([{rawName:v.rawName,rawClass:v.rawClass,targetStudentKey:M,action:"MAP"}],C=>{UI.loading(!1),UI.toast(C&&C.message||"Penyelarasan disimpan."),C&&C.success&&UI.renderStudentChecklistView_(C.data)})}}),t.querySelectorAll(".btn-chk-addnew").forEach(p=>{p.onclick=()=>{const B=parseInt(p.dataset.idx,10),v=i[B];v&&(UI.loading(!0),API.resolveStudentNameAlias([{rawName:v.rawName,rawClass:v.rawClass,action:"ADD_NEW"}],A=>{UI.loading(!1),UI.toast(A&&A.message||"Peserta baru ditambahkan ke daftar."),A&&A.success&&UI.renderStudentChecklistView_(A.data)}))}}),t.querySelectorAll(".btn-chk-ignore").forEach(p=>{p.onclick=()=>{const B=parseInt(p.dataset.idx,10),v=i[B];v&&(UI.loading(!0),API.resolveStudentNameAlias([{rawName:v.rawName,rawClass:v.rawClass,action:"IGNORE"}],A=>{UI.loading(!1),UI.toast(A&&A.message||"Nama diabaikan."),A&&A.success&&UI.renderStudentChecklistView_(A.data)}))}});const $=document.getElementById("btnApproveAllGood");$&&($.onclick=()=>{const p=[];if(i.forEach(B=>{const v=B.candidates&&B.candidates[0];v&&v.score>=75&&p.push({rawName:B.rawName,rawClass:B.rawClass,targetStudentKey:v.key,action:"MAP"})}),!p.length){UI.toast("Tidak ada saran dengan kemiripan \xE2\u2030\xA575%.");return}UI.loading(!0),API.resolveStudentNameAlias(p,B=>{UI.loading(!1),UI.toast(B&&B.message||"Penyelarasan massal disimpan."),B&&B.success&&UI.renderStudentChecklistView_(B.data)})})},loadFormKopSettings(){UI.loading(!0),UI.setActiveMenu("menuFormKop"),API.getSettings(e=>{if(UI.loading(!1),!e.success){UI.toast(e.message);return}const t=e.data||{},a=String(t["Nama Sekolah"]||"PORTAL TEST").trim(),s=String(t.Logo||"").trim(),o=String(t["Kop Form Aktif"]||"YA").trim().toUpperCase()!=="TIDAK",i=String(t["Kop Form Judul"]||"").trim(),n=String(t["Kop Form Subjudul"]||"").trim(),d=String(t["Kop Form Gambar"]||"").trim(),y=String(t["Kop Form Template"]||"").trim();document.getElementById("pageTitle").textContent="Kop Google Form",document.getElementById("adminContent").innerHTML=`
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
                                        <input class="form-check-input" type="checkbox" role="switch" id="kop_aktif" ${o?"checked":""}>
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
                                        <textarea class="form-control" id="kop_subjudul" rows="3" placeholder="Contoh: Jl. Pendidikan No. 10 \xE2\u20AC\xA2 Penilaian Akhir Semester Genap 2025/2026">${UTIL.escapeHtml(n)}</textarea>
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
                </div>`;const u=document.getElementById("kop_gambar");u&&(u.placeholder="https://drive.google.com/file/d/...");const f=document.getElementById("kop_template");f&&(f.placeholder="https://docs.google.com/forms/d/.../edit");const S=()=>{const r=document.getElementById("kop_aktif").checked,b=document.getElementById("kop_judul").value.trim()||a,c=document.getElementById("kop_subjudul").value.trim(),h=document.getElementById("kop_gambar").value.trim(),w=UI.normalizeLogoUrl(h);document.getElementById("kopPreviewDisabledBadge").classList.toggle("d-none",r),document.getElementById("kopPreviewTitle").textContent=r?`${b} \xE2\u20AC\u201D [Nama Ujian]`:"PORTAL TEST - [Nama Ujian]",document.getElementById("kopPreviewSub").textContent=r?c:"";const l=document.getElementById("kopPreviewImgBox"),k=document.getElementById("kopPreviewImg");r&&w?(k.onerror=()=>l.classList.add("d-none"),k.onload=()=>l.classList.remove("d-none"),k.src=w,l.classList.remove("d-none")):(k.removeAttribute("src"),l.classList.add("d-none"))};["kop_aktif","kop_judul","kop_subjudul","kop_gambar"].forEach(r=>{const b=document.getElementById(r);b&&b.addEventListener("input",S),b&&r==="kop_aktif"&&b.addEventListener("change",S)}),document.getElementById("btnUseSchoolLogoKop").onclick=()=>{if(!s){UI.toast("URL Logo Sekolah belum diisi di menu Pengaturan.");return}document.getElementById("kop_gambar").value=s,S(),UI.toast("URL Logo Sekolah disalin ke Link Gambar Kop.")},document.getElementById("btnClearKopImage").onclick=()=>{document.getElementById("kop_gambar").value="";const r=document.getElementById("kop_file");r&&(r.value=""),S()},document.getElementById("btnUploadKopImage").onclick=()=>{const r=document.getElementById("kop_file"),b=r&&r.files&&r.files[0];if(!b){UI.toast("Pilih file gambar PNG/JPG/WEBP terlebih dahulu.");return}if(b.size>4*1024*1024){UI.toast("Ukuran gambar terlalu besar. Maksimal 4 MB.");return}const c=new FileReader;c.onload=()=>{UI.loading(!0),API.uploadKopImage({fileName:b.name,mimeType:b.type||"image/png",dataUrl:String(c.result||"")},h=>{UI.loading(!1),UI.toast(h.message),h.success&&h.data&&h.data.url&&(document.getElementById("kop_gambar").value=h.data.url,S())})},c.onerror=()=>UI.toast("Gagal membaca file gambar."),c.readAsDataURL(b)},document.getElementById("btnCreateKopTemplate").onclick=()=>{UI.loading(!0),API.createKopTemplate(r=>{UI.loading(!1),UI.toast(r.message),r.success&&r.data&&r.data.templateUrl&&(document.getElementById("kop_template").value=r.data.templateUrl)})},document.getElementById("btnOpenKopTemplate").onclick=()=>{const r=document.getElementById("kop_template").value.trim(),b=UTIL.safeHttpUrl(r);if(b==="#"){UI.toast("Belum ada link Template Google Form. Klik 'Buat Template Kop Atas' terlebih dahulu.");return}window.open(b,"_blank","noopener")},document.getElementById("btnClearKopTemplate").onclick=()=>{document.getElementById("kop_template").value=""},document.getElementById("btnSaveFormKop").onclick=()=>{const r={"Kop Form Aktif":document.getElementById("kop_aktif").checked?"YA":"TIDAK","Kop Form Judul":document.getElementById("kop_judul").value.trim(),"Kop Form Subjudul":document.getElementById("kop_subjudul").value.trim(),"Kop Form Gambar":document.getElementById("kop_gambar").value.trim(),"Kop Form Template":document.getElementById("kop_template").value.trim()};UI.loading(!0),API.saveFormKopSettings(r,b=>{UI.loading(!1),UI.toast(b.message)})},S()})}}),Object.assign(UI,{loadAIGenerator(){UI.setActiveMenu("menuAI"),document.getElementById("pageTitle").textContent="AI Generator",document.getElementById("adminContent").innerHTML=`
            <div class="ai-panel mb-4">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <span class="ai-badge mb-2 d-inline-block">\xE2\u0153\xA8 AI Powered by Gemini</span>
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
            <div id="aiResult2"></div>`,UI.populateAiTestDropdown("aiTestSelect2","aiTestId2","aiMateri2"),UI.bindMaterialRefAutocomplete({inputId:"aiMateri2",detailId:"aiDetailTeks2",testInputId:"aiTestId2",testSelectId:"aiTestSelect2",btnId:"btnSearchRefAi2",dropdownId:"aiMateriSuggestions2",isTeacher:!1});const e=s=>{const o=s==="PER_GURU",i=document.getElementById("btnAiQuickTerpusat"),n=document.getElementById("btnAiQuickPerGuru"),d=document.getElementById("aiModeStatusLabel");i&&(i.className="btn "+(o?"btn-outline-light":"btn-light fw-bold")),n&&(n.className="btn "+(o?"btn-light fw-bold":"btn-outline-light")),d&&(d.textContent=o?"Mode: API Key Masing-masing Guru":"Mode: API Key Terpusat (Admin)")};API.getSettings(s=>{s&&s.success&&s.data&&e(s.data["Mode API Key"]||"TERPUSAT")});const t=document.getElementById("btnAiQuickTerpusat"),a=document.getElementById("btnAiQuickPerGuru");t&&(t.onclick=()=>API.setApiKeyMode("TERPUSAT",s=>{UI.toast(s.message),s.success&&e("TERPUSAT")})),a&&(a.onclick=()=>API.setApiKeyMode("PER_GURU",s=>{UI.toast(s.message),s.success&&e("PER_GURU")})),document.getElementById("btnRunAI2").onclick=()=>{const s=document.getElementById("aiTestId2").value.trim(),o=document.getElementById("aiMateri2").value.trim(),i=document.getElementById("aiJumlah2").value,n=[];if(document.querySelectorAll(".chkAiLevel2:checked").forEach(b=>n.push(b.value)),n.length===0){UI.toast("Pilih minimal 1 level kesulitan dengan mencentang kotaknya.");return}const d=n.length===4?"Campuran":n.join(", "),y=document.getElementById("aiDetailTeks2").value.trim(),u=document.getElementById("aiAutoImage2")?document.getElementById("aiAutoImage2").checked:!0,f=[];if(document.querySelectorAll(".chkAiTipe2:checked").forEach(b=>f.push(b.value)),f.length===0){UI.toast("Pilih minimal 1 tipe soal dengan mencentang kotaknya.");return}if(!s||!o){UI.toast("ID Test dan Materi harus diisi.");return}const S=f.length===5?"Campuran / Variasi":f.join(", ");UI._testMateriHints=UI._testMateriHints||{},UI._testMateriHints[s]=o;const r=document.getElementById("aiResult2");r.innerHTML=`<div class="text-center py-4"><div class="spinner-border text-primary"></div><div class="mt-2 text-white">AI sedang membuat soal level ${UTIL.escapeHtml(d)} (${f.length} tipe terpilih)${u?" + gambar AI bila perlu":""}, mohon tunggu...</div></div>`,API.generateQuestionsAI(s,o,i,S,y,d,u,b=>{if(!b.success){r.innerHTML=`<div class="alert alert-danger"><i class="bi bi-exclamation-triangle-fill me-2"></i>${UTIL.escapeHtml(b.message)}</div>`;return}const c=l=>{const k=Number(b.data&&b.data.directImageCount||0)+(l||0),g=b.data&&b.data.imagesFolderUrl?`<a href="${UTIL.escapeHtml(UTIL.safeHttpUrl(b.data.imagesFolderUrl))}" target="_blank" rel="noopener" class="btn btn-outline-success btn-sm fw-semibold me-1"><i class="bi bi-images me-1"></i> Folder Gambar (${k})</a>`:"";r.innerHTML=`
                        <div class="alert alert-success d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                            <div><i class="bi bi-check-circle-fill me-2 fs-5"></i><strong>${Number(b.data.count||0)} Soal Berhasil Digenerate!</strong> ${k?`${k} gambar soal tersimpan di folder Gambar Soal.`:"Soal telah tersimpan dan siap direview."}</div>
                            <div class="d-flex flex-wrap gap-1">
                                ${g}
                                <button type="button" id="btnOpenReviewAfterAI" class="btn btn-warning btn-sm fw-bold text-dark">
                                    <i class="bi bi-eye-fill me-1"></i> Buka Review & Kelola Soal
                                </button>
                            </div>
                        </div>`;const m=document.getElementById("btnOpenReviewAfterAI");m&&(m.onclick=()=>UI.loadQuestionsReview(s,o)),UI.loadQuestionsReview(s,o)},h=b.data&&b.data.pendingImages||[],w=b.data&&b.data.remainingImageTasks||[];if(h.length||w.length){UTIL.processAllAiImages({pendingImages:h,remainingTasks:w,isTeacher:!1,onProgress:(l,k)=>{r.innerHTML=`<div class="text-center py-3 text-white"><div class="spinner-border spinner-border-sm me-2"></div>Membuat &amp; menyimpan gambar soal otomatis (${l}/${k}) ke folder Gambar Soal...</div>`},onDone:l=>c(l)});return}c(0)})}},loadGuide(){UI.setActiveMenu("menuGuide"),document.getElementById("pageTitle").textContent="Panduan & FAQ",document.getElementById("adminContent").innerHTML=`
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
            </div>`}});const EVENT={bind(){document.getElementById("btnLogin").addEventListener("click",()=>UI.loginPortal()),document.getElementById("btnLogoutPortal").addEventListener("click",()=>UI.logoutPortal());const e=(l,k)=>{const g=document.getElementById(l);g&&g.addEventListener("keydown",m=>{m.key==="Enter"&&(m.preventDefault(),k())})};e("txtPassword",()=>UI.loginPortal()),e("txtTeacherUser",()=>UI.loginTeacher()),e("txtTeacherPassword",()=>UI.loginTeacher()),e("txtAdminUser",()=>UI.loginAdmin()),e("txtAdminPassword",()=>UI.loginAdmin()),document.querySelectorAll(".toggle-pass-btn").forEach(l=>{l.addEventListener("click",function(){const k=document.getElementById(this.dataset.target);if(!k)return;const g=k.type==="password";k.type=g?"text":"password",this.innerHTML=g?'<i class="bi bi-eye-slash"></i>':'<i class="bi bi-eye"></i>'})}),document.getElementById("cmbClass").addEventListener("change",function(){UI.loadTodayExams(this.value)});const t=document.getElementById("btnRefreshPortalExams");t&&t.addEventListener("click",()=>UI.loadPortal(!0));const a=document.getElementById("cmbSubject");a&&a.addEventListener("change",()=>UI.filterPortalExamsBySubject()),document.getElementById("txtStudentName").addEventListener("input",function(){const l=this.value.trim();l?(sessionStorage.setItem("studentName",l),this.classList.remove("is-invalid")):sessionStorage.removeItem("studentName")}),document.getElementById("btnOpenAdmin").addEventListener("click",()=>UI.show("adminLoginPage")),document.getElementById("btnBackPortal").addEventListener("click",()=>{if(PORTAL_ACCESS.mode==="petugas"){UI.show("teacherLoginPage");return}UI.show("loginPage")}),document.getElementById("btnAdminLogin").addEventListener("click",()=>UI.loginAdmin()),document.getElementById("btnLogoutAdmin").addEventListener("click",()=>UI.logoutAdmin()),document.getElementById("btnOpenTeacher").addEventListener("click",()=>UI.show("teacherLoginPage")),document.getElementById("btnTeacherOpenAdmin").addEventListener("click",()=>UI.show("adminLoginPage")),document.getElementById("btnBackTeacher").addEventListener("click",()=>UI.show("loginPage")),document.getElementById("btnTeacherLogin").addEventListener("click",()=>UI.loginTeacher()),document.getElementById("btnLogoutTeacher").addEventListener("click",()=>UI.logoutTeacher()),document.getElementById("btnSave").addEventListener("click",()=>UI.saveForm()),document.getElementById("btnDelete").addEventListener("click",()=>UI.confirmDelete()),document.getElementById("menuDashboard").addEventListener("click",()=>UI.loadDashboard()),document.getElementById("menuMonitorSchedules")?.addEventListener("click",()=>UI.loadScheduleMonitor()),document.getElementById("menuMonitorQuestions")?.addEventListener("click",()=>UI.loadQuestionMonitor()),document.getElementById("menuClasses").addEventListener("click",()=>UI.loadClasses()),document.getElementById("menuSubjects").addEventListener("click",()=>UI.loadSubjects()),document.getElementById("menuTests").addEventListener("click",()=>UI.loadTests()),document.getElementById("menuSchedules").addEventListener("click",()=>UI.loadSchedules()),document.getElementById("menuTeachers").addEventListener("click",()=>UI.loadTeachers()),document.getElementById("menuViolations").addEventListener("click",()=>UI.loadViolations());const s=document.getElementById("menuScores");s&&s.addEventListener("click",()=>UI.loadScoreRecap());const o=document.getElementById("menuChecklist");o&&o.addEventListener("click",()=>UI.loadStudentChecklist()),document.getElementById("menuSettings").addEventListener("click",()=>UI.loadSettings());const i=document.getElementById("menuFormKop");i&&i.addEventListener("click",()=>UI.loadFormKopSettings()),document.getElementById("menuAI").addEventListener("click",()=>UI.loadAIGenerator()),document.getElementById("menuGuide").addEventListener("click",()=>UI.loadGuide()),UI.bindMaterialRefAutocomplete({inputId:"aiMateri",detailId:"aiDetailTeks",testInputId:"aiTestId",testSelectId:"aiTestSelect",btnId:"btnSearchRefAi1",dropdownId:"aiMateriSuggestions1",isTeacher:!1});const n=document.getElementById("btnRunAI");n&&(n.onclick=()=>{const l=document.getElementById("aiTestId").value.trim(),k=document.getElementById("aiMateri").value.trim(),g=document.getElementById("aiJumlah").value,m=[];if(document.querySelectorAll(".chkAiLevel:checked").forEach(B=>m.push(B.value)),m.length===0){UI.toast("Pilih minimal 1 level kesulitan dengan mencentang kotaknya.");return}const I=m.length===4?"Campuran":m.join(", "),x=document.getElementById("aiDetailTeks")?document.getElementById("aiDetailTeks").value.trim():"",T=document.getElementById("aiAutoImage")?document.getElementById("aiAutoImage").checked:!0,E=[];if(document.querySelectorAll(".chkAiTipe:checked").forEach(B=>E.push(B.value)),E.length===0){UI.toast("Pilih minimal 1 tipe soal dengan mencentang kotaknya.");return}if(!l||!k){UI.toast("ID Test dan Materi harus diisi.");return}const $=E.length===5?"Campuran / Variasi":E.join(", ");UI._testMateriHints=UI._testMateriHints||{},UI._testMateriHints[l]=k;const p=document.getElementById("aiResult");p.innerHTML=`<div class="text-center py-3"><div class="spinner-border text-primary spinner-border-sm"></div><div class="mt-1 small">Generating level ${UTIL.escapeHtml(I)} (${E.length} tipe)${T?" + gambar AI bila perlu":""}...</div></div>`,API.generateQuestionsAI(l,k,g,$,x,I,T,B=>{if(!B.success){p.innerHTML=`<div class="alert alert-danger py-2 small">${UTIL.escapeHtml(B.message)}</div>`;return}const v=()=>{const C=document.getElementById("aiModal");C&&bootstrap.Modal.getInstance(C)&&bootstrap.Modal.getInstance(C).hide(),UI.loadQuestionsReview(l,k)},A=B.data&&B.data.pendingImages||[],M=B.data&&B.data.remainingImageTasks||[];if(A.length||M.length){UTIL.processAllAiImages({pendingImages:A,remainingTasks:M,isTeacher:!1,onProgress:(C,L)=>{p.innerHTML=`<div class="text-center py-2 small text-primary"><div class="spinner-border spinner-border-sm me-1"></div>Membuat &amp; menyimpan gambar soal otomatis (${C}/${L}) ke folder Gambar Soal...</div>`},onDone:C=>{C>0&&UI.toast(`${C} gambar soal AI tersimpan otomatis di folder Gambar Soal.`),v()}});return}v()})});const d=document.getElementById("btnOpenExamExternal");d&&d.addEventListener("click",l=>{if(l.preventDefault(),!EXAM.currentExam||!EXAM.currentExam.externalUrl){UI.toast("Link form eksternal tidak tersedia.");return}const k=document.getElementById("examNewTabPasswordOverlay"),g=document.getElementById("inputNewTabPassword"),m=document.getElementById("newTabPasswordError"),I=document.getElementById("btnToggleNewTabPassword");g&&(g.value="",g.type="password"),I&&(I.innerHTML='<i class="bi bi-eye"></i>'),m&&(m.textContent="",m.classList.add("d-none")),k&&(k.classList.remove("d-none"),setTimeout(()=>{g&&g.focus()},60))});const y=document.getElementById("btnCancelNewTabPassword");y&&y.addEventListener("click",()=>{const l=document.getElementById("examNewTabPasswordOverlay");l&&l.classList.add("d-none")});const u=document.getElementById("btnToggleNewTabPassword");u&&u.addEventListener("click",()=>{const l=document.getElementById("inputNewTabPassword");l&&(l.type==="password"?(l.type="text",u.innerHTML='<i class="bi bi-eye-slash"></i>'):(l.type="password",u.innerHTML='<i class="bi bi-eye"></i>'))});const f=()=>{if(!EXAM.currentExam||!EXAM.currentExam.externalUrl)return;const l=document.getElementById("inputNewTabPassword"),k=document.getElementById("newTabPasswordError"),g=document.getElementById("btnConfirmNewTabPassword"),m=document.getElementById("examNewTabPasswordOverlay"),I=l?l.value.trim():"";if(!I){k&&(k.textContent="Sandi wajib diisi.",k.classList.remove("d-none")),l&&l.focus();return}k&&k.classList.add("d-none");const x=g?g.innerHTML:"";g&&(g.disabled=!0,g.innerHTML='<span class="spinner-border spinner-border-sm me-1"></span> Memverifikasi...'),API.verifyNewTabPassword(I,T=>{if(g&&(g.disabled=!1,g.innerHTML=x),!T||!T.success){k&&(k.textContent=T&&T.message||"Sandi Buka Tab Baru salah.",k.classList.remove("d-none")),l&&(l.select(),l.focus());return}m&&m.classList.add("d-none"),ANTI_CHEAT.allowExternalFallback(),window.open(EXAM.currentExam.externalUrl,"_blank","noopener")||UI.toast("Popup diblokir browser. Izinkan popup atau gunakan tombol Salin Link.")})},S=document.getElementById("btnConfirmNewTabPassword");S&&S.addEventListener("click",f);const r=document.getElementById("inputNewTabPassword");r&&r.addEventListener("keydown",l=>{l.key==="Enter"&&(l.preventDefault(),f())});const b=document.getElementById("btnCopyExamLink");b&&b.addEventListener("click",()=>{if(!EXAM.currentExam||!EXAM.currentExam.externalUrl){UI.toast("Link ujian belum tersedia.");return}UTIL.copyText(EXAM.currentExam.externalUrl,"Link ujian disalin! Tempelkan di Chrome/Safari jika tidak muncul di sini.")});const c=document.getElementById("btnSwitchNativeExam");c&&c.addEventListener("click",()=>{const l=document.getElementById("nativeExamContainer");l&&l.classList.contains("d-none")?EXAM.openNativeMode():EXAM.showIframeMode()});const h=document.getElementById("btnDismissExamBanner");h&&h.addEventListener("click",()=>{const l=document.getElementById("examFallbackBanner");l&&l.classList.add("d-none")});const w=document.getElementById("btnExitFromAntiCheat");w&&w.addEventListener("click",()=>EXAM.close()),document.getElementById("btnExitExam").addEventListener("click",()=>{const l=document.getElementById("examExitConfirmOverlay");l?l.classList.remove("d-none"):EXAM.close()}),document.getElementById("btnCancelExitExam").addEventListener("click",()=>{const l=document.getElementById("examExitConfirmOverlay");l&&l.classList.add("d-none")}),document.getElementById("btnConfirmExitExam").addEventListener("click",()=>EXAM.close()),document.getElementById("btnResumeExam").addEventListener("click",()=>ANTI_CHEAT.resume())}};Object.assign(UI,{applyDeviceLayout(){const e=navigator.userAgent||"",t=/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(e),a=(()=>{const d=r=>/^(1|true|yes|ya|mobile|hp)$/i.test(String(r||"").trim()),y=["mobile","hp","m"];try{const r=new URLSearchParams(window.location.search||"");if(y.some(b=>d(r.get(b))))return!0}catch{}const u=PORTAL_ACCESS.lastLocation||{},f=u.parameter||{},S=u.parameters||{};return y.some(r=>d(f[r])||(S[r]||[]).some(d))})(),s=Math.min(window.screen&&window.screen.width||window.innerWidth||0,window.screen&&window.screen.height||window.innerHeight||0),o=Math.min(window.innerWidth||1/0,window.outerWidth||1/0),i=(navigator.maxTouchPoints||0)>0&&(s<=900||o<=1024),n=a||t||s<=820||i;document.body&&document.body.classList.toggle("force-mobile-auth",n)},showInitialPage(){const e=PORTAL_ACCESS.mode,t=(sessionStorage.getItem("portalLogin")==="1"||localStorage.getItem("portalLogin")==="1")&&!!API.portalToken(),a=sessionStorage.getItem("adminLogin")==="1"&&!!sessionStorage.getItem("adminToken"),s=sessionStorage.getItem("teacherLogin")==="1"&&!!sessionStorage.getItem("teacherToken");if(e==="siswa"){if(t){UI.loadPortal();return}UI.show("loginPage");return}if(e==="admin"){if(a){UI.show("adminPage"),UI.loadDashboard();return}UI.show("adminLoginPage");return}if(e==="guru"){if(s){UI.show("teacherPage"),UI.loadTeacherAssignments();return}UI.show("teacherLoginPage");return}if(e==="petugas"){if(a){UI.show("adminPage"),UI.loadDashboard();return}if(s){UI.show("teacherPage"),UI.loadTeacherAssignments();return}UI.show("teacherLoginPage");return}if(t){UI.loadPortal();return}if(s){UI.show("teacherPage"),UI.loadTeacherAssignments();return}if(a){UI.show("adminPage"),UI.loadDashboard();return}UI.show("loginPage")},init(){UI.applyDeviceLayout(),EVENT.bind();let e=!0;try{const t=localStorage.getItem("PORTAL_SCHOOL_INFO_CACHE");if(t){const a=JSON.parse(t);UI.applySchoolInfo(a),a&&a._ts&&Date.now()-a._ts<3e5&&(e=!1)}}catch{}PORTAL_ACCESS.init(()=>{UI.applyDeviceLayout(),UI.showInitialPage()}),e&&API.getSchool(t=>{if(!t||!t.success)return;const a=Object.assign({_ts:Date.now()},t.data||{});try{localStorage.setItem("PORTAL_SCHOOL_INFO_CACHE",JSON.stringify(a))}catch{}UI.applySchoolInfo(a)})}}),window.addEventListener("resize",()=>UI.applyDeviceLayout()),window.addEventListener("orientationchange",()=>setTimeout(()=>UI.applyDeviceLayout(),120)),window.visualViewport&&window.visualViewport.addEventListener("resize",()=>UI.applyDeviceLayout()),document.addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target.closest(".ai-qty-preset");if(!t)return;const a=document.getElementById(t.dataset.target);a&&(a.value=t.dataset.val,a.dispatchEvent(new Event("input",{bubbles:!0})))}),document.addEventListener("DOMContentLoaded",()=>{UI.init()});
