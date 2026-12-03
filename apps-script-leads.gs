/**
 * Google Apps Script — Webhook para capturar leads do formulário "Agendar consulta"
 * Dra. Camila Suguimoto — Site
 *
 * COMO USAR:
 * 1. No Google Sheets, crie uma planilha nova (ex: "Leads Site Dra. Camila")
 * 2. Abra Extensões → Apps Script
 * 3. Apague o código padrão e cole ESTE código
 * 4. Clique em "Implantar" (Deploy) → "Novo deployment"
 * 5. Tipo: "Web app"
 *    - Descrição: "Leads formulário agendamento"
 *    - Executar como: "Eu" (sua conta)
 *    - Quem tem acesso: "Qualquer pessoa" (Anyone)
 * 6. Clique em "Implantar" → autorize com sua conta Google
 * 7. Copie a URL do Web app (termina em /exec)
 * 8. Cole essa URL no arquivo app.js do site, na constante WEBHOOK_URL
 */

function doPost(e) {
  try {
    var dados = JSON.parse(e.postData.contents);

    // Abre a planilha ativa (a planilha onde o script está anexado)
    var planilha = SpreadsheetApp.getActiveSpreadsheet();
    var aba = planilha.getSheetByName("Leads") || planilha.insertSheet("Leads");

    // Cria cabeçalho na primeira linha, se a aba estiver vazia
    if (aba.getLastRow() === 0) {
      aba.appendRow(["Data/Hora", "Nome", "Telefone", "Cidade", "Origem (UTM)", "Página"]);
      aba.getRange(1, 1, 1, 6).setFontWeight("bold");
    }

    // Formata data no fuso de Brasília
    var agora = new Date();
    var dataFormatada = Utilities.formatDate(agora, "America/Campo_Grande", "dd/MM/yyyy HH:mm:ss");

    aba.appendRow([
      dataFormatada,
      dados.nome || "",
      dados.telefone || "",
      dados.cidade || "",
      dados.utm || "",
      dados.pagina || ""
    ]);

    // Formata a coluna de telefone como texto (pra não virar número científico)
    aba.getRange(aba.getLastRow(), 3).setNumberFormat("@");

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, msg: "Lead registrado" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (erro) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, erro: erro.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Permite teste rápido via navegador (GET) — mostra instruções
function doGet(e) {
  return ContentService.createTextOutput(
    "Webhook ativo. Envie POST com JSON: {nome, telefone, cidade, utm, pagina}"
  );
}