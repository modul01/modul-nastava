/* Uređivanje zadatka iz istih .tex i JSON izvora koje čita nastavni web. */
'use strict';
let editTask, editSteps = [], editDirty = false;
const devices = [['racunalo','Računalo'],['tablet','Tablet'],['mobitel','Mobitel']];
const controlsByDevice = new Map();

function makeOverrides() {
  $('#overrides').replaceChildren();
  for (const [device, label] of devices) {
    const field = document.createElement('label');
    field.textContent = label + ' · udio postupka (%)';
    const input = document.createElement('input');
    input.type = 'number';
    input.min = 50;
    input.max = 85;
    input.placeholder = 'Naslijedi predložak';
    input.value = editTask.iznimke?.[device]?.udio_postupka ?? '';
    field.append(input);
    $('#overrides').append(field);
    controlsByDevice.set(device, input);
  }
}

async function loadStep() {
  const id = $('#editStep').value;
  const step = editSteps.find(item => item.id === id);
  $('#stepEditor').hidden = !step;
  if (!step) return;
  const pairs = [['#editBody','sadrzaj'],['#editReminder','podsjetnik'],['#editCheck','provjera']];
  const texts = await Promise.all(pairs.map(async ([selector, name]) => [
    selector, step[name] ? (await request('/api/tex?putanja=' + encodeURIComponent(step[name]))).tekst : ''
  ]));
  if ($('#editStep').value !== id) return;
  $('#editStepTitle').value = step.naslov || '';
  $('#editVisual').value = JSON.stringify(step.vizualizacije, null, 2);
  for (const [selector, value] of texts) $(selector).value = value;
}

async function loadTask(id, stepId) {
  editTask = await request('/api/zadatak?id=' + encodeURIComponent(id));
  $('#editTitle').value = editTask.naziv;
  editSteps = editTask.podzadaci.flatMap(part => part.rjesenja.flatMap(solution => solution.koraci));
  const select = $('#editStep');
  select.replaceChildren(new Option('Odaberi korak', ''), ...editSteps.map(step =>
    new Option(step.naslov + ' · ' + step.id, step.id)
  ));
  if (stepId) select.value = stepId;
  makeOverrides();
  await loadStep();
}

function discardEdit() {
  if (editDirty && !confirm('Odbaciti nespremljene izmjene zadatka?')) return false;
  editDirty = false;
  return true;
}

document.querySelector('[data-tab="uredi"]').addEventListener('click', () => action(async () => {
  if (editDirty || !C?.zadaci.length) return;
  const select = $('#editTask');
  const id = select.value || C.zadaci[0].id;
  select.replaceChildren(...C.zadaci.map(task => new Option(task.id + ' · ' + task.naziv, task.id)));
  select.value = id;
  await loadTask(id);
}));

$('#editTask').onchange = () => action(async () => {
  if (discardEdit()) await loadTask($('#editTask').value);
  else $('#editTask').value = editTask.id;
});
$('#editStep').onfocus = () => { $('#editStep').dataset.previous = $('#editStep').value; };
$('#editStep').onchange = () => action(async () => {
  if (discardEdit()) {
    await loadStep();
    $('#editStep').dataset.previous = $('#editStep').value;
  } else $('#editStep').value = $('#editStep').dataset.previous;
});
$('#uredi').addEventListener('input', event => {
  if (event.target.matches('input, textarea')) editDirty = true;
});
$('#saveTask').onclick = () => action(async () => {
  if (!editTask) return;
  const overrides = structuredClone(editTask.iznimke || {});
  for (const [device, input] of controlsByDevice) {
    const settings = overrides[device] ||= {};
    if (input.value === '') delete settings.udio_postupka;
    else settings.udio_postupka = Number(input.value);
  }
  const step = $('#editStep').value;
  const payload = {id: editTask.id, naziv: $('#editTitle').value, korak: step, iznimke: overrides};
  if (step) Object.assign(payload, {
    naslov: $('#editStepTitle').value,
    sadrzaj: $('#editBody').value,
    podsjetnik: $('#editReminder').value,
    provjera: $('#editCheck').value,
    vizualizacije: JSON.parse($('#editVisual').value)
  });
  await request('/api/zadatak', payload);
  editDirty = false;
  await loadTask(editTask.id, step);
  reloadWeb();
  status('Zadatak je spremljen u izvorne datoteke. Pregled je obnovljen.');
});
window.addEventListener('beforeunload',event=>{
  if(editDirty){event.preventDefault();event.returnValue='';}
});
