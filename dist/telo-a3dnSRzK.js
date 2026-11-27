// src/telo.ts
var e = {
	x: 30,
	y: 60,
	w: 500,
	h: 670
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
		stopala: {
			src: "stopala.png",
			x: 148,
			y: 616
		}
	},
	mucka: {
		s: .834,
		x: 60.7,
		y: 44,
		stopala: {
			src: "stopala-lab.png",
			x: 94,
			y: 641
		}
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
}, n = "linear-gradient(to bottom, #000 calc(100% - 70px), transparent)", r = {
	position: "absolute",
	left: "0",
	top: "0",
	transformOrigin: "0 0"
};
function i(i, a, { klipovi: o = "/klipovi/", sirina: s } = {}) {
	Object.assign(i.style, {
		position: "relative",
		overflow: "hidden",
		aspectRatio: `${e.w} / ${e.h}`
	}), s && (i.style.width = `${s}px`);
	let c = {}, l = {}, u = [];
	for (let e of Object.keys(t)) {
		let a = document.createElement("div");
		Object.assign(a.style, {
			position: "absolute",
			inset: "0",
			opacity: "0"
		});
		let s = t[e];
		if (s.stopala) {
			let e = document.createElement("img");
			Object.assign(e, {
				src: `${o}${s.stopala.src}`,
				alt: ""
			}), Object.assign(e.style, r), a.append(e), u.push([e, s.stopala]);
		}
		let d = document.createElement("video");
		Object.assign(d, {
			src: `${o}${e}.webm`,
			muted: !0,
			loop: !0,
			playsInline: !0,
			preload: e === "miruje" ? "auto" : "metadata"
		}), Object.assign(d.style, r, {
			width: "560px",
			height: "752px"
		}), s.bezStopala && (d.style.maskImage = d.style.webkitMaskImage = n), a.append(d), a.setAttribute("aria-hidden", "true"), i.append(a), c[e] = d, l[e] = a;
	}
	let d = () => {
		let n = i.clientWidth / e.w;
		for (let r of Object.keys(c)) {
			let i = t[r];
			c[r].style.transform = `scale(${n}) translate(${i.x - e.x}px, ${i.y - e.y}px) scale(${i.s})`;
		}
		for (let [t, r] of u) t.style.transform = `scale(${n}) translate(${r.x - e.x}px, ${r.y - e.y}px)`;
	};
	d();
	let f = new ResizeObserver(d);
	f.observe(i), c.miruje.addEventListener("playing", () => {
		for (let e of Object.values(c)) e.preload = "auto";
	}, { once: !0 });
	let p = null, m = null, h = a.naIzlaz(({ radnja: e }) => {
		if (e === p) return;
		p = e;
		let t = c[e], n = () => {
			p === e && (l[e].style.opacity = "1", m && m !== e && (l[m].style.opacity = "0", c[m].pause()), m = e);
		};
		t.currentTime = 0, "requestVideoFrameCallback" in t ? t.requestVideoFrameCallback(n) : t.addEventListener("playing", n, { once: !0 }), t.play().catch(n);
	});
	return { unisti() {
		h(), f.disconnect();
		for (let e of Object.values(c)) e.pause();
		for (let e of Object.values(l)) e.remove();
	} };
}
export { i as t };
