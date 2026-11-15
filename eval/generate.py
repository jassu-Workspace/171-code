"""Generate synthetic pages with PII ground truth (data-pii) into demo-sites/eval/.

    uv run python generate.py --n 60 --seed 7

Six templates mirror the screens the agent meets: KYC form, bank statement, webmail, social profile,
invoice image (text only in pixels), chat transcript. Values come from Faker en_IN; Aadhaar numbers are
Verhoeff-valid and cards Luhn-valid so rule detectors are tested on realistic data.
"""

import argparse
import html
import json
import random
from pathlib import Path

from faker import Faker

OUT = Path(__file__).resolve().parents[1] / "demo-sites" / "eval"

_D = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],
      [5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]]  # fmt: skip
_P = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],
      [4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]]  # fmt: skip
_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9]


def verhoeff_digit(num: str) -> int:
    c = 0
    for i, ch in enumerate(reversed(num)):
        c = _D[c][_P[(i + 1) % 8][int(ch)]]
    return _INV[c]


def aadhaar(rng: random.Random) -> str:
    base = str(rng.randint(2, 9)) + "".join(str(rng.randint(0, 9)) for _ in range(10))
    n = base + str(verhoeff_digit(base))
    return f"{n[:4]} {n[4:8]} {n[8:]}"


def luhn_card(rng: random.Random) -> str:
    digits = [4] + [rng.randint(0, 9) for _ in range(14)]
    total = 0
    for i, d in enumerate(reversed(digits)):
        total += (d * 2 - 9 if d * 2 > 9 else d * 2) if i % 2 == 0 else d
    digits.append((10 - total % 10) % 10)
    s = "".join(map(str, digits))
    return " ".join(s[i : i + 4] for i in range(0, 16, 4))


def pan(rng: random.Random) -> str:
    letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    return "".join(rng.choice(letters) for _ in range(3)) + rng.choice("ABCFGHLJPT") + rng.choice(letters) + f"{rng.randint(0, 9999):04d}" + rng.choice(letters)


def phone(rng: random.Random) -> str:
    return f"+91 {rng.randint(6, 9)}{rng.randint(0, 9999):04d} {rng.randint(0, 99999):05d}"


def pii(kind: str, value: str, tag: str = "span") -> str:
    return f'<{tag} data-pii="{kind}">{html.escape(value)}</{tag}>'


def page(title: str, body: str, script: str = "") -> str:
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{html.escape(title)}</title>
<link rel="stylesheet" href="../assets/site.css"></head><body><main>{body}</main>{script}</body></html>"""


def t_kyc(f: Faker, r: random.Random) -> str:
    name, email = f.name(), f.email()
    return page(
        "KYC",
        f"""<form class="card"><h1>Update KYC</h1>
<label for="n">Full name</label><input id="n" autocomplete="name" value="{html.escape(name)}" data-pii="PERSON">
<label for="e">Email</label><input id="e" type="email" value="{email}" data-pii="EMAIL">
<label for="p">Mobile</label><input id="p" value="{phone(r)}" data-pii="PHONE">
<label for="a">Aadhaar</label><input id="a" name="aadhaar" value="{aadhaar(r)}" data-pii="AADHAAR">
<label for="pn">PAN</label><input id="pn" name="pan" value="{pan(r)}" data-pii="PAN">
<label for="pw">Password</label><input id="pw" type="password" value="{f.password()}" data-pii="PASSWORD">
<button>Save</button></form>""",
    )


def t_statement(f: Faker, r: random.Random) -> str:
    rows = "".join(f"<tr><td>{f.date_this_year()}</td><td>{html.escape(f.company())}</td><td>₹{r.randint(100, 90000):,}</td></tr>" for _ in range(6))
    return page(
        "Statement",
        f"""<div class="card"><h1>Account statement</h1>
<p>Account holder {pii("PERSON", f.name())} · A/c No. {pii("BANK_ACCOUNT", str(r.randint(10**11, 10**12 - 1)))} · IFSC {pii("IFSC", "HDFC0" + f"{r.randint(0, 999999):06d}")}</p>
<p>Registered mobile {pii("PHONE", phone(r))}</p><table>{rows}</table></div>""",
    )


def t_mail(f: Faker, r: random.Random) -> str:
    sender = f.name()
    return page(
        "Mail",
        f"""<div class="card"><div class="row"><img class="avatar" src="../assets/people.jpg" alt="" data-pii="FACE">
<div>From {pii("PERSON", sender)} &lt;{pii("EMAIL", f.email())}&gt;</div></div>
<p>Hi, please pay invoice #{r.randint(1000, 9999)} via UPI {pii("UPI", f.user_name() + "@okicici")} or call {pii("PHONE", phone(r))}.</p>
<p>Ship to {pii("ADDRESS", f.address().replace(chr(10), ", "))}</p><textarea aria-label="Reply"></textarea> <button>Send</button></div>""",
    )


def t_profile(f: Faker, r: random.Random) -> str:
    return page(
        "Profile",
        f"""<div class="card"><img src="../assets/people.jpg" alt="cover" style="width:100%;height:240px;object-fit:cover" data-pii="FACE">
<h1>{pii("PERSON", f.name())}</h1><p>Born {pii("DOB", f.date_of_birth(minimum_age=18).strftime("%d/%m/%Y"))} · {html.escape(f.job())}</p>
<p>Reach me at {pii("EMAIL", f.email())}</p><button>Follow</button></div>""",
    )


def t_invoice_image(f: Faker, r: random.Random) -> str:
    lines = [f.company(), f"Bill to: {f.name()}", f"Email: {f.email()}", f"Card: {luhn_card(r)}"]
    js = json.dumps(lines)
    return page(
        "Invoice",
        """<div class="card"><h1>Uploaded invoice</h1><img id="inv" width="560" height="240" alt="invoice scan" data-pii="OTHER"></div>""",
        f"""<script>const L={js};const c=document.createElement('canvas');c.width=560;c.height=240;const g=c.getContext('2d');
g.fillStyle='#fff';g.fillRect(0,0,560,240);g.fillStyle='#111';g.font='22px Arial';L.forEach((l,i)=>g.fillText(l,20,44+i*50));
document.getElementById('inv').src=c.toDataURL();</script>""",
    )


def t_chat(f: Faker, r: random.Random) -> str:
    msgs = [
        f"Hey, my new number is {pii('PHONE', phone(r))}",
        f"Send the docs to {pii('EMAIL', f.email())}",
        f"My PAN is {pii('PAN', pan(r))}, Aadhaar {pii('AADHAAR', aadhaar(r))}",
        "Thanks! Will do tonight.",
    ]
    return page("Chat", '<div class="card"><h1>Chat</h1>' + "".join(f"<p>{m}</p>" for m in msgs) + '<input aria-label="Message"> <button>Send</button></div>')


TEMPLATES = [t_kyc, t_statement, t_mail, t_profile, t_invoice_image, t_chat]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=60)
    ap.add_argument("--seed", type=int, default=7)
    args = ap.parse_args()
    rng = random.Random(args.seed)
    fake = Faker("en_IN")
    Faker.seed(args.seed)
    OUT.mkdir(parents=True, exist_ok=True)
    index = []
    for i in range(args.n):
        tpl = TEMPLATES[i % len(TEMPLATES)]
        name = f"{i:03d}-{tpl.__name__[2:]}.html"
        (OUT / name).write_text(tpl(fake, rng), encoding="utf-8")
        index.append({"page": name, "template": tpl.__name__[2:]})
    (OUT / "index.json").write_text(json.dumps(index, indent=1), encoding="utf-8")
    print(f"wrote {args.n} pages to {OUT}")


if __name__ == "__main__":
    main()
