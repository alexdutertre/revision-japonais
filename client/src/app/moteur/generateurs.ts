/* eslint-disable */
// Données et générateurs de phrases des notions d'origine.
// Porté tel quel depuis l'artefact « Révision de grammaire japonaise » :
// chaque notion a un générateur (v, w) => [japonais, français, sens illustré?].
import {R, pick, shuf} from './aleatoire';

/* ===== DONNÉES : verbes (objet, dico, groupe, inf., présent, passé-inf., passé composé) ===== */
export const VERBS: any[] = [
  [
    "本を",
    "読む",
    1,
    "lire un livre",
    "je lis un livre",
    "avoir lu un livre",
    "j'ai lu un livre",
    "lisons un livre",
    "lis un livre",
    "je lise un livre",
  ],
  [
    "ご飯を",
    "食べる",
    2,
    "manger du riz",
    "je mange du riz",
    "avoir mangé du riz",
    "j'ai mangé du riz",
    "mangeons du riz",
    "mange du riz",
    "je mange du riz",
  ],
  [
    "お茶を",
    "飲む",
    1,
    "boire du thé",
    "je bois du thé",
    "avoir bu du thé",
    "j'ai bu du thé",
    "buvons du thé",
    "bois du thé",
    "je boive du thé",
  ],
  [
    "漢字を",
    "書く",
    1,
    "écrire des kanji",
    "j'écris des kanji",
    "avoir écrit des kanji",
    "j'ai écrit des kanji",
    "écrivons des kanji",
    "écris des kanji",
    "j'écrive des kanji",
  ],
  [
    "映画を",
    "見る",
    2,
    "regarder un film",
    "je regarde un film",
    "avoir regardé un film",
    "j'ai regardé un film",
    "regardons un film",
    "regarde un film",
    "je regarde un film",
  ],
  [
    "日本語を",
    "話す",
    1,
    "parler japonais",
    "je parle japonais",
    "avoir parlé japonais",
    "j'ai parlé japonais",
    "parlons japonais",
    "parle japonais",
    "je parle japonais",
  ],
  [
    "宿題を",
    "する",
    3,
    "faire les devoirs",
    "je fais les devoirs",
    "avoir fait les devoirs",
    "j'ai fait les devoirs",
    "faisons les devoirs",
    "fais les devoirs",
    "je fasse les devoirs",
  ],
  [
    "服を",
    "買う",
    1,
    "acheter des vêtements",
    "j'achète des vêtements",
    "avoir acheté des vêtements",
    "j'ai acheté des vêtements",
    "achetons des vêtements",
    "achète des vêtements",
    "j'achète des vêtements",
  ],
  [
    "新聞を",
    "読む",
    1,
    "lire le journal",
    "je lis le journal",
    "avoir lu le journal",
    "j'ai lu le journal",
    "lisons le journal",
    "lis le journal",
    "je lise le journal",
  ],
  [
    "音楽を",
    "聞く",
    1,
    "écouter de la musique",
    "j'écoute de la musique",
    "avoir écouté de la musique",
    "j'ai écouté de la musique",
    "écoutons de la musique",
    "écoute de la musique",
    "j'écoute de la musique",
  ],
  [
    "手紙を",
    "書く",
    1,
    "écrire une lettre",
    "j'écris une lettre",
    "avoir écrit une lettre",
    "j'ai écrit une lettre",
    "écrivons une lettre",
    "écris une lettre",
    "j'écrive une lettre",
  ],
  [
    "パンを",
    "食べる",
    2,
    "manger du pain",
    "je mange du pain",
    "avoir mangé du pain",
    "j'ai mangé du pain",
    "mangeons du pain",
    "mange du pain",
    "je mange du pain",
  ],
  [
    "水を",
    "飲む",
    1,
    "boire de l'eau",
    "je bois de l'eau",
    "avoir bu de l'eau",
    "j'ai bu de l'eau",
    "buvons de l'eau",
    "bois de l'eau",
    "je boive de l'eau",
  ],
  [
    "テレビを",
    "見る",
    2,
    "regarder la télévision",
    "je regarde la télévision",
    "avoir regardé la télévision",
    "j'ai regardé la télévision",
    "regardons la télévision",
    "regarde la télévision",
    "je regarde la télévision",
  ],
  [
    "料理を",
    "作る",
    1,
    "préparer un repas",
    "je prépare un repas",
    "avoir préparé un repas",
    "j'ai préparé un repas",
    "préparons un repas",
    "prépare un repas",
    "je prépare un repas",
  ],
  [
    "歌を",
    "歌う",
    1,
    "chanter une chanson",
    "je chante une chanson",
    "avoir chanté une chanson",
    "j'ai chanté une chanson",
    "chantons une chanson",
    "chante une chanson",
    "je chante une chanson",
  ],
  [
    "写真を",
    "撮る",
    1,
    "prendre une photo",
    "je prends une photo",
    "avoir pris une photo",
    "j'ai pris une photo",
    "prenons une photo",
    "prends une photo",
    "je prenne une photo",
  ],
  [
    "窓を",
    "開ける",
    2,
    "ouvrir la fenêtre",
    "j'ouvre la fenêtre",
    "avoir ouvert la fenêtre",
    "j'ai ouvert la fenêtre",
    "ouvrons la fenêtre",
    "ouvre la fenêtre",
    "j'ouvre la fenêtre",
  ],
  [
    "掃除を",
    "する",
    3,
    "faire le ménage",
    "je fais le ménage",
    "avoir fait le ménage",
    "j'ai fait le ménage",
    "faisons le ménage",
    "fais le ménage",
    "je fasse le ménage",
  ],
];
/* Verbes ajoutés en format compact : complément|dico|groupe|inf.|part. passé|complément fr[|présent|nous|tu|subj.] (défauts : verbes en -er) */
export const mkSp = (o: any, d: any, k: any, inf: any, pp: any, c: any, pr: any, no: any, tu: any, su: any, ax: any) => {
  const st = inf.slice(0, -2),
    pres = pr || st + "e",
    nous = no || (/c$/.test(st) ? st.slice(0, -1) + "çons" : st + (/g$/.test(st) ? "eons" : "ons")),
    sub = su || pres,
    el = (x: any) => (/^[aeiouéèêhîô]/i.test(x) ? "j'" + x : "je " + x),
    cc = c ? " " + c : "",
    be = ax == "e";
  return [
    o,
    d,
    +k,
    inf + cc,
    el(pres) + cc,
    (be ? "être " : "avoir ") + pp + cc,
    (be ? "je suis " : "j'ai ") + pp + cc,
    nous + cc,
    (tu || pres) + cc,
    el(sub) + cc,
  ];
};
export const sp = (s: any) => (mkSp as any)(...s.split("|"));
VERBS.push(
  ...[
    "コーヒーを|飲む|1|boire|bu|du café|bois|buvons|bois|boive",
    "果物を|食べる|2|manger|mangé|des fruits",
    "魚を|焼く|1|griller|grillé|du poisson",
    "野菜を|切る|1|couper|coupé|des légumes",
    "野菜を|洗う|1|laver|lavé|les légumes",
    "お皿を|洗う|1|laver|lavé|la vaisselle",
    "ケーキを|焼く|1|cuire|cuit|un gâteau|cuis|cuisons|cuis|cuise",
    "野菜を|煮る|2|faire|fait|des légumes|fais bouillir|faisons bouillir|fais bouillir|fasse bouillir",
    "洗濯を|する|3|faire|fait|la lessive|fais|faisons|fais|fasse",
    "買い物を|する|3|faire|fait|des courses|fais|faisons|fais|fasse",
    "運動を|する|3|faire|fait|du sport|fais|faisons|fais|fasse",
    "旅行を|する|3|faire|fait|un voyage|fais|faisons|fais|fasse",
    "予約を|する|3|faire|fait|une réservation|fais|faisons|fais|fasse",
    "電話を|する|3|passer|passé|un coup de fil",
    "質問を|する|3|poser|posé|une question",
    "発表を|する|3|faire|fait|un exposé|fais|faisons|fais|fasse",
    "ゲームを|する|3|jouer|joué|à un jeu vidéo",
    "ピアノを|弾く|1|jouer|joué|du piano",
    "ギターを|弾く|1|jouer|joué|de la guitare",
    "絵を|描く|1|dessiner|dessiné|un tableau",
    "靴を|履く|1|mettre|mis|des chaussures|mets|mettons|mets|mette",
    "コートを|着る|2|mettre|mis|un manteau|mets|mettons|mets|mette",
    "ごみを|捨てる|2|jeter|jeté|les déchets|jette|jetons|jette|jette",
    "部屋を|片付ける|2|ranger|rangé|la chambre",
    "電気を|つける|2|allumer|allumé|la lumière",
    "電気を|消す|1|éteindre|éteint|la lumière|éteins|éteignons|éteins|éteigne",
    "ドアを|閉める|2|fermer|fermé|la porte",
    "ボタンを|押す|1|appuyer|appuyé|sur le bouton|appuie|appuyons|appuie|appuie",
    "かばんを|持つ|1|porter|porté|un sac",
    "バスを|待つ|1|attendre|attendu|le bus|attends|attendons|attends|attende",
    "友達を|呼ぶ|1|appeler|appelé|un ami|appelle|appelons|appelle|appelle",
    "荷物を|運ぶ|1|transporter|transporté|des bagages",
    "荷物を|送る|1|envoyer|envoyé|un colis|envoie|envoyons|envoie|envoie",
    "メールを|送る|1|envoyer|envoyé|un mail|envoie|envoyons|envoie|envoie",
    "手紙を|出す|1|poster|posté|une lettre",
    "プレゼントを|選ぶ|1|choisir|choisi|un cadeau|choisis|choisissons|choisis|choisisse",
    "料理を|頼む|1|commander|commandé|un plat",
    "本を|貸す|1|prêter|prêté|un livre",
    "本を|返す|1|rendre|rendu|un livre|rends|rendons|rends|rende",
    "本を|借りる|2|emprunter|emprunté|un livre",
    "写真を|見せる|2|montrer|montré|une photo",
    "鍵を|探す|1|chercher|cherché|une clé",
    "切符を|買う|1|acheter|acheté|un billet|achète|achetons|achète|achète",
    "花を|買う|1|acheter|acheté|des fleurs|achète|achetons|achète|achète",
    "地図を|見る|2|regarder|regardé|une carte",
    "道を|聞く|1|demander|demandé|le chemin",
    "日本語を|教える|2|enseigner|enseigné|le japonais",
    "単語を|覚える|2|mémoriser|mémorisé|des mots",
    "意味を|調べる|2|chercher|cherché|le sens d'un mot",
    "切手を|集める|2|collectionner|collectionné|des timbres",
    "車を|止める|2|garer|garé|la voiture",
    "日程を|決める|2|fixer|fixé|la date",
    "答えを|考える|2|réfléchir|réfléchi|à la réponse|réfléchis|réfléchissons|réfléchis|réfléchisse",
    "紙を|切る|1|couper|coupé|du papier",
    "紙を|折る|1|plier|plié|du papier",
    "車を|売る|1|vendre|vendu|une voiture|vends|vendons|vends|vende",
    "料金を|払う|1|payer|payé|la facture|paie|payons|paie|paie",
    "パソコンを|使う|1|utiliser|utilisé|un ordinateur",
    "友達を|手伝う|1|aider|aidé|un ami",
    "料理を|習う|1|apprendre|appris|la cuisine|apprends|apprenons|apprends|apprenne",
    "試験を|受ける|2|passer|passé|un examen",
    "資料を|作る|1|préparer|préparé|un document",
    "ノートを|取る|1|prendre|pris|des notes|prends|prenons|prends|prenne",
    "コピーを|取る|1|faire|fait|une photocopie|fais|faisons|fais|fasse",
    "ガムを|噛む|1|mâcher|mâché|du chewing-gum",
    "|頑張る|1|faire|fait|un effort|fais|faisons|fais|fasse",
    "数を|足す|1|additionner|additionné|des nombres",
    "人生を|楽しむ|1|profiter|profité|de la vie",
    "プレゼントを|包む|1|emballer|emballé|un cadeau",
    "魚を|釣る|1|pêcher|pêché|un poisson",
    "この道を|通る|1|passer|passé|par cette rue",
    "自転車を|直す|1|réparer|réparé|un vélo",
    "本を|並べる|2|aligner|aligné|des livres",
    "壁を|塗る|1|peindre|peint|un mur|peins|peignons|peins|peigne",
    "|寝る|2|dormir|dormi||dors|dormons|dors|dorme",
    "|謝る|1|présenter|présenté|des excuses",
    "|急ぐ|1|faire|fait|vite|fais|faisons|fais|fasse",
    "|祈る|1|prier|prié|",
    "|引っ越す|1|déménager|déménagé|",
    "|動く|1|bouger|bougé|",
    "口座を|開く|1|ouvrir|ouvert|un compte|ouvre|ouvrons|ouvre|ouvre",
    "ごみを|拾う|1|ramasser|ramassé|des déchets",
    "ボールを|打つ|1|frapper|frappé|une balle",
    "ノートを|写す|1|copier|copié|des notes",
    "子どもを|起こす|1|réveiller|réveillé|un enfant",
    "|踊る|1|danser|dansé|",
    "部屋を|飾る|1|décorer|décoré|la salle",
    "|勝つ|1|gagner|gagné|",
    "|進む|1|avancer|avancé|",
    "町を|回る|1|faire|fait|le tour de la ville|fais|faisons|fais|fasse",
    "|笑う|1|rire|ri||ris|rions|ris|rie",
    "友達に|会う|1|rencontrer|rencontré|un ami",
    "学校に|通う|1|fréquenter|fréquenté|une école",
    "東京に|住む|1|habiter|habité|à Tokyo",
    "会社で|働く|1|travailler|travaillé|dans une entreprise",
    "公園で|遊ぶ|1|jouer|joué|dans le parc",
    "海で|泳ぐ|1|nager|nagé|dans la mer",
    "公園を|走る|1|courir|couru|dans le parc|cours|courons|cours|coure",
    "橋を|渡る|1|traverser|traversé|un pont",
    "右に|曲がる|1|tourner|tourné|à droite",
    "山に|登る|1|escalader|escaladé|une montagne",
    "|並ぶ|1|faire|fait|la queue|fais|faisons|fais|fasse",
    "靴を|脱ぐ|1|enlever|enlevé|des chaussures|enlève|enlevons|enlève|enlève",
    "靴を|磨く|1|cirer|ciré|des chaussures",
    "本を|置く|1|poser|posé|un livre",
    "シャワーを|浴びる|2|prendre|pris|une douche|prends|prenons|prends|prenne",
    "お茶を|入れる|2|préparer|préparé|du thé",
    "めがねを|掛ける|2|porter|porté|des lunettes",
    "ネクタイを|締める|2|nouer|noué|une cravate",
    "帽子を|被る|1|mettre|mis|un chapeau|mets|mettons|mets|mette",
    "質問に|答える|2|répondre|répondu|à une question|réponds|répondons|réponds|réponde",
    "計画を|立てる|2|faire|fait|un plan|fais|faisons|fais|fasse",
    "家を|建てる|2|construire|construit|une maison|construis|construisons|construis|construise",
    "友達を|訪ねる|2|rendre|rendu|visite à un ami|rends|rendons|rends|rende",
    "魚を|捕まえる|2|attraper|attrapé|un poisson",
    "伝言を|伝える|2|transmettre|transmis|un message|transmets|transmettons|transmets|transmette",
    "荷物を|届ける|2|livrer|livré|un colis",
    "電池を|取り替える|2|remplacer|remplacé|une pile",
    "ボールを|投げる|2|lancer|lancé|une balle",
    "子どもを|連れる|2|emmener|emmené|un enfant|emmène|emmenons|emmène|emmène",
    "花を|植える|2|planter|planté|des fleurs",
    "お客さんを|迎える|2|accueillir|accueilli|des invités|accueille|accueillons|accueille|accueille",
    "値段を|比べる|2|comparer|comparé|des prix",
    "結果を|知らせる|2|annoncer|annoncé|un résultat",
    "鍵を|見付ける|2|trouver|trouvé|une clé",
    "子どもを|育てる|2|élever|élevé|un enfant|élève|élevons|élève|élève",
    "子どもを|褒める|2|féliciter|félicité|un enfant",
    "仕事を|休む|1|prendre|pris|un jour de congé|prends|prenons|prends|prenne",
    "書類を|渡す|1|remettre|remis|un document|remets|remettons|remets|remette",
    "プレゼントを|もらう|1|recevoir|reçu|un cadeau|reçois|recevons|reçois|reçoive",
    "傘を|差す|1|ouvrir|ouvert|un parapluie|ouvre|ouvrons|ouvre|ouvre",
    "ポスターを|張る|1|coller|collé|une affiche",
    "辞書を|引く|1|consulter|consulté|un dictionnaire",
    "運転を|する|3|conduire|conduit||conduis|conduisons|conduis|conduise",
    "翻訳を|する|3|traduire|traduit|un texte|traduis|traduisons|traduis|traduise",
    "散歩を|する|3|faire|fait|une promenade|fais|faisons|fais|fasse",
    "食事を|する|3|prendre|pris|un repas|prends|prenons|prends|prenne",
    "練習を|する|3|faire|fait|des exercices|fais|faisons|fais|fasse",
    "勉強を|する|3|étudier|étudié|",
    "相談を|する|3|demander|demandé|conseil",
    "連絡を|する|3|contacter|contacté|un ami",
    "挨拶を|する|3|saluer|salué|les voisins",
    "案内を|する|3|guider|guidé|des touristes",
    "返事を|する|3|répondre|répondu|à un message|réponds|répondons|réponds|réponde",
    "見物を|する|3|visiter|visité|la ville",
  ].map(sp),
);
VERBS.push(
  ...[
    "学校へ|行く|5|aller|allé|à l'école|vais|allons|va|aille|e",
    "日本に|来る|4|venir|venu|au Japon|viens|venons|viens|vienne|e",
    "家に|帰る|1|rentrer|rentré|à la maison|rentre|rentrons|rentre|rentre|e",
    "部屋に|入る|1|entrer|entré|dans la pièce|entre|entrons|entre|entre|e",
    "家を|出る|2|sortir|sorti|de la maison|sors|sortons|sors|sorte|e",
    "|出かける|2|sortir|sorti||sors|sortons|sors|sorte|e",
    "駅に|着く|1|arriver|arrivé|à la gare|arrive|arrivons|arrive|arrive|e",
    "バスに|乗る|1|monter|monté|dans le bus|monte|montons|monte|monte|e",
    "バスを|降りる|2|descendre|descendu|du bus|descends|descendons|descends|descende|e",
    "|発つ|1|partir|parti||pars|partons|pars|parte|e",
    "電車を|乗り換える|2|changer|changé|de train",
    "店に|寄る|1|passer|passé|au magasin",
    "|生きる|2|vivre|vécu||vis|vivons|vis|vive",
    "会議を|行う|1|tenir|tenu|une réunion|tiens|tenons|tiens|tienne",
    "値段を|上げる|2|augmenter|augmenté|les prix",
    "値段を|下げる|2|baisser|baissé|les prix",
    "予定を|変える|2|changer|changé|de programme",
    "友達に花を|あげる|2|offrir|offert|des fleurs à un ami|offre|offrons|offre|offre",
    "電話を|かける|2|passer|passé|un appel",
  ].map(sp),
);
export const HUM: any[] = [
  "|参る|1|venir|venu|chez vous|viens|venons|viens|vienne|e",
  "先生のお宅に|伺う|1|rendre|rendu|visite au professeur|rends|rendons|rends|rende",
  "名前を|申す|1|dire|dit|mon nom|dis|disons|dis|dise",
  "お礼を|申し上げる|2|exprimer|exprimé|mes remerciements",
  "準備を|いたす|1|faire|fait|les préparatifs|fais|faisons|fais|fasse",
  "お茶を|いただく|1|prendre|pris|du thé|prends|prenons|prends|prenne",
  "お土産を|差し上げる|2|offrir|offert|un souvenir|offre|offrons|offre|offre",
].map((s) => {
  const r = sp(s);
  r[10] = "registre humble";
  return r;
});
export const EVENTS_RAW: any[] = [
  "天気が|変わる|1|le temps|change|a|changé|changer",
  "電気が|点く|1|la lumière|s'allume|s'est|allumée|s'allumer",
  "お金が|足りる|2|l'argent|suffit|a|suffi|suffire",
  "電話が|鳴る|1|le téléphone|sonne|a|sonné|sonner",
  "値段が|上がる|1|le prix|augmente|a|augmenté|augmenter",
  "席が|空く|1|une place|se libère|s'est|libérée|se libérer",
  "コートが|濡れる|2|le manteau|se mouille|s'est|mouillé|se mouiller",
  "人が|集まる|1|la foule|se rassemble|s'est|rassemblée|se rassembler",
  "飲み物が|冷える|2|la boisson|refroidit|a|refroidi|refroidir",
  "星が|光る|1|l'étoile|brille|a|brillé|briller",
  "車が|動く|1|la voiture|bouge|a|bougé|bouger",
  "葉が|落ちる|2|la feuille|tombe|est|tombée|tomber",
  "山が|見える|2|la montagne|est visible|était|visible|être visible",
  "音が|聞こえる|2|le bruit|s'entend|s'est|entendu|s'entendre",
  "枝が|折れる|2|la branche|casse|a|cassé|casser",
  "パンが|焼ける|2|le pain|cuit|a|cuit|cuire",
  "雨が|止む|1|la pluie|cesse|a|cessé|cesser",
  "地面が|揺れる|2|le sol|tremble|a|tremblé|trembler",
  "シャツが|汚れる|2|la chemise|se salit|s'est|salie|se salir",
  "日程が|決まる|1|la date|se décide|s'est|décidée|se décider",
  "コップが|割れる|2|le verre|se brise|s'est|brisé|se briser",
  "時計が|壊れる|2|la montre|se casse|s'est|cassée|se casser",
  "電車が|込む|1|le train|se remplit|s'est|rempli|se remplir",
  "木が|倒れる|2|l'arbre|tombe|est|tombé|tomber",
  "人口が|増える|2|la population|augmente|a|augmenté|augmenter",
  "鍵が|見付かる|1|la clé|se retrouve|s'est|retrouvée|se retrouver",
  "桜が|咲く|1|le cerisier|fleurit|a|fleuri|fleurir",
  "ドアが|閉まる|1|la porte|se ferme|s'est|fermée|se fermer",
  "授業が|始まる|1|le cours|commence|a|commencé|commencer",
  "授業が|終わる|1|le cours|se termine|s'est|terminé|se terminer",
  "雨が|降る|1|il|pleut|a|plu|pleuvoir",
  "雪が|降る|1|il|neige|a|neigé|neiger",
  "風が|吹く|1|le vent|souffle|a|soufflé|souffler",
  "空が|晴れる|2|le ciel|se dégage|s'est|dégagé|se dégager",
  "電気が|消える|2|la lumière|s'éteint|s'est|éteinte|s'éteindre",
  "ドアが|開く|1|la porte|s'ouvre|s'est|ouverte|s'ouvrir",
  "風邪が|治る|1|le rhume|guérit|a|guéri|guérir",
  "お金が|なくなる|1|l'argent|disparaît|a|disparu|disparaître",
  "犬が|鳴く|1|le chien|aboie|a|aboyé|aboyer",
  "赤ちゃんが|生まれる|2|le bébé|naît|est|né|naître",
  "子どもが|疲れる|2|l'enfant|se fatigue|s'est|fatigué|se fatiguer",
  "お湯が|沸く|1|l'eau|bout|a|bouilli|bouillir",
  "日が|暮れる|2|la nuit|tombe|est|tombée|tomber",
  "鳥が|飛ぶ|1|l'oiseau|vole|a|volé|voler",
  "電車が|遅れる|2|le train|a du retard|a eu|du retard|avoir du retard",
  "先生が|いらっしゃる|6|le professeur|vient|est|venu|venir|registre honorifique",
  "先生が|おっしゃる|6|le professeur|dit quelque chose|a|dit quelque chose|dire quelque chose|registre honorifique",
  "先生が発表を|なさる|6|le professeur|fait un exposé|a|fait un exposé|faire un exposé|registre honorifique",
  "先生がお茶を|召し上がる|1|le professeur|boit du thé|a|bu du thé|boire du thé|registre honorifique",
  "先生が映画を|ご覧になる|1|le professeur|regarde un film|a|regardé un film|regarder un film|registre honorifique",
  "先生がプレゼントを|くださる|6|le professeur|offre un cadeau|a|offert un cadeau|offrir un cadeau|registre honorifique",
].map((s) => s.split("|"));
export const mkE = (r: any) => {
  const [o, d, k, sj, v3, x3, pp, inf, tag] = r;
  return Object.assign(mkV([o, d, k, "", "", "", "", "", "", ""]), {
    tag,
    inf,
    p: sj + " " + v3,
    pc: sj + " " + x3 + " " + pp,
    vd: sj + " vient de " + inf,
    fut: sj + " va " + inf,
    start: sj + " a commencé à " + inf,
    cont: sj + " continue de " + inf,
  });
};
export const MOT =
  /(行く|来る|帰る|入る|出る|出かける|着く|乗る|降りる|発つ|乗り換える|寄る|通う|渡る|曲がる|登る|通る|回る)$/;
export const NOMOT = new Set(["〜に行きます（目的）", "〜てくる（行って戻る）"]);
export const HUMOK = new Set([
  "〜たい",
  "〜つもりだ",
  "〜ことにする",
  "〜前に",
  "〜あとで",
  "〜てから",
  "〜ために",
  "〜ましょうか",
  "〜ところだ",
  "〜たばかり",
  "〜させてください",
]);
export const pickVN = () => {
  let r;
  do {
    r = pick(VERBS);
  } while (MOT.test(r[1]));
  return r;
};
/* adjectifs : japonais, type (0=い, 1=な), français (masc.) */
export const ADJ: any[] = [
  ["高い", 0, "cher"],
  ["古い", 0, "ancien"],
  ["大きい", 0, "grand"],
  ["静か", 1, "calme"],
  ["有名", 1, "célèbre"],
  ["便利", 1, "pratique"],
];
export const E: Record<string, any> = {
  る: ["り", "ら", "って", "れ"],
  つ: ["ち", "た", "って", "て"],
  ぶ: ["び", "ば", "んで", "べ"],
  ぐ: ["ぎ", "が", "いで", "げ"],
  う: ["い", "わ", "って", "え"],
  く: ["き", "か", "いて", "け"],
  す: ["し", "さ", "して", "せ"],
  む: ["み", "ま", "んで", "め"],
};
export const OR: Record<string, any> = { う: "お", く: "こ", ぐ: "ご", す: "そ", つ: "と", ぬ: "の", ぶ: "ぼ", む: "も", る: "ろ" };
export function mkV([o, d, k, i, p, pa, a, nous, tu, sub, tag]: any) {
  const ob = o.endsWith("を") && !o.includes("に") ? o.slice(0, -1) + "の" : "";
  let s, n, te, b;
  if (k == 3) {
    s = n = "し";
    te = "して";
    b = "すれば";
  } else if (k == 4) {
    s = n = "来";
    te = "来て";
    b = "来れば";
  } else {
    const h = d.slice(0, -1),
      l = d.slice(-1);
    if (k == 1 || k == 5) {
      const e = E[l];
      s = h + e[0];
      n = h + e[1];
      te = k == 5 ? h + "って" : h + e[2];
      b = h + e[3] + "ば";
    } else if (k == 6) {
      s = h + "い";
      n = h + "ら";
      te = h + "って";
      b = h + "れば";
    } else {
      s = n = h;
      te = h + "て";
      b = h + "れば";
    }
  }
  const ta = te.replace(/て$/, "た").replace(/で$/, "だ"),
    am = /^(j'ai|je suis) (.*)$/.exec(a) || [0, "j'ai", a],
    ae = am[1] == "je suis",
    rs = am[2];
  const hh = d.slice(0, -1),
    ee = E[d.slice(-1)],
    oP = o.endsWith("を") ? o.slice(0, -1) + "が" : o,
    ps =
      oP +
      (k == 3
        ? "でき"
        : k == 4
          ? "来られ"
          : k == 2
            ? hh + "られ"
            : k == 6
              ? hh + "れ"
              : ee
                ? hh + ee[3]
                : "");
  const vol =
    k == 3
      ? o + "しよう"
      : k == 4
        ? o + "来よう"
        : k == 2
          ? o + d.slice(0, -1) + "よう"
          : k == 6
            ? o + d.slice(0, -1) + "ろう"
            : o + d.slice(0, -1) + OR[d.slice(-1)] + "う";
  return {
    o,
    ob,
    vol,
    ps,
    R: s,
    h: k == 3 ? o : o + d.slice(0, -1),
    d: o + d,
    s: o + s,
    nai: o + n,
    te: o + te,
    ta: o + ta,
    ba: o + b,
    cau: o + (k == 3 ? "させて" : n + (k == 1 || k == 5 || k == 6 ? "せて" : "させて")),
    i,
    p,
    pa,
    a,
    nous,
    tu,
    sub,
    tag,
    dj: (ae ? "Je suis déjà " : "J'ai déjà ") + rs,
    qui: (ae ? "suis " : "ai ") + rs,
    tu2: (ae ? "es " : "as ") + rs,
    pe: (ae ? "Je ne suis pas encore " : "Je n'ai pas encore ") + rs,
  };
}
export const NOUNS: any[] = [
  ["りんご", "une pomme", "la pomme"],
  ["コーヒー", "du café", "le café"],
  ["本", "un livre", "le livre"],
  ["時計", "une montre", "la montre"],
  ["かばん", "un sac", "le sac"],
  ["辞書", "un dictionnaire", "le dictionnaire"],
];
export const TOOLS: any[] = [
  ["自転車", "en vélo"],
  ["電車", "en train"],
  ["バス", "en bus"],
  ["車", "en voiture"],
];
export const PLACES: any[] = [
  ["学校", "à l'école"],
  ["駅", "à la gare"],
  ["図書館", "à la bibliothèque"],
  ["会社", "au bureau"],
];
const SENS: any[] = [
    ["いい匂い", "une bonne odeur"],
    ["変な音", "un bruit étrange"],
    ["甘い味", "un goût sucré"],
  ],
  WEA = [
    ["雨が降る", "il pleuvra"],
    ["雪が降る", "il neigera"],
    ["暑くなる", "il fera plus chaud"],
  ],
  MAMA = [
    ["窓を開けた", "la fenêtre ouverte"],
    ["電気をつけた", "la lumière allumée"],
    ["靴を履いた", "les chaussures aux pieds"],
  ];
NOUNS.push(
  ...`傘|un parapluie|le parapluie;財布|un portefeuille|le portefeuille;鍵|une clé|la clé;切手|un timbre|le timbre;切符|un billet|le billet;鉛筆|un crayon|le crayon;万年筆|un stylo-plume|le stylo-plume;ボールペン|un stylo-bille|le stylo-bille;ノート|un cahier|le cahier;雑誌|un magazine|le magazine;新聞|un journal|le journal;地図|une carte|la carte;カメラ|un appareil photo|l'appareil photo;テレビ|une télévision|la télévision;ラジオ|une radio|la radio;ギター|une guitare|la guitare;ピアノ|un piano|le piano;眼鏡|des lunettes|les lunettes;シャツ|une chemise|la chemise;セーター|un pull|le pull;スカート|une jupe|la jupe;ズボン|un pantalon|le pantalon;ネクタイ|une cravate|la cravate;スリッパ|des pantoufles|les pantoufles;ハンカチ|un mouchoir|le mouchoir;花|des fleurs|les fleurs;椅子|une chaise|la chaise;机|un bureau|le bureau;ベッド|un lit|le lit;花瓶|un vase|le vase;鏡|un miroir|le miroir;人形|une poupée|la poupée;おもちゃ|un jouet|le jouet;お土産|un souvenir|le souvenir;薬|un médicament|le médicament;石鹸|un savon|le savon;ナイフ|un couteau|le couteau;フォーク|une fourchette|la fourchette;スプーン|une cuillère|la cuillère;皿|une assiette|l'assiette;茶碗|un bol|le bol;コップ|un verre|le verre;箸|des baguettes|les baguettes;葉書|une carte postale|la carte postale;封筒|une enveloppe|l'enveloppe;本棚|une bibliothèque|la bibliothèque;冷蔵庫|un réfrigérateur|le réfrigérateur;カーテン|un rideau|le rideau;布団|un futon|le futon;漫画|un manga|le manga;小説|un roman|le roman;ケーキ|un gâteau|le gâteau;パン|du pain|le pain;バター|du beurre|le beurre;ジャム|de la confiture|la confiture;サラダ|de la salade|la salade;サンドイッチ|un sandwich|le sandwich;お弁当|un bento|le bento;牛肉|du bœuf|le bœuf;豚肉|du porc|le porc;鶏肉|du poulet|le poulet;魚|du poisson|le poisson;米|du riz|le riz;醤油|de la sauce soja|la sauce soja;葡萄|du raisin|le raisin;オレンジ|une orange|l'orange;紅茶|du thé noir|le thé noir`
    .split(";")
    .map((s) => s.split("|")),
);
TOOLS.push(["タクシー", "en taxi"], ["地下鉄", "en métro"], ["オートバイ", "à moto"]);
PLACES.push(
  ["病院", "à l'hôpital"],
  ["大学", "à l'université"],
  ["レストラン", "au restaurant"],
  ["ホテル", "à l'hôtel"],
  ["デパート", "au grand magasin"],
  ["スーパー", "au supermarché"],
  ["喫茶店", "au café"],
  ["美術館", "au musée d'art"],
  ["工場", "à l'usine"],
  ["田舎", "à la campagne"],
  ["海岸", "au bord de la mer"],
  ["湖", "au lac"],
  ["山", "à la montagne"],
);
ADJ.push(
  ["安い", 0, "bon marché"],
  ["広い", 0, "spacieux"],
  ["狭い", 0, "exigu"],
  ["新しい", 0, "neuf"],
  ["小さい", 0, "petit"],
  ["暗い", 0, "sombre"],
  ["明るい", 0, "lumineux"],
  ["汚い", 0, "sale"],
  ["近い", 0, "proche"],
  ["遠い", 0, "éloigné"],
  ["素晴らしい", 0, "formidable"],
  ["美しい", 0, "beau"],
  ["綺麗", 1, "propre"],
  ["不便", 1, "peu pratique"],
  ["親切", 1, "accueillant"],
  ["安全", 1, "sûr"],
  ["危険", 1, "dangereux"],
  ["特別", 1, "spécial"],
  ["変", 1, "bizarre"],
);
export const ctx = (v: any, w: any) => ({
  v: MOT.test(v.d) ? mkV(pickVN()) : v,
  w,
  n: pick(NOUNS),
  t: pick(TOOLS),
  p: pick(PLACES),
  s: pick(SENS),
  e: pick(WEA),
  m: pick(MAMA),
});
export function mkA([j, t, f]: any) {
  const r = t ? j : j.slice(0, -1);
  return {
    j,
    r,
    f,
    k: t ? j + "に" : r + "く",
    neg: t ? j + "じゃない" : r + "くない",
    te: t ? j + "で" : r + "くて",
    pl: t ? j + "だ" : j,
    n: t ? j + "な" : j,
    ba: t ? j + "ならば" : r + "ければ",
  };
}
export const C = (s: any) => s[0].toUpperCase() + s.slice(1);
const H = "このホテルは";
/* ===== NOTIONS : [niveau, nom, sens, fonction(v,w)→[japonais,français], adj?] =====
   Pour ajouter une notion générée : ajouter une ligne ici. */
/* VARIANTES : autres sens / autres formes d'une notion (3e élément = sens illustré) */
const L = (l: any, f: any) => () => f(pick(l)),
  EV = [
    ["食事", "le repas"],
    ["授業", "le cours"],
    ["仕事", "le travail"],
  ],
  adjv = (f: any) => () => {
    const a = mkA(pick(ADJ));
    return f(a);
  };
const ALT: Record<string, any> = {
  "〜ことがある": [
    (v: any) => [
      `${v.d}こともあります。`,
      `Même si ce n'est pas habituel, il m'arrive de ${v.i}.`,
      "〜こともある : contraste / concession",
    ],
  ],
  "〜出す": [
    L(
      [
        ["かばんからノートを取り出しました。", "J'ai sorti un cahier du sac."],
        ["引き出しから鍵を取り出しました。", "J'ai sorti une clé du tiroir."],
      ],
      (x: any) => [x[0], x[1], "sortir de l'intérieur"],
    ),
    L(
      [
        ["新しい料理を作り出しました。", "J'ai inventé un nouveau plat."],
        ["新しい言葉を作り出しました。", "J'ai créé un nouveau mot."],
      ],
      (x: any) => [x[0], x[1], "créer quelque chose de nouveau"],
    ),
  ],
  "〜ていく": [
    L(
      [
        ["鳥が飛んでいきました。", "L'oiseau s'est envolé en s'éloignant de moi."],
        ["猫が走っていきました。", "Le chat s'est éloigné en courant."],
      ],
      (x: any) => [x[0], x[1], "élément qui s'éloigne du locuteur"],
    ),
  ],
  "〜ておく": [
    L(
      [
        ["そのままにしておいてください。", "Laissez-le tel quel."],
        ["ドアを開けておいてください。", "Laissez la porte ouverte."],
      ],
      (x: any) => [x[0], x[1], "maintenir la situation (statu quo)"],
    ),
  ],
  "〜てくる（変化・移動）": [
    L(
      [
        ["友達が走ってきました。", "Mon ami est venu vers moi en courant."],
        ["犬が走ってきました。", "Le chien est venu vers moi en courant."],
      ],
      (x: any) => [x[0], x[1], "mouvement vers le locuteur"],
    ),
  ],
  "〜てしまう": [
    (v: any) => [`${v.te}しまいました。`, `J'ai déjà complètement terminé de ${v.i}.`, "action complétée"],
  ],
  "〜と（結果）": [
    L(
      [
        ["このボタンを押すと、お湯が出ます。", "Si on appuie sur ce bouton, de l'eau chaude sort."],
        ["まっすぐ行くと、駅があります。", "Si vous allez tout droit, il y a la gare."],
        ["右に曲がると、銀行があります。", "Si vous tournez à droite, il y a une banque."],
      ],
      (x: any) => [x[0], x[1], "fonctionnement d'une machine / itinéraire"],
    ),
  ],
  "〜なら": [
    L(
      [
        [
          "お寿司なら、あの店がおいしいです。",
          "Pour les sushis, ce restaurant est bon.",
          "élaborer un point évoqué par l'interlocuteur",
        ],
        [
          "野菜は食べませんが、果物なら食べます。",
          "Je ne mange pas de légumes, mais des fruits, oui.",
          "restriction / opposition",
        ],
      ],
      (x: any) => x,
    ),
  ],
  "〜にくい": [
    L(
      [
        ["このカバンは丈夫で壊れにくいです。", "Ce sac est solide et ne se casse pas facilement."],
        [
          "今日は曇りなので、洗濯物が乾きにくいです。",
          "Il fait nuageux aujourd'hui, le linge sèche difficilement.",
        ],
        ["このガラスは割れにくいです。", "Ce verre ne se casse pas facilement."],
        ["この服は汚れにくいです。", "Ce vêtement ne se salit pas facilement."],
        ["この生地は破れにくいです。", "Ce tissu ne se déchire pas facilement."],
        ["この車は壊れにくいです。", "Cette voiture tombe rarement en panne."],
        ["この靴は滑りにくいです。", "Ces chaussures ne glissent pas facilement."],
        ["私は太りにくいです。", "Je ne grossis pas facilement."],
        ["私は風邪を引きにくいです。", "Je ne m'enrhume pas facilement."],
      ],
      (x: any) => [x[0], x[1], "résiste à se produire (propriété intrinsèque)"],
    ),
    L(
      [
        ["読みにくい字で書かないでください。", "N'écrivez pas avec une écriture difficile à lire."],
        ["使いにくいパソコンは欲しくないです。", "Je ne veux pas d'un ordinateur difficile à utiliser."],
        ["壊れにくいかばんを探しています。", "Je cherche un sac qui ne casse pas facilement."],
        ["割れにくいコップを買いました。", "J'ai acheté un verre qui ne se casse pas facilement."],
        ["汚れにくい服が欲しいです。", "Je veux des vêtements qui ne se salissent pas facilement."],
      ],
      (x: any) => [x[0], x[1], "にくい devant un nom"],
    ),
  ],
  "〜ところだ": [
    (v: any) => [`${v.te}いるところです。`, `Je suis en train de ${v.i}.`, "action en cours"],
    (v: any) => [`${v.ta}ところです。`, `Je viens de ${v.i}.`, "action tout juste terminée"],
  ],
  "〜ほうがいい": [(v: any) => [`${v.nai}ないほうがいいです。`, `Vous ne devriez pas ${v.i}.`]],
  "〜つもりだ": [(v: any) => [`${v.nai}ないつもりです。`, `Je n'ai pas l'intention de ${v.i}.`]],
  "〜ことにする": [(v: any) => [`${v.nai}ないことにしました。`, `J'ai décidé de ne pas ${v.i}.`]],
  "〜と思う": [adjv((a: any) => [`${H}${a.pl}と思います。`, `Je pense que cet hôtel est ${a.f}.`])],
  "〜かもしれない": [adjv((a: any) => [`${H}${a.j}かもしれません。`, `Cet hôtel est peut-être ${a.f}.`])],
  "〜はずだ": [adjv((a: any) => [`${H}${a.n}はずです。`, `Cet hôtel doit être ${a.f}.`])],
  "〜ても": [adjv((a: any) => [`${H}${a.te}も、泊まります。`, `Même si cet hôtel est ${a.f}, j'y séjournerai.`])],
  "〜ば": [
    adjv((a: any) => [`ホテルが${a.ba}、泊まりません。`, `Si l'hôtel est ${a.f}, je n'y séjournerai pas.`]),
  ],
  "〜ので": [adjv((a: any) => [`${H}${a.n}ので、泊まります。`, `Comme cet hôtel est ${a.f}, j'y séjournerai.`])],
  "〜あとで": [
    () => {
      const e = pick(EV);
      return [`${e[0]}のあとで、散歩します。`, `Après ${e[1]}, je me promène.`];
    },
  ],
  "〜前に": [
    () => {
      const e = pick(EV);
      return [`${e[0]}の前に、手を洗います。`, `Avant ${e[1]}, je me lave les mains.`];
    },
  ],
  "〜とき": [(v: any, w: any) => [`休みのとき、${w.s}ます。`, `Pendant les vacances, ${w.p}.`]],
  "〜ばかり": [
    L(
      [
        ["お菓子", "des gâteaux"],
        ["服", "des vêtements"],
        ["本", "des livres"],
      ],
      (x: any) => [`${x[0]}ばかり買っています。`, `J'achète sans arrêt ${x[1]}.`],
    ),
  ],
  "〜すぎる": [
    L(
      [
        ["ご飯を食べすぎました。", "J'ai trop mangé."],
        ["お茶を飲みすぎました。", "J'ai trop bu de thé."],
        ["宿題をしすぎました。", "J'ai trop fait de devoirs."],
      ],
      (x: any) => x,
    ),
  ],
  "あまり〜ない": [
    L(
      [
        ["あまり食べません。", "Je ne mange pas beaucoup."],
        ["あまり飲みません。", "Je ne bois pas beaucoup."],
        ["あまり勉強しません。", "Je n'étudie pas beaucoup."],
      ],
      (x: any) => x,
    ),
  ],
  "〜なる": [
    L(
      [
        ["医者になりました。", "Je suis devenu médecin."],
        ["先生になりました。", "Je suis devenu professeur."],
      ],
      (x: any) => x,
    ),
  ],
};
/* VARIANTES (2) : formes nom / adjectif / négation / nombres */
const ALT2: Record<string, any> = {
  "〜前に": [
    () => [
      `3日前に、日本に来ました。`,
      `Je suis venu au Japon il y a trois jours.`,
      "Nom (période) + 前に : « il y a… »",
    ],
  ],
  "〜と思う": [() => [`彼は先生だと思います。`, `Je pense qu'il est professeur.`]],
  "〜とき": [
    (v: any, w: any) => {
      const x = pick([
        ["暇な", "j'ai du temps libre"],
        ["忙しい", "je suis occupé"],
      ]);
      return [`${x[0]}とき、${w.s}ます。`, `Quand ${x[1]}, ${w.p}.`];
    },
  ],
  "〜間": [
    L(
      [
        ["若い間、よく旅行します。", "Tant que je suis jeune, je voyage souvent."],
        ["夏休みの間、日本にいます。", "Pendant les vacances d'été, je suis au Japon."],
      ],
      (x: any) => x,
    ),
  ],
  "〜そうです（様態）": [
    (a: any) => [`${H}${a.neg.replace(/ない$/, "なさそう")}です。`, `Cet hôtel n'a pas l'air ${a.f}.`],
  ],
  "〜はずだ": [() => [`彼は先生のはずです。`, `Il doit être professeur.`]],
  "〜かもしれない": [() => [`彼は先生かもしれません。`, `Il est peut-être professeur.`]],
  "〜みたいだ（推量）": [
    () => [`彼は先生みたいです。`, `Apparemment, il est professeur.`],
    adjv((a: any) => [`${H}${a.j}みたいです。`, `Apparemment, cet hôtel est ${a.f}.`]),
  ],
  "〜ので": [() => [`雨なので、行きません。`, `Comme il pleut, je n'y vais pas.`]],
  "〜のに（予想外）": [
    adjv((a: any) => [`${H}${a.n}のに、人が少ないです。`, `Alors que cet hôtel est ${a.f}, il y a peu de monde.`]),
    () => [`日曜日なのに、仕事です。`, `Alors que c'est dimanche, je travaille.`],
  ],
  "〜のは〜だ": [
    L(
      [
        ["寒いのは冬です。", "Ce qui est froid, c'est l'hiver."],
        ["一番大変なのは宿題です。", "Ce qui est le plus difficile, ce sont les devoirs."],
      ],
      (x: any) => x,
    ),
  ],
  "〜かどうか": [
    adjv((a: any) => [`このホテルが${a.j}かどうか分かりません。`, `Je ne sais pas si cet hôtel est ${a.f}.`]),
  ],
  "（疑問詞）〜か": [
    adjv((a: any) => [`どのホテルが${a.j}か分かりません。`, `Je ne sais pas quel hôtel est ${a.f}.`]),
  ],
  "〜ば": [() => [`雨ならば、行きません。`, `S'il pleut, je n'y vais pas.`]],
  "〜ても": [() => [`雨でも、行きます。`, `Même s'il pleut, j'y vais.`]],
  "〜て（理由）": [
    () => [`地震で、驚きました。`, `À cause du tremblement de terre, j'ai été surpris.`],
    () => {
      const v = mkV(pick(VERBS));
      return [`${v.te}、疲れました。`, `Parce que ${v.a}, je suis fatigué.`];
    },
  ],
  "〜まま": [
    L(
      [
        ["この町は昔のままです。", "Cette ville est restée comme autrefois."],
        ["ご飯を食べないまま、寝ました。", "Je me suis couché sans avoir mangé."],
      ],
      (x: any) => x,
    ),
  ],
  "〜みたいな／〜みたいに": [
    L(
      [
        ["先生", "un professeur"],
        ["母", "ma mère"],
      ],
      (x: any) => [`${x[0]}みたいに話したいです。`, `Je voudrais parler comme ${x[1]}.`],
    ),
  ],
  "〜は〜が、〜は（対比）": [
    L(
      [
        ["猫は好きですが、犬は嫌いです。", "J'aime les chats, mais je n'aime pas les chiens."],
        ["夏は暑いですが、冬は寒いです。", "L'été est chaud, mais l'hiver est froid."],
      ],
      (x: any) => x,
    ),
  ],
  "〜がいちばん": [
    L(
      [
        ["りんご", "les pommes"],
        ["みかん", "les mandarines"],
        ["バナナ", "les bananes"],
      ],
      (x: any) => [
        `果物の中で、${x[0]}が一番好きです。`,
        `Parmi les fruits, ce que j'aime le plus, ce sont ${x[1]}.`,
      ],
    ),
  ],
  "〜でしょう（確認）": [
    adjv((a: any) => [`${H}${a.j}でしょう？`, `Cet hôtel est ${a.f}, n'est-ce pas ?`]),
    () => [`彼は先生でしょう？`, `Il est professeur, n'est-ce pas ?`],
  ],
  "〜でしょう（推量）": [adjv((a: any) => [`${H}${a.j}でしょう。`, `Cet hôtel est probablement ${a.f}.`])],
  "〜ましょう": [() => [`はい、そうしましょう。`, `Oui, faisons ainsi.`, "répondre à une invitation"]],
  "〜に行きます（目的）": [
    (c: any) => [`${c.p[0]}へ${c.v.s}に来ました。`, `Je suis venu ${c.p[1]} pour ${c.v.i}.`, "に来ます"],
    (c: any) => [`家へ${c.v.s}に帰ります。`, `Je rentre à la maison pour ${c.v.i}.`, "に帰ります"],
    (c: any) => [`${c.p[0]}へ買い物に行きます。`, `Je vais ${c.p[1]} pour faire des courses.`, "Nom + に行きます"],
  ],
  "〜たらいいですか": [
    () => {
      const v = mkV(pick(VERBS)),
        x = pick([
          ["どこで", "Où"],
          ["いつ", "Quand"],
        ]);
      return [`${x[0]}${v.ta}らいいですか。`, `${x[1]} faut-il ${v.i} ?`];
    },
  ],
  "〜しか〜ない": [
    L(
      [
        ["りんごを二つしか食べませんでした。", "Je n'ai mangé que deux pommes."],
        ["本を三冊しか読みませんでした。", "Je n'ai lu que trois livres."],
      ],
      (x: any) => x,
    ),
  ],
  "〜だけ": [
    L(
      [
        ["りんごを二つだけ食べました。", "J'ai mangé seulement deux pommes."],
        ["本を一冊だけ読みました。", "J'ai lu seulement un livre."],
      ],
      (x: any) => x,
    ),
  ],
  "〜ために": [
    L(
      [
        ["家族", "ma famille"],
        ["勉強", "les études"],
      ],
      (x: any) => [`${x[0]}のために、働きます。`, `Pour ${x[1]}, je travaille.`],
    ),
  ],
  "〜たり〜たり": [
    () => {
      const v = mkV(pick(VERBS));
      return [`日曜日は${v.ta}りします。`, `Le dimanche, je fais des choses comme ${v.i}.`];
    },
  ],
};
for (const k in ALT2) ALT[k] = (ALT[k] || []).concat(ALT2[k]);
const tgE = (e: any) => (e.tag ? " (" + e.tag + ")" : ""),
  XE = (f: any) => () => {
    const e = mkE(pick(EVENTS_RAW)),
      r = f(e);
    r[1] += tgE(e);
    return r;
  },
  XEN = (f: any) => () => {
    const e = mkE(pick(EVENTS_RAW.filter((r) => !r[8]))),
      r = f(e);
    r[1] += tgE(e);
    return r;
  },
  XEW = (f: any) => (v: any, w: any) => {
    const e = mkE(pick(EVENTS_RAW)),
      r = f(e, w);
    r[1] += tgE(e);
    return r;
  };
const ALT3: Record<string, any> = {
  "〜と思う": [XE((e: any) => [`${e.d}と思います。`, `Je pense que ${e.p}.`])],
  "〜かもしれない": [XE((e: any) => [`${e.d}かもしれません。`, `Peut-être que ${e.p}.`])],
  "〜はずだ": [XE((e: any) => [`${e.d}はずです。`, `${C(e.p)}, normalement.`])],
  "〜ので": [XEW((e: any, w: any) => [`${e.d}ので、${w.s}ます。`, `Comme ${e.p}, ${w.p}.`])],
  "〜とき": [XEW((e: any, w: any) => [`${e.d}とき、${w.s}ます。`, `Quand ${e.p}, ${w.p}.`])],
  "〜ても": [XEW((e: any, w: any) => [`${e.te}も、${w.s}ます。`, `Même si ${e.p}, ${w.p}.`])],
  "〜ば": [XEW((e: any, w: any) => [`${e.ba}、${w.s}ます。`, `Si ${e.p}, ${w.p}.`])],
  "〜と（結果）": [XEW((e: any, w: any) => [`${e.d}と、${w.s}ます。`, `Chaque fois que ${e.p}, ${w.p}.`])],
  "〜のに（予想外）": [XEW((e: any, w: any) => [`${e.d}のに、${w.s}ます。`, `Alors que ${e.p}, ${w.p}.`])],
  "〜みたいだ（推量）": [XE((e: any) => [`${e.d}みたいです。`, `Apparemment, ${e.p}.`])],
  "〜でしょう（推量）": [XE((e: any) => [`${e.d}でしょう。`, `Probablement, ${e.p}.`])],
  "〜そうです（伝聞）": [XE((e: any) => [`${e.d}そうです。`, `Il paraît que ${e.p}.`])],
  "〜そうです（直前）": [XEN((e: any) => [`${e.s}そうです。`, `On dirait que ${e.fut}.`])],
  "〜かどうか": [XE((e: any) => [`${e.d}かどうか分かりません。`, `Je ne sais pas si ${e.p}.`])],
  "（疑問詞）〜か": [
    XE((e: any) => {
      const q = pick([
        ["いつ", "quand"],
        ["どうして", "pourquoi"],
      ]);
      return [`${q[0]}${e.d}か分かりません。`, `Je ne sais pas ${q[1]} ${e.p}.`];
    }),
  ],
  "〜ところだ": [XE((e: any) => [`${e.te}いるところです。`, `En ce moment, ${e.p}.`, "action en cours"])],
  "〜たばかり": [XE((e: any) => [`${e.ta}ばかりです。`, `${C(e.vd)}.`])],
  "〜はじめる": [XEN((e: any) => [`${e.s}はじめました。`, `${C(e.start)}.`])],
  "〜つづける": [XEN((e: any) => [`${e.s}つづけます。`, `${C(e.cont)}.`])],
  "〜出す": [XEN((e: any) => [`${e.s}出しました。`, `${C(e.start)} tout à coup.`, "se mettre soudain à"])],
  "〜てしまう": [XEN((e: any) => [`${e.te}しまいました。`, `Hélas, ${e.pc}.`, "regret / contrariété"])],
  "（自動詞）ている": [XE((e: any) => [`${e.te}います。`, `${C(e.p)}.`, "état ou action en cours"])],
};
for (const k in ALT3) ALT[k] = (ALT[k] || []).concat(ALT3[k]);
export const NEGRE = /(\bne (?:\S+ )?pas (?!être\b)\S+) (?:du|de la|des|un|une) (\S+)/g,
  negRep = (m: any, a: any, w: any) => a + " " + (/^[aeiouyéèêhâîôû]/i.test(w) ? "d'" + w : "de " + w);
const EFF: any[] = [
  ["毎日練習します", "je m'entraîne tous les jours"],
  ["毎日少しずつ勉強します", "j'étudie un peu chaque jour"],
  ["メモをしておきます", "je prends des notes à l'avance"],
  ["早めに準備しておきます", "je me prépare à l'avance"],
  ["毎朝早く起きます", "je me lève tôt chaque matin"],
];
const TM: any[] = [
  ["来年", "L'année prochaine"],
  ["来月", "Le mois prochain"],
  ["来週", "La semaine prochaine"],
  ["明日", "Demain"],
];
const SEAS: any[] = [
  ["夏", "estivale", "l'été"],
  ["冬", "hivernale", "l'hiver"],
  ["春", "printanière", "le printemps"],
  ["秋", "automnale", "l'automne"],
];
const PERS: any[] = [
    ["彼", "lui"],
    ["田中さん", "M. Tanaka"],
    ["先生", "le professeur"],
    ["姉", "ma sœur"],
  ],
  ABIL = [
    ["日本語が上手に話せる", "parler japonais aussi bien"],
    ["料理が上手に作れる", "cuisiner aussi bien"],
    ["速く走れる", "courir aussi vite"],
    ["ピアノが上手に弾ける", "jouer du piano aussi bien"],
  ];
const CITY: any[] = [
  ["大阪", "Osaka", "賑やかな街", "des villes animées"],
  ["京都", "Kyoto", "静かな街", "des villes calmes"],
  ["東京", "Tokyo", "大きな街", "de grandes villes"],
];
const RS = () => {
  const e = mkE(pick(EVENTS_RAW)),
    past = Math.random() < 0.5,
    r = past
      ? [`${e.ta}らしいです。`, `Il paraît que ${e.pc}.`, "ouï-dire, fait passé"]
      : [`${e.d}らしいです。`, `Il paraît que ${e.p}.`, "ouï-dire, fait en cours ou prévu"];
  r[1] += tgE(e);
  return r;
};
const L2 = (l: any, lab: any) => L(l, (x: any) => [x[0], x[1], lab]);
ALT["〜ような／〜ように（例示）"] = [
  () => {
    const c = pick(CITY);
    return [
      `私は${c[0]}のような${c[2]}が好きです。`,
      `J'aime ${c[3]} comme ${c[1]}.`,
      "nom + のような + nom",
    ];
  },
  L(
    [
      [
        "彼はまだ小学生なのに、大人が読むような難しい本を読んでいます。",
        "Il est encore à l'école primaire, mais il lit des livres compliqués, du genre de ceux que lisent les adultes.",
      ],
      ["私は大阪のような賑やかな街が好きです。", "J'aime les villes animées comme Osaka."],
      [
        "彼のように日本語が上手に話せるようになりたい。",
        "Je voudrais pouvoir parler japonais aussi bien que lui.",
      ],
      [
        "子供でもわかるように、わかりやすい言葉で説明してください。",
        "Explique avec des mots simples, de façon à ce que même un enfant comprenne, s'il te plaît.",
      ],
      [
        "（例えば）トムさんのように日本語が上手に話せるようになりたい。",
        "Je voudrais pouvoir parler japonais aussi bien que Tom, par exemple.",
      ],
    ],
    (x: any) => [x[0], x[1], "exemple donné pour illustrer"],
  ),
];
ALT["〜ように（目標・期待）"] = [
  L2(
    [
      [
        "おじいちゃんに聞こえるように、大きな声で話します。",
        "Je parle fort pour que papy entende ce que je dis.",
      ],
      ["忘れないように、メモをしておきます。", "J'écris un mémo pour ne pas oublier."],
      [
        "地震が起きても慌てないように、家族との連絡方法を決めておきます。",
        "Pour ne pas paniquer en cas de séisme, nous décidons à l'avance comment nous contacter en famille.",
      ],
      [
        "明日、遠足でしょ？ ちゃんと起きられるように、今夜は早く寝なさい。",
        "Tu as une sortie scolaire demain, n'est-ce pas ? Couche-toi tôt ce soir pour pouvoir te réveiller correctement.",
      ],
      ["息子が試験に受かるようにお祈りします。", "Je prie pour que mon fils réussisse son examen."],
    ],
    "but ou souhait (verbe non volitionnel)",
  ),
];
ALT["〜ようにしている"] = [
  (v: any) => [`${v.nai}ないようにしています。`, `J'évite de ${v.i}.`, "habitude de s'abstenir"],
  L2(
    [
      [
        "就職してからは、毎日新聞を読むようにしています。",
        "Depuis que j'ai commencé mon emploi, j'ai pris l'habitude de lire le journal tous les jours.",
      ],
      [
        "電車では空いていても、座らないようにしています。",
        "Même quand il y a des places libres dans le train, je m'abstiens de m'asseoir.",
      ],
      [
        "授業で習ったことは、家に帰ってからすぐに復習するようにしています。",
        "J'ai pris l'habitude de réviser ce que j'ai appris en cours dès que je rentre chez moi.",
      ],
      ["すみません、お酒は飲まないようにしているんです。", "Je suis désolé, j'évite de boire de l'alcool."],
    ],
    "habitude déjà en place",
  ),
];
ALT["〜ようにする"] = [
  (v: any) => [
    `明日から、${v.nai}ないようにします。`,
    `À partir de demain, je vais m'efforcer de ne pas ${v.i}.`,
    "décision de s'abstenir, à partir de maintenant",
  ],
  L2(
    [
      [
        "体のことが心配になって来たので、しばらくタバコは吸わないようにします。",
        "Je commence à m'inquiéter pour ma santé, donc je vais m'efforcer de ne pas fumer pendant un moment.",
      ],
      [
        "明日から毎朝10分ジョギングするようにします。",
        "Je vais m'efforcer de faire 10 minutes de jogging tous les matins à partir de demain.",
      ],
      [
        "すみません、明日からは絶対に遅刻しないようにします。",
        "Je suis désolé, je vais tout faire pour ne plus être en retard à partir de demain.",
      ],
      [
        "今日から毎日朝と夜にシャドーイングの練習をするようにします。",
        "Je vais m'entraîner au shadowing tous les jours, matin et soir, à partir d'aujourd'hui.",
      ],
    ],
    "décision d'effort à partir de maintenant",
  ),
];
ALT["〜ようになる／〜なくなる"] = [
  (v: any) => [`${v.ps}なくなりました。`, `Je ne peux plus ${v.i}.`, "ne plus pouvoir (〜なくなる)"],
  (v: any) => [`${v.d}ようになりました。`, `Je me suis mis à ${v.i}.`, "changement d'habitude"],
  L2(
    [
      [
        "以前よりも給料がだいぶ増えたので、一人で暮らしていけるようになりました。",
        "Mon salaire a considérablement augmenté comparé à avant, je peux désormais vivre seul.",
      ],
      [
        "うちの子は一人で自転車に乗れるようになりました。",
        "Mon enfant sait maintenant faire du vélo tout seul.",
      ],
      [
        "年をとったせいで、小さな文字が見えなくなってきました。",
        "À cause de l'âge, j'ai de plus en plus de mal à voir les petits caractères.",
      ],
      [
        "終電を逃して、帰れなくなりました。",
        "Comme j'ai raté le dernier train, je ne peux plus rentrer chez moi.",
      ],
    ],
    "changement de situation ou de capacité",
  ),
];
ALT["〜予定だ"] = [
  (v: any) => [`${v.d}予定はありません。`, `Je n'ai pas prévu de ${v.i}.`, "pas de programme prévu"],
  L2(
    [
      ["僕たちは来年、結婚する予定です。", "Nous avons prévu de nous marier l'année prochaine."],
      [
        "大学を卒業したら、国へ帰る予定です。",
        "J'ai prévu de rentrer dans mon pays après avoir obtenu mon diplôme universitaire.",
      ],
      [
        "来月から、他の部署へ異動の予定です。",
        "Je dois être muté dans un autre service à partir du mois prochain.",
      ],
      ["次のテストは12月5日の予定です。", "La prochaine évaluation est prévue pour le 5 décembre."],
      ["会議は来週の月曜日の予定です。", "La réunion est prévue pour lundi prochain."],
    ],
    "programme déjà fixé (nom + の + 予定だ aussi)",
  ),
];
ALT["〜らしい（推量）"] = [
  adjv((a: any) => [`${H}${a.j}らしいです。`, `Il paraît que cet hôtel est ${a.f}.`, "adjectif + らしい"]),
  L2(
    [
      ["明日は雨らしいです。", "Il paraît qu'il va pleuvoir demain."],
      ["今日は休みらしいです。", "Il paraît que c'est congé aujourd'hui."],
      ["来週は試験らしいです。", "Il paraît qu'il y a un examen la semaine prochaine."],
    ],
    "nom + らしい (ouï-dire)",
  ),
  L2(
    [
      [
        "木村さん、来月で会社を辞めるらしいよ。",
        "Il semblerait que M. Kimura quitte l'entreprise le mois prochain.",
      ],
      [
        "あのレストランのハンバーグはとっても美味しいらしいよ。",
        "Il paraît que le steak haché de ce restaurant est très bon.",
      ],
      [
        "新しい先生は英語、中国語、韓国語がペラペラらしいよ。",
        "Il semblerait que le nouveau professeur parle couramment anglais, chinois et coréen.",
      ],
      ["明日は雨らしいよ。", "Il paraît qu'il va pleuvoir demain."],
    ],
    "conjecture d'après une information entendue",
  ),
];
ALT["Nらしい（典型）"] = [
  () => {
    const s = pick(SEAS);
    return [`今日は${s[0]}らしくない日です。`, `Aujourd'hui, la journée est peu ${s[1]}.`, "Nらしくない"];
  },
  L2(
    [
      [
        "子供は子供らしく、外で遊んだほうがいいです。",
        "Les enfants devraient jouer dehors, comme le font les enfants.",
      ],
      [
        "学生は学生らしく、もっと勉強したほうがいいです。",
        "Les étudiants devraient étudier davantage, comme il convient à des étudiants.",
      ],
      [
        "先生は先生らしく、落ち着いて話したほうがいいです。",
        "Un professeur devrait parler calmement, comme il sied à un professeur.",
      ],
    ],
    "Nらしく : se comporter selon son rôle",
  ),
  L2(
    [
      [
        "彼はまだ入社1年目なのに、毎日、新入社員らしくない格好で会社へ来ている。",
        "Bien qu'il n'en soit qu'à sa première année dans l'entreprise, il vient tous les jours avec une tenue qui ne correspond pas à ce qu'on attend d'un nouvel employé.",
      ],
      [
        "約束の時間の5分前には着いてるなんて、日本人らしいね。",
        "Arriver 5 minutes avant l'heure du rendez-vous, c'est bien les Japonais, ça !",
      ],
      [
        "この会社にいても自分らしく働くことは難しいから、自分の会社を作ろうと思っている。",
        "Même en restant dans cette entreprise, il est difficile de travailler en étant fidèle à moi-même, alors je pense créer la mienne.",
      ],
    ],
    "typique du nom (Nらしい / Nらしく / Nらしくない)",
  ),
];
PERS.push(["山田さん", "M. Yamada"]);
ABIL.push(["英語が上手に話せる", "parler anglais aussi bien"], ["歌が上手に歌える", "chanter aussi bien"]);
CITY.push(
  ["奈良", "Nara", "古い街", "des villes anciennes"],
  ["札幌", "Sapporo", "広い街", "des villes étendues"],
);
ALT["〜ような／〜ように（例示）"].push(
  L2(
    [
      [
        "子どもでも読めるような簡単な本を探しています。",
        "Je cherche un livre simple, du genre de ceux que même un enfant pourrait lire.",
      ],
      [
        "大人が使うような道具は、子どもには危ないです。",
        "Les outils du genre de ceux qu'utilisent les adultes sont dangereux pour les enfants.",
      ],
      [
        "日本人が食べるような料理を作ってみたいです。",
        "Je voudrais essayer de cuisiner des plats du genre de ceux que mangent les Japonais.",
      ],
      [
        "東京のように人が多い町は、あまり好きではありません。",
        "Je n'aime pas trop les villes très peuplées comme Tokyo.",
      ],
    ],
    "exemple donné pour illustrer",
  ),
);
ALT["〜ように（目標・期待）"].push(
  L2(
    [
      [
        "風邪をひかないように、暖かい服を着ます。",
        "Je mets des vêtements chauds pour ne pas attraper froid.",
      ],
      ["ドアが開かないように、鍵をかけます。", "Je ferme à clé pour que la porte ne s'ouvre pas."],
      ["遅れないように、早く家を出ます。", "Je pars tôt de chez moi pour ne pas être en retard."],
      ["落とさないように、ゆっくり運んでください。", "Portez-le lentement pour ne pas le faire tomber."],
    ],
    "but : ne pas… (forme négative + ように)",
  ),
);
ALT["Nらしい（典型）"].push(
  L2(
    [
      [
        "彼はとても先生らしい人です。",
        "C'est quelqu'un qui incarne bien l'idée qu'on se fait d'un professeur.",
      ],
      ["彼女は母親らしい優しい人です。", "C'est une personne douce, comme on s'imagine une mère."],
      ["ここは京都らしい静かな通りです。", "C'est une rue tranquille, bien dans l'esprit de Kyoto."],
      [
        "今日は冬らしい寒い日ですね。",
        "Aujourd'hui, c'est une journée froide, bien hivernale, n'est-ce pas ?",
      ],
      ["自分らしく生きたいです。", "Je veux vivre en étant fidèle à moi-même."],
      [
        "大人は大人らしく、落ち着いて行動したほうがいいです。",
        "Les adultes devraient se comporter calmement, comme il convient à des adultes.",
      ],
    ],
    "typique du nom (Nらしい / Nらしく)",
  ),
);
const SEAS2: any[] = [
  ["夏", "暑い", "chaude", "chaud", "estivale", "estival", "estivaux", "涼しい", "fraîches"],
  ["冬", "寒い", "froide", "froid", "hivernale", "hivernal", "hivernaux", "暖かい", "douces"],
  ["春", "暖かい", "douce", "doux", "printanière", "printanier", "printaniers", "寒い", "froides"],
  ["秋", "涼しい", "fraîche", "frais", "automnale", "automnal", "automnaux", "暑い", "chaudes"],
];
const ROLE: any[] = [
  ["子供", "les enfants", 1, "jouer dehors", "外で遊んだ", "comme il convient à des enfants"],
  ["学生", "les étudiants", 1, "étudier davantage", "もっと勉強した", "comme il convient à des étudiants"],
  ["先生", "un professeur", 0, "parler calmement", "落ち着いて話した", "comme il sied à un professeur"],
  [
    "大人",
    "les adultes",
    1,
    "se comporter calmement",
    "落ち着いて行動した",
    "comme il convient à des adultes",
  ],
  [
    "社会人",
    "les adultes actifs",
    1,
    "respecter les horaires",
    "時間を守った",
    "comme il convient à des professionnels",
  ],
  ["親", "les parents", 1, "donner l'exemple", "お手本を見せた", "comme il convient à des parents"],
  ["医者", "un médecin", 0, "rester calme", "落ち着いていた", "comme il sied à un médecin"],
];
const RNEG: any[] = [
    ["大人", "d'un adulte"],
    ["先生", "d'un professeur"],
    ["学生", "d'un étudiant"],
    ["社会人", "d'un professionnel"],
    ["医者", "d'un médecin"],
  ],
  BEH = [
    ["そんな言い方は", "Cette façon de parler"],
    ["その服は", "Cette tenue"],
    ["あの態度は", "Cette attitude"],
    ["そんな考え方は", "Cette façon de penser"],
  ];
const NRS = () => {
  const s = pick(SEAS2),
    r = Math.random();
  if (r < 0.2)
    return [
      `今日は${s[0]}らしい${s[1]}日です。`,
      `Aujourd'hui, c'est une journée ${s[2]}, typiquement ${s[4]}.`,
      "Nらしい : typique du nom",
    ];
  if (r < 0.38)
    return [
      `今日は${s[0]}らしい${s[1]}天気ですね。`,
      `Aujourd'hui, il fait un temps ${s[3]}, bien ${s[5]}, n'est-ce pas ?`,
      "Nらしい : typique du nom",
    ];
  if (r < 0.53)
    return [
      `${s[0]}らしくない${s[7]}日が続いています。`,
      `Des journées ${s[8]}, peu ${s[4]}s, se succèdent.`,
      "Nらしくない",
    ];
  if (r < 0.63)
    return [
      `${s[0]}らしい服を着ています。`,
      `Je porte des vêtements typiquement ${s[6]}.`,
      "Nらしい : typique du nom",
    ];
  if (r < 0.83) {
    const q = pick(ROLE);
    return [
      `${q[0]}は${q[0]}らしく、${q[4]}ほうがいいです。`,
      `${C(q[1])} ${q[2] ? "devraient" : "devrait"} ${q[3]}, ${q[5]}.`,
      "Nらしく : se comporter selon son rôle",
    ];
  }
  const q = pick(RNEG),
    b = pick(BEH);
  return [`${b[0]}${q[0]}らしくないです。`, `${b[1]} n'est pas digne ${q[1]}.`, "Nらしくない"];
};
ALT["Nらしい（典型）"].push(
  L2(
    [
      ["これは日本らしいお土産です。", "C'est un souvenir typiquement japonais."],
      ["この店は京都らしい雰囲気があります。", "Ce magasin a une atmosphère bien dans l'esprit de Kyoto."],
      ["今日は秋らしい爽やかな天気です。", "Aujourd'hui, il fait un temps frais et agréable, bien automnal."],
      ["子どもらしい笑顔ですね。", "Quel sourire d'enfant, tout à fait typique !"],
      [
        "彼女は看護師らしく、優しい声で話します。",
        "Elle parle d'une voix douce, comme il sied à une infirmière.",
      ],
      ["学生らしい服装で来てください。", "Venez dans une tenue digne d'un étudiant."],
      [
        "自分らしく働ける会社を探しています。",
        "Je cherche une entreprise où je peux travailler en étant fidèle à moi-même.",
      ],
      ["自分らしくいられる場所が好きです。", "J'aime les endroits où je peux être moi-même."],
    ],
    "typique du nom (Nらしい / Nらしく)",
  ),
);
const VN: any[] = [
  [
    "大人が読む",
    "難しい本",
    "les livres difficiles, du genre de ceux que lisent les adultes",
    "un livre difficile, du genre de ceux que lisent les adultes",
  ],
  [
    "子どもでも食べられる",
    "簡単な料理",
    "les plats simples que même un enfant pourrait manger",
    "un plat simple que même un enfant pourrait manger",
  ],
  [
    "母が作る",
    "おいしい料理",
    "les bons plats, comme ceux que prépare ma mère",
    "un bon plat, comme ceux que prépare ma mère",
  ],
  [
    "日本人が使う",
    "丁寧な言葉",
    "les expressions polies, comme celles qu'emploient les Japonais",
    "une expression polie, comme celles qu'emploient les Japonais",
  ],
  [
    "毎日着られる",
    "楽な服",
    "les vêtements confortables que l'on peut porter tous les jours",
    "un vêtement confortable que l'on peut porter tous les jours",
  ],
  [
    "旅行に持って行ける",
    "小さいかばん",
    "les petits sacs que l'on peut emporter en voyage",
    "un petit sac que l'on peut emporter en voyage",
  ],
  [
    "みんなが楽しめる",
    "おもしろい映画",
    "les films amusants que tout le monde peut apprécier",
    "un film amusant que tout le monde peut apprécier",
  ],
];
const JOB: any[] = [
    ["先生", "un professeur"],
    ["医者", "un médecin"],
    ["料理人", "un cuisinier"],
    ["歌手", "un chanteur"],
    ["作家", "un écrivain"],
  ],
  ADJP = [
    ["優しい", "gentille"],
    ["明るい", "joyeuse"],
    ["親切な", "serviable"],
    ["強い", "forte"],
  ];
ALT["〜ような／〜ように（例示）"].push(
  () => {
    const x = pick(VN);
    return Math.random() < 0.5
      ? [`私は${x[0]}ような${x[1]}が好きです。`, `J'aime ${x[2]}.`, "verbe + ような + nom"]
      : [`${x[0]}ような${x[1]}を探しています。`, `Je cherche ${x[3]}.`, "verbe + ような + nom"];
  },
  () => {
    let p, j;
    do {
      p = pick(PERS);
      j = pick(JOB);
    } while (p[0] == j[0]);
    return [
      `${p[0]}のような${j[0]}になりたいです。`,
      `Je voudrais devenir ${j[1]} comme ${p[1]}.`,
      "nom + のような + nom",
    ];
  },
  () => {
    const p = pick(PERS),
      a = pick(ADJP);
    return [
      `${p[0]}のように${a[0]}人になりたいです。`,
      `Je voudrais devenir une personne ${a[1]} comme ${p[1]}.`,
      "nom + のように + adjectif",
    ];
  },
  L2(
    [
      [
        "誰にでもわかるように、簡単な言葉で話してください。",
        "Parlez avec des mots simples, de façon à ce que tout le monde comprenne.",
      ],
      ["私が言うように、やってみてください。", "Essayez de faire comme je vous le dis."],
      [
        "先生が話すように、ゆっくり話したいです。",
        "Je voudrais parler lentement, comme le fait le professeur.",
      ],
      ["このような問題は、よくあります。", "Les problèmes de ce genre sont fréquents."],
      [
        "あなたのような優しい人に会えてよかったです。",
        "Je suis content d'avoir rencontré une personne gentille comme vous.",
      ],
      ["ここのような静かなカフェを探しています。", "Je cherche un café calme, comme celui-ci."],
    ],
    "exemple, ou « comme » / « de façon à »",
  ),
);
const NAMES: any[] = [
    ["山田さん", "M. Yamada"],
    ["田中さん", "M. Tanaka"],
    ["木村さん", "M. Kimura"],
    ["鈴木さん", "M. Suzuki"],
  ],
  PRED = [
    ["来月、会社を辞める", "quitte l'entreprise le mois prochain"],
    ["昨日、会社を休んだ", "a pris un congé hier"],
    ["来年、結婚する", "se marie l'année prochaine"],
    ["もう家に帰った", "est déjà rentré chez lui"],
    ["毎朝ジョギングをしている", "fait du jogging tous les matins"],
    ["日本語がペラペラ", "parle couramment japonais"],
  ];
const NN2: any[] = [
  ["明日は雨", "il va pleuvoir demain"],
  ["今日は休み", "c'est congé aujourd'hui"],
  ["来週は試験", "il y a un examen la semaine prochaine"],
  ["明日は雪", "il va neiger demain"],
  ["あの店は休み", "ce magasin est fermé"],
  ["駅の前は工事", "il y a des travaux devant la gare"],
  ["今週末は晴れ", "il fera beau ce week-end"],
  ["彼は留守", "il est absent"],
];
ALT["〜らしい（推量）"].push(
  () => {
    const n = pick(NAMES),
      q = pick(PRED);
    return [
      `${n[0]}は${q[0]}らしいです。`,
      `Il paraît que ${n[1]} ${q[1]}.`,
      "verbe ou nom + らしい (ouï-dire)",
    ];
  },
  () => {
    const x = pick(NN2);
    return [`${x[0]}らしいです。`, `Il paraît que ${x[1]}.`, "nom + らしい (ouï-dire)"];
  },
  L2(
    [
      ["あの二人は来年結婚するらしいです。", "Il paraît que ces deux-là se marient l'année prochaine."],
      ["新しい店が駅の前にできるらしいです。", "Il paraît qu'un nouveau magasin va ouvrir devant la gare."],
      [
        "先生は来週、海外へ出張するらしいです。",
        "Il paraît que le professeur part en déplacement à l'étranger la semaine prochaine.",
      ],
      ["彼は日本語が全然話せないらしい。", "Il paraît qu'il ne parle pas du tout japonais."],
      ["あの映画はおもしろくなかったらしいよ。", "Il paraît que ce film n'était pas intéressant."],
      ["隣の人は犬を飼っているらしいです。", "Il paraît que mon voisin a un chien."],
      ["山田さんは昨日の試験に落ちたらしいです。", "Il paraît que M. Yamada a échoué à l'examen d'hier."],
    ],
    "conjecture d'après une information entendue",
  ),
);

const YE = () => {
  const e = mkE(pick(EVENTS_RAW)),
    past = Math.random() < 0.5,
    r = past
      ? [`${e.ta}ようです。`, `On dirait que ${e.pc}.`, "événement déjà arrivé"]
      : [`${e.d}ようです。`, `On dirait que ${e.p}.`, "événement en cours ou prévu"];
  r[1] += tgE(e);
  return r;
};
const YNN: any[] = [
  ["先生", "professeur"],
  ["学生", "étudiant"],
  ["医者", "médecin"],
  ["留守", "absent"],
];
ALT["〜ようだ（推量）"] = [
  adjv((a: any) => [`${H}${a.n}ようです。`, `On dirait que cet hôtel est ${a.f}.`, "adjectif + ようだ"]),
  adjv((a: any) => [
    `${H}${a.neg}ようです。`,
    `On dirait que cet hôtel n'est pas ${a.f}.`,
    "adjectif négatif + ようだ",
  ]),
  () => {
    const n = pick(YNN);
    return [`彼は${n[0]}のようです。`, `On dirait qu'il est ${n[1]}.`, "nom + のようだ"];
  },
  L(
    [
      ["あの二人は喧嘩したようです。", "On dirait que ces deux personnes se sont disputées."],
      [
        "このりんごはおいしそう……いや、おいしいようだ。",
        "Cette pomme a l'air délicieuse… non, on dirait bien qu'elle est délicieuse.",
      ],
      ["あの店員さんはとても親切なようだ。", "Cet employé du magasin paraît très gentil."],
      ["どうやら彼は留守のようです。", "Apparemment, il est absent de chez lui."],
      ["天気予報によると、雨が降るようだ。", "D'après la météo, on dirait qu'il va pleuvoir."],
      [
        "彼の机には誰もいない。もう帰ったようだ。",
        "Il n'y a personne à son bureau. On dirait qu'il est déjà rentré.",
      ],
    ],
    (x: any) => [x[0], x[1], "conjecture d'après un indice vu ou entendu"],
  ),
];
ALT["〜ようと思う"] = [
  (v: any) => [
    `今日はもう${v.vol}と思います。`,
    `Je pense ${v.i} dès maintenant.`,
    "décision prise au moment de parler",
  ],
  L(
    [
      [
        "今日は給料日なので、欲しかったゲームを買おうと思います。",
        "C'est le jour de paie aujourd'hui, alors je pense acheter un jeu que je voulais.",
      ],
      [
        "早く仕事が終わったので、ちょっと飲みに行こうと思います。",
        "J'ai fini le travail tôt, alors je pense aller boire un verre.",
      ],
      [
        "体調が悪いので、今日はもう帰ろうと思います。",
        "Je ne me sens pas très bien, je pense rentrer chez moi dès maintenant.",
      ],
      [
        "授業が簡単すぎるので、もう少し難しい本を買って自分で勉強しようと思います。",
        "Le cours est trop facile, donc je pense acheter un livre un peu plus difficile et étudier par moi-même.",
      ],
    ],
    (x: any) => [x[0], x[1], "décision prise au moment de parler"],
  ),
];
ALT["〜ようと思っている"] = [
  (v: any) => [
    `前から${v.vol}と思っています。`,
    `Depuis un moment, je compte ${v.i}.`,
    "projet déjà en tête depuis un moment",
  ],
  (v: any) => [
    `${v.vol}と思っているんですが、どうですか。`,
    `Je compte ${v.i}, qu'en pensez-vous ?`,
    "projet déjà en tête, on demande un avis",
  ],
  L(
    [
      [
        "大学を卒業したら、国へ帰ろうと思っています。",
        "Je compte rentrer dans mon pays après avoir obtenu mon diplôme universitaire.",
      ],
      ["将来はマレーシアに住もうと思っています。", "Plus tard, je compte vivre en Malaisie."],
      ["この本を買おうと思っているんですが、どうですか。", "Je compte acheter ce livre, qu'en penses-tu ?"],
      [
        "今度の記念日に彼女にプロポーズしようと思っています。",
        "Je compte demander ma petite amie en mariage lors de notre prochain anniversaire.",
      ],
    ],
    (x: any) => [x[0], x[1], "projet déjà en tête depuis un moment"],
  ),
];

ALT["〜やすい"] = [
  L(
    [
      ["この漢字は覚えやすいです。", "Ce kanji est facile à retenir."],
      ["この辞書は使いやすいです。", "Ce dictionnaire est facile à utiliser."],
      ["この本は読みやすいです。", "Ce livre est facile à lire."],
      ["この靴は歩きやすいです。", "Ces chaussures sont confortables pour marcher."],
      [
        "働きやすい環境で仕事がしたいです。",
        "Je veux un travail dans un environnement où il est agréable de travailler.",
      ],
    ],
    (x: any) => [x[0], x[1], "facile à faire"],
  ),
  L(
    [
      [
        "この入れ物は割れやすいので、気をつけてください。",
        "Ce récipient se casse facilement, alors faites attention.",
      ],
      ["私は太りやすいです。", "Je prends du poids facilement."],
      ["私は風邪を引きやすいです。", "Je m'enrhume facilement."],
      ["この道は滑りやすいです。", "On glisse facilement sur cette route."],
      ["この紙は破れやすいです。", "Ce papier se déchire facilement."],
      ["このグラスは割れやすいです。", "Ce verre se casse facilement."],
      ["この服は汚れやすいです。", "Ce vêtement se salit facilement."],
      ["子どもは風邪を引きやすいです。", "Les enfants s'enrhument facilement."],
      ["この車は壊れやすいです。", "Cette voiture tombe facilement en panne."],
    ],
    (x: any) => [x[0], x[1], "un état se produit facilement"],
  ),
  L(
    [
      ["使いやすいパソコンが欲しいです。", "Je veux un ordinateur facile à utiliser."],
      ["読みやすい字で書いてください。", "Écrivez avec une écriture facile à lire."],
      ["分かりやすい説明をお願いします。", "Une explication facile à comprendre, s'il vous plaît."],
    ],
    (x: any) => [x[0], x[1], "やすい devant un nom"],
  ),
];

/* notions quasi synonymes : jamais proposées ensemble comme mauvaises réponses */
export const GROUPS: any[] = [
    ["〜終わる", "〜てしまう"],
    ["〜と（結果）", "〜ば"],
    ["〜ところだ", "〜たばかり"],
    ["〜あとで", "〜てから"],
    ["〜ので", "〜から"],
    ["〜だけ", "〜しか〜ない"],
    ["〜なければならない", "〜必要がある"],
    ["〜そうです（伝聞）", "〜みたいだ（推量）", "〜ようだ（推量）", "〜らしい（推量）"],
    ["〜つもりだ", "〜ようと思う", "〜ようと思っている", "〜予定だ"],
    ["〜ような／〜ように（例示）", "〜みたいな／〜みたいに"],
    ["〜ても", "疑問詞＋〜ても"],
    ["〜し、〜し", "〜上（に）"],
    ["〜間に", "〜うちに（〜になる前に）"],
    ["〜なる", "〜てくる（変化・移動）"],
    ["〜という", "〜って"],
  ],
  GR = (n: any) => GROUPS.findIndex((a) => a.includes(n));
const DN: any[] = [
    ["納豆", "食べ物", "le natto", "nourriture"],
    ["京都", "町", "Kyoto", "ville"],
    ["富士山", "山", "le mont Fuji", "montagne"],
  ],
  QW = [
    ["どこで", "où"],
    ["いつ", "quand"],
    ["どうして", "pourquoi"],
  ],
  TAR = [
    ["窓が開けて", "La fenêtre a été ouverte (et elle l'est encore)"],
    ["電気がつけて", "La lumière a été allumée (et elle l'est encore)"],
    ["ポスターが貼って", "Un poster a été collé (et il y est encore)"],
    ["ホテルが予約して", "L'hôtel a été réservé (et c'est toujours le cas)"],
  ],
  INT = [
    ["ドアが開い", "La porte est ouverte"],
    ["店が閉まっ", "Le magasin est fermé"],
    ["電気がつい", "La lumière est allumée"],
    ["お湯が沸い", "L'eau bout"],
  ],
  NM = [
    ["タマ", "猫", "un chat", "Tama"],
    ["ハナ", "犬", "un chien", "Hana"],
    ["さくら", "店", "un magasin", "Sakura"],
  ],
  RM = [
    ["先生", "un professeur"],
    ["母", "ma mère"],
    ["彼", "lui"],
  ];
/* 〜やすい / 〜にくい : génération (nom + verbe compatibles) */
const YD: any[] = [
  [
    "漢字",
    "ce kanji",
    "un kanji",
    0,
    [
      ["読み", "lire"],
      ["書き", "écrire"],
      ["覚え", "retenir"],
    ],
  ],
  [
    "本",
    "ce livre",
    "un livre",
    0,
    [
      ["読み", "lire"],
      ["借り", "emprunter"],
      ["買い", "acheter"],
    ],
  ],
  [
    "辞書",
    "ce dictionnaire",
    "un dictionnaire",
    0,
    [
      ["使い", "utiliser"],
      ["引き", "consulter"],
      ["買い", "acheter"],
    ],
  ],
  [
    "ペン",
    "ce stylo",
    "un stylo",
    0,
    [
      ["使い", "utiliser"],
      ["持ち", "tenir"],
    ],
  ],
  [
    "ドア",
    "cette porte",
    "une porte",
    0,
    [
      ["開け", "ouvrir"],
      ["閉め", "fermer"],
    ],
  ],
  [
    "靴",
    "ces chaussures",
    "des chaussures",
    1,
    [
      ["履き", "mettre"],
      ["洗い", "laver"],
    ],
  ],
  [
    "肉",
    "cette viande",
    "de la viande",
    0,
    [
      ["切り", "couper"],
      ["焼き", "griller"],
      ["食べ", "manger"],
    ],
  ],
  [
    "魚",
    "ce poisson",
    "du poisson",
    0,
    [
      ["食べ", "manger"],
      ["焼き", "griller"],
      ["釣り", "pêcher"],
    ],
  ],
  [
    "コーヒー",
    "ce café",
    "du café",
    0,
    [
      ["飲み", "boire"],
      ["入れ", "préparer"],
    ],
  ],
  ["薬", "ce médicament", "un médicament", 0, [["飲み", "prendre"]]],
  [
    "説明",
    "cette explication",
    "une explication",
    0,
    [
      ["分かり", "comprendre"],
      ["覚え", "retenir"],
    ],
  ],
  ["問題", "ce problème", "un problème", 0, [["分かり", "comprendre"]]],
  [
    "車",
    "cette voiture",
    "une voiture",
    0,
    [
      ["運転し", "conduire"],
      ["洗い", "laver"],
      ["直し", "réparer"],
    ],
  ],
  [
    "名前",
    "ce nom",
    "un nom",
    0,
    [
      ["覚え", "retenir"],
      ["読み", "lire"],
      ["書き", "écrire"],
    ],
  ],
  ["パソコン", "cet ordinateur", "un ordinateur", 0, [["使い", "utiliser"]]],
  ["地図", "cette carte", "une carte", 0, [["読み", "lire"]]],
  ["字", "cette écriture", "une écriture", 0, [["読み", "lire"]]],
  ["部屋", "cette pièce", "une pièce", 0, [["掃除し", "nettoyer"]]],
  [
    "服",
    "ce vêtement",
    "un vêtement",
    0,
    [
      ["着", "porter"],
      ["洗い", "laver"],
    ],
  ],
];
const YS: any[] = [
  ["このガラスは", "ce verre", 0, "割れ", "se casse", "", "ガラス", "un verre"],
  ["この紙は", "ce papier", 0, "破れ", "se déchire", "", "紙", "du papier"],
  ["この生地は", "ce tissu", 0, "破れ", "se déchire", "", "生地", "un tissu"],
  ["この服は", "ce vêtement", 0, "汚れ", "se salit", "", "服", "un vêtement"],
  ["このシャツは", "cette chemise", 0, "汚れ", "se salit", "", "シャツ", "une chemise"],
  ["この車は", "cette voiture", 0, "壊れ", "tombe", "en panne", "車", "une voiture"],
  ["この時計は", "cette montre", 0, "壊れ", "se casse", "", "時計", "une montre"],
  ["この靴は", "ces chaussures", 1, "滑り", "glissent", "", "靴", "des chaussures"],
  ["洗濯物は", "le linge", 0, "乾き", "sèche", "", "", ""],
  ["私は", "je", 0, "太り", "grossis", "", "", ""],
  ["私は", "je", 0, "風邪を引き", "m'enrhume", "", "", ""],
];
const negDe = (s: any) =>
  s.replace(/^une? /, (m: any) => (m == "un " ? "d'un " : "d'une ")).replace(/^(des|du|de la) /, "de ");
const mkYN = (easy: any, fixed: any) => () => {
  const adj = easy ? "facile" : "difficile",
    sf = easy ? "やすい" : "にくい",
    r = Math.random();
  if (r < 0.25) {
    const x = pick<any>(fixed);
    return [x[0], x[1], easy ? "facile à faire" : "difficile à faire"];
  }
  if (r < 0.6) {
    const d = pick(YD),
      vb = pick<any>(d[4]),
      pl = d[3] ? "s" : "";
    return [
      `この${d[0]}は${vb[0]}${sf}です。`,
      `${C(d[1])} ${pl ? "sont" : "est"} ${adj}${pl} à ${vb[1]}.`,
      easy ? "facile à faire" : "difficile à faire",
    ];
  }
  if (r < 0.75) {
    const d = pick(YD.filter((x) => !["漢字", "問題", "名前", "字"].includes(x[0]))),
      vb = pick<any>(d[4]),
      pl = d[3] ? "s" : "";
    return easy
      ? [
          `${vb[0]}やすい${d[0]}が欲しいです。`,
          `Je veux ${d[2]} ${adj}${pl} à ${vb[1]}.`,
          "やすい devant un nom",
        ]
      : [
          `${vb[0]}にくい${d[0]}は欲しくないです。`,
          `Je ne veux pas ${negDe(d[2])} ${adj}${pl} à ${vb[1]}.`,
          "にくい devant un nom",
        ];
  }
  if (!easy && r < 0.88) {
    const s = pick(YS.filter((x) => x[6]));
    return [
      `${s[3]}にくい${s[6]}を探しています。`,
      `Je cherche ${s[7]} qui ne ${s[4]} pas facilement${s[5] ? " " + s[5] : ""}.`,
      "にくい devant un nom",
    ];
  }
  const s = pick(YS);
  return [
    `${s[0]}${s[3]}${sf}です。`,
    easy
      ? `${C(s[1])} ${s[4]} facilement${s[5] ? " " + s[5] : ""}.`
      : `${C(s[1])} ne ${s[4]} pas facilement${s[5] ? " " + s[5] : ""}.`,
    easy ? "un état se produit facilement" : "résiste à se produire (propriété intrinsèque)",
  ];
};
const QT: any[] = [
  [
    [20, 50, 100, 200],
    (n: any) => [`友達は漫画を${n}冊も持っています。`, `Mon ami possède pas moins de ${n} mangas.`],
  ],
  [
    [10, 20, 30, 40],
    (n: any) => [
      `田中さんはもう${n}年も日本語の研究をしています。`,
      `Ça fait déjà pas moins de ${n} ans que M. Tanaka étudie le japonais.`,
    ],
  ],
  [
    [5, 10, 20],
    (n: any) => [
      `今年は${n}回も台風が来ました。`,
      `Cette année, des typhons sont arrivés pas moins de ${n} fois.`,
    ],
  ],
  [[3, 5, 8], (n: any) => [`${n}時間も待ちました。`, `J'ai attendu pas moins de ${n} heures.`]],
  [
    [20, 50, 100, 500],
    (n: any) => [`パーティーに${n}人も来ました。`, `Pas moins de ${n} personnes sont venues à la fête.`],
  ],
  [[5, 8, 10], (n: any) => [`コーヒーを${n}杯も飲みました。`, `J'ai bu pas moins de ${n} tasses de café.`]],
  [[10, 20, 30], (n: any) => [`ケーキを${n}個も食べました。`, `J'ai mangé pas moins de ${n} gâteaux.`]],
  [[50, 100, 300], (n: any) => [`写真を${n}枚も撮りました。`, `J'ai pris pas moins de ${n} photos.`]],
  [[5, 10, 14], (n: any) => [`${n}日も休みました。`, `J'ai pris pas moins de ${n} jours de congé.`]],
  [[30, 60, 90], (n: any) => [`${n}分も走りました。`, `J'ai couru pas moins de ${n} minutes.`]],
  [[3, 5, 10], (n: any) => [`車を${n}台も持っています。`, `Il possède pas moins de ${n} voitures.`]],
  [
    [1],
    (n: any) => [
      `えっ、乗るだけで、1時間も待たなければいけないんですか。`,
      `Quoi ? Il faut attendre pas moins d'une heure rien que pour monter ?`,
    ],
  ],
];
const RA: any[] = [
  ["話し", "discutent ensemble", "nous avons discuté ensemble", "Discutons-en ensemble"],
  ["助け", "s'entraident", "nous nous sommes aidés les uns les autres", "Aidons-nous les uns les autres"],
  [
    "理解し",
    "se comprennent mutuellement",
    "nous nous sommes compris mutuellement",
    "Comprenons-nous mutuellement",
  ],
  [
    "支え",
    "se soutiennent mutuellement",
    "nous nous sommes soutenus mutuellement",
    "Soutenons-nous mutuellement",
  ],
  [
    "励まし",
    "s'encouragent mutuellement",
    "nous nous sommes encouragés mutuellement",
    "Encourageons-nous mutuellement",
  ],
  ["競い", "sont en compétition l'un avec l'autre", "nous avons rivalisé", "Rivalisons"],
  ["見せ", "se montrent leurs notes", "nous nous sommes montré nos notes", "Montrons-nous nos notes"],
  [
    "教え",
    "s'apprennent des choses mutuellement",
    "nous nous sommes appris des choses les uns aux autres",
    "Apprenons des choses les uns aux autres",
  ],
  [
    "認め",
    "se reconnaissent mutuellement",
    "nous nous sommes reconnus mutuellement",
    "Reconnaissons-nous mutuellement",
  ],
  ["相談し", "se concertent", "nous nous sommes concertés", "Concertons-nous"],
];
const RAF = () => {
  const x = pick(RA),
    r = Math.random();
  if (r < 0.4) return [`二人は${x[0]}合っています。`, `Ces deux-là ${x[1]}.`, "action réciproque (présent)"];
  if (r < 0.75) return [`私たちは${x[0]}合いました。`, `${C(x[2])}.`, "action réciproque (passé)"];
  return [`${x[0]}合いましょう。`, `${x[3]}.`, "action réciproque (invitation)"];
};
ALT["〜合う"] = [
  L2(
    [
      [
        "隣の人と相談し合って答えを考えてください。",
        "Concertez-vous avec votre voisin pour réfléchir à la réponse.",
      ],
      ["二人はいつも競い合っている。", "Ces deux-là sont toujours en compétition l'un avec l'autre."],
      [
        "問題が起きたときは、どうすべきかみんなで話し合いましょう。",
        "Quand un problème survient, discutons-en tous ensemble pour décider de ce qu'il faut faire.",
      ],
      [
        "テストの結果が返ってきて、点数を見せ合った。",
        "Une fois les résultats du test rendus, on s'est montré nos notes.",
      ],
      [
        "お互いに励まし合って、勉強を続けました。",
        "Nous nous sommes encouragés mutuellement et avons continué à étudier.",
      ],
      ["みんなで助け合えば、大丈夫です。", "Si nous nous entraidons tous, tout ira bien."],
    ],
    "action réciproque, d'après les exemples de la fiche",
  ),
];
const POSA: any[] = [
    ["静か", 1, "calme"],
    ["便利", 1, "pratique"],
    ["広い", 0, "spacieux"],
    ["綺麗", 1, "propre"],
    ["安い", 0, "bon marché"],
    ["親切", 1, "accueillant"],
    ["明るい", 0, "lumineux"],
  ],
  NEGA = [
    ["狭い", 0, "exigu"],
    ["汚い", 0, "sale"],
    ["不便", 1, "peu pratique"],
    ["暗い", 0, "sombre"],
    ["高い", 0, "cher"],
  ];
const QTE = () => {
  const neg = Math.random() < 0.5,
    x = pick(neg ? NEGA : POSA),
    a = mkA(x),
    q = pick(["どんなに", "いくら"]);
  return [
    `${q}このホテルが${a.te}も、${neg ? "泊まります" : "泊まりません"}。`,
    (q == "どんなに"
      ? `Peu importe à quel point cet hôtel est ${a.f}, `
      : `Aussi ${a.f} que soit cet hôtel, `) + (neg ? "j'y séjournerai." : "je n'y séjournerai pas."),
    "mot interrogatif + adjectif + ても",
  ];
};
ALT["疑問詞＋〜ても"] = [
  L2(
    [
      [
        "どんなに謝られても、あなたのやったことは許しません。",
        "Tu auras beau t'excuser, je ne pardonnerai pas ce que tu as fait.",
      ],
      ["どんなに辛くても、僕は泣かないよ！", "Peu importe à quel point c'est dur, je ne pleurerai pas !"],
      [
        "いくら便利でも、個人情報が漏れる危険があるアプリは使いたくありません。",
        "Aussi pratique qu'une application puisse être, je ne veux pas en utiliser une ayant un risque de fuite d'informations personnelles.",
      ],
      [
        "いくら子どもでも、そんなことをしてはいけません。",
        "Même s'il n'est qu'un enfant, il ne doit pas faire une chose pareille.",
      ],
      [
        "この映画は、いつ見ても面白い。",
        "Ce film est toujours intéressant, quel que soit le moment où on le regarde.",
      ],
      ["日曜日はどこへ行っても、人で混んでいます。", "C'est bondé où que j'aille le dimanche."],
      ["何を食べても、おいしくありません。", "Quoi que je mange, ce n'est pas bon."],
      ["誰に聞いても、答えが分かりません。", "Peu importe à qui je demande, personne ne connaît la réponse."],
      ["いくら探しても、鍵が見つかりません。", "J'ai beau chercher, je ne trouve pas ma clé."],
    ],
    "mot interrogatif + 〜ても : le résultat ne change pas",
  ),
];
const CHG: any[] = [
  ["値段は", "上がる", "le prix", 0, "augmenter"],
  ["人口は", "増える", "la population", 0, "augmenter"],
  ["株価は", "下がる", "les cours de la bourse", 1, "baisser"],
  ["観光客の数は", "増える", "le nombre de touristes", 0, "augmenter"],
  ["人口は", "減る", "la population", 0, "diminuer"],
  ["彼の成績は", "悪くなる", "ses notes", 1, "se dégrader"],
  ["彼の成績は", "良くなる", "ses notes", 1, "s'améliorer"],
  ["お客さんは", "減る", "les clients", 1, "diminuer"],
  ["気温は", "上がる", "la température", 0, "monter"],
  ["物価は", "上がる", "les prix", 1, "augmenter"],
  ["ごみは", "増える", "les déchets", 1, "augmenter"],
];
CHG.push(
  ["ガソリンの値段は", "上がる", "le prix de l'essence", 0, "augmenter"],
  ["子どもの数は", "減る", "le nombre d'enfants", 0, "diminuer"],
  ["電車の本数は", "減る", "le nombre de trains", 0, "diminuer"],
  ["円の価値は", "下がる", "la valeur du yen", 0, "baisser"],
  ["仕事の量は", "増える", "la quantité de travail", 0, "augmenter"],
  ["彼の体重は", "増える", "son poids", 0, "augmenter"],
  ["雨の日は", "増える", "les jours de pluie", 1, "augmenter"],
  ["川の水は", "減る", "l'eau de la rivière", 0, "diminuer"],
);
const IPP = () => {
  const c = pick(CHG);
  return [
    `${c[0]}${c[1]}一方です。`,
    `${C(c[2])} ne ${c[3] ? "cessent" : "cesse"} de ${c[4]}.`,
    "évolution continue dans le même sens",
  ];
};
ALT["〜一方だ"] = [
  L2(
    [
      [
        "不景気で、株価は下がる一方だ。",
        "À cause de la récession, les cours boursiers ne cessent de baisser.",
      ],
      [
        "水不足により、野菜の値段は上がる一方だ。",
        "En raison de la pénurie d'eau, le prix des légumes augmente sans cesse.",
      ],
      [
        "いらなくなった物でも、捨てられない性格なので、家にゴミがたまる一方だ。",
        "Même quand je n'ai plus besoin de certaines choses, je suis du genre à ne pas pouvoir les jeter, alors les déchets ne font que s'accumuler chez moi.",
      ],
      [
        "日本に来る外国人旅行者の数は増える一方だ。",
        "Le nombre de touristes étrangers venant au Japon ne cesse d'augmenter.",
      ],
      ["景気は悪くなっていく一方です。", "L'économie ne cesse de se dégrader."],
    ],
    "évolution continue (positive ou négative)",
  ),
  L2(
    [
      ["彼の成績は悪くなる一方だ。", "Ses notes ne cessent de se dégrader."],
      ["彼の成績は良くなる一方だ。", "Ses notes ne cessent de s'améliorer."],
    ],
    "一方だ accepte une évolution positive (〜ばかりだ : seulement négative)",
  ),
];
const UE = () => {
  const neg = Math.random() < 0.5,
    l = neg ? NEGA : POSA,
    x1 = pick(l);
  let x2;
  do {
    x2 = pick(l);
  } while (x2 === x1);
  const a1 = mkA(x1),
    a2 = mkA(x2),
    r = Math.random();
  if (r < 0.25 && x1[1] == 1)
    return [
      `このホテルは${x1[0]}である上に、${x2[0]}です。`,
      `Cet hôtel est ${a1.f} et, en plus, ${a2.f}.`,
      "adjectif な + である上に",
    ];
  return [
    `このホテルは${a1.n}上に、${x2[0]}です。`,
    `Cet hôtel est ${a1.f} et, en plus, ${a2.f}.`,
    neg ? "deux éléments négatifs" : "deux éléments positifs",
  ];
};
ALT["〜上（に）"] = [
  L2(
    [
      [
        "私の犬は子供を見ると吠える上に噛みつこうとするので、子供には近づけさせないようにしています。",
        "En plus d'aboyer quand il voit des enfants, mon chien essaie de les mordre, alors je veille à le tenir éloigné d'eux.",
      ],
      [
        "この国ではトイレが汚い上にトイレットペーパーがないから最悪だ。",
        "Dans ce pays, non seulement les toilettes sont sales, mais en plus il n'y a pas de papier toilette. C'est vraiment le pire.",
      ],
      [
        "電気で動く車は静かな上に環境に優しいので、注目されつつある。",
        "Les voitures électriques sont silencieuses et, en plus, respectueuses de l'environnement, si bien qu'elles attirent de plus en plus l'attention.",
      ],
      [
        "あそこの駅は不便である上に利用者が減っている為、来月の中旬に取り壊されるそうだ。",
        "Cette gare est peu pratique et, en plus, sa fréquentation baisse ; il paraît donc qu'elle sera démolie vers le milieu du mois prochain.",
      ],
      [
        "彼女は調理師免許の上に健康食アドバイザーの資格も持っているので、彼女が作る料理は健康的で美味しいです。",
        "En plus de sa licence de cuisinière, elle possède aussi une certification de conseillère en alimentation saine, donc les plats qu'elle prépare sont sains et délicieux.",
      ],
      [
        "ケントさんは新聞記者である上にスーパーヒーローでもあった。",
        "M. Kent était non seulement journaliste, mais aussi super-héros.",
      ],
    ],
    "verbe, adjectif ou nom + 上に",
  ),
  L2(
    [
      ["雨が降っている上に、風も強いです。", "Il pleut et, en plus, le vent est fort."],
      ["今日は寒い上に、雨も降っています。", "Aujourd'hui, il fait froid et, en plus, il pleut."],
      ["この店は安い上に、おいしいです。", "Ce restaurant est bon marché et, en plus, délicieux."],
      [
        "道が込んでいる上に、雨も降っていたので、遅れました。",
        "Comme la circulation était dense et qu'en plus il pleuvait, je suis arrivé en retard.",
      ],
    ],
    "ajout d'un second élément de même polarité",
  ),
];
const COND: any[] = [
  ["天気がいい", "tant qu'il fait beau"],
  ["若い", "tant que je suis jeune"],
  ["独身の", "tant que je suis célibataire"],
  ["桜が綺麗な", "tant que les cerisiers sont jolis"],
  ["時間がある", "tant que j'ai du temps"],
  ["暗くならない", "avant qu'il ne fasse nuit"],
  ["忘れない", "avant d'oublier"],
  ["暖かい", "tant qu'il fait encore chaud"],
];
ALT["〜うちに（〜になる前に）"] = [
  (v: any, w: any) => [
    `${v.te}いるうちに、${w.s}ます。`,
    `Pendant que ${v.p}, j'en profite pour ${w.i}.`,
    "verbe en 〜ている + うちに",
  ],
  L2(
    [
      ["ジョンさんが大阪にいるうちに、USJに行こう。", "Allons à USJ tant que John est à Osaka."],
      [
        "母が出かけているうちに、こっそり冷蔵庫のケーキを食べてしまった。",
        "J'ai mangé en cachette le gâteau du frigo pendant que maman était sortie.",
      ],
      [
        "忘れないうちに、大切なことはメモしておきます。",
        "Je vais noter les choses importantes avant de les oublier.",
      ],
      ["天気がいいうちに、買い物を済ませてしまいましょう。", "Finissons les courses tant qu'il fait beau."],
      [
        "桜が綺麗なうちに、たくさん写真をとってしまいましょう。",
        "Tant que les cerisiers sont beaux, prenons plein de photos !",
      ],
      [
        "独身のうちに、たくさん遊んでおきたい。",
        "J'aimerais m'amuser un maximum tant que je suis célibataire.",
      ],
    ],
    "faire quelque chose avant que la situation change",
  ),
];
ALT["〜うちに（〜になる前に）"].push(
  L2(
    [
      [
        "セールのうちに欲しかったセーターを買おう。",
        "Achetons le pull qu'on voulait tant que les soldes durent.",
      ],
    ],
    "urgence : après, ce sera trop tard (〜間に : simple durée, sans urgence)",
  ),
);
const UP: any[] = [
  ["毎日走る", "À force de courir tous les jours", "体力がついてきました", "j'ai gagné en endurance"],
  [
    "話す",
    "Au fur et à mesure que je parlais",
    "緊張がほぐれてきました",
    "ma nervosité s'est peu à peu dissipée",
  ],
  [
    "何度も口に出して練習する",
    "À force de m'entraîner à voix haute",
    "上手に話せるようになりました",
    "je me suis mis à parler aisément",
  ],
  [
    "毎日日本語を勉強する",
    "À force d'étudier le japonais tous les jours",
    "少しずつ分かるようになってきました",
    "j'ai fini par comprendre peu à peu",
  ],
  ["日本に住む", "À force de vivre au Japon", "日本語が上手になりました", "mon japonais s'est amélioré"],
  [
    "毎日歩く",
    "À force de marcher tous les jours",
    "足が強くなりました",
    "mes jambes sont devenues plus fortes",
  ],
  [
    "彼と話す",
    "Au fil des conversations avec lui",
    "彼のことが好きになりました",
    "j'ai fini par l'apprécier",
  ],
  [
    "毎日料理する",
    "À force de cuisiner tous les jours",
    "料理が上手になりました",
    "je suis devenu meilleur en cuisine",
  ],
  [
    "この町に住んでいる",
    "Au fil du temps passé dans cette ville",
    "友達がたくさんできました",
    "je me suis fait beaucoup d'amis",
  ],
  ["本を読んでいる", "Pendant que je lisais", "眠くなってきました", "j'ai commencé à avoir sommeil"],
  ["テレビを見ている", "Pendant que je regardais la télévision", "寝てしまいました", "je me suis endormi"],
  ["考えている", "Pendant que je réfléchissais", "いい考えが浮かびました", "une bonne idée m'est venue"],
];
const UNG: any[] = [
  ["知らない", "Sans que je le sache", "山田さんは会社を辞めていました", "M. Yamada avait démissionné"],
  ["気がつかない", "Sans que je le remarque", "雨が降っていました", "il pleuvait"],
  ["知らない", "Sans que je m'en rende compte", "時間がたっていました", "le temps avait passé"],
  [
    "気がつかない",
    "Sans que je m'en aperçoive",
    "財布がなくなっていました",
    "mon portefeuille avait disparu",
  ],
];
const UCP = () => {
  if (Math.random() < 0.7) {
    const p = pick(UP);
    return [
      `${p[0]}うちに、${p[2]}。`,
      `${p[1]}, ${p[3]}.`,
      "changement au fil d'une période (à force de, pendant que)",
    ];
  }
  const n = pick(UNG);
  return [`${n[0]}うちに、${n[2]}。`, `${n[1]}, ${n[3]}.`, "sans s'en rendre compte (〜ないうちに)"];
};
ALT["〜うちに（時間的な幅）"] = [
  () => {
    const e = mkE(pick(EVENTS_RAW)),
      q = pick([
        ["知らない", "Sans que je le sache"],
        ["気がつかない", "Sans que je le remarque"],
      ]);
    return [
      `${q[0]}うちに、${e.te}いました。`,
      `${q[1]}, ${e.pc}.${tgE(e)}`,
      "sans s'en rendre compte (〜ないうちに)",
    ];
  },
  L2(
    [
      [
        "毎日走るうちに、体力がついて、前より楽に走れるようになった。",
        "À force de courir tous les jours, j'ai gagné en endurance et je cours maintenant plus facilement qu'avant.",
      ],
      [
        "話すうちに、緊張がほぐれてきました。",
        "Au fur et à mesure que je parlais, ma nervosité s'est peu à peu dissipée.",
      ],
      [
        "何度も口に出して練習しているうちに、上手に話せるようになりました。",
        "À force de m'entraîner à voix haute, je me suis mis à parler aisément.",
      ],
      [
        "テレビを見ているうちに、寝てしまった。",
        "Je me suis endormi pendant que je regardais la télévision.",
      ],
      ["気がつかないうちに、雨が降っていた。", "Il pleuvait sans que je le remarque."],
      ["知らないうちに、山田さんは会社を辞めていた。", "Sans que je le sache, M. Yamada avait démissionné."],
    ],
    "changement ou événement au fil d'une période",
  ),
];
const OKR: any[] = [
  ["気分がよくなりました", "je me sens mieux"],
  ["勉強が進みました", "mes études ont avancé"],
  ["時間が節約できました", "j'ai gagné du temps"],
  ["みんなが喜びました", "tout le monde a été content"],
  ["よく眠れました", "j'ai bien dormi"],
  ["仕事が早く終わりました", "j'ai fini mon travail plus tôt"],
];
const OKN: any[] = [
  ["先生", "Grâce au professeur", "試験に合格できました", "j'ai pu réussir l'examen"],
  ["友達", "Grâce à mes amis", "日本での生活に慣れました", "je me suis habitué à la vie au Japon"],
  ["家族", "Grâce à ma famille", "最後まで頑張れました", "j'ai pu tenir jusqu'au bout"],
  ["天気", "Grâce au beau temps", "楽しい旅行になりました", "le voyage a été agréable"],
  ["あなた", "Grâce à vous", "助かりました", "j'ai été tiré d'affaire"],
  ["地図", "Grâce à la carte", "道に迷いませんでした", "je ne me suis pas perdu"],
  ["薬", "Grâce au médicament", "熱が下がりました", "la fièvre est tombée"],
  ["辞書", "Grâce au dictionnaire", "意味が分かりました", "j'ai compris le sens"],
];
const OKV: any[] = [
  [
    "毎日練習した",
    "Grâce au fait de m'être entraîné tous les jours",
    "上手に話せるようになりました",
    "je parle maintenant aisément",
  ],
  ["早く起きた", "Grâce au fait de m'être levé tôt", "電車に間に合いました", "j'ai pu attraper le train"],
  ["たくさん勉強した", "Grâce à mes nombreuses heures d'étude", "試験に合格しました", "j'ai réussi l'examen"],
  ["薬を飲んだ", "Grâce au fait d'avoir pris le médicament", "よく眠れました", "j'ai bien dormi"],
];
const OKI: any[] = [
  ["雨が降った", "Grâce à la pluie", "全部濡れました", "j'ai tout trempé"],
  [
    "弟が騒いだ",
    "Grâce à mon petit frère qui faisait du bruit",
    "宿題が全然できませんでした",
    "je n'ai pas pu faire mes devoirs du tout",
  ],
  [
    "彼が遅れた",
    "Grâce à son retard",
    "私まで先生に怒られました",
    "c'est moi aussi qui me suis fait gronder",
  ],
];
ALT["〜おかげで"] = [
  adjv((a: any) => {
    const x = pick(POSA),
      b = mkA(x);
    return [
      `このホテルが${b.n}おかげで、快適に過ごせました。`,
      `Grâce au fait que cet hôtel est ${b.f}, j'ai pu séjourner confortablement.`,
      "adjectif + おかげで",
    ];
  }),
  () => {
    const n = pick(OKN);
    return [`${n[0]}のおかげで、${n[2]}。`, `${n[1]}, ${n[3]}.`, "nom + のおかげで"];
  },
  () => {
    const n = pick(OKV);
    return [`${n[0]}おかげで、${n[2]}。`, `${n[1]}, ${n[3]}.`, "verbe + おかげで"];
  },
  () => {
    const n = pick(OKI);
    return [
      `${n[0]}おかげで、${n[2]}。`,
      `${n[1]}, ${n[3]}.`,
      "résultat négatif, ton ironique (sans ironie : せいで)",
    ];
  },
  L2(
    [
      [
        "赤ん坊が夜中に泣き出したおかげで、全然寝れなかったよ。",
        "Grâce au bébé qui s'est mis à pleurer en pleine nuit, je n'ai pas pu dormir du tout.",
      ],
      [
        "部屋が広いおかげで、快適に暮らせています。",
        "Grâce à la taille de la pièce, je peux vivre confortablement.",
      ],
      [
        "同僚が勝手なおかげで、残業する羽目になった。",
        "Grâce à l'égoïsme de mon collègue, je me suis retrouvé à devoir faire des heures supplémentaires.",
      ],
      [
        "友達のおかげで、私は今の彼女と出会うことができました。",
        "Grâce à un ami, j'ai pu rencontrer ma petite amie actuelle.",
      ],
    ],
    "cause d'un résultat (positif, ou négatif avec ironie)",
  ),
];
export const T: any[] = [
  [
    "N5",
    "〜あとで",
    "Après avoir fait X, Y",
    (v: any, w: any) => [`${v.ta}あとで、${w.s}ます。`, `Après ${v.pa}, ${w.p}.`],
  ],
  [
    "N5",
    "〜てから",
    "D'abord X, puis Y (X doit précéder Y)",
    (v: any, w: any) => [`${v.te}から、${w.s}ます。`, `D'abord ${v.p}, puis ${w.p}.`],
  ],
  [
    "N5",
    "〜方",
    "La manière de faire",
    (v: any) => [`${v.ob}${v.R}方を教えてください。`, `Apprenez-moi comment ${v.i}.`],
  ],
  ["N5", "〜たい", "Vouloir faire (désir du locuteur)", (v: any) => [`${v.s}たいです。`, `Je veux ${v.i}.`]],
  [
    "N5",
    "〜ながら",
    "Faire deux actions en même temps",
    (v: any, w: any) => [`${v.s}ながら、${w.s}ます。`, `${C(w.p)} pendant que ${v.p}.`],
  ],
  [
    "N5",
    "〜ないで",
    "Faire B sans faire A",
    (v: any, w: any) => [`${v.nai}ないで、${w.s}ます。`, `${C(w.p)} sans ${v.i}.`],
  ],
  [
    "N5",
    "〜ないでください",
    "Demander de ne pas faire",
    (v: any) => [`${v.nai}ないでください。`, `Veuillez ne pas ${v.i}.`],
  ],
  [
    "N5",
    "〜なくてもいい",
    "Ce n'est pas nécessaire de faire",
    (v: any) => [`${v.nai}なくてもいいです。`, `Il n'est pas nécessaire de ${v.i}.`],
  ],
  [
    "N5",
    "〜なければならない",
    "Devoir faire (obligation)",
    (v: any) => [`${v.nai}なければなりません。`, `Il faut ${v.i}.`],
  ],
  ["N5", "〜前に", "Avant de faire", (v: any, w: any) => [`${v.d}前に、${w.s}ます。`, `Avant de ${v.i}, ${w.p}.`]],
  [
    "N5",
    "〜ましょう",
    "Inviter à faire ensemble",
    (v: any) => [`一緒に${v.s}ましょう。`, `${C(v.nous)} ensemble.`],
  ],
  [
    "N5",
    "〜ませんか",
    "Inviter poliment (« voulez-vous ? »)",
    (v: any) => [`一緒に${v.s}ませんか。`, `Voulez-vous ${v.i} ensemble ?`],
  ],
  ["N5", "〜てもいいですか", "Demander la permission", (v: any) => [`${v.te}もいいですか。`, `Puis-je ${v.i} ?`]],
  ["N5", "〜てはいけない", "Interdiction", (v: any) => [`${v.te}はいけません。`, `Il est interdit de ${v.i}.`]],
  [
    "N5",
    "〜たり〜たり",
    "Citer des exemples d'actions parmi d'autres",
    (v: any, w: any) => [`${v.ta}り、${w.ta}りします。`, `Je fais des choses comme ${v.i} et ${w.i}.`],
  ],
  [
    "N5",
    "〜と思う",
    "Exprimer son opinion (« je pense que »)",
    (v: any) => [`${v.d}と思います。`, `Je pense que ${v.p}.`],
  ],
  [
    "N5",
    "あまり〜ない",
    "Pas très / pas beaucoup",
    (a: any) => [`${H}あまり${a.neg}です。`, `Cet hôtel n'est pas très ${a.f}.`],
    1,
  ],
  [
    "N5",
    "〜なる",
    "Changement d'état (devenir)",
    (a: any) => [`${H}${a.k}なりました。`, `Cet hôtel est devenu ${a.f}.`],
    1,
  ],
  ["N4", "〜すぎる", "Excès (trop)", (a: any) => [`${H}${a.r}すぎます。`, `Cet hôtel est trop ${a.f}.`], 1],
  [
    "N4",
    "〜そうです（様態）",
    "Apparence (« avoir l'air »)",
    (a: any) => [`${H}${a.r}そうです。`, `Cet hôtel a l'air ${a.f}.`],
    1,
  ],
  ["N4", "〜はじめる", "Commencer à faire", (v: any) => [`${v.s}はじめました。`, `J'ai commencé à ${v.i}.`]],
  ["N4", "〜終わる", "Finir de faire", (v: any) => [`${v.s}終わりました。`, `J'ai fini de ${v.i}.`]],
  ["N4", "〜つづける", "Continuer à faire", (v: any) => [`${v.s}つづけます。`, `Je continue de ${v.i}.`]],
  [
    "N4",
    "〜にくい",
    "Difficile à faire, ou qui résiste à se produire (propriété intrinsèque)",
    mkYN(false, [
      ["この漢字は覚えにくいです。", "Ce kanji est dur à retenir."],
      [
        "この道は狭くて、車も多いので、運転しにくいです。",
        "Cette route est étroite et il y a beaucoup de voitures, c'est dur de conduire dessus.",
      ],
      ["この漢字は読みにくいです。", "Ce kanji est difficile à lire."],
      ["このペンは書きにくいです。", "Ce stylo est peu agréable pour écrire."],
      ["この説明は分かりにくいです。", "Cette explication est difficile à comprendre."],
      ["このドアは開けにくいです。", "Cette porte est difficile à ouvrir."],
      ["この肉は切りにくいです。", "Cette viande est difficile à couper."],
      ["この靴は歩きにくいです。", "Ces chaussures sont peu pratiques pour marcher."],
      ["この辞書は使いにくいです。", "Ce dictionnaire est peu pratique à utiliser."],
      ["この魚は食べにくいです。", "Ce poisson est difficile à manger."],
      ["この質問は答えにくいです。", "Il est difficile de répondre à cette question."],
      ["この薬は飲みにくいです。", "Ce médicament est difficile à avaler."],
      ["この名前は覚えにくいです。", "Ce nom est difficile à retenir."],
    ]),
  ],
  ["N4", "〜たばかり", "Venir juste de faire", (v: any) => [`${v.ta}ばかりです。`, `Je viens de ${v.i}.`]],
  [
    "N4",
    "〜ために",
    "But (« pour faire »)",
    (v: any, w: any) => [`${v.d}ために、${w.s}ます。`, `Pour ${v.i}, ${w.p}.`],
  ],
  ["N4", "〜つもりだ", "Avoir l'intention de", (v: any) => [`${v.d}つもりです。`, `J'ai l'intention de ${v.i}.`]],
  [
    "N4",
    "〜ことにする",
    "Décider de faire (décision personnelle)",
    (v: any) => [`${v.d}ことにしました。`, `J'ai décidé de ${v.i}.`],
  ],
  [
    "N4",
    "〜ことがある",
    "Il arrive que / parfois",
    (v: any) => [`${v.d}ことがあります。`, `Il m'arrive de ${v.i}.`],
  ],
  [
    "N4",
    "〜かもしれない",
    "Possibilité (« peut-être »)",
    (v: any) => [`${v.d}かもしれません。`, `Peut-être vais-je ${v.i}.`],
  ],
  [
    "N4",
    "〜はずだ",
    "Devoir être le cas (raison logique)",
    (v: any) => [`彼は${v.d}はずです。`, `Il est censé ${v.i}.`],
  ],
  [
    "N4",
    "〜ほうがいい",
    "Conseil (« il vaut mieux »)",
    (v: any) => [`${v.ta}ほうがいいです。`, `Vous devriez ${v.i}.`],
  ],
  ["N4", "〜ても", "Même si", (v: any, w: any) => [`${v.te}も、${w.s}ます。`, `Même si ${v.p}, ${w.p}.`]],
  ["N4", "〜ば", "Condition (« si »)", (v: any, w: any) => [`${v.ba}、${w.s}ます。`, `Si ${v.p}, ${w.p}.`]],
  ["N4", "〜ておく", "Faire à l'avance", (v: any) => [`${v.te}おきます。`, `${C(v.p)} à l'avance.`]],
  ["N4", "〜てみる", "Essayer de faire", (v: any) => [`${v.te}みます。`, `Je vais essayer de ${v.i}.`]],
  [
    "N4",
    "〜てしまう",
    "Action regrettée ou complétée",
    (v: any) => [`${v.te}しまいました。`, `Hélas, ${v.a} sans le vouloir.`],
  ],
  ["N4", "〜なさい", "Ordre doux (parent → enfant)", (v: any) => [`${v.s}なさい。`, `${C(v.tu)} !`]],
  [
    "N4",
    "〜たらどうですか",
    "Suggestion (« pourquoi ne pas… ? »)",
    (v: any) => [`${v.ta}らどうですか。`, `Pourquoi ne pas ${v.i} ?`],
  ],
  [
    "N4",
    "〜ので",
    "Cause / raison (« comme »)",
    (v: any, w: any) => [`${v.d}ので、${w.s}ます。`, `Comme ${v.p}, ${w.p}.`],
  ],
  [
    "N5",
    "〜とき",
    "Quand (moment d'une action)",
    (v: any, w: any) => [`${v.d}とき、${w.s}ます。`, `Quand ${v.p}, ${w.p}.`],
  ],
  [
    "N5",
    "〜ましょうか",
    "Proposer son aide (« veux-tu que je… ? »)",
    (v: any) => [`${v.s}ましょうか。`, `Voulez-vous que ${v.sub} ?`],
  ],
  ["N5", "もう〜した", "Action déjà accomplie (« déjà »)", (v: any) => [`もう${v.s}ました。`, `${v.dj}.`]],
  [
    "N5",
    "〜がいちばん",
    "Superlatif (au moins trois éléments comparés)",
    (a: any) => [`この町で、このホテルが一番${a.j}です。`, `Dans cette ville, cet hôtel est le plus ${a.f}.`],
    1,
  ],
  [
    "N5",
    "〜は〜より",
    "« A est plus ~ que B » (comparaison de deux éléments)",
    (a: any) => [`このホテルはあのホテルより${a.j}です。`, `Cet hôtel est plus ${a.f} que cet autre hôtel.`],
    1,
  ],
  [
    "N5",
    "〜が欲しい",
    "Désirer un objet (désir du locuteur)",
    (c: any) => [`${c.n[0]}が欲しいです。`, `Je veux ${c.n[1]}.`],
    2,
  ],
  [
    "N5",
    "〜だけ",
    "Seulement (limitation)",
    (c: any) => [`${c.n[0]}だけ買いました。`, `J'ai acheté seulement ${c.n[1]}.`],
    2,
  ],
  [
    "N5",
    "〜をください",
    "Demande polie d'un objet",
    (c: any) => [`${c.n[0]}をください。`, `${C(c.n[1])}, s'il vous plaît.`],
    2,
  ],
  [
    "N5",
    "〜はどうですか",
    "Demander l'avis de l'interlocuteur",
    (c: any) => [`${c.n[0]}はどうですか。`, `Comment trouvez-vous ${c.n[2]} ?`],
    2,
  ],
  [
    "N5",
    "〜で（手段）",
    "Moyen ou méthode (« avec / en »)",
    (c: any) => [`${c.t[0]}で${c.p[0]}へ行きます。`, `Je vais ${c.p[1]} ${c.t[1]}.`],
    2,
  ],
  [
    "N5",
    "どうやって",
    "Demander comment faire / comment aller",
    (c: any) => [`${c.p[0]}までどうやって行きますか。`, `Comment aller ${c.p[1]} ?`],
    2,
  ],
  [
    "N5",
    "〜に行きます（目的）",
    "But d'un déplacement (« aller faire »)",
    (c: any) => [`${c.p[0]}へ${c.v.s}に行きます。`, `Je vais ${c.p[1]} pour ${c.v.i}.`],
    2,
  ],
  [
    "N4",
    "〜間",
    "Pendant que (action qui dure toute la période)",
    (v: any) => [`${v.d}間、待っていてください。`, `Attendez pendant que ${v.p}.`],
  ],
  [
    "N4",
    "〜間に",
    "Pendant que (action ponctuelle dans la période) ; simple durée, sans urgence, alors que 〜うちに exprime l'urgence",
    (v: any, w: any) => [`${v.d}間に、${w.s}ます。`, `Pendant que ${v.p}, j'en profite pour ${w.i}.`],
  ],
  [
    "N4",
    "〜ことになる",
    "Décision prise indépendamment de sa volonté",
    (v: any) => [`${v.d}ことになりました。`, `On a décidé que je dois ${v.i}.`],
  ],
  [
    "N4",
    "〜させてください",
    "Demander la permission de faire (causatif)",
    (v: any) => [`${v.cau}ください。`, `Laissez-moi ${v.i}, s'il vous plaît.`],
  ],
  [
    "N4",
    "〜そうです（直前）",
    "Sur le point d'arriver (« on dirait que ça va… »)",
    (v: any) => [`${v.s}そうです。`, `On dirait que je vais ${v.i}.`],
  ],
  [
    "N4",
    "〜そうです（伝聞）",
    "Ouï-dire (« il paraît que »)",
    (v: any) => [`彼は${v.d}そうです。`, `Il paraît qu'il va ${v.i}.`],
  ],
  [
    "N4",
    "〜出す",
    "Se mettre soudain à faire",
    (v: any) => [`${v.s}出しました。`, `Je me suis mis tout à coup à ${v.i}.`],
  ],
  [
    "N4",
    "〜たらいいですか",
    "Demander des instructions (« comment faire ? »)",
    (v: any) => [`どう${v.ta}らいいですか。`, `Comment faire pour ${v.i} ?`],
  ],
  [
    "N4",
    "〜ていく",
    "Évolution à partir de maintenant vers l'avenir (ou élément qui s'éloigne du locuteur)",
    (a: any) => [
      `${H}これからどんどん${a.k}なっていくと思います。`,
      `Je pense que cet hôtel va devenir de plus en plus ${a.f}.`,
    ],
    1,
  ],
  [
    "N4",
    "〜てくる（行って戻る）",
    "Aller faire quelque chose puis revenir",
    (v: any) => [`${v.te}きます。`, `Je vais ${v.i} et je reviens.`],
  ],
  [
    "N4",
    "〜ていただけませんか",
    "Requête très polie (« pourriez-vous… ? »)",
    (v: any) => [`${v.te}いただけませんか。`, `Pourriez-vous ${v.i} pour moi ?`],
  ],
  [
    "N4",
    "〜ところだ",
    "Sur le point de faire",
    (v: any) => [`${v.d}ところです。`, `Je suis sur le point de ${v.i}.`],
  ],
  [
    "N4",
    "〜と（結果）",
    "Conséquence automatique (« chaque fois que… »)",
    (v: any, w: any) => [`${v.d}と、${w.s}ます。`, `Chaque fois que ${v.p}, ${w.p}.`],
  ],
  [
    "N4",
    "なかなか〜ない",
    "Ne pas réussir facilement à faire",
    (v: any) => [`なかなか${v.s}ません。`, `Je n'arrive pas à ${v.i}.`],
  ],
  [
    "N4",
    "〜なら",
    "Reprendre un sujet pour conseiller / proposer",
    (v: any) => [`${v.d}なら、手伝います。`, `Si c'est pour ${v.i}, je vous aiderai.`],
  ],
  [
    "N4",
    "〜のに（予想外）",
    "Résultat inattendu (surprise, mécontentement)",
    (v: any) => [`毎日${v.d}のに、上手になりません。`, `Alors que ${v.p} tous les jours, je ne progresse pas.`],
  ],
  [
    "N4",
    "〜のに（用途）",
    "Usage d'un objet (« sert à… »)",
    (v: any) => [`これは${v.d}のに使います。`, `Ceci sert à ${v.i}.`],
  ],
  [
    "N4",
    "〜のに（評価）",
    "Évaluer un lieu ou un objet (pratique, bien…)",
    (v: any) => [`ここは${v.d}のに便利です。`, `Ici, c'est pratique pour ${v.i}.`],
  ],
  [
    "N4",
    "〜のは〜だ",
    "Insister sur un élément (« c'est… qui »)",
    (v: any) => [`${v.ta}のは私です。`, `C'est moi qui ${v.qui}.`],
  ],
  [
    "N4",
    "〜ばかり",
    "Toujours la même action / en excès",
    (v: any) => [`${v.te}ばかりいます。`, `Je passe mon temps à ${v.i}.`],
  ],
  ["N4", "まだ〜ていない", "Action pas encore accomplie", (v: any) => [`まだ${v.te}いません。`, `${v.pe}.`]],
  ["N4", "〜までに", "Échéance (« d'ici… »)", (v: any) => [`明日までに${v.s}ます。`, `${C(v.p)} d'ici demain.`]],
  [
    "N4",
    "〜かどうか",
    "Question indirecte (« si »)",
    (v: any) => [`${v.d}かどうか分かりません。`, `Je ne sais pas si ${v.p}.`],
  ],
  [
    "N5",
    "ぜひ",
    "Insister sur un souhait (« absolument »)",
    (v: any) => [`ぜひ${v.s}たいです。`, `Je veux absolument ${v.i}.`],
  ],
  [
    "N4",
    "〜し、〜し",
    "Énumérer des arguments (« en plus »)",
    (a: any) => [`${H}${a.pl}し、きれいです。`, `Cet hôtel est ${a.f} et en plus propre.`],
    1,
  ],
  [
    "N4",
    "（形容詞）する",
    "Rendre un objet dans un certain état",
    (a: any) => [`このホテルを${a.k}します。`, `Je rends cet hôtel ${a.f}.`],
    1,
  ],
  [
    "N4",
    "〜て（理由）",
    "Cause d'un sentiment ou d'un état",
    (a: any) => [`${H}${a.te}、驚きました。`, `Cet hôtel est tellement ${a.f} que j'ai été surpris.`],
    1,
  ],
  [
    "N4",
    "〜ほど〜ない",
    "« Pas aussi… que » (comparaison)",
    (a: any) => [`${H}あのホテルほど${a.neg}です。`, `Cet hôtel n'est pas aussi ${a.f} que cet autre hôtel.`],
    1,
  ],
  [
    "N5",
    "とても",
    "Degré élevé (« très »)",
    (a: any) => [`${H}とても${a.j}です。`, `Cet hôtel est très ${a.f}.`],
    1,
  ],
  ["N4", "〜にする", "Choisir une option", (c: any) => [`${c.n[0]}にします。`, `Je prends ${c.n[1]}.`], 2],
  [
    "N4",
    "〜がする",
    "Percevoir une odeur, un bruit, un goût",
    (c: any) => [`台所から${c.s[0]}がします。`, `Je perçois ${c.s[1]} venant de la cuisine.`],
    2,
  ],
  [
    "N4",
    "〜でしょう（推量）",
    "Supposition (« probablement »)",
    (c: any) => [`明日は${c.e[0]}でしょう。`, `Demain, ${c.e[1]} probablement.`],
    2,
  ],
  [
    "N4",
    "〜まま",
    "Situation qui reste inchangée",
    (c: any) => [`${c.m[0]}まま、寝ました。`, `J'ai dormi ${c.m[1]}.`],
    2,
  ],
  [
    "N5",
    "〜から",
    "Raison / cause (« parce que »)",
    (v: any, w: any) => [`${v.s}ますから、${w.s}ます。`, `${C(w.p)}, car ${v.p}.`],
  ],
  [
    "N5",
    "〜でしょう（確認）",
    "Demander confirmation (« pas vrai ? »)",
    (v: any) => [`${v.ta}でしょう？`, `Tu ${v.tu2}, n'est-ce pas ?`],
  ],
  [
    "N5",
    "どんな",
    "Demander quel genre / quelle sorte",
    () => {
      const x = pick(DN);
      return [`${x[0]}はどんな${x[1]}ですか。`, `Quel genre de ${x[3]} est ${x[2]} ?`];
    },
  ],
  [
    "N4",
    "（疑問詞）〜か",
    "Question indirecte avec mot interrogatif",
    (v: any) => {
      const q = pick(QW);
      return [`${q[0]}${v.d}か分かりません。`, `Je ne sais pas ${q[1]} ${v.p}.`];
    },
  ],
  [
    "N4",
    "〜しか〜ない",
    "Quantité inférieure à l'attente (« ne… que »)",
    (c: any) => [`${c.n[0]}しか買いませんでした。`, `Je n'ai acheté que ${c.n[1]}.`],
    2,
  ],
  [
    "N4",
    "〜必要がある",
    "Nécessité pour atteindre un but",
    (v: any) => [`${v.d}必要があります。`, `Il est nécessaire de ${v.i}.`],
  ],
  [
    "N4",
    "〜みたいだ（推量）",
    "Déduction d'après ce que l'on perçoit (« apparemment »)",
    (v: any) => [`彼は${v.d}みたいです。`, `Apparemment, il va ${v.i}.`],
  ],
  [
    "N4",
    "〜てある",
    "État résultant d'une action faite dans un but",
    () => {
      const x = pick(TAR);
      return [`${x[0]}あります。`, `${x[1]}.`];
    },
  ],
  [
    "N4",
    "（自動詞）ている",
    "État persistant après un événement",
    () => {
      const x = pick(INT);
      return [`${x[0]}ています。`, `${x[1]}.`];
    },
  ],
  [
    "N4",
    "〜てくる（変化・移動）",
    "Évolution progressive jusqu'à aujourd'hui",
    (a: any) => [`${H}だんだん${a.k}なってきました。`, `Petit à petit, cet hôtel est devenu ${a.f}.`],
    1,
  ],
  [
    "N4",
    "〜という",
    "Nommer une chose, une personne ou un lieu (« appelé »)",
    () => {
      const x = pick(NM);
      return [`${x[0]}という${x[1]}を知っていますか。`, `Connaissez-vous ${x[2]} qui s'appelle ${x[3]} ?`];
    },
  ],
  [
    "N4",
    "〜って",
    "Désigner une chose ou une personne (langage parlé)",
    () => {
      const x = pick(NM);
      return [`${x[0]}って${x[1]}、知ってる？`, `Tu connais ${x[2]} qui s'appelle ${x[3]} ? (oral)`];
    },
  ],
  [
    "N4",
    "〜みたいな／〜みたいに",
    "Citer en exemple (« comme »)",
    () => {
      const x = pick(RM);
      return [`${x[0]}みたいな人になりたいです。`, `Je voudrais devenir quelqu'un comme ${x[1]}.`];
    },
  ],
  [
    "N4",
    "〜は〜が、〜は（対比）",
    "Contraste entre deux éléments",
    (v: any, w: any) => [`朝は${v.s}ますが、夜は${w.s}ます。`, `Le matin, ${v.p}, mais le soir, ${w.p}.`],
  ],
  [
    "N4",
    "〜やすい",
    "Facile à faire, ou un état qui se produit facilement",
    mkYN(true, [
      ["この漢字は覚えやすいです。", "Ce kanji est facile à retenir."],
      ["この辞書は使いやすいです。", "Ce dictionnaire est facile à utiliser."],
      ["この本は読みやすいです。", "Ce livre est facile à lire."],
      ["この問題は分かりやすいです。", "Ce problème est facile à comprendre."],
      ["このペンは書きやすいです。", "Ce stylo est agréable pour écrire."],
      ["この道は走りやすいです。", "Cette route est agréable pour courir."],
      ["このコーヒーは飲みやすいです。", "Ce café est facile à boire."],
      ["このドアは開けやすいです。", "Cette porte est facile à ouvrir."],
    ]),
  ],
  [
    "N4",
    "数量＋も",
    "Grande quantité, avec surprise (« pas moins de »)",
    () => {
      const q = pick(QT);
      return q[1](pick(q[0]));
    },
  ],
  ["N4", "〜ようだ（推量）", "Conjecture d'après ce qu'on a vu, entendu ou ressenti (« on dirait que »)", YE],
  [
    "N4",
    "〜ようと思う",
    "Résolution prise au moment où l'on parle (« je pense faire »)",
    (v: any) => [
      `今日は${v.vol}と思います。`,
      `Aujourd'hui, je pense ${v.i}.`,
      "décision prise au moment de parler",
    ],
  ],
  [
    "N4",
    "〜ようと思っている",
    "Projet que l'on avait déjà en tête (« je compte faire »)",
    (v: any) => [`${v.vol}と思っています。`, `Je compte ${v.i}.`, "projet déjà en tête"],
  ],
  [
    "N4",
    "〜ような／〜ように（例示）",
    "Expliquer en donnant un exemple (« comme, du genre de »)",
    () => {
      const p = pick(PERS),
        a = pick(ABIL);
      return [
        `${p[0]}のように${a[0]}ようになりたいです。`,
        `Je voudrais pouvoir ${a[1]} que ${p[1]}.`,
        "nom + のように + verbe",
      ];
    },
  ],
  [
    "N4",
    "〜ように（目標・期待）",
    "But ou souhait, avec un verbe non volitionnel (« pour que, afin de pouvoir »)",
    (v: any) => {
      const x = pick(EFF);
      return [
        `${v.ps}るように、${x[0]}。`,
        `Pour pouvoir ${v.i}, ${x[1]}.`,
        "but : pouvoir faire (verbe non volitionnel)",
      ];
    },
  ],
  [
    "N4",
    "〜ようにしている",
    "Habitude déjà en place (« j'ai pris l'habitude de »)",
    (v: any) => [
      `毎日${v.d}ようにしています。`,
      `J'ai pris l'habitude de ${v.i} tous les jours.`,
      "habitude déjà en place",
    ],
  ],
  [
    "N4",
    "〜ようにする",
    "Décider de faire un effort à partir de maintenant (« je vais m'efforcer de »)",
    (v: any) => [
      `明日から、${v.d}ようにします。`,
      `À partir de demain, je vais m'efforcer de ${v.i}.`,
      "décision d'effort à partir de maintenant",
    ],
  ],
  [
    "N4",
    "〜ようになる／〜なくなる",
    "Changement de situation ou de capacité (« désormais je peux / je ne peux plus »)",
    (v: any) => [`${v.ps}るようになりました。`, `Je peux désormais ${v.i}.`, "capacité acquise (〜ようになる)"],
  ],
  [
    "N4",
    "〜予定だ",
    "Programme déjà fixé (« j'ai prévu de »)",
    (v: any) => {
      const t = pick(TM);
      return [`${t[0]}、${v.d}予定です。`, `${t[1]}, j'ai prévu de ${v.i}.`, "programme déjà fixé"];
    },
  ],
  ["N4", "〜らしい（推量）", "Conjecture d'après une information entendue (« il paraît que »)", RS],
  ["N4", "Nらしい（典型）", "Qualité typique d'un nom (« typiquement », « digne de »)", NRS],
  ["N3", "〜合う", "Action réciproque, les uns avec ou envers les autres (verbe + 合う)", RAF],
  [
    "N3",
    "疑問詞＋〜ても",
    "Quelle que soit la valeur du mot interrogatif, le résultat ne change pas (« peu importe », « quoi que »)",
    QTE,
  ],
  ["N3", "〜一方だ", "Évolution qui continue dans le même sens, sans s'arrêter (« ne cesse de »)", IPP],
  [
    "N3",
    "〜上（に）",
    "Ajoute un second élément de même polarité (« en plus de », « non seulement… mais aussi »)",
    UE,
  ],
  [
    "N3",
    "〜うちに（〜になる前に）",
    "Faire quelque chose tant que la situation dure, avant qu'elle change (« tant que », « avant que ») ; exprime l'urgence : après, ce sera trop tard, alors que 〜間に indique une simple durée",
    (v: any, w: any) => {
      const c = pick(COND);
      return [`${c[0]}うちに、${w.s}ます。`, `${C(c[1])}, ${w.p}.`, "avant que la situation change"];
    },
  ],
  [
    "N3",
    "〜うちに（時間的な幅）",
    "Un changement ou un événement se produit au cours d'une période où une action ou un état dure (« à force de », « au fil de », « sans s'en rendre compte »)",
    UCP,
  ],
  [
    "N3",
    "〜おかげで",
    "Cause d'un résultat globalement positif (« grâce à ») ; avec un résultat négatif, ton ironique (sans ironie : 〜せいで)",
    (v: any) => {
      const r = pick(OKR);
      return [`${v.ta}おかげで、${r[0]}。`, `Grâce au fait que ${v.a}, ${r[1]}.`, "verbe + おかげで"];
    },
  ],
].map(([l, n, s, f, adj]: any) => ({
  l,
  n,
  s,
  f: (...x: any[]) => {
    const r = pick<any>([f, ...(ALT[n] || [])])(...x);
    return [
      r[0],
      r[1]
        .replace(/(?<![\p{L}])(de|que|Comme|Si) ([aeiouyéèêàâîôûh])/gu, (m: any, a: any, b: any) =>
          a == "de" ? "d'" + b : a == "que" ? "qu'" + b : m,
        )
        .replace(/(?<![\p{L}])([Ss])i il(?![\p{L}])/gu, "$1'il")
        .replace(NEGRE, negRep) + (x[0] && x[0].tag && r[0].includes(x[0].h) ? " (" + x[0].tag + ")" : ""),
      r[2],
    ];
  },
  adj: adj || 0,
  g: GR(n),
  c: 0,
  f0: f,
}));
