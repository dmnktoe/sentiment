document.querySelectorAll('[data-sentiment-count]').forEach((field) => {
  const counter = document.getElementById(field.dataset.sentimentCount);
  if (!counter) return;

  const update = () => {
    counter.textContent = String(field.value.length);
  };
  field.addEventListener('input', update);
  update();
});
