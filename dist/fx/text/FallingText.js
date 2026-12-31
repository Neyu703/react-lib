import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
const GRAVITY = 1600;
/** Words drop out of the sentence, bounce on the floor and can be flicked around. */
export function FallingText({ text, trigger = "click", label = text, className }) {
    const ref = useRef(null);
    const [fallen, setFallen] = useState(false);
    const drop = () => {
        if (!reducedMotion())
            setFallen(true);
    };
    useEffect(() => {
        if (trigger !== "view")
            return undefined;
        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting))
                drop();
        });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [trigger]);
    useEffect(() => {
        if (!fallen)
            return undefined;
        const box = ref.current;
        const bodies = Array.from(box.querySelectorAll(".fx-falling-word"), (element) => ({
            element,
            x: 0,
            y: 0,
            vx: (Math.random() - 0.5) * 240,
            vy: -Math.random() * 200,
            angle: 0,
            spin: (Math.random() - 0.5) * 60,
        }));
        let pointer = { x: 0, y: 0 };
        const flick = (event) => {
            const moved = { x: event.clientX - pointer.x, y: event.clientY - pointer.y };
            pointer = { x: event.clientX, y: event.clientY };
            for (const body of bodies) {
                const rect = body.element.getBoundingClientRect();
                if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
                    body.vx = moved.x * 30;
                    body.vy = Math.min(-250, moved.y * 30);
                    body.spin = moved.x * 12;
                }
            }
        };
        box.addEventListener("pointermove", flick);
        let previous;
        let id = requestAnimationFrame(function step(now) {
            const delta = previous === undefined ? 0 : Math.min(0.033, (now - previous) / 1000);
            previous = now;
            for (const body of bodies) {
                const element = body.element;
                const floor = box.clientHeight - element.offsetTop - element.offsetHeight;
                const left = -element.offsetLeft;
                const right = box.clientWidth - element.offsetLeft - element.offsetWidth;
                body.vy += GRAVITY * delta;
                body.x += body.vx * delta;
                body.y += body.vy * delta;
                body.angle += body.spin * delta;
                if (body.y > floor) {
                    body.y = floor;
                    body.vy = Math.abs(body.vy) > 80 ? -body.vy * 0.45 : 0;
                    body.vx *= 0.86;
                    body.spin *= 0.6;
                    // a resting word settles the right way up
                    body.angle += (Math.round(body.angle / 360) * 360 - body.angle) * Math.min(1, delta * 8);
                }
                if (body.x < left || body.x > right) {
                    body.x = Math.min(right, Math.max(left, body.x));
                    body.vx *= -0.6;
                }
            }
            separate(box, bodies);
            for (const body of bodies) {
                body.element.style.transform = `translate(${body.x}px, ${body.y}px) rotate(${body.angle}deg)`;
            }
            id = requestAnimationFrame(step);
        });
        return () => {
            cancelAnimationFrame(id);
            box.removeEventListener("pointermove", flick);
        };
    }, [fallen]);
    return (_jsx("div", { ref: ref, className: classes("fx-falling", className), role: "button", tabIndex: 0, "aria-label": label, onClick: drop, onKeyDown: (event) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), drop()), onPointerEnter: trigger === "hover" ? drop : undefined, children: text.split(/\s+/).map((word, at) => (_jsx("span", { className: "fx-falling-word", children: word }, at))) }));
}
/** Keeps a word between the side walls and above the floor. */
function contain(box, { element, ...body }) {
    const left = -element.offsetLeft;
    const right = box.clientWidth - element.offsetLeft - element.offsetWidth;
    const floor = box.clientHeight - element.offsetTop - element.offsetHeight;
    return { x: Math.min(right, Math.max(left, body.x)), y: Math.min(floor, body.y) };
}
/** Words that overlap push each other apart along the shorter way, so they pile up instead of hiding one another. */
function separate(box, bodies) {
    for (let pass = 0; pass < 4; pass += 1) {
        for (const [at, a] of bodies.entries()) {
            for (const b of bodies.slice(at + 1)) {
                const dx = b.element.offsetLeft + b.x - a.element.offsetLeft - a.x;
                const dy = b.element.offsetTop + b.y - a.element.offsetTop - a.y;
                const across = (a.element.offsetWidth + b.element.offsetWidth) / 2 - Math.abs(dx);
                const down = (a.element.offsetHeight + b.element.offsetHeight) / 2 - Math.abs(dy);
                if (across <= 0 || down <= 0)
                    continue;
                if (down < across) {
                    // the upper one rests on the lower one
                    const upper = dy > 0 ? a : b;
                    upper.y -= down;
                    upper.vy = Math.min(upper.vy, 0);
                }
                else {
                    const push = (across / 2) * (dx < 0 ? -1 : 1);
                    a.x -= push;
                    b.x += push;
                }
            }
        }
        for (const body of bodies)
            Object.assign(body, contain(box, body));
    }
}
