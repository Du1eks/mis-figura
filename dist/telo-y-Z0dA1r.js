// src/telo.ts
var e = {
	x: 30,
	y: 60,
	w: 500,
	h: 645
}, t = {
	miruje: {
		s: 1,
		x: 0,
		y: 0
	},
	mase: {
		s: 1,
		x: 0,
		y: 2
	},
	jede: {
		s: 1,
		x: 0,
		y: 2
	},
	ljut: {
		s: 1,
		x: 0,
		y: 2
	},
	slavi: {
		s: .862,
		x: 32.4,
		y: -5.8,
		bezStopala: !0
	},
	spava: {
		s: .845,
		x: 47,
		y: 20.2,
		bezStopala: !0
	},
	mucka: {
		s: .834,
		x: 60.7,
		y: 44,
		bezStopala: !0
	},
	kuva: {
		s: 1.039,
		x: 5,
		y: 5.1
	},
	gotovo: {
		s: 1.039,
		x: 5,
		y: 5.1
	}
}, n = "linear-gradient(to bottom, #000 calc(100% - 70px), transparent)";
function r(r, i, { klipovi: a = "/klipovi/", sirina: o } = {}) {
	Object.assign(r.style, {
		position: "relative",
		overflow: "hidden",
		aspectRatio: `${e.w} / ${e.h}`
	}), o && (r.style.width = `${o}px`);
	let s = {};
	for (let e of Object.keys(t)) {
		let i = document.createElement("video");
		Object.assign(i, {
			src: `${a}${e}.webm`,
			muted: !0,
			loop: !0,
			playsInline: !0,
			preload: e === "miruje" ? "auto" : "metadata"
		}), i.setAttribute("aria-hidden", "true"), Object.assign(i.style, {
			position: "absolute",
			left: "0",
			top: "0",
			width: "560px",
			height: "752px",
			transformOrigin: "0 0",
			opacity: "0"
		}), t[e].bezStopala && (i.style.maskImage = i.style.webkitMaskImage = n), r.append(i), s[e] = i;
	}
	let c = () => {
		let n = r.clientWidth / e.w;
		for (let r of Object.keys(s)) {
			let i = t[r];
			s[r].style.transform = `scale(${n}) translate(${i.x - e.x}px, ${i.y - e.y}px) scale(${i.s})`;
		}
	};
	c();
	let l = new ResizeObserver(c);
	l.observe(r), s.miruje.addEventListener("playing", () => {
		for (let e of Object.values(s)) e.preload = "auto";
	}, { once: !0 });
	let u = null, d = null, f = i.naIzlaz(({ radnja: e }) => {
		if (e === u) return;
		u = e;
		let t = s[e], n = () => {
			u === e && (t.style.opacity = "1", d && d !== t && (d.style.opacity = "0", d.pause()), d = t);
		};
		t.currentTime = 0, "requestVideoFrameCallback" in t ? t.requestVideoFrameCallback(n) : t.addEventListener("playing", n, { once: !0 }), t.play().catch(n);
	});
	return { unisti() {
		f(), l.disconnect();
		for (let e of Object.values(s)) e.pause(), e.remove();
	} };
}
export { r as t };
