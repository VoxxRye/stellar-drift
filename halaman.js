"use strict";
const cari = (s, r = document) => r.querySelector(s), semua = (s, r = document) => [...r.querySelectorAll(s)];
const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
let bahasa = "en", teks = TEKS.en;

// Bahasa: ?lang= di alamat, lalu pilihan terakhir, lalu bahasa browser. Simpanan browser bisa saja diblokir.
const ingat = kode => { try { return kode ? localStorage.setItem("bahasa", kode) : localStorage.getItem("bahasa"); } catch { return null; } };
for (const e of semua("[data-t]")) TEKS.en[e.dataset.t] ??= e.textContent;
for (const e of semua("[data-t-alt]")) TEKS.en[e.dataset.tAlt] = e.alt;
for (const e of semua("[data-t-label]")) TEKS.en[e.dataset.tLabel] = e.ariaLabel ?? e.getAttribute("aria-label");

function gantiBahasa(kode) {
	bahasa = kode;
	teks = TEKS[kode];
	const isi = kunci => teks[kunci] ?? TEKS.en[kunci];
	document.documentElement.lang = kode;
	for (const e of semua("[data-t]")) e.textContent = isi(e.dataset.t);
	for (const e of semua("[data-t-alt]")) e.alt = isi(e.dataset.tAlt);
	for (const e of semua("[data-t-label]")) e.setAttribute("aria-label", isi(e.dataset.tLabel));
	for (const e of semua("[data-bahasa]")) e.setAttribute("aria-pressed", e.dataset.bahasa === kode);
	for (const e of semua("a[href^='play/']")) if (!e.href.endsWith(".txt")) e.href = "play/?lang=" + kode;  // game yang baru pertama dibuka ikut memakai bahasa ini
	semua("#galeri img").forEach((e, i) => e.alt = teks.galeri[i][1]);
	latihan.tulis();
}

// Galeri dan trailer
const pigura = cari("#pigura"), tampil = cari(".tampil", pigura), kaki = cari(".kaki p", pigura);
let ke = 0;
function lihat(i) {
	ke = (i + teks.galeri.length) % teks.galeri.length;
	const [nama, tentang] = teks.galeri[ke], g = new Image(1920, 1080);
	g.src = `gambar/g_${nama}_besar.webp`;
	g.alt = tentang;
	kaki.textContent = tentang;
	tampil.replaceChildren(g);
}
for (const [i, [nama, tentang]] of TEKS.en.galeri.entries()) {
	const b = document.createElement("button"), g = new Image(960, 540);
	b.type = "button";
	g.loading = "lazy";
	g.src = `gambar/g_${nama}.webp`;
	g.alt = tentang;
	b.append(g);
	b.onclick = () => { pigura.className = ""; lihat(i); pigura.showModal(); };
	cari("#galeri").append(b);
}
cari("[data-buka=trailer]").onclick = () => {
	const v = document.createElement("video");
	Object.assign(v, { src: "klip.mp4", poster: "gambar/poster.webp", controls: true, playsInline: true, autoplay: true });
	kaki.textContent = teks.klip;
	tampil.replaceChildren(v);
	pigura.className = "film";
	pigura.showModal();
};
pigura.onclose = () => tampil.replaceChildren();  // videonya ikut berhenti
pigura.onclick = e => {
	const geser = e.target.closest("[data-geser]");
	if (geser) lihat(ke + +geser.dataset.geser);
	else if (e.target === pigura || e.target.closest("[data-tutup]")) pigura.close();
};
pigura.onkeydown = e => {
	const arah = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
	if (arah && pigura.className !== "film") lihat(ke + arah);
};

// Latihan menangkis: angka, bentuk kelopak, dan penilaiannya sama dengan scripts/ui/timing_ring.gd di tingkat Mudah.
const latihan = (() => {
	const kotak = cari("#latihan"), panggung = cari(".panggung", kotak), tombol = cari(".tombol", kotak), putusan = cari(".putusan", kotak), dentang = cari(".dentang", kotak);
	const c = cari("canvas", kotak).getContext("2d"), bingkai = Object.fromEntries(semua("img", kotak).map(e => [e.dataset.bingkai, e]));
	const LAJU = 105, AWAL = 1.15, SEMPURNA = .065 * 1.7, BAGUS = .16 * 1.7, KENA = -.12, SENTUH = .045, MEKAR = .45;
	const TEMPAT = { diam: [440, 418], angkat: [428, 412], kilau: [386, 408], ayun: [386, 408] };
	const TINTA = "18,19,43", campur = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)).join();
	const PUTIH = [252, 202, 181], KUNING = [255, 203, 61], GADING = [249, 239, 217], PUDAR = [139, 143, 170];
	const kelopak = new Path2D();
	for (let i = 0; i <= 32; i++) { const t = Math.PI * i / 16; kelopak.lineTo(Math.cos(t) * 26, Math.sin(t) * 13 * (1 - .2 * Math.cos(t))); }
	let keadaan = "siap", sisa = 0, hasil = "", lalu = 0, sejak = 0, jarak = 0, tempat = TEMPAT.diam, besar = 1;

	const pasang = nama => { for (const n in bingkai) bingkai[n].classList.toggle("tampak", n === nama); tempat = TEMPAT[nama] ?? tempat; };
	function kawung(celah, putar, tebal, warna, alfa, isi) {
		if (alfa <= 0) return;
		for (let k = 0; k < 4; k++) {
			const s = putar + Math.PI / 4 + k * Math.PI / 2;
			const x = Math.cos(s) * besar, y = Math.sin(s) * besar;
			c.setTransform(x, y, -y, x, tempat[0] + x * (31 + celah), tempat[1] + y * (31 + celah));
			if (isi) { c.fillStyle = isi; c.fill(kelopak); }
			for (const [w, l] of [[`rgba(${TINTA},${alfa * .85})`, tebal + 4], [`rgba(${warna},${alfa})`, tebal]]) { c.strokeStyle = w; c.lineWidth = l; c.stroke(kelopak); }
			c.lineWidth = tebal * .7; c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.stroke();
		}
	}
	function gambar() {
		c.setTransform(1, 0, 0, 1, 0, 0);
		c.clearRect(0, 0, 1280, 720);
		if (!hasil && sisa < AWAL + .5) {
			kawung(0, 0, 2, GADING.join(), .6);
			const tinggal = Math.max(0, sisa), dekat = 1 - tinggal / AWAL;
			if (dekat > 0) kawung(LAJU * tinggal, .9 * tinggal, 4.5, campur(PUTIH, KUNING, dekat ** 3), Math.min(1, dekat * 2.5), `rgba(${campur([18, 19, 43], KUNING, dekat ** 8)},${.48 * dekat})`);
		} else if (hasil && hasil !== "lambat" && sejak < MEKAR) {  // tepat: motifnya mekar. Terlalu cepat: kelopaknya berguguran.
			const k = sejak / MEKAR, [jauh, warna] = { sempurna: [60, KUNING], bagus: [16, GADING], cepat: [26, PUDAR] }[hasil];
			kawung(jarak + jauh * k, hasil === "cepat" ? .9 * k : 0, hasil === "sempurna" ? 4.5 : 3, warna.join(), 1 - k, hasil === "sempurna" && `rgba(${KUNING},${.6 * (1 - k)})`);
		}
	}
	function selesai() {
		keadaan = "selesai";
		const aman = hasil === "sempurna" || hasil === "bagus";
		const tamat = () => { pasang(aman ? "tahan" : "kena"); dentang.classList.toggle("tampak", aman); tulis(); };
		if (hasil === "sempurna" && !tenang) { pasang("tinta"); setTimeout(tamat, 110); } else tamat();
		if (!tenang) panggung.classList.add("guncang");
	}
	function langkah(kini) {
		const d = Math.min(.05, (kini - lalu) / 1000);
		lalu = kini;
		sisa -= d;
		sejak += d;
		if (keadaan === "jalan") {
			pasang(sisa > .92 ? "diam" : sisa > .3 ? "angkat" : sisa > .1 ? "kilau" : "ayun");
			if (sisa <= KENA) { hasil ||= "lambat"; selesai(); }
		}
		gambar();
		if (keadaan === "jalan" || sejak < MEKAR) requestAnimationFrame(langkah);
	}
	function tekan(sentuh) {
		if (keadaan !== "jalan") {
			if (keadaan === "selesai" && performance.now() - lalu < 500) return;  // ketukan ganda jangan langsung mengulang
			keadaan = "jalan"; hasil = ""; sejak = 9; sisa = AWAL + .5 + Math.random() * .8; lalu = performance.now();
			besar = Math.min(1.9, Math.max(1, 640 / panggung.clientWidth));  // di layar kecil kelopaknya diperbesar
			panggung.classList.remove("guncang");
			dentang.classList.remove("tampak");
			tulis();
			requestAnimationFrame(langkah);
		} else if (!hasil) {
			const meleset = sisa - (performance.now() - lalu) / 1000 + (sentuh ? SENTUH : 0);
			hasil = Math.abs(meleset) <= SEMPURNA ? "sempurna" : Math.abs(meleset) <= BAGUS ? "bagus" : "cepat";
			jarak = LAJU * Math.max(0, sisa);
			sejak = 0;
		}
	}
	function tulis() {
		cari("span", tombol).textContent = teks[{ siap: "coba", jalan: "tangkis", selesai: "lagi" }[keadaan]];
		const [judul, isi] = keadaan === "selesai" ? teks.hasil[hasil] : ["", ""];
		putusan.style.setProperty("--warna", hasil === "sempurna" ? "var(--kuning)" : hasil === "bagus" ? "var(--gading)" : "var(--merah)");
		cari("strong", putusan).textContent = judul;
		cari("span", putusan).textContent = isi;
	}
	// Dinilai saat ditekan, bukan saat dilepas. Klik tanpa penunjuk (pembaca layar) tetap diterima.
	let ditekan = 0;
	for (const e of [panggung, tombol]) {
		e.addEventListener("pointerdown", p => { if (p.button === 0) { ditekan = performance.now(); tekan(p.pointerType === "touch"); } });
		e.addEventListener("click", p => { if (p.detail === 0 && performance.now() - ditekan > 900) tekan(false); });
	}
	addEventListener("keydown", e => {
		if ((e.code === "Space" || e.code === "Enter") && !pigura.open && (keadaan === "jalan" || document.activeElement === tombol)) {
			e.preventDefault();
			ditekan = performance.now();
			if (!e.repeat) tekan(false);
		}
	});
	tombol.addEventListener("keyup", e => { if (e.code === "Space") e.preventDefault(); });  // Firefox mengeklik tombol saat spasi dilepas
	return { tulis };
})();

for (const e of semua("[data-bahasa]")) e.onclick = () => { ingat(e.dataset.bahasa); gantiBahasa(e.dataset.bahasa); };
const minta = [new URLSearchParams(location.search).get("lang"), ingat(), ...navigator.languages.map(b => b.slice(0, 2).toLowerCase())];
gantiBahasa(minta.find(b => Object.hasOwn(TEKS, b ?? "")) ?? "en");

// Pembuka: huruf logonya menghantam, lalu bintangnya terbang mengitari judul, seperti di menu utama gamenya.
const logo = cari(".logo");
Promise.race([Promise.allSettled(semua("image", logo).map(e => { const g = new Image(); g.src = e.getAttribute("href"); return g.decode(); })), new Promise(r => setTimeout(r, 2500))]).then(() => {
	logo.classList.add("muncul");
	if (tenang) return;
	logo.classList.add("terbang");
	for (const e of semua("animateMotion, animateTransform", logo)) e.beginElement();
});
