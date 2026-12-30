(() => {
  const products = [
    ['Coco peat blocks', ['650 g', '1 kg', '5 kg'], 'blocks'],
    ['Coco grow cubes', ['Mesh', 'Plastic open top', 'Fabric open top'], 'cubes'],
    ['Coco peat discs', ['Size to be confirmed'], 'discs'],
    ['Garden coins', ['30 mm', '35 mm', '50 mm', '70 mm', '100 mm'], 'coins'],
    ['Coco grow bags', ['Planting layout to be confirmed'], 'bags'],
    ['Husk chips', ['Grade to be confirmed'], 'bags'],
  ];

  const style = document.createElement('style');
  style.textContent = `
    #demo-order{color-scheme:light;color:#233524;background:#f7f5e9;border-color:#d6dbcb;
      width:min(92vw,540px);padding:clamp(24px,5vw,42px);box-shadow:0 25px 100px #08120966;overscroll-behavior:contain}
    #demo-order .kicker{margin:0 0 14px;color:#476346;font-size:.71rem;padding-right:32px}
    #demo-order h2{font-size:clamp(2.4rem,8vw,3.5rem);padding-right:26px}
    #demo-order p{color:#435742;margin:10px 0 18px;font-size:.93rem}
    #demo-order .close{border-color:#aebdab;font-size:1.45rem}
    #demo-order .close:hover,#demo-order .demo-secondary:hover{color:#243724;background:#e6eadb}
    #demo-order input,#demo-order select{background:#fffef6;border-color:#aebda7;color:#233524}
    #demo-order select{appearance:auto}
    #demo-order :focus-visible{outline:2px solid #365936;outline-offset:3px}
    #demo-order h2:focus{outline:none}
    #demo-order .demo-row{display:grid;grid-template-columns:1fr 1.2fr;gap:12px}
    #demo-order label{margin:0 0 12px;font-weight:600}
    #demo-order .demo-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    #demo-order .pill{height:auto;min-height:46px;padding:9px 18px;white-space:normal}
    #demo-order .demo-primary{background:#24482c;color:#fffef3}
    #demo-order .demo-primary:hover{background:#365936}
    #demo-order .demo-secondary{color:#334e35;background:transparent}
    #demo-order .demo-note{border-top:1px solid #d2d8c8;padding-top:12px;margin:18px 0 0;font-size:.81rem}
    #demo-order dl{margin:22px 0;display:grid;grid-template-columns:auto 1fr;gap:10px 22px;font-size:.95rem}
    #demo-order dt{color:#51654f}
    #demo-order dd{margin:0;font-weight:600;overflow-wrap:anywhere}
  `;
  document.head.append(style);

  const dialog = document.createElement('dialog');
  dialog.id = 'demo-order';
  dialog.setAttribute('aria-labelledby', 'demo-order-title');
  dialog.innerHTML = `
    <button type="button" class="close" aria-label="Cancel demo order">×</button>
    <div class="kicker">Demo order</div>
    <h2 id="demo-order-title" tabindex="-1"></h2>
    <form>
      <p>Choose a format and delivery destination for the simulation.</p>
      <label>Format<select name="option" required></select></label>
      <div class="demo-row">
        <label>Quantity<input name="amount" type="number" min="1" max="999999" step="1" required></label>
        <label>Unit<select name="unit" required></select></label>
      </div>
      <label>Destination<input name="destination" type="text" maxlength="80" required
        pattern=".*[^\\s].*" list="demo-order-destinations"></label>
      <datalist id="demo-order-destinations">
        <option value="Chennai, India"></option>
        <option value="Rotterdam, Netherlands"></option>
        <option value="Dubai, United Arab Emirates"></option>
      </datalist>
      <div class="demo-actions">
        <button class="pill demo-primary" type="submit">Review demo order</button>
        <button class="pill demo-secondary" type="button" data-cancel>Cancel</button>
      </div>
    </form>
    <section hidden>
      <dl>
        <dt>Product</dt><dd data-summary="product"></dd>
        <dt>Format</dt><dd data-summary="option"></dd>
        <dt>Quantity</dt><dd data-summary="quantity"></dd>
        <dt>Destination</dt><dd data-summary="destination"></dd>
      </dl>
      <div class="demo-actions">
        <button class="pill demo-primary" type="button" data-confirm>Confirm demo shipment</button>
        <button class="pill demo-secondary" type="button" data-edit>Edit details</button>
        <button class="pill demo-secondary" type="button" data-cancel>Cancel</button>
      </div>
    </section>
    <p class="demo-note">This simulation creates no order, payment, or real shipment.</p>
  `;
  document.body.append(dialog);

  const title = dialog.querySelector('h2');
  const form = dialog.querySelector('form');
  const review = dialog.querySelector('section');
  const [option, amount, unit, destination] = ['option', 'amount', 'unit', 'destination']
    .map(name => form.elements.namedItem(name));
  let part;
  let callback;
  let draft;

  function showDetails() {
    title.textContent = products[part][0];
    form.hidden = false;
    review.hidden = true;
  }

  dialog.querySelectorAll('.close, [data-cancel]').forEach(button => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.querySelector('[data-edit]').addEventListener('click', () => {
    showDetails();
    option.focus();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    draft = {
      part,
      product: products[part][0],
      option: option.value,
      quantity: `${amount.valueAsNumber} ${unit.value}`,
      destination: destination.value.trim(),
    };
    review.querySelectorAll('[data-summary]').forEach(field => {
      field.textContent = draft[field.dataset.summary];
    });
    title.textContent = 'Review demo order';
    form.hidden = true;
    review.hidden = false;
    title.focus();
  });

  dialog.querySelector('[data-confirm]').addEventListener('click', () => {
    if (!draft || !dialog.open || review.hidden) return;
    const confirm = callback;
    const order = draft;
    callback = undefined;
    draft = undefined;
    dialog.close();
    confirm?.(order);
  });

  window.reviewOrder = (nextPart, onConfirm, previousOrder) => {
    const product = products[nextPart];
    if (!product || !Number.isInteger(nextPart)) return;
    part = nextPart;
    callback = onConfirm;
    draft = undefined;
    const [, formats, defaultUnit] = product;
    const units = [defaultUnit, 'cartons', 'pallets'];
    const previous = previousOrder?.part === part ? previousOrder : undefined;
    const previousQuantity = /^(\d{1,6}) (.+)$/.exec(previous?.quantity ?? '');

    option.replaceChildren(...formats.map(format => new Option(format, format)));
    option.value = formats.includes(previous?.option) ? previous.option : formats[0];
    amount.value = previousQuantity?.[1] || '10';
    unit.replaceChildren(...units.map(value => new Option(value, value)));
    unit.value = units.includes(previousQuantity?.[2]) ? previousQuantity[2] : defaultUnit;
    destination.value = previous?.destination || 'Rotterdam, Netherlands';
    showDetails();
    document.querySelectorAll('dialog[open]').forEach(openDialog => {
      if (openDialog !== dialog) openDialog.close();
    });
    dialog.showModal();
    option.focus();
  };
})();
