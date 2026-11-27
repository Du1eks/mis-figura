// src/telo.ts
var e = {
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
		y: -5.8
	},
	spava: {
		s: .845,
		x: 47,
		y: 20.2
	},
	mucka: {
		s: .834,
		x: 60.7,
		y: 44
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
};
function t(t, n, { klipovi: r = "/klipovi/", sirina: i = 436 } = {}) {
	let a = i / 560;
	Object.assign(t.style, {
		position: "relative",
		overflow: "hidden",
		width: `${i}px`,
		height: `${630 * a}px`
	});
	let o = {};
	for (let n of Object.keys(e)) {
		let i = document.createElement("video");
		Object.assign(i, {
			src: `${r}${n}.webm`,
			muted: !0,
			loop: !0,
			playsInline: !0,
			preload: n === "miruje" ? "auto" : "metadata"
		}), i.setAttribute("aria-hidden", "true");
		let s = e[n];
		Object.assign(i.style, {
			position: "absolute",
			left: "0",
			top: "0",
			width: "560px",
			height: "752px",
			transformOrigin: "0 0",
			transform: `scale(${a}) translate(${s.x}px, ${s.y}px) scale(${s.s})`,
			opacity: "0"
		}), t.append(i), o[n] = i;
	}
	o.miruje.addEventListener("playing", () => {
		for (let e of Object.values(o)) e.preload = "auto";
	}, { once: !0 });
	let s = null, c = null, l = n.naIzlaz(({ radnja: e }) => {
		if (e === s) return;
		s = e;
		let t = o[e], n = () => {
			s === e && (t.style.opacity = "1", c && c !== t && (c.style.opacity = "0", c.pause()), c = t);
		};
		t.currentTime = 0, "requestVideoFrameCallback" in t ? t.requestVideoFrameCallback(n) : t.addEventListener("playing", n, { once: !0 }), t.play().catch(n);
	});
	return { unisti() {
		l();
		for (let e of Object.values(o)) e.pause(), e.remove();
	} };
}
export { t };
