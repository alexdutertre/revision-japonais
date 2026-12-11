/* eslint-disable */
// Conjugaison : formes, registres, phrases d'exemple (porté de l'artefact « Conjugaison japonaise »).
import {V} from './verbes';

export const SP: any = {
  食べる: { h: [["召し上がる", "めしあがる", "gる"]], u: [["いただく", "いただく", "gく"]] },
  飲む: { h: [["召し上がる", "めしあがる", "gる"]], u: [["いただく", "いただく", "gく"]] },
  言う: {
    h: [["おっしゃる", "おっしゃる", "aru"]],
    u: [
      ["申す", "もうす", "gす"],
      ["申し上げる", "もうしあげる", "v1"],
    ],
  },
  見る: { h: [["ご覧になる", "ごらんになる", "gる"]], u: [["拝見する", "はいけんする", "suru"]] },
  行く: {
    h: [["いらっしゃる", "いらっしゃる", "aru"]],
    u: [
      ["参る", "まいる", "gる"],
      ["伺う", "うかがう", "gう"],
    ],
  },
  来る: {
    h: [
      ["いらっしゃる", "いらっしゃる", "aru"],
      ["お越しになる", "おこしになる", "gる"],
    ],
    u: [["参る", "まいる", "gる"]],
  },
  いる: { h: [["いらっしゃる", "いらっしゃる", "aru"]], u: [["おる", "おる", "gる"]] },
  する: { h: [["なさる", "なさる", "aru"]], u: [["いたす", "いたす", "gす"]] },
  知る: {
    u: [
      ["存じる", "ぞんじる", "v1"],
      ["存じ上げる", "ぞんじあげる", "v1"],
    ],
  },
  思う: { u: [["存じる", "ぞんじる", "v1"]] },
  あげる: { u: [["差し上げる", "さしあげる", "v1"]] },
  もらう: {
    u: [
      ["いただく", "いただく", "gく"],
      ["頂戴する", "ちょうだいする", "suru"],
    ],
  },
  くれる: { h: [["くださる", "くださる", "aru"]] },
  聞く: {
    u: [
      ["伺う", "うかがう", "gう"],
      ["承る", "うけたまわる", "gる"],
    ],
  },
  会う: { u: [["お目にかかる", "おめにかかる", "gる"]] },
  着る: { h: [["お召しになる", "おめしになる", "gる"]] },
  寝る: { h: [["お休みになる", "おやすみになる", "gる"]] },
  死ぬ: { h: [["お亡くなりになる", "おなくなりになる", "gる"]] },
  訪ねる: { u: [["伺う", "うかがう", "gう"]] },
  分かる: {
    u: [
      ["かしこまる", "かしこまる", "gる"],
      ["承知する", "しょうちする", "suru"],
    ],
  },
  借りる: { u: [["拝借する", "はいしゃくする", "suru"]] },
  読む: { u: [["拝読する", "はいどくする", "suru"]] },
  ある: { u: [["ござる", "ござる", "aru"]] },
};
export const SUF: any[] = [
  ["出す", "だす", "se mettre soudainement à ; faire sortir"],
  ["込む", "こむ", "entrer dedans ; faire à fond"],
  ["上げる", "あげる", "faire monter ; achever complètement"],
  ["上がる", "あがる", "monter ; être achevé"],
  ["続ける", "つづける", "continuer à"],
  ["始める", "はじめる", "commencer à"],
  ["終わる", "おわる", "finir de"],
  ["過ぎる", "すぎる", "trop ; dépasser"],
  ["過ごす", "すごす", "laisser passer, dépasser"],
  ["直す", "なおす", "refaire, corriger"],
  ["合う", "あう", "réciproque, ensemble"],
  ["替える", "かえる", "remplacer, changer"],
  ["換える", "かえる", "remplacer, changer"],
  ["切る", "きる", "complètement, jusqu’au bout"],
  ["付く", "つく", "s’attacher ; atteindre"],
  ["付ける", "つける", "attacher ; habituer"],
  ["返す", "かえす", "en retour, de nouveau"],
  ["回す", "まわす", "dans tous les sens"],
  ["回る", "まわる", "partout, autour"],
  ["落とす", "おとす", "laisser tomber, omettre"],
  ["抜く", "ぬく", "jusqu’au bout"],
  ["通す", "とおす", "de bout en bout"],
  ["忘れる", "わすれる", "oublier de"],
  ["遅れる", "おくれる", "être en retard pour"],
  ["かける", "かける", "commencer à, à moitié"],
  ["残す", "のこす", "laisser, ne pas finir"],
  ["取る", "とる", "saisir, prendre"],
  ["出る", "でる", "sortir"],
  ["入れる", "いれる", "mettre dedans ; accepter"],
  ["止める", "とめる", "arrêter"],
  ["越す", "こす", "dépasser"],
  ["下ろす", "おろす", "vers le bas"],
  ["見送る", "みおくる", "raccompagner du regard"],
];
export const sufOf = (v: any) => SUF.find((x) => v[0].length > x[0].length && v[0].endsWith(x[0]) && v[1].endsWith(x[1]));
let _ks: any;
export const KS = () => _ks || (_ks = new Set(V.map((x) => x[0])));
export const grp = (v: any) => (v[2] == "v1" ? 2 : ["suru", "vss", "kuru"].includes(v[2]) ? 3 : 1);
export const OS = ["電話", "約束", "掃除", "洗濯", "料理", "散歩"];
export const esc = (s: any) => String(s).replace(/[&<>]/g, (c: string) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" } as any)[c]);
export const nz = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const R: any = {
  う: "わいえお",
  く: "かきけこ",
  ぐ: "がぎげご",
  す: "さしせそ",
  つ: "たちてと",
  ぬ: "なにねの",
  ぶ: "ばびべぼ",
  む: "まみめも",
  る: "らりれろ",
};
export const TT: any = {
  う: ["って", "った"],
  つ: ["って", "った"],
  る: ["って", "った"],
  む: ["んで", "んだ"],
  ぶ: ["んで", "んだ"],
  ぬ: ["んで", "んだ"],
  く: ["いて", "いた"],
  ぐ: ["いで", "いだ"],
  す: ["して", "した"],
};
export function S(w: any, t: any) {
  let b, r;
  if (t == "v1") {
    b = w.slice(0, -1);
    return {
      a: b,
      i: b,
      e: b + "れ",
      o: b + "よう",
      te: b + "て",
      ta: b + "た",
      pot: b + "られる",
      pas: b + "られる",
      cau: b + "させる",
      imp: b + "ろ",
    };
  }
  if (t == "suru") {
    b = w.slice(0, -2);
    return {
      a: b + "し",
      i: b + "し",
      e: b + "すれ",
      o: b + "しよう",
      te: b + "して",
      ta: b + "した",
      pot: b + "できる",
      pas: b + "される",
      cau: b + "させる",
      imp: b + "しろ",
    };
  }
  if (t == "vss") {
    b = w.slice(0, -2);
    return {
      a: b + "さ",
      i: b + "し",
      e: b + "すれ",
      o: b + "そう",
      te: b + "して",
      ta: b + "した",
      pot: b + "せる",
      pas: b + "される",
      cau: b + "させる",
      imp: b + "せよ",
    };
  }
  if (t == "kuru") {
    if (w.endsWith("来る")) {
      b = w.slice(0, -1);
      return {
        a: b,
        i: b,
        e: b + "れ",
        o: b + "よう",
        te: b + "て",
        ta: b + "た",
        pot: b + "られる",
        pas: b + "られる",
        cau: b + "させる",
        imp: b + "い",
      };
    }
    b = w.slice(0, -2);
    return {
      a: b + "こ",
      i: b + "き",
      e: b + "くれ",
      o: b + "こよう",
      te: b + "きて",
      ta: b + "きた",
      pot: b + "こられる",
      pas: b + "こられる",
      cau: b + "こさせる",
      imp: b + "こい",
    };
  }
  const c = w.slice(-1),
    tt = t == "iku" ? TT["る"] : TT[c];
  r = R[c];
  b = w.slice(0, -1);
  return {
    a: t == "ari" ? w.replace(/(ある|有る|在る)$/, "") : b + r[0],
    i: t == "aru" ? b + "い" : b + r[1],
    e: b + r[2],
    o: b + r[3] + "う",
    te: b + tt[0],
    ta: b + tt[1],
    pot: b + r[2] + "る",
    pas: b + r[0] + "れる",
    cau: b + r[0] + "せる",
    imp: t == "aru" ? b + "い" : b + r[2],
  };
}
export const st = (W: any) =>
  [0, 1].map((j) => {
    const s: any = S(W[j], W[2]);
    s.w = W[j];
    s.cp = s.cau.slice(0, -1) + "られる";
    s.az =
      W[2] == "suru"
        ? W[j].slice(0, -2) + "せ"
        : W[2] == "ari"
          ? W[j].replace(/(ある|有る|在る)$/, "あら")
          : s.a;
    return s;
  });
export const ap = (W: any, k: any, x: any) => {
  const [a, b] = st(W);
  return [a[k] + x, b[k] + x];
};
export const KJ = /[\u4e00-\u9fff々〆ヶ]/,
  hg = (s: any) => s.replace(/[ァ-ヶ]/g, (c: any) => String.fromCharCode(c.charCodeAt(0) - 96));
export function rb(k: any, f: any) {
  if (!KJ.test(k)) return esc(k);
  const t = k.match(/[\u4e00-\u9fff々〆ヶ]+|[^\u4e00-\u9fff々〆ヶ]+/g),
    m = hg(f).match(
      new RegExp(
        "^" +
          t.map((x: any) => (KJ.test(x[0]) ? "(.+?)" : hg(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("") +
          "$",
      ),
    );
  if (!m) return `<ruby>${esc(k)}<rt>${esc(f)}</rt></ruby>`;
  let i = 0;
  return t.map((x: any) => (KJ.test(x[0]) ? `<ruby>${esc(x)}<rt>${esc(m[++i])}</rt></ruby>` : esc(x))).join("");
}
export const cell = (c: any) => (c ? (c[0] == c[1] ? esc(c[0]) : rb(c[0], c[1])) : "—");
export const F: any[] = [
  ["Base", "辞書形", "Forme du dictionnaire", "w", ""],
  ["Base", "連用形", "Base en ます (radical)", "i", ""],
  ["Neutre (普通体)", "現在", "Présent / futur", "w", ""],
  ["Neutre (普通体)", "過去", "Passé", "ta", ""],
  ["Neutre (普通体)", "否定", "Négatif", "a", "ない"],
  ["Neutre (普通体)", "過去否定", "Passé négatif", "a", "なかった"],
  ["Poli (丁寧語)", "ます", "Présent poli", "i", "ます"],
  ["Poli (丁寧語)", "ました", "Passé poli", "i", "ました"],
  ["Poli (丁寧語)", "ません", "Négatif poli", "i", "ません"],
  ["Poli (丁寧語)", "ませんでした", "Passé négatif poli", "i", "ませんでした"],
  ["Forme en て", "て形", "Forme en て", "te", ""],
  ["Forme en て", "ないで", "Sans faire (ないで)", "a", "ないで"],
  ["Forme en て", "なくて", "Ne pas… et / parce que (なくて)", "a", "なくて"],
  ["Forme en て", "ている", "En train de / état résultant (ている)", "te", "いる"],
  ["Forme en て", "てください", "Demande polie (てください)", "te", "ください"],
  ["Forme en て", "てもいい", "Permission (てもいい)", "te", "もいい"],
  ["Forme en て", "てはいけない", "Interdiction (てはいけない)", "te", "はいけない"],
  ["Forme en て", "ておく", "Faire à l’avance (ておく)", "te", "おく"],
  ["Forme en て", "てしまう", "Finir / regret (てしまう)", "te", "しまう"],
  ["Forme en て", "てみる", "Essayer de (てみる)", "te", "みる"],
  ["Forme en て", "てから", "Après avoir (てから)", "te", "から"],
  ["Négatif littéraire", "ず", "Négatif écrit ou soutenu (ず)", "az", "ず"],
  ["Négatif littéraire", "ずに", "Sans faire, style écrit (ずに)", "az", "ずに"],
  ["Négatif littéraire", "ぬ", "Négatif ancien (ぬ)", "az", "ぬ"],
  ["Conditionnel", "たら", "Si / quand (たら)", "ta", "ら"],
  ["Conditionnel", "ば", "Si (ば)", "e", "ば"],
  ["Conditionnel", "なければ", "Si… ne pas (なければ)", "a", "なければ"],
  ["Conditionnel", "と", "Dès que / si (と)", "w", "と"],
  ["Conditionnel", "なら", "Si c’est le cas (なら)", "w", "なら"],
  ["Volonté et ordre", "意向形", "Volitif (allons / je vais)", "o", ""],
  ["Volonté et ordre", "ましょう", "Proposition polie (ましょう)", "i", "ましょう"],
  ["Volonté et ordre", "ませんか", "Invitation (ませんか)", "i", "ませんか"],
  ["Volonté et ordre", "命令形", "Impératif (brusque)", "imp", ""],
  ["Volonté et ordre", "禁止", "Interdiction brusque", "w", "な"],
  ["Volonté et ordre", "なさい", "Ordre doux (なさい)", "i", "なさい"],
  ["Formes dérivées", "可能", "Potentiel (pouvoir)", "pot", ""],
  ["Formes dérivées", "受身", "Passif", "pas", ""],
  ["Formes dérivées", "使役", "Causatif (faire faire)", "cau", ""],
  ["Formes dérivées", "使役受身", "Causatif-passif (être forcé de)", "cp", ""],
  ["Formes dérivées", "たい", "Vouloir (たい)", "i", "たい"],
  ["Formes dérivées", "たくない", "Ne pas vouloir (たくない)", "i", "たくない"],
  ["Formes dérivées", "ながら", "Tout en faisant (ながら)", "i", "ながら"],
  ["Formes dérivées", "すぎる", "Trop (すぎる)", "i", "すぎる"],
  ["Formes dérivées", "やすい", "Facile à (やすい)", "i", "やすい"],
  ["Formes dérivées", "なければならない", "Devoir (なければならない)", "a", "なければならない"],
  ["Formes dérivées", "ことができる", "Savoir / pouvoir (ことができる)", "w", "ことができる"],
  ["Formes dérivées", "ほうがいい", "Il vaut mieux (たほうがいい)", "ta", "ほうがいい"],
];
export const K: any = {
  fam: (W: any) => [
    ap(W, "w", ""),
    ap(W, "ta", ""),
    ap(W, "a", "ない"),
    ap(W, "w", "？"),
    ap(W, "te", ""),
    ap(W, "o", ""),
  ],
  neu: (W: any) => [
    ap(W, "w", ""),
    ap(W, "ta", ""),
    ap(W, "a", "ない"),
    ap(W, "w", "か"),
    ap(W, "te", "くれ"),
    ap(W, "o", ""),
  ],
  pol: (W: any) => [
    ap(W, "i", "ます"),
    ap(W, "i", "ました"),
    ap(W, "i", "ません"),
    ap(W, "i", "ますか"),
    ap(W, "te", "ください"),
    ap(W, "i", "ましょう"),
  ],
  hon: (W: any, q: any) => [
    ap(W, "i", "ます"),
    ap(W, "i", "ました"),
    ap(W, "i", "ません"),
    ap(W, "i", "ますか"),
    q === false ? null : q || ap(W, "te", "ください"),
    ap(W, "i", "ませんか"),
  ],
  hum: (W: any) => [
    ap(W, "i", "ます"),
    ap(W, "i", "ました"),
    ap(W, "i", "ません"),
    null,
    null,
    ap(W, "i", "ましょうか"),
  ],
};
export const COLS = ["Présent", "Passé", "Négatif", "Question", "Demande", "Proposition"];
export function rows(v: any) {
  const sp = SP[v[0]] || {},
    W = [v[0], v[1], v[2]],
    [sk, sf] = st(W),
    r = [];
  let gh = null,
    gu = null,
    q = null;
  r.push(
    ["Familier", "Amis, famille (タメ口)", K.fam(W)],
    ["Neutre", "Style direct, écrit, subordonnées (普通体)", K.neu(W)],
    ["Poli", "Inconnu, collègue, client (丁寧語)", K.pol(W)],
  );
  if (v[2] == "suru" && v[0] != "する") {
    const n = v[0].slice(0, -2),
      f = v[1].slice(0, -2),
      p = OS.includes(n) ? "お" : "ご";
    gh = [p + n + "なさる", p + f + "なさる", "aru"];
    gu = [p + n + "する", p + f + "する", "suru"];
    q = [p + n + "ください", p + f + "ください"];
  } else if (!["suru", "vss", "kuru", "ari"].includes(v[2]) && sf.i.length > 1) {
    gh = ["お" + sk.i + "になる", "お" + sf.i + "になる", "gる"];
    gu = ["お" + sk.i + "する", "お" + sf.i + "する", "suru"];
    q = ["お" + sk.i + "ください", "お" + sf.i + "ください"];
  }
  (sp.h || []).forEach((x: any) => r.push(["Honorifique 尊敬語", "Action de l’autre (verbe spécial)", K.hon(x)]));
  if (gh && !sp.h) r.push(["Honorifique 尊敬語", "Action de l’autre (régulier)", K.hon(gh, q)]);
  if (!["suru", "ari"].includes(v[2]) || v[0] == "する")
    r.push([
      "Honorifique (passif)",
      "Plus léger : れる／られる, pour tout verbe",
      K.hon([sk.pas, sf.pas, "v1"], false),
    ]);
  (sp.u || []).forEach((x: any) =>
    r.push(["Humble 謙譲語", "Mon action / celle de mon groupe (verbe spécial)", K.hum(x)]),
  );
  if (gu && !sp.u) r.push(["Humble 謙譲語", "Mon action, régulier (si le sens s’y prête)", K.hum(gu)]);
  if (!["ari", "kuru"].includes(v[2]))
    r.push([
      "Humble (させていただく)",
      "Je le fais avec votre permission",
      K.hum([sk.cau.slice(0, -1) + "ていただく", sf.cau.slice(0, -1) + "ていただく", "gく"]),
    ]);
  return r;
}
export const tl = (v: any) =>
  ({
    v1: "Groupe 2 · ichidan (る-verbe)",
    suru: "Irrégulier · する",
    vss: "Irrégulier · する spécial (愛する : さ/し/せ)",
    kuru: "Irrégulier · 来る",
    ari: "Godan irrégulier · ある (négatif ない)",
    iku: "Godan · 行く (て = って)",
    aru: "Godan spécial · -aru (ます = います)",
  } as any)[v[2]] || "Groupe 1 · godan (finale " + v[2].slice(1) + ")";
export const pick = (a: any) => a[(Math.random() * a.length) | 0],
  sh = (a: any) =>
    a
      .map((x: any) => [Math.random(), x])
      .sort((a: any, b: any) => a[0] - b[0])
      .map((x: any) => x[1]);
export const sc = (t: any, l: any) => {
  t = t.trim();
  if (t.length <= l) return t;
  const i = Math.max(t.lastIndexOf(", ", l), t.lastIndexOf("; ", l));
  return i > 8 ? t.slice(0, i) : t.slice(0, l).replace(/\s\S*$/, "");
};
export const KN: any = {
    w: "forme du dictionnaire",
    i: "base en ます",
    a: "base négative",
    az: "base négative (する → せ)",
    te: "forme en て",
    ta: "forme en た",
    e: "base en ば",
    o: "base volitive",
    imp: "impératif",
    pot: "potentiel",
    pas: "passif",
    cau: "causatif",
    cp: "causatif-passif",
  },
  rule = (f: any) => KN[f[3]] + (f[4] ? " + " + f[4] : "");
export const FAMS = [...new Set(F.map((f) => f[0]))].filter((x) => x != "Base");
export const TY: any = {
  name: "Reconnaître la forme",
  form: "Conjuguer",
  group: "Godan / ichidan",
  odd: "Intrus de groupe",
  comp: "Verbes composés",
  regid: "Reconnaître le registre",
  tone: "Choisir le registre",
  version: "Version : verbe japonais → français",
  theme: "Thème : verbe français → japonais",
};
export const CT = ["version", "theme"],
  GN = { 1: "Groupe 1 · godan", 2: "Groupe 2 · ichidan", 3: "Groupe 3 · irrégulier" };
export const nzj = (s: any) =>
  s
    .replace(/[\s。、！？!?.,「」…’\x27]/g, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export const wr = (W: any, k: any) => {
  const c0 = ap(W, k, k == "a" ? "ない" : "")[0];
  const L = [0, 1].map((j) => {
    const w = W[j],
      b = w.slice(0, -1),
      c = w.slice(-1),
      R_ = R[c] || R["る"];
    return k == "a"
      ? W[2] == "v1"
        ? [b + "らない", b + "れない", b + "りない"]
        : [b + "ない", b + R_[1] + "ない", b + R_[2] + "ない"]
      : W[2] == "v1"
        ? [b + "って", b + "んで", b + "いて"]
        : [b + "て", b + "って", b + "んで", b + "いて", b + "して"];
  });
  return [0, 1, 2, 3, 4].map((i) => L[0][i] && [L[0][i], L[1][i]]).filter((x) => x && x[0] != c0);
};
export const gx = (v: any) => {
  const g = grp(v),
    n = ap(v.slice(0, 3), "a", "ない");
  return g == 3
    ? `Irrégulier (${esc(n[0])}).`
    : g == 2
      ? `Ichidan : on retire る (${esc(n[0])}).`
      : `Godan : la finale change (${esc(n[0])})${/[いえ]る$/.test(v[1]) && v[2] != "aru" ? " — piège : ça ressemble à un ichidan mais c’est un godan" : ""}.`;
};
export const B =
  `昨日、映画を見に行ったよ。|きのう、えいがをみにいったよ。|Hier, je suis allé voir un film.|familier|À un ami|行った : passé neutre ; よ marque l’oral entre amis.
一緒にご飯食べない？|いっしょにごはんたべない？|On mange ensemble ?|familier|À un ami|食べない？ : invitation familière (négatif + question) ; を omis.
宿題、もう終わった？|しゅくだい、もうおわった？|Tu as déjà fini tes devoirs ?|familier|À un camarade|終わった？ : passé neutre à l’intonation montante.
早く起きろよ！|はやくおきろよ！|Lève-toi vite !|familier|À un frère, ton brusque|起きろ : impératif brusque, réservé aux proches.
今日は何も食べたくない。|きょうはなにもたべたくない。|Je n’ai envie de rien manger aujourd’hui.|familier|Pensée ou ami|食べたくない : たい → たくない ; 何も + négatif.
ちょっと待って。|ちょっとまって。|Attends un peu.|familier|À un ami|待って : forme en て seule = demande familière.
毎朝、六時に起きます。|まいあさ、ろくじにおきます。|Je me lève tous les matins à six heures.|poli|À un inconnu ou un collègue|起きます : forme en ます, registre poli.
駅まで歩いて行きませんか。|えきまであるいていきませんか。|Et si on allait à la gare à pied ?|poli|À un collègue|行きませんか : invitation polie (ませんか).
すみません、もう一度言ってください。|すみません、もういちどいってください。|Excusez-moi, pouvez-vous répéter ?|poli|À un inconnu|言ってください : forme en て + ください.
昨日は何も食べませんでした。|きのうはなにもたべませんでした。|Hier, je n’ai rien mangé.|poli|À un médecin|食べませんでした : passé négatif poli.
日本語を勉強しています。|にほんごをべんきょうしています。|J’étudie le japonais.|poli|En se présentant|勉強しています : ている, action en cours ou habituelle.
先に帰ってもいいですか。|さきにかえってもいいですか。|Puis-je rentrer avant ?|poli|À un supérieur|帰ってもいいですか : permission (てもいい).
先生はもう召し上がりましたか。|せんせいはもうめしあがりましたか。|Le professeur a-t-il déjà mangé ?|honorifique|À un tiers, à propos du professeur|召し上がる : honorifique de 食べる (action de l’autre).
社長はいつ戻られますか。|しゃちょうはいつもどられますか。|Quand le président reviendra-t-il ?|honorifique|À un employé, à propos du président|戻られる : passif honorifique (れる／られる).
こちらをご覧ください。|こちらをごらんください。|Veuillez regarder ceci.|honorifique|Un employé à un client|ご覧ください : demande honorifique de 見る.
何とおっしゃいましたか。|なんとおっしゃいましたか。|Qu’avez-vous dit ?|honorifique|À un client|おっしゃる : honorifique de 言う ; ます donne おっしゃいます.
お客様がいらっしゃいました。|おきゃくさまがいらっしゃいました。|Le client est arrivé.|honorifique|Un employé qui annonce une visite|いらっしゃる : honorifique de 来る／行く／いる.
どうぞ、お座りください。|どうぞ、おすわりください。|Veuillez vous asseoir.|honorifique|À un invité|お座りください : お + base en ます + ください.
明日、私が参ります。|あした、わたしがまいります。|J’irai demain.|humble|À un client|参る : humble de 行く／来る (mon action).
資料を拝見しました。|しりょうをはいけんしました。|J’ai pris connaissance des documents.|humble|À un client|拝見する : humble de 見る.
お荷物をお持ちします。|おにもつをおもちします。|Je vais porter vos bagages.|humble|Un employé à un client|お + base en ます + する : humble (offre de service).
私は田中と申します。|わたしはたなかともうします。|Je m’appelle Tanaka.|humble|Présentation formelle|申す : humble de 言う.
ありがたくいただきます。|ありがたくいただきます。|Je reçois (ou je mange) ceci avec reconnaissance.|humble|À un hôte|いただく : humble de もらう／食べる.
明日、お伺いしてもよろしいでしょうか。|あした、おうかがいしてもよろしいでしょうか。|Puis-je passer vous voir demain ?|humble|À un client|伺う : humble de 訪ねる／聞く ; お伺いする = humble.
昨日の夜、友達と話し込んじゃった。|きのうのよる、ともだちとはなしこんじゃった。|Hier soir, j’ai trop discuté avec un ami.|familier|À un ami|話し込む (se plonger dans la discussion) + ちゃった (contraction de てしまった, regret).
電車に乗り遅れそう！|でんしゃにのりおくれそう！|Je vais rater mon train !|familier|Au téléphone, à un proche|乗り遅れる + そう : « sur le point de ».
宿題、やり直さなきゃ。|しゅくだい、やりなおさなきゃ。|Il faut que je refasse mes devoirs.|familier|À un ami ou à soi-même|やり直す ; なきゃ = contraction de なければ（ならない）.
名前、言い忘れてた。|なまえ、いいわすれてた。|J’ai oublié de dire mon nom.|familier|À un ami|言い忘れる ; てた = contraction de ていた.
もう少し食べてもいい？|もうすこしたべてもいい？|Je peux manger encore un peu ?|familier|À un parent|食べてもいい？ : permission (てもいい) sans です.
走ったら、間に合うよ。|はしったら、まにあうよ。|Si tu cours, tu seras à l’heure.|familier|À un ami|走ったら : たら conditionnel ; 間に合う.
誰にも言わないでね。|だれにもいわないでね。|Ne le dis à personne, d’accord ?|familier|À un ami|言わないで : ない + で (« sans / ne … pas »), ね adoucit.
そんなに飲み過ぎたら、体に悪いよ。|そんなにのみすぎたら、からだにわるいよ。|Si tu bois trop comme ça, c’est mauvais pour ta santé.|familier|À un ami|飲み過ぎる : 飲み + 過ぎる, « trop ».
電話、折り返すね。|でんわ、おりかえすね。|Je te rappelle.|familier|Au téléphone|折り返す : rappeler (littéralement « replier »).
彼女に早く追い付きたい。|かのじょにはやくおいつきたい。|Je voudrais vite la rattraper.|familier|Pensée|追い付く + たい ; に marque la personne visée.
先生に怒られた。|せんせいにおこられた。|Je me suis fait gronder par le prof.|familier|À un ami|怒られた : passif (れる), に = agent.
毎日、母に野菜を食べさせられる。|まいにち、ははにやさいをたべさせられる。|Chaque jour, ma mère me force à manger des légumes.|familier|À un ami|食べさせられる : causatif-passif (« être forcé de »).
雨が降り続いている。|あめがふりつづいている。|Il n’arrête pas de pleuvoir.|neutre|Écrit, style direct|降り続く + ている ; 続く = continuer.
彼は思い切って仕事をやめた。|かれはおもいきってしごとをやめた。|Il s’est décidé et a quitté son travail.|neutre|Récit|思い切る → 思い切って (forme en て, « se décider »).
手紙を書き終えてから、寝た。|てがみをかきおえてから、ねた。|Après avoir fini d’écrire la lettre, je me suis couché.|neutre|Récit|書き終える + てから.
計画を見直す必要がある。|けいかくをみなおすひつようがある。|Il faut réexaminer le plan.|neutre|Écrit|見直す + 必要がある.
彼女は泣きながら話し続けた。|かのじょはなきながらはなしつづけた。|Elle a continué à parler en pleurant.|neutre|Récit|泣きながら : ながら (deux actions simultanées) ; 話し続ける.
駅で友達を見送った。|えきでともだちをみおくった。|J’ai accompagné mon ami à la gare pour son départ.|neutre|Récit|見送る : voir partir, raccompagner.
彼は毎日走り回っている。|かれはまいにちはしりまわっている。|Il court partout tous les jours.|neutre|Récit|走り回る : 走り + 回る « dans tous les sens ».
早く出発しなければならない。|はやくしゅっぱつしなければならない。|Il faut partir vite.|neutre|Écrit|しなければならない : obligation (なければならない).
次の駅で乗り換えてください。|つぎのえきでのりかえてください。|Veuillez changer au prochain arrêt.|poli|Annonce, à un voyageur|乗り換える + てください.
資料を送り直しますので、少々お待ちください。|しりょうをおくりなおしますので、しょうしょうおまちください。|Je vous renvoie les documents, merci de patienter un instant.|poli|À un collègue ou un client|送り直す ; ので = « comme » ; お待ちください (demande honorifique).
日本語で話しかけてもいいですか。|にほんごではなしかけてもいいですか。|Puis-je vous adresser la parole en japonais ?|poli|À un inconnu|話しかける + てもいい.
昨日は食べ過ぎてしまいました。|きのうはたべすぎてしまいました。|Hier, j’ai trop mangé (je le regrette).|poli|À un collègue|食べ過ぎる + てしまう (regret) + ました.
会議は十時に始まります。|かいぎはじゅうじにはじまります。|La réunion commence à dix heures.|poli|À un collègue|始まる (intransitif) ; 始める est transitif.
駅に着いたら、電話します。|えきについたら、でんわします。|Quand j’arriverai à la gare, je vous appellerai.|poli|À un collègue|着く + たら (« quand / si »).
もう一度、考え直してみます。|もういちど、かんがえなおしてみます。|Je vais y réfléchir encore une fois.|poli|À un supérieur|考え直す + てみる (« essayer de »).
彼は日本語が話せます。|かれはにほんごがはなせます。|Il sait parler japonais.|poli|À un collègue|話せます : potentiel (話せる) ; が marque l’objet du potentiel.
先に帰らせてください。|さきにかえらせてください。|Laissez-moi rentrer avant, s’il vous plaît.|poli|À un supérieur|帰らせる : causatif ; 〜させてください : demande de permission.
もし時間があれば、手伝ってくれませんか。|もしじかんがあれば、てつだってくれませんか。|Si tu as le temps, peux-tu m’aider ?|poli|À un collègue|あれば : conditionnel ば ; てくれませんか : demande.
先生は毎朝、新聞をお読みになります。|せんせいはまいあさ、しんぶんをおよみになります。|Le professeur lit le journal tous les matins.|honorifique|À propos du professeur|お読みになる : お + base en ます + になる.
お客様がお帰りになりました。|おきゃくさまがおかえりになりました。|Le client est rentré.|honorifique|Un employé|お帰りになる : honorifique régulier.
部長は会議に出席なさいます。|ぶちょうはかいぎにしゅっせきなさいます。|Le directeur assistera à la réunion.|honorifique|À propos du directeur|出席なさる : nom + なさる (honorifique de する).
こちらにお名前をお書きください。|こちらにおなまえをおかきください。|Veuillez écrire votre nom ici.|honorifique|À un client|お書きください : お + base + ください.
田中様はもう召し上がっていらっしゃいます。|たなかさまはもうめしあがっていらっしゃいます。|Monsieur Tanaka est déjà en train de manger.|honorifique|À propos d’un client|召し上がっていらっしゃる : て + いらっしゃる (ている honorifique).
先生がそうおっしゃいました。|せんせいがそうおっしゃいました。|C’est ce que le professeur a dit.|honorifique|À un tiers|おっしゃる : honorifique de 言う.
どうぞ、お入りください。|どうぞ、おはいりください。|Je vous en prie, entrez.|honorifique|À un invité|お入りください : お + 入り + ください.
社長は海外にお出かけになりました。|しゃちょうはかいがいにおでかけになりました。|Le président est parti à l’étranger.|honorifique|À propos du président|お出かけになる : honorifique régulier.
後ほど、ご連絡いたします。|のちほど、ごれんらくいたします。|Je vous contacterai plus tard.|humble|À un client|ご連絡いたす : humble de 連絡する.
こちらからお送りします。|こちらからおおくりします。|Je vous l’envoie de notre côté.|humble|Un employé à un client|お送りする : humble, お + base + する.
明日までにご報告申し上げます。|あしたまでにごほうこくもうしあげます。|Je vous ferai mon rapport d’ici demain.|humble|À un supérieur|ご報告申し上げる : humble renforcé.
先生にお目にかかりたいのですが。|せんせいにおめにかかりたいのですが。|J’aimerais rencontrer le professeur.|humble|À une secrétaire|お目にかかる : humble de 会う ; のですが adoucit.
私が責任を持って対応いたします。|わたしがせきにんをもってたいおういたします。|Je m’en occuperai sous ma responsabilité.|humble|À un client|いたす : humble de する.
先日はごちそうになりました。|せんじつはごちそうになりました。|Merci pour le repas de l’autre jour (j’ai été invité).|humble|À un hôte|ごちそうになる : être invité, formule de remerciement.
存じ上げております。|ぞんじあげております。|Je vous connais, je suis au courant.|humble|À un client|存じ上げる : humble de 知る ; おる = humble de いる.
少々お待ちいただけますか。|しょうしょうおまちいただけますか。|Pourriez-vous patienter un instant ?|humble|Un employé à un client|お待ちいただく : demande humble-polie.
資料を拝借してもよろしいでしょうか。|しりょうをはいしゃくしてもよろしいでしょうか。|Puis-je emprunter ces documents ?|humble|À un supérieur|拝借する : humble de 借りる.
部長のお荷物をお持ちいたしました。|ぶちょうのおにもつをおもちいたしました。|J’ai porté les bagages du directeur.|humble|À un autre employé|お持ちいたす : humble, お + base + いたす.
この漢字の読み方を教えていただけませんか。|このかんじのよみかたをおしえていただけませんか。|Pourriez-vous m’apprendre comment lire ce kanji ?|humble|À un professeur|教えていただけませんか : demande très polie (て + いただく, potentiel négatif).`
    .split("\n")
    .map((l) => {
      const [jp, kana, fr, reg, ctx, note] = l.split("|");
      return { jp, kana, fr, reg, ctx, note };
    });
export const AN = `行った|行く|passé neutre
食べない|食べる|négatif neutre (invitation)
終わった|終わる|passé neutre
起きろ|起きる|impératif brusque
食べたくない|食べる|ne pas vouloir (たくない)
待って|待つ|forme en て (demande familière)
起きます|起きる|présent poli (ます)
行きませんか|行く|invitation polie (ませんか)
言ってください|言う|demande polie (てください)
食べませんでした|食べる|passé négatif poli
勉強しています|勉強する|action en cours (ています)
帰ってもいいですか|帰る|permission polie (てもいいですか)
召し上がりました|召し上がる|passé poli, honorifique de 食べる|manger, boire (honorifique)
戻られます|戻る|passif honorifique (られる) poli
ご覧ください|見る|demande honorifique (ご〜ください)|regarder, voir
おっしゃいました|おっしゃる|passé poli, honorifique de 言う|dire (honorifique)
いらっしゃいました|いらっしゃる|passé poli, honorifique de 来る|être, aller, venir (honorifique)
お座りください|座る|demande honorifique (お〜ください)
参ります|参る|présent poli, humble de 行く／来る|aller, venir (humble)|まいる
拝見しました|拝見する|passé poli, humble de 見る|voir, regarder (humble)
お持ちします|持つ|humble régulier (お〜します)
申します|申す|présent poli, humble de 言う|dire, s’appeler (humble)
いただきます|いただく|présent poli, humble de もらう／食べる|recevoir, manger (humble)
お伺いして|伺う|humble régulier (お〜して)|rendre visite, demander (humble)
話し込んじゃった|話し込む|passé familier (ちゃった = てしまった)
乗り遅れそう|乗り遅れる|apparence imminente (そう)
やり直さなきゃ|やり直す|obligation familière (なきゃ)
言い忘れてた|言い忘れる|passé en cours familier (てた = ていた)
食べてもいい|食べる|permission (てもいい)
走ったら|走る|conditionnel (たら)
言わないで|言う|sans faire (ないで)
飲み過ぎたら|飲み過ぎる|conditionnel (たら)
折り返す|折り返す|présent neutre
追い付きたい|追い付く|vouloir (たい)
怒られた|怒る|passif passé (られた)
食べさせられる|食べる|causatif-passif (être forcé de)
降り続いている|降り続く|action en cours (ている)
思い切って|思い切る|forme en て
書き終えて|書き終える|forme en て (てから)|finir d’écrire|かきおえる
見直す|見直す|présent neutre
泣きながら|泣く|simultanéité (ながら)
見送った|見送る|passé neutre
走り回っている|走り回る|action en cours (ている)
出発しなければならない|出発する|obligation (なければならない)|partir
乗り換えてください|乗り換える|demande polie (てください)
送り直します|送り直す|présent poli (ます)|renvoyer|おくりなおす
話しかけても|話しかける|permission (ても)
食べ過ぎてしまいました|食べ過ぎる|regret poli (てしまいました)
始まります|始まる|présent poli (ます)
着いたら|着く|conditionnel (たら)
考え直してみます|考え直す|essai poli (てみます)
話せます|話す|potentiel poli (せます)
帰らせてください|帰る|causatif + demande (させてください)
あれば|ある|conditionnel (ば)
お読みになります|読む|honorifique régulier (お〜になります)
お帰りになりました|帰る|honorifique régulier passé (お〜になりました)
出席なさいます|出席する|honorifique (なさいます)|assister, être présent
お書きください|書く|demande honorifique (お〜ください)
召し上がっていらっしゃいます|召し上がる|action en cours honorifique|manger, boire (honorifique)
おっしゃいました|おっしゃる|passé poli, honorifique de 言う|dire (honorifique)
お入りください|入る|demande honorifique (お〜ください)
お出かけになりました|出かける|honorifique régulier passé (お〜になりました)
ご連絡いたします|連絡する|humble (ご〜いたします)
お送りします|送る|humble régulier (お〜します)
ご報告申し上げます|報告する|humble renforcé (ご〜申し上げます)|faire un rapport
お目にかかりたい|お目にかかる|vouloir (たい), humble de 会う|rencontrer (humble)|おめにかかる
対応いたします|対応する|humble (いたします)|s’occuper de, répondre à
ごちそうになりました|ごちそうになる|passé poli, humble|être invité à un repas|ごちそうになる
存じ上げております|存じ上げる|action en cours humble (おります)|connaître (une personne, humble)
お待ちいただけますか|お待ちいただく|demande humble (いただけますか)|patienter (humble)|おまちいただく
拝借しても|拝借する|permission (ても), humble de 借りる|emprunter (humble)
お持ちいたしました|持つ|humble régulier passé (お〜いたしました)
教えていただけませんか|教える|demande humble (ていただけませんか)`.split("\n");
export function ksp(k: any, f: any, s: any, l: any) {
  const t = k.match(/[\u4e00-\u9fff々〆ヶ]+|[^\u4e00-\u9fff々〆ヶ]+/g),
    m = hg(f).match(
      new RegExp(
        "^" +
          t.map((x: any) => (KJ.test(x[0]) ? "(.+?)" : hg(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("") +
          "$",
      ),
    );
  if (!m) return "";
  let p = 0,
    i = 0,
    o = "";
  for (const x of t) {
    const e = p + x.length,
      kj = KJ.test(x[0]),
      r = kj ? m[++i] : x;
    if (e > s && p < s + l) {
      if (kj) {
        if (p < s || e > s + l) return "";
        o += r;
      } else o += x.slice(Math.max(s - p, 0), Math.min(s + l - p, x.length));
    }
    p = e;
  }
  return o;
}
export const FV = `je suis allé
On mange
Tu as déjà fini
Lève-toi
n’ai envie de rien manger
Attends
Je me lève
si on allait
pouvez-vous répéter
je n’ai rien mangé
J’étudie
Puis-je rentrer
a-t-il déjà mangé
reviendra-t-il
Veuillez regarder
avez-vous dit
est arrivé
Veuillez vous asseoir
J’irai
J’ai pris connaissance
Je vais porter
Je m’appelle
Je reçois (ou je mange)
Puis-je passer
j’ai trop discuté
Je vais rater
Il faut que je refasse
J’ai oublié de dire
Je peux manger
Si tu cours
Ne le dis à personne
Si tu bois trop
Je te rappelle
Je voudrais vite la rattraper
Je me suis fait gronder
me force à manger
n’arrête pas de pleuvoir
Il s’est décidé
Après avoir fini d’écrire
réexaminer
en pleurant
J’ai accompagné
Il court partout
Il faut partir
Veuillez changer
Je vous renvoie
Puis-je vous adresser la parole
j’ai trop mangé
commence
Quand j’arriverai
Je vais y réfléchir
Il sait parler
Laissez-moi rentrer
Si tu as
lit
est rentré
assistera
Veuillez écrire
est déjà en train de manger
a dit
entrez
est parti
Je vous contacterai
Je vous l’envoie
Je vous ferai mon rapport
J’aimerais rencontrer
Je m’en occuperai
j’ai été invité
Je vous connais
Pourriez-vous patienter
Puis-je emprunter
J’ai porté
Pourriez-vous m’apprendre`.split("\n");
export const WHY = `« je suis allé » = passé : forme neutre en た (行く est irrégulier : 行って／行った).
« On mange ? » entre amis : négatif + question (食べない？ = « on ne mange pas ? », invitation).
« Tu as déjà fini » = action terminée : passé neutre en た.
« Lève-toi » = ordre brusque : impératif (ichidan : る → ろ).
« n’ai envie de rien manger » = désir négatif : base en ます + たくない.
« Attends » = demande familière : forme en て seule.
« Je me lève » (habitude), poli : base en ます + ます.
« si on allait… ? » = invitation polie : base en ます + ませんか.
« pouvez-vous répéter » = demande polie : forme en て + ください.
« je n’ai rien mangé » = passé négatif poli : base en ます + ませんでした.
« J’étudie » = action en cours ou habituelle : forme en て + います.
« Puis-je rentrer » = permission : forme en て + もいいですか.
« a-t-il déjà mangé » à propos du professeur : 召し上がる (honorifique de 食べる) au passé poli.
« reviendra-t-il » à propos du président : passif honorifique (戻る → 戻られる, forme de respect).
« Veuillez regarder » = demande honorifique : ご覧 (honorifique de 見る) + ください.
« avez-vous dit » à un client : おっしゃる (honorifique de 言う) ; ます donne おっしゃいます, avec い.
« est arrivé » à propos du client : いらっしゃる (honorifique de 来る) au passé poli.
« Veuillez vous asseoir » : お + base en ます + ください (demande honorifique).
« J’irai » (moi, devant un client) : 参る, humble de 行く／来る, au poli.
« J’ai pris connaissance » : 拝見する, humble de 見る, au passé poli.
« Je vais porter » (vos bagages) : humble régulier : お + base en ます + します.
« Je m’appelle » : 申す, humble de 言う, formule de présentation.
« Je reçois, je mange » avec reconnaissance : いただく, humble de もらう／食べる.
« Puis-je passer » = permission : forme en て + もよろしい ; verbe humble お〜する (お伺いする).
« j’ai trop discuté » (regret) : て + しまった, contracté en ちゃった à l’oral (んで → んじゃ).
« Je vais rater » : base en ます + そう = « sur le point de ».
« Il faut que je refasse » = obligation : base négative + なきゃ (なければ contracté).
« J’ai oublié de dire » : 言い忘れる + ていた, contracté en てた à l’oral.
« Je peux manger ? » = permission : forme en て + もいい.
« Si tu cours » = condition : forme en た + ら.
« Ne le dis à personne » : base négative + で = « sans / ne pas faire », avec ね pour adoucir.
« Si tu bois trop » : 飲み過ぎる (trop) + たら (condition).
« Je te rappelle » : présent neutre (futur proche).
« Je voudrais rattraper » = désir : base en ます + たい.
« Je me suis fait gronder » : passif passé (怒る → 怒られる → 怒られた), passif d’inconvénient.
« me force à manger » : causatif-passif : 食べさせる + られる (être forcé de).
« n’arrête pas de pleuvoir » : 降り続く (continuer) + ている (état qui dure).
« Il s’est décidé et a quitté » : forme en て pour enchaîner deux actions.
« Après avoir fini d’écrire » : forme en て + から (la 1re action est terminée avant la 2e).
« réexaminer » devant 必要がある : forme du dictionnaire.
« en pleurant » : base en ます + ながら (deux actions en même temps).
« J’ai accompagné » : passé neutre en た.
« Il court partout » : 走り回る + ている (action répétée ou en cours).
« Il faut partir » = obligation : base négative + なければならない.
« Veuillez changer » = demande polie : forme en て + ください.
« Je vous renvoie » : base en ます + ます (poli, futur proche).
« Puis-je vous adresser la parole » = permission : forme en て + もいいですか.
« j’ai trop mangé » (regret) : て + しまう au passé poli (しまいました).
« commence » : 始まる est intransitif (la réunion commence d’elle-même), au poli.
« Quand j’arriverai » : forme en た + ら (quand ou si).
« Je vais y réfléchir » : forme en て + みる (essayer) au poli.
« Il sait parler » : potentiel (話す → 話せる) + ます.
« Laissez-moi rentrer » : causatif (帰らせる) + て + ください = demande de permission.
« Si tu as » : conditionnel en ば (ある → あれば).
« lit » à propos du professeur : honorifique régulier : お + base en ます + になる.
« est rentré » à propos du client : même modèle お + 帰り + になる, au passé poli.
« assistera » à propos du directeur : nom + なさる (honorifique de する), au poli.
« Veuillez écrire » : お + base en ます + ください.
« est déjà en train de manger » : て + いらっしゃる (ている honorifique) sur 召し上がる.
« a dit » à propos du professeur : おっしゃる (honorifique de 言う) au passé poli.
« entrez » : お + base en ます + ください.
« est parti » à propos du président : お + 出かけ + になる, au passé poli.
« Je vous contacterai » : humble : ご + nom + いたす.
« Je vous l’envoie » : humble régulier : お + base en ます + します.
« Je vous ferai mon rapport » : humble renforcé : ご + nom + 申し上げる.
« J’aimerais rencontrer » : お目にかかる (humble de 会う) + たい.
« Je m’en occuperai » : humble : nom + いたす (de する).
« j’ai été invité » : ごちそうになる au passé poli (formule de remerciement).
« Je vous connais » : 存じ上げる (humble de 知る) + ております (ている humble).
« Pourriez-vous patienter » : お + 待ち + いただく, au potentiel (いただけます) : demande très polie.
« Puis-je emprunter » = permission : 拝借する (humble de 借りる) + て + もよろしい.
« J’ai porté » : humble : お + 持ち + いたす, au passé poli.
« Pourriez-vous m’apprendre » : て + いただく au potentiel négatif (いただけませんか) : très poli.`.split(
  "\n",
);
export const B2 = B.map((x, i) => {
  const [chunk, dict, forme, sens, dkana] = (AN[i] || "").split("|");
  if (!chunk || !x.jp.includes(chunk)) return null;
  return Object.assign(x, {
    chunk,
    dict,
    forme,
    sens,
    dkana,
    frv: FV[i],
    why: WHY[i],
    ck: ksp(x.jp, x.kana, x.jp.indexOf(chunk), chunk.length),
  });
}).filter(Boolean);
export const vfind = (k: any) => V.find((v) => v[0] == k) || V.find((v) => v[5] && v[5].split(" ").includes(k));
export const kfb = (c: any, dk: any, df: any) => {
  const t = dk.match(/[\u4e00-\u9fff々〆ヶ]+|[^\u4e00-\u9fff々〆ヶ]+/g),
    m = hg(df).match(
      new RegExp(
        "^" +
          t.map((x: any) => (KJ.test(x[0]) ? "(.+?)" : hg(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("") +
          "$",
      ),
    );
  if (!m) return "";
  const mp: any = {};
  let i = 0;
  t.forEach((x: any) => {
    if (KJ.test(x[0])) mp[x] = m[++i];
  });
  const r = c.replace(/[\u4e00-\u9fff々〆ヶ]+/g, (x: any) => mp[x] || x);
  return KJ.test(r) ? "" : r;
};
let prepare = false;

/** À appeler une fois la liste des verbes chargée : lectures des phrases de registre, index de recherche. */
export function preparerVerbes() {
  if (prepare) return;
  prepare = true;
  B2.forEach((x: any) => {
    if (!x.ck) {
      const d = vfind(x.dict);
      if (d) x.ck = kfb(x.chunk, x.dict, d[1]);
    }
  });
  V.forEach((v) => { v.x = nz(v[0] + v[1] + v[3] + (v[5] || "")); });
}
