// Tests automatiques des règles Firestore, sur l'émulateur local (projet de démo, aucune vraie donnée).
// Lancer : firebase emulators:start --only firestore,auth --project demo-ferme   puis   node tests/regles.test.js
const P = 'demo-ferme', H = 'http://127.0.0.1:8188', B = `${H}/v1/projects/${P}/databases/(default)/documents`;
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const tok = uid => uid === 'admin' ? 'owner' : `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, aud: P, iss: 'https://securetoken.google.com/' + P, iat: 1, exp: 9e9, auth_time: 1, firebase: { sign_in_provider: 'google.com' } })}.`;
const enc = v => typeof v === 'string' ? { stringValue: v } : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }) : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : v === null ? { nullValue: null } : { mapValue: { fields: fields(v) } };
const fields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
async function req(uid, method, path, body) {
  const h = { 'Content-Type': 'application/json' }; if (uid) h.Authorization = 'Bearer ' + tok(uid);
  const r = await fetch(`${B}/${path}`, { method, headers: h, body: body ? JSON.stringify({ fields: fields(body) }) : undefined });
  return r.status;
}
const put = (uid, path, data) => req(uid, 'PATCH', path, data);
const get = (uid, path) => req(uid, 'GET', path);
let ok = 0, ko = 0; const fails = [];
async function expect(name, p, allowed) {
  const s = await p, got = s === 200; if (!allowed && s !== 403 && s !== 200) { ko++; fails.push(name + ' → HTTP ' + s + ' (pas un refus de sécurité)'); console.log('⚠️ ' + name + ' HTTP ' + s); return; }
  if (got === allowed) ok++; else { ko++; fails.push(`${name} → HTTP ${s}, attendu ${allowed ? 'autorisé' : 'refusé'}`); }
  console.log(`${got === allowed ? '✅' : '❌'} ${name} (${got ? 'autorisé' : 'refusé'})`);
}
const save = { save: '{"v":2}', savedAt: 1, dev: 'x' };
const farm = (o) => ({ name: 'Ferme', code: 'ABCDEF', level: 3, save: '{"v":2}', at: 1, pv: 2, ...o });
(async () => {
  await fetch(`${H}/emulator/v1/projects/${P}/databases/(default)/documents`, { method: 'DELETE' });
  // A : ferme ouverte, amis [B], B a le droit de récolter.  F : réservée aux amis [B].  P : privée.
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['B'], pr: ['B'] }));
  await put('F', 'farms/F', farm({ acc: 'amis', fr: ['B'], pr: [] }));
  await put('P', 'farms/P', farm({ acc: 'prive', fr: ['B'], pr: ['B'] }));
  await put('B', 'farms/B', farm({ acc: 'tous', fr: ['A', 'C'], pr: [] }));
  await put('A', 'users/A', save);
  await put('A', 'status/A', { n: 'A', at: 1, h: 'A', hn: 'A', fr: ['B'] });

  console.log('\n— Sauvegardes personnelles —');
  await expect('A lit sa sauvegarde', get('A', 'users/A'), true);
  await expect('B lit la sauvegarde de A', get('B', 'users/A'), false);
  await expect('B écrase la sauvegarde de A', put('B', 'users/A', save), false);
  await expect('Non connecté lit la sauvegarde de A', get(null, 'users/A'), false);
  await expect('A écrit sa copie de secours j1', put('A', 'users/A/backups/j1', save), true);
  await expect('B lit la copie de secours de A', get('B', 'users/A/backups/j1'), false);
  await expect('B écrit une copie de secours chez A', put('B', 'users/A/backups/j1', save), false);

  console.log('\n— Visites / confidentialité —');
  await expect('C visite la ferme ouverte A', get('C', 'farms/A'), true);
  await put('C', 'farms/C', (({ pv, ...f }) => f)(farm({ acc: 'tous', fr: [] })));
  await expect('🔐 ancienne copie complète (sans pv) : B ne peut pas la lire', get('B', 'farms/C'), false);
  await expect('🔐 ancienne copie : son propriétaire la lit', get('C', 'farms/C'), true);
  await expect('🔐 pv invalide refusé', put('C', 'farms/C', farm({ pv: 1 })), false);
  await expect('B (ami) visite la ferme « amis » F', get('B', 'farms/F'), true);
  await expect('C (pas ami) visite la ferme « amis » F', get('C', 'farms/F'), false);
  await expect('B (même ami) visite la ferme privée P', get('B', 'farms/P'), false);
  await expect('P lit sa propre ferme privée', get('P', 'farms/P'), true);
  await expect('B modifie la ferme partagée de A', put('B', 'farms/A', farm({})), false);
  await expect('A met un réglage inconnu', put('A', 'farms/A', farm({ acc: 'nimporte', fr: ['B'], pr: ['B'] })), false);
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['B'], pr: ['B'] }));

  console.log('\n— Statut en ligne —');
  await expect('B (ami de A) voit le statut de A', get('B', 'status/A'), true);
  await expect('C (pas ami) voit le statut de A', get('C', 'status/A'), false);
  await expect('B écrit le statut de A', put('B', 'status/A', { n: 'A', at: 1, h: '', hn: '', fr: ['B'] }), false);

  console.log('\n— Chat —');
  const msg = u => ({ u, n: u, m: 'salut', t: 1 });
  await expect('B écrit dans le chat de la ferme privée P', put('B', 'rooms/P/chat/m1', msg('B')), false);
  await expect('B lit le chat de la ferme privée P', get('B', 'rooms/P/chat'), false);
  await expect('P écrit dans son propre chat', put('P', 'rooms/P/chat/m0', msg('P')), true);
  await expect('B (ami) écrit dans le chat de F', put('B', 'rooms/F/chat/m2', msg('B')), true);
  await expect('C (pas ami) écrit dans le chat de F', put('C', 'rooms/F/chat/m3', msg('C')), false);
  await expect('C (pas ami) lit le chat de F', get('C', 'rooms/F/chat'), false);
  await expect('C écrit dans le chat de la ferme ouverte A', put('C', 'rooms/A/chat/m4', msg('C')), true);
  await expect('C écrit au nom de B', put('C', 'rooms/A/chat/m5', msg('B')), false);
  await expect('Message de 201 caractères', put('C', 'rooms/A/chat/m6', { ...msg('C'), m: 'x'.repeat(201) }), false);

  console.log('\n— Présence (position des joueurs) —');
  const pres = n => ({ n, x: 1, z: 2, h: 0, y: 0, t: 1 });
  await expect('B se place sur la ferme privée P', put('B', 'rooms/P/p/B', pres('B')), false);
  await expect('B lit les positions sur la ferme privée P', get('B', 'rooms/P/p/P'), false);
  await expect('C se place sur la ferme ouverte A', put('C', 'rooms/A/p/C', pres('C')), true);
  await expect('C déplace le personnage de B', put('C', 'rooms/A/p/B', pres('B')), false);

  console.log('\n— Invitations —');
  const mail = (f, k, x) => ({ f, n: f, t: 1, k, ...x });
  await expect('A invite B (B dans ses amis)', put('A', 'inbox/B/m/inv_A', mail('A', 'inv', { h: 'A', hn: 'A' })), true);
  await expect('A invite C (pas dans ses amis)', put('A', 'inbox/C/m/inv_A', mail('A', 'inv', { h: 'A', hn: 'A' })), false);
  await expect('C se fait passer pour A', put('C', 'inbox/B/m/inv_A2', mail('A', 'inv', { h: 'A', hn: 'A' })), false);
  await expect('B lit sa boîte aux lettres', get('B', 'inbox/B/m/inv_A'), true);
  await expect('C lit la boîte aux lettres de B', get('C', 'inbox/B/m/inv_A'), false);

  console.log('\n— Récoltes 25/75 —');
  await expect('B (droit 🌾) demande une récolte chez A', put('B', 'inbox/A/m/rec_3_100', mail('B', 'rec', { i: 3, c: 'ble' })), true);
  await expect('B renvoie la même demande (remplace, pas de doublon)', put('B', 'inbox/A/m/rec_3_100', mail('B', 'rec', { i: 3, c: 'ble' })), true);
  await expect('C (sans droit) demande une récolte chez A', put('C', 'inbox/A/m/rec_3_100c', mail('C', 'rec', { i: 3, c: 'ble' })), false);
  await expect('B demande une récolte chez la ferme F (pas de droit)', put('B', 'inbox/F/m/rec_1_1', mail('B', 'rec', { i: 1, c: 'ble' })), false);
  await expect('A s’écrit à lui-même', put('A', 'inbox/A/m/rec_x', mail('A', 'rec', { i: 1, c: 'ble' })), false);
  await expect('A envoie sa part à B (5 objets)', put('A', 'inbox/B/m/don_1', mail('A', 'don', { c: 'ble', q: 5 })), true);
  await expect('A envoie 21 objets à B (max 20)', put('A', 'inbox/B/m/don_2', mail('A', 'don', { c: 'ble', q: 21 })), false);
  await expect('A envoie une part à C (pas de droit 🌾)', put('A', 'inbox/C/m/don_3', mail('A', 'don', { c: 'ble', q: 1 })), false);
  await expect('C s’invente une part venant de A', put('C', 'inbox/C/m/don_4', mail('A', 'don', { c: 'ble', q: 5 })), false);
  await expect('B s’envoie une part depuis sa ferme (C sans droit)', put('B', 'inbox/C/m/don_5', mail('B', 'don', { c: 'ble', q: 5 })), false);
  await expect('Part négative', put('A', 'inbox/B/m/don_6', mail('A', 'don', { c: 'ble', q: -3 })), false);
  // A retire le droit de B : ses nouvelles demandes sont refusées
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['B'], pr: [] }));
  await expect('B récolte après retrait du droit', put('B', 'inbox/A/m/rec_4_1', mail('B', 'rec', { i: 4, c: 'ble' })), false);

  console.log('\n— Animaux 🐔 —');
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['B', 'C'], pr: [], pa: ['C'] }));
  await expect('C (droit 🐔) ramasse chez A', put('C', 'inbox/A/m/ani_0_1', mail('C', 'ani', { i: 0, c: 'oeuf' })), true);
  await expect('C renvoie la même demande (remplace)', put('C', 'inbox/A/m/ani_0_1', mail('C', 'ani', { i: 0, c: 'oeuf' })), true);
  await expect('🔐 C réécrit le message de B à A (interdit)', put('C', 'inbox/A/m/rec_3_100', mail('C', 'ani', { i: 0, c: 'oeuf' })), false);
  await expect('B (pas de droit 🐔) ramasse chez A', put('B', 'inbox/A/m/ani_0_2', mail('B', 'ani', { i: 0, c: 'oeuf' })), false);
  await expect('B (sans droit récolte) demande une récolte chez A', put('B', 'inbox/A/m/rec_9_9', mail('B', 'rec', { i: 9, c: 'ble' })), false);
  await expect('A envoie à C sa part d’œufs', put('A', 'inbox/C/m/don_7', mail('A', 'don', { c: 'oeuf', q: 1 })), true);
  await expect('A envoie une part à B (aucun droit)', put('A', 'inbox/B/m/don_8', mail('A', 'don', { c: 'oeuf', q: 1 })), false);
  await expect('Type de message inconnu', put('C', 'inbox/A/m/x_1', mail('C', 'vol', { i: 0, c: 'oeuf' })), false);
  await expect('A publie une liste 🐔 de 31 joueurs', put('A', 'farms/A', farm({ acc: 'tous', fr: [], pr: [], pa: Array.from({ length: 31 }, (_, i) => 'u' + i) })), false);
  console.log('\n— Machines ⚙️ —');
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['B', 'C'], pr: [], pa: [], pm: ['B'] }));
  await expect('B (droit ⚙️) lance une machine chez A', put('B', 'inbox/A/m/mac_moulin_1', mail('B', 'mac', { c: 'farine', h: 'moulin' })), true);
  await expect('C (pas de droit ⚙️) lance une machine chez A', put('C', 'inbox/A/m/mac_moulin_2', mail('C', 'mac', { c: 'farine', h: 'moulin' })), false);
  await expect('A envoie un reçu d’ingrédients à B', put('A', 'inbox/B/m/pay_1', mail('A', 'pay', { c: 'farine', h: 'moulin' })), true);
  await expect('A envoie un reçu à C (aucun droit)', put('A', 'inbox/C/m/pay_2', mail('A', 'pay', { c: 'farine', h: 'moulin' })), false);
  await expect('C s’invente un reçu venant de A', put('C', 'inbox/C/m/pay_3', mail('A', 'pay', { c: 'farine', h: 'moulin' })), false);
  await expect('A envoie à B sa part de farine', put('A', 'inbox/B/m/don_9', mail('A', 'don', { c: 'farine', q: 1 })), true);
  await expect('B lance une machine chez C (pas de ferme, pas de droit)', put('B', 'inbox/C/m/mac_x', mail('B', 'mac', { c: 'farine', h: 'moulin' })), false);
  console.log('\n— Véhicules 🚗 —');
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['B', 'C'], pr: [], pa: [], pm: [] }));
  const pres2 = (n, x) => ({ n, x: 1, z: 2, h: 0, y: 0, t: 1, ...x });
  await expect('B conduit la moto (position du véhicule)', put('B', 'rooms/A/p/B', pres2('B', { dv: 'moto', vx: 1, vz: 2, vy: 0.5, sp: 6, lk: 0 })), true);
  await expect('C monte derrière B (passager)', put('C', 'rooms/A/p/C', pres2('C', { pv: 'B', ps: 1 })), true);
  await expect('Nom de véhicule trop long', put('B', 'rooms/A/p/B', pres2('B', { dv: 'x'.repeat(40) })), false);
  await expect('Place de passager qui n’est pas un nombre', put('C', 'rooms/A/p/C', pres2('C', { pv: 'B', ps: 'avant' })), false);
  await expect('Champ inconnu dans la présence', put('C', 'rooms/A/p/C', pres2('C', { vol: 1 })), false);
  await expect('B (ami) demande à conduire chez A', put('B', 'inbox/A/m/veh_1', mail('B', 'veh', { c: 'moto' })), true);
  await expect('A prête sa moto à B (ami)', put('A', 'inbox/B/m/vok_1', mail('A', 'vok', { c: 'moto' })), true);
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['C'], pr: [], pa: [], pm: [] }));
  await expect('B (plus ami) demande à conduire chez A', put('B', 'inbox/A/m/veh_2', mail('B', 'veh', { c: 'moto' })), false);
  await expect('A « prête » à B qui n’est pas son ami', put('A', 'inbox/B/m/vok_2', mail('A', 'vok', { c: 'moto' })), false);
  console.log('\n— Demandes d’ami et blocage 👥🚫 —');
  await put('A', 'farms/A', farm({ acc: 'tous', fr: [], pr: [], pa: [], pm: [] }));
  await put('B', 'farms/B', farm({ acc: 'tous', fr: [], pr: [], pa: [], pm: [] }));
  await expect('B envoie une demande d’ami à A', put('B', 'inbox/A/m/req_B', mail('B', 'req', { c: 'GLY6YJ' })), true);
  await expect('B envoie une demande sous un autre nom de message', put('B', 'inbox/A/m/req_X', mail('B', 'req', { c: 'GLY6YJ' })), false);
  await expect('A dit « accepté » sans avoir mis B dans sa liste', put('A', 'inbox/B/m/acc_A', mail('A', 'acc', {})), false);
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['B'], pr: [], pa: [], pm: [] }));
  await expect('A accepte (B est dans sa liste)', put('A', 'inbox/B/m/acc_A', mail('A', 'acc', {})), true);
  await expect('C refuse une demande (nop)', put('C', 'inbox/B/m/nop_C', mail('C', 'nop', {})), true);
  await expect('A crée sa liste de bloqués (C)', put('A', 'blocks/A', { b: ['C'] }), true);
  await expect('C lit la liste des bloqués de A', get('C', 'blocks/A'), false);
  await expect('A lit sa propre liste', get('A', 'blocks/A'), true);
  await expect('C écrit la liste des bloqués de A', put('C', 'blocks/A', { b: [] }), false);
  await expect('C (bloqué) envoie une demande à A', put('C', 'inbox/A/m/req_C', mail('C', 'req', {})), false);
  await expect('C (bloqué) lit la ferme ouverte de A', get('C', 'farms/A'), false);
  await expect('B (non bloqué) lit la ferme ouverte de A', get('B', 'farms/A'), true);
  await expect('C (bloqué) se place sur la ferme de A', put('C', 'rooms/A/p/C', { n: 'C', x: 1, z: 2, h: 0, y: 0, t: 1 }), false);
  await expect('C (bloqué) écrit dans le chat de A', put('C', 'rooms/A/chat/c1', { u: 'C', n: 'C', m: 'coucou', t: 1 }), false);
  await expect('A débloque C', put('A', 'blocks/A', { b: [] }), true);
  await expect('C (débloqué) relit la ferme de A', get('C', 'farms/A'), true);
  console.log('\n— Mini-jeux 🎮 —');
  await put('A', 'blocks/A', { b: [] });
  await put('A', 'farms/A', farm({ acc: 'tous', fr: ['B'], pr: [], pa: [], pm: [] }));
  await expect('B indique qu’il joue (présence)', put('B', 'rooms/A/p/B', { n: 'B', x: 1, z: 2, h: 0, y: 0, t: 1, mg: '🎪 Chamboule-tout' }), true);
  await expect('Titre de jeu trop long', put('B', 'rooms/A/p/B', { n: 'B', x: 1, z: 2, h: 0, y: 0, t: 1, mg: 'x'.repeat(40) }), false);
  await expect('B (ami) demande à jouer chez A', put('B', 'inbox/A/m/jeu_1', mail('B', 'jeu', { c: 'fete' })), true);
  await expect('C (pas ami) demande à jouer chez A', put('C', 'inbox/A/m/jeu_2', mail('C', 'jeu', { c: 'fete' })), false);
  await expect('A laisse jouer B (ami)', put('A', 'inbox/B/m/jok_1', mail('A', 'jok', { c: 'fete' })), true);
  await expect('A « laisse jouer » C (pas ami)', put('A', 'inbox/C/m/jok_2', mail('A', 'jok', { c: 'fete' })), false);
  console.log('\n— Portes et déplacements 🚪🏗️🛋️ —');
  await expect('B (ami) frappe chez A', put('B', 'inbox/A/m/knk_1', mail('B', 'knk', { c: 'maison' })), true);
  await expect('C (pas ami) frappe chez A', put('C', 'inbox/A/m/knk_2', mail('C', 'knk', { c: 'maison' })), false);
  await expect('A ouvre à B (ami)', put('A', 'inbox/B/m/opn_1', mail('A', 'opn', { c: 'maison' })), true);
  await expect('A « ouvre » à C (pas ami)', put('A', 'inbox/C/m/opn_2', mail('A', 'opn', { c: 'maison' })), false);
  await expect('B propose de déplacer un objet', put('B', 'inbox/A/m/mov_1', mail('B', 'mov', { i: 5, c: 'ruche', hn: '3,4,1' })), true);
  await expect('C (pas ami) propose de déplacer', put('C', 'inbox/A/m/mov_2', mail('C', 'mov', { i: 5, c: 'ruche', hn: '3,4,1' })), false);
  await expect('B propose de déplacer un meuble', put('B', 'inbox/A/m/mvf_1', mail('B', 'mvf', { h: 'salon', i: 2, c: 'canape', hn: '1,1,0' })), true);
  await expect('A confirme le déplacement à B', put('A', 'inbox/B/m/mvd_1', mail('A', 'mvd', { i: 5, c: 'ruche', hn: '3,4,1' })), true);
  await expect('A « confirme » à C (pas ami)', put('A', 'inbox/C/m/mvd_2', mail('A', 'mvd', { i: 5, c: 'ruche', hn: '3,4,1' })), false);
  console.log('\n— Étal 🏪 —');
  await expect('B (ami) achète à l’étal de A', put('B', 'inbox/A/m/ach_1', mail('B', 'ach', { i: 1, c: 'oeuf', q: 10, hn: '50' })), true);
  await expect('C (pas ami) achète à l’étal de A', put('C', 'inbox/A/m/ach_2', mail('C', 'ach', { i: 1, c: 'oeuf', q: 10, hn: '50' })), false);
  await expect('Lot de plus de 20 objets', put('B', 'inbox/A/m/ach_3', mail('B', 'ach', { i: 1, c: 'oeuf', q: 50, hn: '50' })), false);
  await expect('A répond à B (ami)', put('A', 'inbox/B/m/vnd_1', mail('A', 'vnd', { i: 1, c: 'oeuf', q: 10, hn: '50' })), true);
  await expect('A « vend » à C (pas ami)', put('A', 'inbox/C/m/vnd_2', mail('A', 'vnd', { i: 1, c: 'oeuf', q: 10, hn: '50' })), false);
  console.log('\n— Fait main chez un ami 🎮 —');
  await expect('B (ami) a construit la cabane de A', put('B', 'inbox/A/m/fab_1', mail('B', 'fab', { c: 'cabane', i: 7 })), true);
  await expect('B (ami) a forgé chez A', put('B', 'inbox/A/m/fab_2', mail('B', 'fab', { c: 'forge', h: 'lingotFer:2,fer:-4' })), true);
  await expect('C (pas ami) a « réparé » chez A', put('C', 'inbox/A/m/fab_3', mail('C', 'fab', { c: 'meca', h: 'tracteur', hn: 'pneu' })), false);
  await expect('A confirme à B (ami)', put('A', 'inbox/B/m/fok_1', mail('A', 'fok', { c: 'cabane' })), true);
  await expect('A « confirme » à C (pas ami)', put('A', 'inbox/C/m/fok_2', mail('A', 'fok', { c: 'cabane' })), false);
  console.log('\n— Vocal 🎙️ —');
  const sig = (f, to, k = 'o') => ({ f, to, k, d: '{"type":"offer","sdp":"v=0"}', t: 1 });
  await expect('B indique qu’il est dans le vocal', put('B', 'rooms/A/p/B', { n: 'B', x: 1, z: 2, h: 0, y: 0, t: 1, vo: 1 }), true);
  await expect('B indique qu’il navigue en radeau', put('B', 'rooms/A/p/B', { n: 'B', x: 1, z: 2, h: 0, y: 0, t: 1, rf: 1 }), true);
  await expect('Valeur radeau invalide', put('B', 'rooms/A/p/B', { n: 'B', x: 1, z: 2, h: 0, y: 0, t: 1, rf: 'oui' }), false);
  await expect('Valeur vocal invalide', put('B', 'rooms/A/p/B', { n: 'B', x: 1, z: 2, h: 0, y: 0, t: 1, vo: 'x' }), false);
  await expect('B (ami) appelle A chez A', put('B', 'rtc/A/s/s1', sig('B', 'A')), true);
  await expect('A répond à B', put('A', 'rtc/A/s/s2', sig('A', 'B', 'a')), true);
  await expect('C (pas ami) appelle A', put('C', 'rtc/A/s/s3', sig('C', 'A')), false);
  await expect('B appelle C (pas ami de A)', put('B', 'rtc/A/s/s4', sig('B', 'C')), false);
  await expect('B se fait passer pour A', put('B', 'rtc/A/s/s5', sig('A', 'B')), false);
  await expect('Message trop gros', put('B', 'rtc/A/s/s6', { ...sig('B', 'A'), d: 'x'.repeat(20001) }), false);
  await expect('A lit le message qui lui est adressé', get('A', 'rtc/A/s/s1'), true);
  await expect('C lit le message des autres', get('C', 'rtc/A/s/s1'), false);
  console.log('\n— Tout le reste —');
  await expect('Collection inconnue', put('A', 'triche/A', { x: 1 }), false);
  await expect('Liste de toutes les sauvegardes', get('A', 'users'), false);

  console.log(`\nRésultat : ${ok} réussis, ${ko} échoués`); if (fails.length) console.log(fails.join('\n'));
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error('Erreur :', e.message); process.exit(2); });
