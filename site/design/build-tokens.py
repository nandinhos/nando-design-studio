import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from tokens import *  # noqa: E402,F403
# Gera tokens.css a partir de tokens.py (fonte única). Rode: python3 site/design/build-tokens.py
L=[]; a=L.append
a("/*\n * Prova: tokens do site nando-design-studio.\n * Fonte única: gerado por build-tokens.py a partir de tokens.py. Não edite valores soltos no site.\n */\n")
a(":root {\n  color-scheme: light dark;\n")
for k,v in NEUTRAL.items(): a(f"  --neutral-{k}: {v};\n")
for k,v in RED.items(): a(f"  --red-{k}: {v};\n")
for k,v in CYAN.items(): a(f"  --cyan-{k}: {v};\n")
for k,v in EXHIBIT.items(): a(f"  --{k}: {v};\n")
a("\n")
for n,l,d,u in ROLES: a(f"  --{n}: {l};\n")
for n,l,d,u in SHADOW: a(f"  --{n}: {l};\n")
a("""
  --font-sans: "Instrument Sans", system-ui, sans-serif;
  --font-body: var(--font-sans);
  --font-display: var(--font-sans);
  --text-display: clamp(3.25rem, 6.5vw + 0.5rem, 7rem);
  --text-heading: clamp(2rem, 2.4vw + 1rem, 3rem);
  --text-body: 1.0625rem;
  --text-small: 0.875rem;
  --leading-display: 1.05;
  --leading-heading: 1.12;
  --leading-body: 1.6;
  --tracking-display: -0.035em;
  --tracking-heading: -0.025em;
  --width-display: 88%;
  --width-heading: 92%;
  --weight-regular: 400;
  --weight-medium: 500;
  --weight-label: 600;
  --weight-heading: 650;
  --weight-display: 700;
  --measure: 65ch;

""")
for n,v in SPACE: a(f"  --{n}: {int(v[:-2])/16:g}rem;\n")
a("  --section-y: clamp(4rem, 8vw, 6rem);\n  --container-prose: 65ch;\n  --container-content: 75rem;\n  --container-wide: 90rem;\n\n")
for n,v,u in RADIUS: a(f"  --{n}: {v};\n")
a("  --border-thin: 1px;\n  --border-thick: 2px;\n\n  --duration-fast: 120ms;\n  --duration-base: 200ms;\n  --duration-slow: 320ms;\n  --duration-draw: 900ms;\n  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);\n  --ease-draw: cubic-bezier(0.65, 0, 0.35, 1);\n}\n\n")
dark="".join(f"  --{n}: {d};\n" for n,l,d,u in ROLES)+"".join(f"  --{n}: {d};\n" for n,l,d,u in SHADOW)
a('[data-theme="dark"] {\n'+dark+"}\n\n")
a('@media (prefers-color-scheme: dark) {\n  :root:not([data-theme="light"]) {\n'+dark.replace("  --","    --")+"  }\n}\n\n")
a("@media (prefers-reduced-motion: reduce) {\n  :root { --duration-fast: 0ms; --duration-base: 0ms; --duration-slow: 0ms; --duration-draw: 0ms; }\n}\n")
open(os.path.join(HERE, 'tokens.css'), 'w').write(''.join(L))
