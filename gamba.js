/* GAMBA GAME STUDIOS açılışı. Oyundan bağımsızdır, başka oyunlarda da aynen kullanılır:
     <section id="acilis" style="position:fixed;inset:0;z-index:99;background:#FFB914"></section><script src="gamba.js"></script>
   Oyun açılmaya hazır olunca Gamba.hazir() der, perde kendisi açılır. Gamba.kapat() beklemeden kaldırır. Ekrana dokunan geçer.
   Harfler: Titan One (Rodrigo Fuenzalida, SIL Open Font License 1.1), çizim olarak gömülüdür, yazı tipi yüklenmez. */
(function () {
  const HARF = {
    'G': [614, 'M227 8Q193 8 164 1Q135 -6 104 -28Q72 -51 50 -88Q0 -172 0 -341Q0 -434 25 -505Q50 -576 88 -616Q126 -655 179 -680Q232 -705 278 -712Q324 -720 376 -720Q496 -720 545 -700Q594 -679 594 -621Q594 -575 577 -522Q560 -468 527 -468Q519 -468 459 -484Q399 -499 369 -499Q283 -499 283 -354Q283 -281 303 -246Q323 -210 353 -206V-296Q353 -321 404 -342Q455 -363 502 -363Q549 -363 570 -357Q592 -351 600 -340Q614 -322 614 -308V-31Q614 -18 562 -10Q509 -2 452 -2Q396 -2 381 -8Q366 -13 364 -38L357 -97H349Q342 -54 314 -23Q285 8 227 8Z'],
    'A': [718, 'M0 -48Q0 -72 89 -354Q178 -637 191 -680Q196 -693 272 -702Q347 -710 434 -710Q520 -710 529 -680Q718 -52 718 -42Q718 -32 706 -22Q678 0 595 0Q418 0 414 -42L407 -107H311L306 -51Q304 -22 276 -11Q247 0 173 0Q99 0 50 -14Q0 -27 0 -48ZM386 -297 371 -477H349L332 -297Z'],
    'M': [800, 'M154 0Q129 0 82 0Q34 0 17 -7Q0 -14 0 -29V-660Q0 -683 62 -696Q123 -710 193 -710Q263 -710 293 -692Q323 -674 328 -654L396 -390H405L469 -642Q476 -669 534 -690Q593 -710 663 -710Q733 -710 766 -699Q800 -688 800 -671V-29Q800 -16 743 -8Q686 0 604 0Q522 0 522 -29Q522 -108 539 -310H530L478 -49Q475 -34 454 -27Q432 -20 389 -20Q346 -20 336 -26Q327 -32 324 -49L270 -310H261Q279 -104 279 -29Q279 -3 154 0Z'],
    'B': [635, 'M303 0H84Q34 0 17 -7Q0 -14 0 -29V-672Q0 -720 289 -720Q455 -720 518 -688Q582 -655 600 -604Q610 -574 610 -534Q610 -456 584 -417Q557 -378 526 -373Q573 -363 604 -327Q635 -291 635 -205Q635 -105 574 -57Q521 -15 412 -4Q366 0 303 0ZM304 -436Q355 -436 355 -504Q355 -538 342 -554Q328 -571 311 -571H279V-436ZM279 -149H304Q355 -149 355 -217Q355 -251 342 -268Q328 -284 311 -284H279Z'],
    'E': [540, 'M507 0H83Q34 0 17 -7Q0 -14 0 -29V-662Q0 -688 24 -699Q47 -710 108 -710H510Q531 -710 531 -640Q531 -571 522 -534Q513 -498 498 -498Q433 -498 279 -511V-444Q427 -450 472 -450Q499 -450 499 -387Q499 -324 488 -292Q478 -259 460 -259L279 -263V-199Q453 -212 519 -212Q540 -212 540 -142Q540 -72 531 -36Q522 0 507 0Z'],
    'S': [604, 'M0 -69Q0 -125 16 -186Q32 -246 54 -246Q58 -246 137 -219Q216 -192 256 -192Q296 -192 308 -200Q320 -209 320 -225Q320 -241 298 -254Q276 -266 243 -276Q210 -285 172 -303Q133 -321 100 -343Q67 -365 45 -406Q23 -446 23 -498Q23 -720 288 -720Q387 -720 459 -708Q531 -695 560 -680Q590 -664 590 -649Q590 -597 566 -537Q541 -477 518 -477Q514 -477 492 -486Q426 -515 382 -515Q339 -515 324 -507Q308 -499 308 -482Q308 -466 330 -456Q352 -445 384 -436Q417 -428 456 -410Q494 -393 527 -370Q560 -346 582 -303Q604 -260 604 -203Q604 -143 573 -94Q554 -64 524 -42Q494 -20 440 -6Q387 9 302 9Q218 9 142 -5Q66 -19 33 -36Q0 -53 0 -69Z'],
    'T': [611, 'M166 -24V-454H27Q16 -454 8 -482Q0 -510 0 -566Q0 -621 12 -666Q24 -710 44 -710H585Q600 -710 606 -682Q611 -654 611 -601Q611 -548 600 -501Q589 -454 570 -454H445V-24Q445 -13 384 -6Q322 0 260 0Q199 0 182 -6Q166 -11 166 -24Z'],
    'U': [646, 'M0 -279V-646Q0 -671 56 -691Q113 -711 188 -711Q248 -711 266 -688Q279 -670 279 -657V-359Q279 -246 288 -210Q296 -173 324 -173Q352 -173 360 -208Q367 -244 367 -360V-646Q367 -671 424 -691Q480 -711 554 -711Q617 -711 634 -688Q646 -670 646 -657V-279Q646 -135 564 -64Q481 8 324 8Q168 8 84 -64Q0 -135 0 -279Z'],
    'D': [661, 'M319 0H83Q34 0 17 -7Q0 -14 0 -30V-661Q0 -687 22 -698Q44 -710 98 -710H323Q515 -710 588 -634Q661 -559 661 -360Q661 -161 585 -80Q509 0 319 0ZM311 -561Q287 -561 279 -557V-153L317 -149Q347 -149 362 -197Q378 -245 378 -363Q378 -481 362 -521Q346 -561 311 -561Z'],
    'I': [279, 'M0 -24V-646Q0 -668 58 -690Q116 -711 188 -711Q252 -711 272 -684Q279 -674 279 -664V-24Q279 -13 218 -6Q157 0 96 0Q34 0 17 -6Q0 -11 0 -24Z'],
    'O': [706, 'M353 9Q270 9 210 -6Q151 -22 101 -62Q0 -141 0 -365Q0 -459 28 -529Q55 -599 104 -640Q200 -720 353 -720Q432 -720 490 -706Q549 -692 601 -655Q706 -579 706 -365Q706 -173 611 -82Q516 9 353 9ZM320 -162Q332 -148 353 -148Q374 -148 386 -162Q398 -177 406 -224Q414 -272 414 -357Q414 -442 406 -488Q398 -534 386 -548Q374 -562 353 -562Q332 -562 320 -548Q308 -534 300 -488Q292 -442 292 -357Q292 -272 300 -224Q308 -177 320 -162Z'],
    '0': [666, 'M91 -59Q0 -136 0 -360Q0 -576 95 -653Q142 -691 198 -706Q254 -721 332 -721Q411 -721 468 -706Q524 -691 571 -653Q666 -576 666 -360Q666 -136 575 -59Q529 -20 472 -6Q416 9 333 9Q250 9 194 -6Q137 -20 91 -59ZM312 -161Q320 -148 334 -148Q347 -148 355 -162Q363 -175 368 -221Q373 -267 373 -352Q373 -437 368 -484Q363 -532 355 -548Q347 -563 334 -563Q320 -563 312 -548Q292 -514 292 -352Q292 -191 312 -161Z'],
    '1': [398, 'M119 -24V-456H17Q0 -456 0 -529Q0 -602 17 -661Q22 -680 123 -696Q224 -712 278 -712Q332 -712 350 -708Q368 -704 377 -698Q386 -693 391 -686Q398 -675 398 -665V-24Q398 -13 337 -6Q276 0 215 0Q154 0 136 -6Q119 -11 119 -24Z'],
    '2': [554, 'M69 -451Q41 -451 20 -517Q0 -583 0 -644Q0 -658 31 -676Q62 -693 125 -707Q188 -721 262 -721Q549 -721 549 -520Q549 -464 525 -415Q501 -366 472 -336Q443 -307 404 -282Q359 -254 318 -238H518Q524 -238 531 -232Q538 -227 546 -200Q554 -174 554 -134Q554 -95 549 -68Q544 -42 537 -30Q522 -3 510 -1L505 0H67Q4 0 4 -197Q4 -219 134 -318Q183 -354 224 -397Q265 -440 265 -467Q265 -497 220 -497Q175 -497 126 -474Q76 -451 69 -451Z'],
    '3': [549, 'M540 -534Q540 -433 460 -383Q471 -378 488 -359Q506 -340 518 -321Q549 -272 549 -205Q549 -95 470 -43Q391 9 253 9Q185 9 124 -2Q64 -14 32 -28Q0 -43 0 -55Q0 -110 12 -152Q24 -194 39 -212Q54 -229 68 -229Q72 -229 121 -211Q170 -193 218 -193Q265 -193 265 -223Q265 -264 164 -267Q124 -268 120 -269Q99 -276 99 -357Q99 -438 120 -446Q124 -448 164 -448Q265 -450 265 -489Q265 -519 222 -519Q178 -519 125 -498Q72 -477 67 -477Q44 -477 25 -544Q6 -611 6 -639Q6 -665 64 -692Q128 -721 252 -721Q540 -721 540 -534Z'],
    '4': [563, 'M284 -24V-147H34Q0 -147 0 -313Q0 -332 82 -476Q163 -620 194 -665Q206 -682 284 -697Q362 -712 436 -712Q563 -712 563 -665V-24Q563 -13 502 -6Q441 0 380 0Q319 0 302 -6Q284 -11 284 -24ZM301 -303 302 -521 232 -303Z'],
    '5': [551, 'M0 -67Q0 -132 18 -184Q36 -237 58 -237Q64 -237 122 -212Q180 -188 208 -188Q236 -188 252 -197Q267 -206 267 -221Q267 -276 64 -286Q29 -288 29 -500Q29 -712 62 -712H504Q530 -712 530 -632Q530 -584 520 -526Q511 -469 488 -469H208V-424Q401 -424 484 -362Q551 -311 551 -212Q551 -113 477 -52Q403 9 240 9Q134 9 67 -15Q0 -39 0 -67Z'],
    '6': [602, 'M584 -365Q602 -311 602 -255Q602 -199 598 -170Q593 -142 576 -107Q558 -72 528 -48Q499 -24 444 -8Q390 9 317 9Q160 9 80 -78Q0 -164 0 -358Q0 -551 75 -636Q150 -722 303 -722Q408 -722 486 -706Q563 -691 563 -670Q563 -644 544 -579Q524 -514 508 -514Q503 -514 478 -519Q410 -533 354 -533Q298 -533 282 -506Q266 -478 266 -425Q270 -430 279 -438Q288 -445 327 -458Q366 -471 416 -471Q465 -471 500 -456Q534 -442 554 -420Q573 -398 584 -365ZM301 -347Q272 -347 272 -240Q272 -132 301 -132Q332 -132 332 -240Q332 -347 301 -347Z'],
    '7': [519, 'M96 -24Q96 -45 231 -470H26Q12 -470 4 -518Q0 -541 0 -579Q0 -617 10 -664Q21 -712 44 -712H446Q495 -712 508 -690Q519 -673 519 -646Q519 -618 496 -513Q473 -408 436 -255Q400 -102 384 -24Q381 -13 318 -6Q254 0 192 0Q130 0 113 -6Q96 -11 96 -24Z'],
    '8': [599, 'M599 -224Q599 9 300 9Q0 9 0 -224Q0 -329 48 -382Q35 -397 24 -434Q13 -472 13 -509Q13 -624 86 -672Q159 -721 299 -721Q439 -721 512 -672Q586 -624 586 -509Q586 -472 575 -434Q564 -397 551 -382Q599 -329 599 -224ZM267 -217Q267 -167 275 -152Q283 -136 300 -136Q316 -136 324 -152Q331 -167 331 -217Q331 -267 324 -284Q316 -300 300 -300Q283 -300 275 -284Q267 -267 267 -217ZM300 -456Q331 -456 331 -516Q331 -575 300 -575Q267 -575 267 -516Q267 -456 300 -456Z'],
    '9': [602, 'M175 -252Q89 -252 44 -314Q0 -377 0 -479Q0 -565 56 -636Q86 -675 145 -698Q204 -722 285 -722Q444 -722 523 -640Q602 -558 602 -359Q602 -160 528 -76Q454 9 299 9Q191 9 115 -4Q39 -18 39 -39Q39 -64 58 -129Q78 -194 94 -194Q99 -194 124 -190Q197 -180 250 -180Q304 -180 320 -208Q336 -237 336 -284Q322 -273 274 -262Q227 -252 175 -252ZM301 -376Q330 -376 330 -478Q330 -581 301 -581Q270 -581 270 -478Q270 -376 301 -376Z'],
    '%': [915, 'M204 -26Q204 -28 206 -34L560 -660Q569 -676 576 -684Q584 -693 604 -702Q624 -710 654 -710Q716 -710 716 -683Q716 -678 714 -674L356 -44Q344 -23 323 -12Q302 0 253 0Q204 0 204 -26ZM194 -329Q150 -329 118 -337Q85 -345 57 -365Q0 -406 0 -524Q0 -639 60 -678Q111 -711 194 -711Q276 -711 329 -678Q389 -639 389 -524Q389 -405 332 -365Q280 -329 194 -329ZM194 -426Q202 -426 207 -432Q220 -446 220 -503Q220 -560 216 -582Q212 -603 207 -608Q202 -613 194 -613Q168 -613 168 -520Q168 -426 194 -426ZM720 10Q676 10 644 2Q611 -6 583 -26Q526 -67 526 -185Q526 -300 586 -338Q637 -372 720 -372Q802 -372 855 -338Q915 -300 915 -185Q915 -66 858 -26Q806 10 720 10ZM720 -87Q728 -87 733 -92Q746 -107 746 -164Q746 -221 742 -242Q738 -264 733 -269Q728 -274 720 -274Q694 -274 694 -180Q694 -87 720 -87Z'],
  };
  for (const k in HARF) HARF[k][1] = new Path2D(HARF[k][1]);
  const KIRMIZI = '#D81F3E', KOYU = '#8C1031', MAVI = '#1F5FE0', LACI = '#123A96', BUYUK = .71;   // BUYUK: büyük harfin boyu, yazı boyunun oranı
  const el = document.getElementById('acilis'), c = document.createElement('canvas'), x = c.getContext('2d'), az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  c.style.cssText = 'display:block;width:100%;height:100%'; el.style.cursor = 'pointer'; el.append(c);
  el.setAttribute('role', 'progressbar'); el.setAttribute('aria-label', 'Gamba Game Studios, oyun yükleniyor'); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 100);
  let tema = document.querySelector('meta[name=theme-color]'), eskiTema = tema?.content; if (!tema) { tema = document.createElement('meta'); tema.name = 'theme-color'; document.head.append(tema); } tema.content = '#FFB914';

  /* Zaman çizelgesi (saniye) */
  const ILK = .62, ARA = .33, SON = ILK + ARA * 4, TEPE = SON + .56, KUTU = TEPE + .06, ISIK = TEPE + .5, IN = TEPE + 1.15, YOL = IN + .56, DON = .6, PERDE = .55;
  const YUK = [[0, 0], [.5, .15], [.68, .16], [1.15, .42], [1.4, .44], [1.62, .47], [2.1, .76], [2.35, .78], [2.55, .86], [3, 1]];   // yükleme düzgün akmaz: hızlanır, takılır, toparlar
  const TAKIL = 2.55;   // oyun hazır değilse burada bekler
  const sm = u => (u = Math.max(0, Math.min(1, u)), u * u * (3 - 2 * u)), yay = (t, s = 7, f = 16) => t <= 0 ? 0 : 1 - Math.exp(-s * t) * Math.cos(f * t);
  const yukle = t => { for (let i = 1; i < YUK.length; i++) if (t < YUK[i][0]) { const [a, p] = YUK[i - 1], [b, q] = YUK[i]; return p + (q - p) * sm((t - a) / (b - a)); } return 1; };

  let G, dpr, ZE, harfler, top, faz = 'giris', t = 0, son = 0, hazir = false, atla = false, bitti = false, donus = 0, parca = [], vurulan = 0, sonP = 0, merkez;
  const tuval = (w, h) => { const k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); return k; };

  function yerles() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return false; dpr = Math.min(2.5, window.devicePixelRatio || 1); c.width = w * dpr; c.height = h * dpr;
    const ad = [...'GAMBA'], bos = 46, en = ad.reduce((s, k) => s + HARF[k][0], 0) + bos * 4, yatay = w > h, B = Math.min(w * (yatay ? .6 : .84) / (en / 1000), yatay ? h / 5.9 / BUYUK : 1e9, 620 / (en / 1000)), H = B * BUYUK, yer = yatay ? h / 2 - H * .42 : h * .45;   // yatayda topun tepesinden yüzde yazısına kadar her şey ortalanır
    let sx = w / 2 - en * B / 2000; harfler = ad.map((k, i) => { const g = HARF[k][0] * B / 1000, o = { x: sx + g / 2, y: yer + [0, .035, -.02, .035, 0][i] * H, a: [-.055, .035, 0, -.035, .055][i], s: harfResmi(k, B) }; sx += g + bos * B / 1000; return o; });
    const r = H * .3, m = harfler[2]; ZE = yer; const yolE = Math.min(w * .7, B * 2.7), yolY = Math.min(h - r * 3.4, yer + H * (yatay ? 1.75 : 2.55));
    const tepeY = m.y - H * 1.03 - r * .72;
    G = { w, h, B, H, r, zip: Math.min(H * 1.75, yer - r * 2.2), zipT: Math.min(H * 2.5, Math.max(H * 1.3, yer - r * 2.2)), zipU: Math.min(H * 1.1, Math.max(r, tepeY - r * 1.2)), tepe: { x: m.x, y: tepeY }, yol: { a: w / 2 - yolE / 2, b: w / 2 + yolE / 2, y: yolY, k: Math.max(9, H * .24) }, kutu: { y: yer + H * .62, h: H * .5 } };
    top = topResmi(r); return true;
  }
  /* Kalın kenarlı, altına doğru derinliği olan harf */
  function harfResmi(k, B) {
    const [en, yol] = HARF[k], o = B / 1000, kn = B * .085, der = B * .15, w = en * o + kn * 2 + 4, h = B * .76 + kn * 2 + der, K = tuval(w * dpr, h * dpr), g = K.getContext('2d');
    g.scale(dpr, dpr); g.translate(kn + 2, kn + B * .725); g.lineJoin = 'round'; g.lineWidth = kn * 2 / o;
    const bas = (dy, f, kenar) => { g.save(); g.translate(0, dy); g.scale(o, o); g.fillStyle = g.strokeStyle = f; if (kenar) g.stroke(yol); g.fill(yol); g.restore(); };
    for (let d = der; d > 0; d -= .75) bas(d, KOYU, 1); bas(0, KIRMIZI, 1);
    g.save(); g.scale(o, o); g.save(); g.clip(yol); const y = g.createLinearGradient(0, -720, 0, 0); y.addColorStop(0, '#FFFFFF'); y.addColorStop(.62, '#FFF6EC'); y.addColorStop(1, '#FFD9B8'); g.fillStyle = y; g.fillRect(0, -740, en, 760);
    g.strokeStyle = 'rgba(216,31,62,.2)'; g.lineWidth = 44; g.translate(0, -16); g.stroke(yol); g.restore(); g.restore();   // yüzün altında ince gölge: kabarık durur
    return { K, w, h, ox: w / 2, oy: kn + B * .725 };
  }
  /* Top: deseni döner, ışığı yerinde kalır */
  function topResmi(r) {
    const n = r * 2 + 4, yap = f => { const K = tuval(n * dpr, n * dpr), g = K.getContext('2d'); g.scale(dpr, dpr); g.translate(n / 2, n / 2); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); f(g); return K; };
    return { n, desen: yap(g => { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.fillStyle = ['#2E74F5', '#fff', '#2E74F5', '#FFC21F', '#2E74F5', '#fff'][i]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * .62, -r * .34, r * 1.3, 0); g.lineTo(r * 1.3, r * 1.2); g.lineTo(r * .65, r * 1.126); g.quadraticCurveTo(r * .6, r * .37, 0, 0); g.fill(); g.restore(); } }),
      isik: yap(g => { let y = g.createRadialGradient(-r * .35, -r * .45, r * .1, 0, 0, r * 1.05); y.addColorStop(0, 'rgba(255,255,255,.28)'); y.addColorStop(.45, 'rgba(255,255,255,0)'); y.addColorStop(.75, 'rgba(8,24,90,.22)'); y.addColorStop(1, 'rgba(8,20,80,.62)'); g.fillStyle = y; g.fillRect(-r, -r, n, n); g.save(); g.rotate(-.6); g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.ellipse(-r * .06, -r * .62, r * .32, r * .15, 0, 0, 7); g.fill(); g.restore(); y = g.createLinearGradient(0, r * .3, 0, r); y.addColorStop(0, 'rgba(255,190,60,0)'); y.addColorStop(1, 'rgba(255,190,60,.4)'); g.strokeStyle = y; g.lineWidth = r * .16; g.beginPath(); g.arc(0, 0, r * .9, .5, 2.6); g.stroke(); }) };
  }

  /* Topun yeri: iki nokta arasında yer çekimiyle uçar. yk: tepe noktası, başlangıçtan ne kadar yukarıda */
  function uc(a, b, u, yk) { const h2 = b.y - a.y, v = 2 * yk + 2 * Math.sqrt(yk * (yk + h2)), g = 2 * (v + h2); return { x: a.x + (b.x - a.x) * u, y: a.y - v * u + g * u * u / 2, vy: g * u - v, vx: b.x - a.x }; }
  function topYeri() {
    const H = G.H, zemin = i => ({ x: harfler[i].x, y: ZE - G.r }), T = G.tepe, A = { x: G.yol.a, y: G.yol.y }, B = { x: G.yol.b, y: G.yol.y };
    if (az) return { ...T, vx: 0, vy: 0, d: 0 };
    if (faz === 'giris') {
      if (t < ILK) { const u = t / ILK, b = zemin(0), y0 = -G.r * 2; return { x: b.x - G.w * .16 * (1 - u), y: y0 + (b.y - y0) * u * u, vx: G.w * .16, vy: 2 * (b.y - y0) * u, d: t * 7 }; }
      if (t < SON) { const i = Math.floor((t - ILK) / ARA), u = (t - ILK) / ARA - i; return { ...uc(zemin(i), zemin(i + 1), u, G.zip), d: t * 7 }; }
      if (t < TEPE) return { ...uc(zemin(4), T, (t - SON) / (TEPE - SON), G.zipT), d: t * 7 };
      if (t < IN) { let k = t - TEPE, d = TEPE * 7, y = 0; for (const [s, yk] of [[.3, .42], [.2, .16], [.13, .05]]) { if (k < s) { y = 4 * yk * H * (k / s) * (1 - k / s); break; } k -= s; } const bas = IN - t < .16 ? Math.sin((1 - (IN - t) / .16) * Math.PI) : 0, m = Math.max(0, 1 - mSpring()); return { ...T, y: T.y - y + m * H, vx: 0, vy: 0, d: d + (sm((t - TEPE) / .8)) * (Math.PI * 2 * Math.ceil(d / Math.PI / 2) - d), bas: bas * .2 }; }
      return { ...uc(T, A, Math.min(1, (t - IN) / (YOL - IN)), Math.min(H * .75, G.zipU)), d: -(t - IN) * 8 };
    }
    if (faz === 'yukle') { const X = A.x + (B.x - A.x) * sonP; return { x: X, y: A.y, vx: 0, vy: 0, d: -(YOL - IN) * 8 + (X - A.x) / G.r }; }
    const u = Math.min(1, donus / DON); return u < 1 ? { ...uc(B, T, u, B.y - T.y + G.zipU), d: u * Math.PI * -4 } : { ...T, y: T.y + Math.max(0, 1 - mSpring()) * H, vx: 0, vy: 0, d: 0 };
  }
  const cok = k => k <= 0 ? 0 : Math.exp(-6 * k) * Math.sin(20 * k) * .2, mSpring = () => 1 - (faz === 'donus' || faz === 'perde' ? cok(donus - DON) : cok(t - TEPE));   // top üstüne düşünce M çöker

  function sac(X, Y, n, g = 1) { if (az) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (.12 + .76 * Math.random()), v = G.H * (2.4 + 3.4 * Math.random()) * g; parca.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: G.H * (.035 + .055 * Math.random()), a: Math.random() * 6, d: (Math.random() - .5) * 14, o: 1, f: [KIRMIZI, MAVI, '#fff', '#17A673'][i % 4], k: i % 3 }); } }

  function ciz(dt) {
    const { w, h, H, B, r } = G; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, w, h);
    let y = x.createRadialGradient(w / 2, ZE - H * .4, H * .3, w / 2, ZE - H * .4, Math.hypot(w, h) * .62); y.addColorStop(0, '#FFDD4F'); y.addColorStop(.5, '#FFC21F'); y.addColorStop(1, '#FF9A0C'); x.fillStyle = y; x.fillRect(0, 0, w, h);
    const P = topYeri(), giris = faz === 'giris';
    // Yerdeki gölgeler
    const golge = (X, Y, e, o) => { x.save(); x.translate(X, Y); x.scale(1, .2); const q = x.createRadialGradient(0, 0, 0, 0, 0, e); q.addColorStop(0, `rgba(140,60,0,${o})`); q.addColorStop(1, 'rgba(140,60,0,0)'); x.fillStyle = q; x.fillRect(-e, -e, e * 2, e * 2); x.restore(); };
    harfler.forEach((o, i) => { const k = az ? 1 : giris ? Math.min(1, yay(t - ILK - ARA * i)) : 1; if (k > 0) golge(o.x, ZE + B * .19, o.s.w * .78, .4 * k); });
    if (giris && t < TEPE - .2) golge(P.x, ZE + 2, r * (1.7 + (ZE - P.y) / H * .35), Math.max(0, .5 - (ZE - P.y) / H * .16));
    // Harfler: top değince yerden fırlar
    harfler.forEach((o, i) => {
      let k = az || !giris ? 1 : yay(t - ILK - ARA * i); if (k <= .01) return; const c2 = giris ? cok(t - TEPE) : cok(donus - DON), pay = [.25, .5, 1, .5, .25][i]; k *= 1 - c2 * pay;
      x.save(); x.translate(o.x, o.y); x.rotate(o.a * Math.min(1.6, k)); x.scale(1 + (1 - k) * .42, k); x.drawImage(o.s.K, -o.s.ox, -o.s.oy, o.s.w, o.s.h); x.restore();
    });
    // Harflerin üstünden geçen ışık
    const is = (t - ISIK) / .75; if (giris && is > 0 && is < 1 && !az) { const e = H * .55, X = harfler[0].x - H * 1.4 + (harfler[4].x - harfler[0].x + H * 2.8) * is; parlat(X, e); }
    // GAME STUDIOS şeridi
    const kb = az ? 1 : giris ? yay(t - KUTU, 8, 15) : 1; if (kb > .01) serit(kb);
    yolCiz(giris ? az ? sm(t / .4) : sm((t - IN + .15) / .35) : faz === 'yukle' ? 1 : az ? 1 : 1 - sm(donus / .3));
    // Parçacıklar
    for (const q of parca) { q.vy += H * 15 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.d * dt; q.o -= dt * 1.25; if (q.o <= 0) continue; x.save(); x.globalAlpha = Math.min(1, q.o * 2); x.translate(q.x, q.y); x.rotate(q.a); x.fillStyle = q.f; x.beginPath(); if (q.k) x.arc(0, 0, q.r, 0, 7); else x.rect(-q.r, -q.r * .6, q.r * 2, q.r * 1.2); x.fill(); x.restore(); } parca = parca.filter(q => q.o > 0);
    // Top: hızlanınca uzar, değince yassılır
    const v = Math.hypot(P.vx, P.vy), uz = Math.min(.16, v / H * .016) - (P.bas || 0), a = P.bas ? Math.PI / 2 : Math.atan2(P.vy, P.vx || .001); x.save(); x.translate(P.x, P.y + (P.bas ? r * P.bas : 0)); x.rotate(a); x.scale(1 + uz, 1 - uz); x.rotate(-a);
    if (faz === 'yukle' || faz === 'donus' && donus < .05) { x.save(); x.translate(0, r * .16); x.fillStyle = 'rgba(110,30,0,.28)'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); }
    x.save(); x.rotate(P.d); x.drawImage(top.desen, -top.n / 2, -top.n / 2, top.n, top.n); x.restore(); x.drawImage(top.isik, -top.n / 2, -top.n / 2, top.n, top.n); x.restore(); merkez = P;
  }
  function parlat(X, e) {
    harfler.forEach((o, i) => { const g = HARF['GAMBA'[i]], q = B1(); x.save(); x.translate(o.x, o.y); x.rotate(o.a); x.scale(q, q); x.translate(-g[0] / 2, 0); x.clip(g[1]); const lx = (X - o.x) / q + g[0] / 2, l = e / q, y = x.createLinearGradient(lx - l, 0, lx + l, 0); y.addColorStop(0, 'rgba(255,205,60,0)'); y.addColorStop(.5, 'rgba(255,196,40,.85)'); y.addColorStop(1, 'rgba(255,205,60,0)'); x.fillStyle = y; x.transform(1, 0, -.35, 1, -120, 0); x.fillRect(-900, -800, 3000, 900); x.restore(); });
  }
  const B1 = () => G.B / 1000, yuvar = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  /* Yazı, harf çizimlerinden. kabar: her harfin sırayla büyümesi için */
  function yazi(s, X, Y, b, f, ara, kabar) { const o = b / 1000, en = [...s].reduce((t, k) => t + (k === ' ' ? 260 : HARF[k][0] + ara), -ara) * o; let sx = X - en / 2; x.fillStyle = f; [...s].forEach((k, i) => { if (k === ' ') { sx += 260 * o; return; } const g = HARF[k][0], z = kabar ? kabar(i) : 1; if (z > 0) { x.save(); x.translate(sx + g * o / 2, Y - b * BUYUK / 2); x.scale(o * z, o * z); x.translate(-g / 2, BUYUK * 500); x.fill(HARF[k][1]); x.restore(); } sx += (g + ara) * o; }); return en; }
  function serit(k) {
    const { H, w, kutu } = G, b = kutu.h * .74, en = H * 4.05, hh = kutu.h * 1.12; x.save(); x.translate(w / 2, kutu.y + hh / 2); x.scale(k, k); x.rotate(-.012);
    x.fillStyle = LACI; yuvar(-en / 2, -hh / 2 + H * .09, en, hh, hh / 2); x.fill(); x.fillStyle = MAVI; yuvar(-en / 2, -hh / 2, en, hh, hh / 2); x.fill(); x.save(); yuvar(-en / 2, -hh / 2, en, hh, hh / 2); x.clip(); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(-en / 2, -hh / 2, en, hh * .46); x.restore();
    yazi('GAME STUDIOS', 0, b * BUYUK / 2, b, '#fff', 58, az || faz !== 'giris' ? null : i => yay(t - KUTU - .12 - i * .028, 9, 17)); x.restore();
  }
  function yolCiz(o) {
    if (o <= 0) return; const { a, b, y, k } = G.yol, p = faz === 'giris' ? 0 : faz === 'yukle' ? sonP : 1, pay = k * .32; x.save(); x.globalAlpha = o;
    x.fillStyle = 'rgba(255,255,255,.5)'; yuvar(a - k, y - k / 2 - pay + 2, b - a + k * 2, k + pay * 2, k / 2 + pay); x.fill(); x.fillStyle = '#B4560A'; yuvar(a - k, y - k / 2 - pay, b - a + k * 2, k + pay * 2, k / 2 + pay); x.fill(); x.fillStyle = '#7E3405'; yuvar(a - k + pay, y - k / 2, b - a + (k - pay) * 2, k, k / 2); x.fill();
    if (p > 0 || faz === 'yukle') { const e = (b - a) * p + k; x.fillStyle = KIRMIZI; yuvar(a - k + pay, y - k / 2, e, k, k / 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.38)'; yuvar(a - k + pay * 2, y - k * .32, Math.max(k * .3, e - pay * 2), k * .24, k * .12); x.fill(); }
    yazi(Math.round(p * 100) + '%', G.w / 2, y + G.r * 1.55 + G.H * .3, G.H * .4, KOYU, 40); x.restore();
  }

  function kare(z) {
    if (bitti) return; const dt = Math.min(.05, son ? (z - son) / 1000 : 0); son = z; if ((!G || el.clientWidth !== G.w || el.clientHeight !== G.h) && !boyut()) return requestAnimationFrame(kare);   // telefon dönünce ölçü her karede yakalanır
    if (atla && hazir && faz !== 'perde') { faz = 'perde'; donus = Math.max(DON, donus); t = 0; }
    if (faz === 'giris') {
      t += dt; while (vurulan < 6 && t >= (vurulan < 5 ? ILK + ARA * vurulan : TEPE)) { if (vurulan < 5) sac(harfler[vurulan].x, ZE, 9); else { sac(G.tepe.x - G.H * .3, G.tepe.y + G.r, 10, 1.1); sac(G.tepe.x + G.H * .3, G.tepe.y + G.r, 10, 1.1); } vurulan++; }
      if (t >= (az ? .4 : YOL)) { faz = 'yukle'; t = 0; }
    } else if (faz === 'yukle') { t = Math.min(t + dt, hazir ? 9 : TAKIL); sonP = yukle(t); if (sonP >= 1 && t > 3.12) { faz = az ? 'perde' : 'donus'; t = 0; sac(G.yol.b, G.yol.y, 14, 1.2); } }
    else if (faz === 'donus') { const o = donus; donus += dt; if (o < DON && donus >= DON) { sac(G.tepe.x - G.H * .3, G.tepe.y + G.r, 12, 1.2); sac(G.tepe.x + G.H * .3, G.tepe.y + G.r, 12, 1.2); } if (donus > DON + .34) { faz = 'perde'; t = 0; } }
    else { t += dt; donus += dt; }
    if (faz === 'perde' && !el.dataset.ac) { el.dataset.ac = 1; el.style.background = 'none'; el.style.pointerEvents = 'none'; tema.content = eskiTema || ''; if (!eskiTema) tema.remove(); }
    el.setAttribute('aria-valuenow', faz === 'giris' ? 0 : Math.round(faz === 'yukle' ? sonP * 100 : 100));
    const eski = merkez; ciz(dt);
    if (faz === 'perde') {   // topun olduğu yerden yuvarlak bir pencere açılır, oyun görünür
      const u = Math.min(1, t / PERDE), m = atla && eski ? eski : merkez; if (atla && eski) merkez = eski;
      if (az) c.style.opacity = 1 - u; else { const R = Math.hypot(Math.max(m.x, G.w - m.x), Math.max(m.y, G.h - m.y)) * 1.04 * (u * u * (1.6 - .6 * u)); for (const [ek, f] of [[G.H * .5, MAVI], [G.H * .22, '#fff']]) { x.fillStyle = f; x.beginPath(); x.arc(m.x, m.y, R + ek * Math.min(1, u * 5), 0, 7); x.fill(); } x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(m.x, m.y, R, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; }
      if (u >= 1) return kapat();
    }
    requestAnimationFrame(kare);
  }
  function kapat() { if (bitti) return; bitti = true; el.hidden = true; el.style.display = 'none'; c.width = c.height = 0; if (tema.isConnected && !eskiTema) tema.remove(); }
  const boyut = () => { parca = []; merkez = null; return yerles(); };
  el.addEventListener('click', () => { atla = true; }); requestAnimationFrame(kare);
  window.Gamba = { hazir: () => { hazir = true; }, kapat };
})();
