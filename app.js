/*
  Inputs esperados pela demo:
  - window.TOKIO_SCENARIOS: lista de cenários configurada no index.html.
  - Cada cenário possui title, description, expected e attributes.

  Comportamento:
  - O usuário escolhe apenas um cenário.
  - Ao clicar em "Abrir chat", o front envia os dados do cenário para o Genesys Web Messenger.
  - Em seguida, o Messenger é aberto.
  - O cenário "Sem dados anteriores" envia os campos principais vazios para evitar reutilização de massa anterior.
*/

const scenarios = Array.isArray(window.TOKIO_SCENARIOS) ? window.TOKIO_SCENARIOS : [];
const scenarioSelect = document.getElementById('scenarioSelect');
const scenarioTitle = document.getElementById('explanation-title');
const scenarioDescription = document.getElementById('scenarioDescription');
const scenarioDetails = document.getElementById('scenarioDetails');
const startChatBtn = document.getElementById('startChatBtn');
const statusMessage = document.getElementById('statusMessage');

function setStatus(message, type = '') {
  statusMessage.textContent = message;
  statusMessage.className = `status ${type}`.trim();
}

function hasGenesysSdk() {
  return typeof window.Genesys === 'function';
}

function getSelectedScenario() {
  return scenarios.find((scenario) => scenario.id === scenarioSelect.value) || scenarios[0];
}

function renderScenario(scenario) {
  scenarioTitle.textContent = scenario.title;
  scenarioDescription.textContent = scenario.description;
  scenarioDetails.innerHTML = '';

  scenario.expected.forEach((text) => {
    const item = document.createElement('div');
    item.className = 'detail-item';
    item.textContent = text;
    scenarioDetails.appendChild(item);
  });

  setStatus('Cenário selecionado. Clique em Abrir chat para iniciar o teste.');
}

function populateScenarios() {
  scenarioSelect.innerHTML = '';

  scenarios.forEach((scenario) => {
    const option = document.createElement('option');
    option.value = scenario.id;
    option.textContent = scenario.shortLabel || scenario.title;
    scenarioSelect.appendChild(option);
  });
}

function buildPayload(scenario) {
  return {
    messaging: {
      customAttributes: {
        ...scenario.attributes,
        scenario_id: scenario.id,
        scenario_name: scenario.title,
        source_channel: 'tokio_leads_quentes_demo',
        demo_started_at: new Date().toISOString()
      }
    }
  };
}

function openMessenger() {
  window.Genesys(
    'command',
    'Messenger.open',
    {},
    () => setStatus('Chat aberto. Realize o teste no atendimento.', 'success'),
    (error) => {
      console.error('[Tokio Demo] Erro ao abrir Messenger:', error);
      setStatus('Não foi possível abrir o chat. Valide o domínio permitido no deployment do Messenger.', 'error');
    }
  );
}

function startChat() {
  if (!hasGenesysSdk()) {
    setStatus('O chat ainda está carregando. Tente novamente em alguns segundos.', 'error');
    return;
  }

  const scenario = getSelectedScenario();
  const payload = buildPayload(scenario);

  startChatBtn.disabled = true;
  setStatus('Preparando o atendimento...');

  window.Genesys(
    'command',
    'Database.set',
    payload,
    () => {
      console.info('[Tokio Demo] Cenário enviado:', scenario.title, payload);
      openMessenger();
      startChatBtn.disabled = false;
    },
    (error) => {
      console.error('[Tokio Demo] Erro ao preparar atendimento:', error);
      setStatus('Não foi possível preparar o atendimento. Verifique o console do navegador.', 'error');
      startChatBtn.disabled = false;
    }
  );
}

function init() {
  if (!scenarios.length) {
    setStatus('Nenhum cenário foi configurado.', 'error');
    startChatBtn.disabled = true;
    return;
  }

  populateScenarios();
  renderScenario(getSelectedScenario());

  scenarioSelect.addEventListener('change', () => renderScenario(getSelectedScenario()));
  startChatBtn.addEventListener('click', startChat);
}

document.addEventListener('DOMContentLoaded', init);
