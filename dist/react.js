import { t as e } from "./telo-zhcnQaaE.js";
import { useEffect as t, useRef as n } from "react";
import { jsx as r } from "react/jsx-runtime";
// src/react.tsx
function i({ mozak: i, sirina: a, klipovi: o, miran: s, className: c, onClick: l }) {
	let u = n(null);
	return t(() => {
		let t = e(u.current, i, {
			sirina: a,
			klipovi: o,
			miran: s
		});
		return () => t.unisti();
	}, [
		i,
		a,
		o,
		s
	]), /* @__PURE__ */ r("div", {
		ref: u,
		className: c,
		onClick: l,
		role: l ? "button" : void 0,
		"aria-label": "Miš"
	});
}
export { i as MisFigura };
