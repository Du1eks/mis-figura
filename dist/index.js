import { t as e } from "./telo-a3dnSRzK.js";
// src/mozak.ts
var t = 4e3, n = {
	upisano: ["slavi", t],
	novUnos: ["jede", t],
	greska: ["ljut", t],
	klik: ["mase", t],
	sastojak: ["kuva", 2e3],
	gotovo: ["gotovo", t]
}, r = 4e3, i = 4e3;
function a({ misli: e } = {}) {
	let t = {
		unosi: !1,
		kuva: !1,
		cilj: !1,
		gladan: !1,
		noc: !1,
		lab: !1
	}, a = null, s = "", c, l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = !0, f = (e, t) => {
		let n = setTimeout(() => {
			u.delete(n), d && t();
		}, e);
		return u.add(n), n;
	};
	function p() {
		return a ? a.radnja : t.unosi ? "jede" : t.kuva ? "kuva" : t.cilj ? "slavi" : t.gladan ? "ljut" : t.noc ? "spava" : t.lab ? "mucka" : "miruje";
	}
	let m = "";
	function h() {
		let e = {
			radnja: p(),
			recenica: s
		}, t = JSON.stringify(e);
		if (t !== m) {
			m = t;
			for (let t of l) t(e);
		}
	}
	function g(e, t) {
		a && clearTimeout(a.tajmer), a = {
			radnja: e,
			tajmer: f(t, () => {
				a = null, h();
			})
		}, h();
	}
	function _(e) {
		s = e, clearTimeout(c), c = f(i, () => {
			s = "", h();
		}), h();
	}
	return {
		javi(i) {
			let [a, s] = n[i];
			if (g(a, s), !e) return;
			let c = new Promise((e) => f(r, () => e(null)));
			Promise.race([e({
				dogadjaj: i,
				stanje: { ...t }
			}), c]).then((e) => {
				e && d && (e.emocija && e.emocija in o && g(e.emocija, s), e.recenica && _(e.recenica));
			}).catch(() => {});
		},
		postavi(e) {
			Object.assign(t, e), h();
		},
		naIzlaz(e) {
			return l.add(e), e({
				radnja: p(),
				recenica: s
			}), () => {
				l.delete(e);
			};
		},
		unisti() {
			d = !1;
			for (let e of u) clearTimeout(e);
			u.clear(), l.clear();
		}
	};
}
var o = {
	miruje: !0,
	mase: !0,
	jede: !0,
	slavi: !0,
	ljut: !0,
	spava: !0,
	mucka: !0,
	kuva: !0,
	gotovo: !0
};
export { a as napraviMozak, e as napraviTelo };
