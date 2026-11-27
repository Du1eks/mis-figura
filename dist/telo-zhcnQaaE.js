// src/telo.ts
var e = 752, t = {
	x: 30,
	y: 60,
	w: 500,
	h: 670
}, n = {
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
}, r = 70 / e, i = "attribute vec2 p; attribute vec2 t; varying vec2 v; void main() { v = t; gl_Position = vec4(p, 0.0, 1.0); }", a = "precision mediump float; varying vec2 v; uniform sampler2D k; uniform float dno;\nvoid main() {\n  vec3 c = texture2D(k, vec2(v.x, v.y * 0.5)).rgb;\n  float a = texture2D(k, vec2(v.x, 0.5 + v.y * 0.5)).r * (1.0 - smoothstep(1.0 - dno, 1.0, v.y));\n  gl_FragColor = vec4(c * a, a);\n}";
function o(e, r, { klipovi: i = "/klipovi/", sirina: a, miran: o = !1 } = {}) {
	Object.assign(e.style, {
		position: "relative",
		overflow: "hidden",
		aspectRatio: `${t.w} / ${t.h}`
	}), a && (e.style.width = `${a}px`);
	let c = {
		position: "absolute",
		left: "0",
		top: "0",
		width: "100%",
		height: "100%"
	}, l = {};
	for (let r of Object.keys(n)) {
		let a = n[r].stopala;
		if (!a) continue;
		let o = document.createElement("img");
		Object.assign(o, {
			src: `${i}${a.src}`,
			alt: ""
		}), Object.assign(o.style, {
			position: "absolute",
			display: "none",
			left: `${(a.x - t.x) / t.w * 100}%`,
			top: `${(a.y - t.y) / t.h * 100}%`
		}), o.onload = () => {
			o.style.width = `${o.naturalWidth / t.w * 100}%`;
		}, e.append(o), l[r] = o;
	}
	let u = document.createElement("canvas");
	Object.assign(u.style, c), u.setAttribute("aria-hidden", "true"), e.append(u);
	let d = {};
	for (let t of Object.keys(n)) {
		let n = document.createElement("video");
		Object.assign(n, {
			src: `${i}${t}.mp4`,
			muted: !0,
			loop: !0,
			playsInline: !0,
			preload: t === "miruje" ? "auto" : "metadata"
		}), n.setAttribute("aria-hidden", "true"), Object.assign(n.style, {
			position: "absolute",
			width: "1px",
			height: "1px",
			opacity: "0",
			pointerEvents: "none"
		}), e.append(n), d[t] = n;
	}
	d.miruje.addEventListener("playing", () => {
		for (let e of Object.values(d)) e.preload = "auto";
	}, { once: !0 });
	let f = u.getContext("webgl", {
		premultipliedAlpha: !0,
		alpha: !0
	}), p = f && s(f), m = null, h = null, g = 0, _ = () => {
		if (g = requestAnimationFrame(_), !p || !m) return;
		let t = d[m];
		if (t.readyState < 2) return;
		let r = Math.min(devicePixelRatio || 1, 2), i = Math.round(e.clientWidth * r), a = Math.round(e.clientHeight * r);
		(u.width !== i || u.height !== a) && (u.width = i, u.height = a), p(t, n[m]);
	};
	g = requestAnimationFrame(_);
	let v = r.naIzlaz(({ radnja: e }) => {
		if (e === h) return;
		h = e;
		let t = d[e], n = () => {
			if (h === e) {
				m && m !== e && d[m].pause();
				for (let [t, n] of Object.entries(l)) n.style.display = t === e ? "block" : "none";
				m = e, o && t.pause();
			}
		};
		t.currentTime = 0, "requestVideoFrameCallback" in t ? t.requestVideoFrameCallback(n) : t.addEventListener("playing", n, { once: !0 }), t.play().catch(n);
	});
	return { unisti() {
		v(), cancelAnimationFrame(g);
		for (let e of Object.values(d)) e.pause(), e.removeAttribute("src"), e.load(), e.remove();
		u.remove();
		for (let e of Object.values(l)) e.remove();
	} };
}
function s(n) {
	let o = (e, t) => {
		let r = n.createShader(e);
		return n.shaderSource(r, t), n.compileShader(r), r;
	}, s = n.createProgram();
	n.attachShader(s, o(n.VERTEX_SHADER, i)), n.attachShader(s, o(n.FRAGMENT_SHADER, a)), n.linkProgram(s), n.useProgram(s);
	let c = n.createBuffer(), l = n.createBuffer();
	n.bindBuffer(n.ARRAY_BUFFER, l), n.bufferData(n.ARRAY_BUFFER, new Float32Array([
		0,
		0,
		1,
		0,
		0,
		1,
		1,
		1
	]), n.STATIC_DRAW);
	let u = n.getAttribLocation(s, "t");
	n.enableVertexAttribArray(u), n.vertexAttribPointer(u, 2, n.FLOAT, !1, 0, 0);
	let d = n.getAttribLocation(s, "p");
	n.enableVertexAttribArray(d);
	let f = n.getUniformLocation(s, "dno");
	return n.bindTexture(n.TEXTURE_2D, n.createTexture()), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MIN_FILTER, n.LINEAR), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MAG_FILTER, n.LINEAR), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_S, n.CLAMP_TO_EDGE), n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_T, n.CLAMP_TO_EDGE), (i, a) => {
		let o = (e) => (e - t.x) / t.w * 2 - 1, s = (e) => 1 - (e - t.y) / t.h * 2, l = o(a.x), u = o(a.x + 560 * a.s), p = s(a.y), m = s(a.y + e * a.s);
		n.bindBuffer(n.ARRAY_BUFFER, c), n.bufferData(n.ARRAY_BUFFER, new Float32Array([
			l,
			p,
			u,
			p,
			l,
			m,
			u,
			m
		]), n.DYNAMIC_DRAW), n.vertexAttribPointer(d, 2, n.FLOAT, !1, 0, 0), n.uniform1f(f, a.bezStopala ? r : 0), n.texImage2D(n.TEXTURE_2D, 0, n.RGB, n.RGB, n.UNSIGNED_BYTE, i), n.viewport(0, 0, n.drawingBufferWidth, n.drawingBufferHeight), n.clearColor(0, 0, 0, 0), n.clear(n.COLOR_BUFFER_BIT), n.drawArrays(n.TRIANGLE_STRIP, 0, 4);
	};
}
export { o as t };
