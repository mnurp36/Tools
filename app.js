/* NEXUS SYSTEM X — ULTIMATE 7.0
   Supabase anon/publishable key boleh di browser; JANGAN gunakan service_role key.
*/
const $ = (id) => document.getElementById(id);
const STORE = {config:"nexus_config_v1", messages:"nexus_messages_v1", notes:"nexus_notes_v1"};
let supabaseClient = null, currentUser = null, signUpMode = false;
let messages = JSON.parse(localStorage.getItem(STORE.messages) || "[]");
let notes = JSON.parse(localStorage.getItem(STORE.notes) || "[]");
let config = JSON.parse(localStorage.getItem(STORE.config) || '{"url":"","key":""}');

function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
function saveMessages(){localStorage.setItem(STORE.messages,JSON.stringify(messages))}
function saveNotes(){localStorage.setItem(STORE.notes,JSON.stringify(notes))}
function setStatus(){const online=navigator.onLine;$("connectionText").textContent=online?"Internet terdeteksi":"Mode offline aktif";$("aiStatus").textContent=online&&supabaseClient?"AI online siap jika Edge Function tersedia":"AI online belum siap — mode offline aktif";$("aiDot").style.background=online&&supabaseClient?"#35d6a2":"#e3a64b"}
function initSupabase(){
  if(config.url&&config.key&&window.supabase){try{supabaseClient=window.supabase.createClient(config.url,config.key);$("supabaseUrl").value=config.url;$("supabaseKey").value=config.key;setStatus();refreshSession()}catch(e){toast("Konfigurasi Supabase tidak valid")}}
}
async function refreshSession(){if(!supabaseClient)return;const {data}=await supabaseClient.auth.getSession();currentUser=data.session?.user||null;updateAccount()}
function updateAccount(){$("accountInfo").textContent=currentUser?"Masuk sebagai "+currentUser.email:"Belum masuk."; $("authButton").textContent=currentUser?"⇥ Akun: "+currentUser.email:"⇥ Masuk / Daftar"}
function switchView(name){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$(name+"View").classList.add("active");document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("pageTitle").textContent=name==="assistant"?"AI Assistant":name==="saved"?"Catatan tersimpan":"Pengaturan";$("sidebar").classList.remove("open")}
function addMessage(role,text,render=true){messages.push({role,text,at:new Date().toISOString()});saveMessages();if(render)renderMessages()}
function renderMessages(){const box=$("messages");box.innerHTML="";messages.forEach(m=>{const div=document.createElement("div");div.className="message "+(m.role==="user"?"user":"bot");const who=document.createElement("div");who.className="who";who.textContent=m.role==="user"?"KAMU":"NEXUS";const body=document.createElement("div");body.textContent=m.text;div.append(who,body);box.append(div)});box.scrollTop=box.scrollHeight;$("welcome").style.display=messages.length?"none":"block"}
function offlineAnswer(q){
 const s=q.toLowerCase();
 if(/halo|hai|hello|assalamualaikum/.test(s))return "Halo! Saya NEXUS SYSTEM X. Saya siap membantu. Saat ini saya menggunakan mode offline.";
 if(s.includes("html"))return "HTML adalah bahasa untuk menyusun struktur halaman web. Contoh:\n\n<h1>Halo dunia</h1>\n<p>Ini paragraf pertama saya.</p>\n\nSimpan kode itu dalam file index.html lalu buka dengan browser.";
 if(s.includes("css"))return "CSS digunakan untuk mengatur tampilan website, seperti warna, ukuran teks, jarak, dan tata letak. Contoh:\n\nh1 { color: blue; }";
 if(s.includes("javascript")||s.includes("js"))return "JavaScript membuat website menjadi interaktif. Contoh:\n\nalert('Halo!');\n\nKode ini menampilkan pesan saat dijalankan di browser.";
 if(s.includes("python"))return "Python adalah bahasa pemrograman yang mudah dibaca pemula. Contoh:\n\nprint('Halo dunia')\n\nDi Android, kamu bisa mencoba Python menggunakan aplikasi Python yang tepercaya.";
 if(s.includes("jadwal")||s.includes("belajar"))return "Contoh jadwal belajar 30 menit:\n1. 10 menit membaca materi.\n2. 15 menit mencoba kode.\n3. 5 menit mencatat hal yang dipelajari.\n\nMulai dari satu topik kecil dan istirahat jika lelah.";
 if(s.includes("ide")||s.includes("proyek"))return "Ide proyek pemula:\n1. Kalkulator sederhana.\n2. Daftar tugas.\n3. Aplikasi catatan.\n4. Kuis pilihan ganda.\n5. Website portofolio.\n\nPilih satu, lalu kembangkan sedikit demi sedikit.";
 return "Saya sedang dalam mode offline, jadi kemampuan jawaban saya terbatas. Coba tanyakan tentang HTML, CSS, JavaScript, Python, atau ide proyek. Untuk jawaban AI yang lebih luas, sambungkan internet dan siapkan Supabase Edge Function.";
}
async function askOnline(q){
 if(!supabaseClient||!currentUser||!navigator.onLine)return null;
 try{const {data,error}=await supabaseClient.functions.invoke("nexus-ai",{body:{message:q}});if(error)throw error;return data?.reply||null}catch(e){console.warn("AI online:",e);return null}
}
$("chatForm").addEventListener("submit",async e=>{e.preventDefault();const q=$("prompt").value.trim();if(!q)return;$("prompt").value="";addMessage("user",q);$("sendButton").disabled=true;$("sendButton").textContent="...";let answer=await askOnline(q);if(!answer)answer=offlineAnswer(q);addMessage("bot",answer);$("sendButton").disabled=false;$("sendButton").textContent="Kirim ↑"});
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>{$("prompt").value=b.textContent;$("chatForm").requestSubmit()}));
$("newChat").addEventListener("click",()=>{messages=[];saveMessages();renderMessages();switchView("assistant")});
document.querySelectorAll(".nav[data-view]").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("saveConfig").addEventListener("click",async()=>{config={url:$("supabaseUrl").value.trim().replace(/\/$/,""),key:$("supabaseKey").value.trim()};localStorage.setItem(STORE.config,JSON.stringify(config));supabaseClient=null;currentUser=null;initSupabase();toast("Konfigurasi disimpan di perangkat")});
$("authButton").addEventListener("click",()=>{if(!supabaseClient){toast("Isi konfigurasi Supabase terlebih dahulu");switchView("settings");return}$("authMessage").textContent="Gunakan email milikmu. Pendaftaran mungkin memerlukan verifikasi email.";$("authDialog").showModal()});
$("toggleAuth").addEventListener("click",()=>{signUpMode=!signUpMode;$("authTitle").textContent=signUpMode?"Daftar akun":"Masuk akun";$("authSubmit").textContent=signUpMode?"Daftar":"Masuk";$("toggleAuth").textContent=signUpMode?"Sudah punya akun? Masuk":"Belum punya akun? Daftar"});
$("authForm").addEventListener("submit",async e=>{e.preventDefault();if(!supabaseClient)return;const email=$("authEmail").value,password=$("authPassword").value;$("authMessage").textContent="Memproses...";const result=signUpMode?await supabaseClient.auth.signUp({email,password}):await supabaseClient.auth.signInWithPassword({email,password});if(result.error){$("authMessage").textContent=result.error.message;return}currentUser=result.data.user;updateAccount();$("authMessage").textContent=signUpMode?"Pendaftaran berhasil. Periksa email jika verifikasi diminta.":"Berhasil masuk.";if(!signUpMode)$("authDialog").close();toast("Status akun diperbarui")});
$("signOut").addEventListener("click",async()=>{if(supabaseClient)await supabaseClient.auth.signOut();currentUser=null;updateAccount();toast("Kamu sudah keluar")});
$("noteForm").addEventListener("submit",async e=>{e.preventDefault();const note={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title:$("noteTitle").value.trim(),body:$("noteBody").value.trim(),created_at:new Date().toISOString()};notes.unshift(note);saveNotes();$("noteForm").reset();renderNotes();if(supabaseClient&&currentUser){const {error}=await supabaseClient.from("nexus_notes").upsert({...note,user_id:currentUser.id});if(error)toast("Catatan tersimpan lokal; cloud gagal: "+error.message);else toast("Catatan tersimpan lokal + cloud")}else toast("Catatan tersimpan di perangkat")});
function renderNotes(){const box=$("notesList");box.innerHTML="";if(!notes.length){box.textContent="Belum ada catatan.";return}notes.forEach(n=>{const card=document.createElement("article");card.className="note-item";const h=document.createElement("h3");h.textContent=n.title;const p=document.createElement("p");p.textContent=n.body;const d=document.createElement("button");d.textContent="Hapus";d.addEventListener("click",async()=>{notes=notes.filter(x=>x.id!==n.id);saveNotes();renderNotes();if(supabaseClient&&currentUser)await supabaseClient.from("nexus_notes").delete().eq("id",n.id)});card.append(h,p,d);box.append(card)})}
$("clearLocal").addEventListener("click",()=>{if(!confirm("Hapus semua riwayat chat dan catatan lokal di perangkat ini?"))return;messages=[];notes=[];saveMessages();saveNotes();renderMessages();renderNotes();toast("Data lokal dihapus")});
window.addEventListener("online",setStatus);window.addEventListener("offline",setStatus);
initSupabase();renderMessages();renderNotes();setStatus();updateAccount();
