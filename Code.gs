/**
 * Prêmio Melhores do Ano 2026 – Grupo Besouro
 * Recebe os votos do portal, impede voto repetido do mesmo aparelho
 * e entrega a apuração só com a senha.
 * Cole este código em Extensões > Apps Script, dentro de uma Planilha Google nova.
 */

// A senha NÃO fica no código (o repositório é público).
// Defina em: Apps Script > Configurações do projeto (engrenagem) > Propriedades do script
//   Propriedade: SENHA   |   Valor: a senha combinada com a organização
const SENHA = PropertiesService.getScriptProperties().getProperty('SENHA');
const ABA = 'Votos';

// Planilha dos votos: se o script estiver dentro da planilha, usa ela mesma;
// se for um projeto separado, defina a propriedade do script PLANILHA_ID com o ID da planilha.
function planilha_() {
  const id = PropertiesService.getScriptProperties().getProperty('PLANILHA_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function aba_() {
  const ss = planilha_();
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA);
    sh.appendRow(['Data/hora', 'Aparelho', 'Unidade do votante', 'Grupo', 'Categoria', 'Indicado']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Registra um voto completo (unidade + nacionais). */
function doPost(e) {
  const lock = LockService.getScriptLock();
  // Muitos votos ao mesmo tempo entram em fila (até 60 s); se ainda assim não der, o site tenta de novo sozinho.
  if (!lock.tryLock(60000)) return json_({ ok: false, motivo: 'ocupado' });
  try {
    const d = JSON.parse(e.postData.contents);
    const dev = String(d.deviceId || '').slice(0, 80);
    const votos = Array.isArray(d.votos) ? d.votos : [];
    if (!dev || !votos.length) return json_({ ok: false, motivo: 'dados_invalidos' });

    const sh = aba_();
    const last = sh.getLastRow();
    if (last > 1) {
      const devs = sh.getRange(2, 2, last - 1, 1).getValues();
      if (devs.some(r => r[0] === dev)) return json_({ ok: false, motivo: 'ja_votou' });
    }
    const agora = new Date();
    const unidade = String(d.unidade || '').slice(0, 40);
    const linhas = votos.slice(0, 40).map(v => [
      agora, dev, unidade,
      String(v.grupo || '').slice(0, 40),
      String(v.categoria || '').slice(0, 120),
      String(v.indicado || '').slice(0, 80)
    ]);
    sh.getRange(sh.getLastRow() + 1, 1, linhas.length, 6).setValues(linhas);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, motivo: 'erro' });
  } finally {
    lock.releaseLock();
  }
}

/** Apuração: ?acao=resultados&senha=... */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.acao !== 'resultados') return json_({ ok: true, status: 'online' });
  if (!SENHA || p.senha !== SENHA) return json_({ ok: false, motivo: 'senha' });

  const sh = aba_();
  const last = sh.getLastRow();
  const grupos = {};
  const aparelhos = {};
  if (last > 1) {
    sh.getRange(2, 1, last - 1, 6).getValues().forEach(r => {
      const [, dev, unidade, grupo, cat, ind] = r;
      if (!grupo || !cat || !ind) return;
      aparelhos[dev] = unidade;
      grupos[grupo] = grupos[grupo] || {};
      grupos[grupo][cat] = grupos[grupo][cat] || {};
      grupos[grupo][cat][ind] = (grupos[grupo][cat][ind] || 0) + 1;
    });
  }
  const porUnidade = {};
  Object.values(aparelhos).forEach(u => porUnidade[u] = (porUnidade[u] || 0) + 1);
  // Nacional sempre por último nas abas
  const ordenado = {};
  Object.keys(grupos).filter(g => g !== 'Nacional').forEach(g => ordenado[g] = grupos[g]);
  if (grupos['Nacional']) ordenado['Nacional'] = grupos['Nacional'];
  return json_({ ok: true, total: Object.keys(aparelhos).length, porUnidade: porUnidade, grupos: ordenado });
}
