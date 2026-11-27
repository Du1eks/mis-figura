import { t as e } from "./telo-DwjLPOlv.js";
import { useEffect as t, useRef as n } from "react";
import { jsx as r } from "react/jsx-runtime";
// src/react.tsx
function i({ mozak: i, sirina: a = 436, klipovi: o, className: s, onClick: c }) {
	let l = n(null);
	return t(() => {
		let t = e(l.current, i, {
			sirina: a,
			klipovi: o
		});
		return () => t.unisti();
	}, [
		i,
		a,
		o
	]), /* @__PURE__ */ r("div", {
		ref: l,
		className: s,
		onClick: c,
		role: c ? "button" : void 0,
		"aria-label": "Miš"
	});
}
export { i as MisFigura };
