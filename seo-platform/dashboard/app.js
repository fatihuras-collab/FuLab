const navItems = [...document.querySelectorAll(".nav-item")];
const overviewPage = document.getElementById("overviewPage");
const placeholderPage = document.getElementById("placeholderPage");
const crumb = document.getElementById("crumb");
const titles = {
  sites: ["Sitelerim", "Web sitelerini ekleyip SEO projelerini tek merkezden yöneteceğin alan."],
  technical: ["Teknik SEO", "Tarama, indekslenme, site hataları ve Core Web Vitals analizleri."],
  keywords: ["Anahtar Kelime Araştırması", "Arama hacmi, zorluk ve fırsat kelimelerini keşfet."],
  competitors: ["Rakip Analizi", "Rakip alan adlarını ve organik arama fırsatlarını karşılaştır."],
  backlinks: ["Backlink Yönetimi", "Bağlantı profilini, yönlendiren alan adlarını ve yeni fırsatları incele."],
  rankings: ["Sıralama Takibi", "Hedef kelimelerin arama sonuçlarındaki konumlarını izle."],
  visibility: ["AI Görünürlük", "Markanın yapay zekâ destekli arama deneyimlerindeki görünürlüğünü izle."],
  automation: ["Otomasyonlar", "SEO kontrollerini ve düzenli görevleri planla."],
  reports: ["Raporlar", "SEO performansını anlaşılır raporlara dönüştür."],
  settings: ["Ayarlar", "Hesap, bağlantılar ve platform tercihlerini yönet."]
};

function showPage(page) {
  const isOverview = page === "overview";
  overviewPage.hidden = !isOverview;
  placeholderPage.hidden = isOverview;
  navItems.forEach(item => item.classList.toggle("active", item.dataset.page === page));
  if (!isOverview) {
    const [title, description] = titles[page] || titles.sites;
    document.getElementById("placeholderTitle").textContent = title;
    document.getElementById("placeholderText").textContent = description;
    document.getElementById("crumb").textContent = title;
    crumb.textContent = title;
  } else {
    crumb.textContent = "Genel Bakış";
  }
  document.getElementById("sidebar").classList.remove("open");
}

navItems.forEach(item => item.addEventListener("click", event => {
  event.preventDefault();
  const page = item.dataset.page;
  history.replaceState(null, "", page === "overview" ? "#" : `#${page}`);
  showPage(page);
}));
document.getElementById("viewSites").addEventListener("click", () => {
  history.replaceState(null, "", "#sites");
  showPage("sites");
});

const modal = document.getElementById("siteModal");
const input = document.getElementById("siteUrl");
const message = document.getElementById("formMessage");
function openModal() { modal.hidden = false; message.textContent = ""; input.focus(); }
function closeModal() { modal.hidden = true; }
["addSiteButton", "addFirstSite"].forEach(id => document.getElementById(id).addEventListener("click", openModal));
["modalClose", "cancelModal"].forEach(id => document.getElementById(id).addEventListener("click", closeModal));
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.getElementById("siteForm").addEventListener("submit", event => {
  event.preventDefault();
  let parsed;
  try { parsed = new URL(input.value); } catch { message.textContent = "Geçerli bir web sitesi adresi gir."; return; }
  if (!["http:", "https:"].includes(parsed.protocol)) { message.textContent = "Adres http:// veya https:// ile başlamalı."; return; }
  message.textContent = "Adres alındı. Site kaydı ve motor bağlantısı henüz etkin değil; bir sonraki geliştirme adımında bu form gerçek kayıt işlemine bağlanacak.";
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});
document.querySelector(".notice-close").addEventListener("click", () => {
  document.querySelector(".notice").hidden = true;
});

const initialPage = location.hash.slice(1);
if (initialPage && initialPage !== "overview" && titles[initialPage]) showPage(initialPage);
