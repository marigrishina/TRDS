/* TRDS: маршрутизация по hash, сворачивание разделов сайдбара */
(function () {
  'use strict';

  var pages = {};
  document.querySelectorAll('.page').forEach(function (page) {
    pages[page.dataset.page] = page;
  });

  var titles = {
    color: 'Color',
    typography: 'Typography',
    icons: 'Icons',
    button: 'Button',
    badge: 'Badge',
    chip: 'Chip',
    dropdown: 'Dropdown',
    selection: 'Selection',
    'text-field': 'Text Field',
    select: 'Select',
    'upload-zone': 'Upload Zone'
  };

  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var stubTitle = document.getElementById('stub-title');
  var current = null;

  function openGroup(link) {
    var group = link.closest('.nav__group');
    if (!group) { return; }
    group.querySelector('.nav__toggle').setAttribute('aria-expanded', 'true');
    document.getElementById(group.querySelector('.nav__toggle').getAttribute('aria-controls')).hidden = false;
  }

  function route() {
    var name = window.location.hash.replace(/^#\/?/, '') || 'main';
    var target = pages[name] ? name : (titles[name] ? 'stub' : 'main');

    Object.keys(pages).forEach(function (key) {
      pages[key].hidden = key !== target;
    });

    if (target === 'stub') { stubTitle.textContent = titles[name]; }

    links.forEach(function (link) {
      var active = link.dataset.route === name;
      link.classList.toggle('is-active', active);
      if (active) { openGroup(link); }
    });

    document.title = target === 'main' ? 'TRDS — Дизайн-система' : titles[name] + ' — TRDS';

    if (current !== null && current !== target) { window.scrollTo(0, 0); }
    current = target;
  }

  document.querySelectorAll('.nav__toggle').forEach(function (button) {
    button.addEventListener('click', function () {
      var open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      document.getElementById(button.getAttribute('aria-controls')).hidden = open;
    });
  });

  /* ---------- Карточки «Пример»: настройки в панели меняют образец на сцене ---------- */
  /* Для каждого вида образца — своя функция отрисовки по выбранным значениям настроек */
  var renderers = {
    badge: function (el, s) {
      el.className = 'badge ' + (s.view === 'bright' ? 'badge--bright ' : 'badge--light ') + s.color +
        (s.size === 's' ? ' badge--sm' : '') + (s.comp === 'icon' ? ' badge--icon' : '');
      el.innerHTML = '<svg class="icon"><use href="#i-info"/></svg>' +
        (s.comp === 'icon' ? '' : 'Badge<svg class="icon"><use href="#i-arrow-up-right-lg"/></svg>');
    },
    chip: function (el, s) {
      var cls = 'chip' + (s.size === 'm' ? ' chip--md' : s.size === 's' ? ' chip--sm' : '');
      if (s.comp === 'removable') { cls += ' chip--removable'; }
      if (s.color !== 'brand-blue') { cls += ' chip--' + s.color; }
      if (s.selected === 'on') { cls += ' is-selected'; }
      if (s.state !== 'default') { cls += ' is-' + s.state; }
      el.className = cls;
      el.innerHTML = s.comp === 'removable'
        ? 'Chip<svg class="icon"><use href="#i-close-md"/></svg>'
        : '<svg class="icon"><use href="#i-check"/></svg>Chip';
      el.setAttribute('aria-pressed', String(s.selected === 'on'));
      if (s.state === 'disabled') { el.setAttribute('aria-disabled', 'true'); } else { el.removeAttribute('aria-disabled'); }
    },
    dropdown: function (el, s) {
      if (s.comp === 'list') {
        el.className = 'dropdown-list';
        el.innerHTML = '<div class="dropdown-list__row"><span class="ctrl ctrl--checkbox is-on"><svg class="icon"><use href="#i-check"/></svg></span>Label</div>' +
          '<div class="dropdown-list__row"><span class="ctrl ctrl--checkbox"></span>Label</div>' +
          '<div class="dropdown-list__row"><span class="ctrl ctrl--checkbox"></span>Label</div>';
        return;
      }
      if (s.comp === 'symbol') {
        el.className = 'dropdown-symbol';
        el.innerHTML = '<svg class="icon dropdown__icon"><use href="#i-caret-down-md"/></svg>';
        return;
      }
      el.className = 'dropdown' + (s.state !== 'default' ? ' dropdown--' + s.state : '') + (s.type !== 'default' ? ' dropdown--' + s.type : '');
      el.innerHTML = '<svg class="icon dropdown__icon"><use href="#i-caret-down-md"/></svg>' +
        '<span class="dropdown__body"><span class="dropdown__label">Label</span><span class="dropdown__desc">Description</span></span>' +
        '<svg class="icon dropdown__icon"><use href="#i-caret-down-md"/></svg>';
    },
    selection: function (el, s) {
      var cls = 'ctrl ctrl--' + s.type + (s.size === 'm' ? ' ctrl--m' : s.size === 's' ? ' ctrl--s' : '') +
        (s.selected === 'on' ? ' is-on' : '') + (s.state !== 'default' ? ' is-' + s.state : '');
      var control = s.type === 'toggle' ? '<span class="' + cls + '"></span>' : '<span class="' + cls + '"><svg class="icon"><use href="#i-check"/></svg></span>';
      if (s.comp === 'label') {
        el.className = 'ctrl-label' + (s.state === 'disabled' ? ' is-disabled' : '');
        el.innerHTML = control + '<span class="ctrl-label__text"><span class="ctrl-label__title">Label</span><span class="ctrl-label__desc">Description</span></span>';
      } else {
        el.className = '';
        el.innerHTML = control;
      }
    }
  };

  function readDemo(demo) {
    var state = {};
    demo.querySelectorAll('.opt').forEach(function (opt) {
      var on = opt.querySelector('.opt__chip.is-on');
      state[opt.dataset.key] = on ? on.dataset.value : '';
    });
    return state;
  }

  function choose(opt, value) {
    opt.querySelectorAll('.opt__chip').forEach(function (chip) {
      chip.classList.toggle('is-on', chip.dataset.value === value);
    });
  }

  function drawDemo(demo) {
    var el = demo.querySelector('.demo__stage').firstElementChild;
    var render = renderers[demo.dataset.demo];
    if (el && render) { render(el, readDemo(demo)); }
  }

  document.querySelectorAll('.demo[data-demo]').forEach(function (demo) {
    demo.addEventListener('click', function (event) {
      var chip = event.target.closest('.opt__chip');
      if (chip) {
        choose(chip.closest('.opt'), chip.dataset.value);
        drawDemo(demo);
        return;
      }

      /* «Сбросить» возвращает значения по умолчанию (чипы с data-default) */
      if (event.target.closest('.demo__reset')) {
        demo.querySelectorAll('.opt').forEach(function (opt) {
          var def = opt.querySelector('[data-default]');
          if (def) { choose(opt, def.dataset.value); }
        });
        drawDemo(demo);
      }
    });
  });

  window.addEventListener('hashchange', route);
  route();
})();

/* ---------- Интерактивность новых страниц ---------- */
(function () {
  'use strict';
  function setSelected(container, selector, target) {
    container.querySelectorAll(selector).forEach(function (item) {
      item.classList.toggle('is-on', item === target);
    });
  }
  document.querySelectorAll('[data-icon-copy]').forEach(function (button) {
    var name = button.getAttribute('data-icon-copy');
    button.title = 'Скопировать ' + name;
    button.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(name).then(function () {
          button.classList.add('is-copied');
          window.setTimeout(function () { button.classList.remove('is-copied'); }, 900);
        });
      }
    });
  });
  var buttonDemo = document.querySelector('[data-demo-extra="button"]');
  if (buttonDemo) {
    var liveButton = document.getElementById('button-live');
    var buttonState = {kind:'button',state:'default',size:'m',style:'primary'};
    function drawButton() {
      liveButton.className = 'btn btn--' + buttonState.style;
      if (buttonState.size === 'l') liveButton.classList.add('btn--large');
      if (buttonState.size === 's') liveButton.classList.add('btn--small');
      if (buttonState.state === 'hover' || buttonState.state === 'active' || buttonState.state === 'focus') liveButton.classList.add('is-' + buttonState.state);
      liveButton.disabled = buttonState.state === 'disabled';
      if (buttonState.kind === 'icon') {
        liveButton.classList.add('btn--icon');
        liveButton.innerHTML = '<svg class="icon"><use href="#i-file-blank"/></svg>';
        liveButton.setAttribute('aria-label','Действие');
      } else {
        liveButton.textContent = 'Действие';
        liveButton.removeAttribute('aria-label');
      }
    }
    buttonDemo.addEventListener('click', function (e) {
      var control = e.target.closest('[data-set]');
      if (control) { buttonState[control.dataset.set] = control.dataset.value; setSelected(control.parentElement,'.opt__chip',control); drawButton(); }
      if (e.target.closest('[data-reset-extra]')) {
        buttonState = {kind:'button',state:'default',size:'m',style:'primary'};
        buttonDemo.querySelectorAll('.opt__chip').forEach(function (b) { b.classList.toggle('is-on', (b.dataset.set==='kind'&&b.dataset.value==='button')||(b.dataset.set==='state'&&b.dataset.value==='default')||(b.dataset.set==='size'&&b.dataset.value==='m')||(b.dataset.set==='style'&&b.dataset.value==='primary')); }); drawButton();
      }
    });
  }
  var selectDemo = document.querySelector('[data-demo-extra="select"]');
  if (selectDemo) {
    var trigger = selectDemo.querySelector('.select-trigger'), menu = selectDemo.querySelector('.select-menu'), field = selectDemo.querySelector('.select-demo-field');
    function setSelectValue(text) {
      var value = trigger.querySelector('.select__value');
      value.textContent = text;
      value.classList.toggle('is-placeholder', text === 'Placeholder');
    }
    function closeMenu() { menu.hidden = true; trigger.setAttribute('aria-expanded','false'); trigger.classList.remove('is-open'); }
    trigger.addEventListener('click', function () { if (trigger.disabled) return; menu.hidden = !menu.hidden; trigger.setAttribute('aria-expanded',String(!menu.hidden)); trigger.classList.toggle('is-open',!menu.hidden); });
    menu.addEventListener('click', function (e) { var option=e.target.closest('button'); if (!option) return; setSelectValue(option.textContent); closeMenu(); });
    selectDemo.addEventListener('click', function(e) {
      var state=e.target.closest('[data-select-state]'), size=e.target.closest('[data-select-size]'), fill=e.target.closest('[data-select-fill]');
      if (state) { setSelected(state.parentElement,'.opt__chip',state); trigger.classList.remove('is-hover','is-open','is-disabled','is-error','is-success'); trigger.disabled=state.dataset.selectState==='disabled'; if (state.dataset.selectState!=='default') trigger.classList.add('is-'+state.dataset.selectState); if (state.dataset.selectState==='open') { menu.hidden=false; trigger.setAttribute('aria-expanded','true'); } else closeMenu(); }
      if (size) { setSelected(size.parentElement,'.opt__chip',size); trigger.classList.remove('select--medium','select--small'); if(size.dataset.selectSize==='m')trigger.classList.add('select--medium'); if(size.dataset.selectSize==='s')trigger.classList.add('select--small'); }
      if (fill) { setSelected(fill.parentElement,'.opt__chip',fill); setSelectValue(fill.dataset.selectFill==='value'?'Select':'Placeholder'); }
      if (e.target.closest('[data-reset-extra]')) { trigger.disabled=false; trigger.className='select select--single select-trigger'; setSelectValue('Placeholder'); closeMenu(); selectDemo.querySelectorAll('.opt__chip').forEach(function(b){b.classList.toggle('is-on',b.dataset.selectState==='default'||b.dataset.selectSize==='l'||b.dataset.selectFill==='placeholder');}); }
    });
  }
  var fieldDemo = document.querySelector('[data-demo-extra="text-field"]');
  if (fieldDemo) {
    var input = fieldDemo.querySelector('#text-demo-input');
    var control = input.parentElement;
    var desc = fieldDemo.querySelector('.field__desc');
    fieldDemo.addEventListener('click',function(e){
      var kind=e.target.closest('[data-field-kind]'),state=e.target.closest('[data-field-state]'),size=e.target.closest('[data-field-size]'),fill=e.target.closest('[data-field-fill]');
      var reset = e.target.closest('[data-reset-extra]');
      var chip = kind || state || size || fill;
      if (!reset && !chip) return;
      if (reset) {
        fieldDemo.querySelectorAll('.opt__row').forEach(function (row) {
          setSelected(row, '.opt__chip', row.firstElementChild);
        });
      } else {
        setSelected(chip.parentElement, '.opt__chip', chip);
      }
      var multiline = !!fieldDemo.querySelector('[data-field-kind="textarea"].is-on');
      var tag = multiline ? 'textarea' : 'input';
      if (input.localName !== tag) {
        var next = document.createElement(tag);
        next.id = input.id;
        next.value = input.value;
        input.replaceWith(next);
        input = next;
      }
      control.querySelector('.input-icon').toggleAttribute('hidden', multiline);
      var mode = fieldDemo.querySelector('[data-field-state].is-on').dataset.fieldState;
      var scale = fieldDemo.querySelector('[data-field-size].is-on').dataset.fieldSize;
      input.className = multiline ? 'input input--textarea' : 'input input--with-icon';
      if (scale !== 'l') input.classList.add(scale === 'm' ? 'input--medium' : 'input--small');
      if (mode !== 'default') input.classList.add(mode === 'typing' ? 'is-focus' : 'is-' + mode);
      input.disabled = mode === 'disabled';
      input.placeholder = mode === 'typing' ? '' : 'Placeholder';
      desc.classList.toggle('is-error', mode === 'error');
      desc.classList.toggle('is-success', mode === 'success');
      if (fill || reset) input.value = fill && fill.dataset.fieldFill === 'value' ? 'Text' : '';
      if (mode === 'typing' && state) input.focus({preventScroll:true});
    });
  }
  document.querySelectorAll('.number-control').forEach(function (control) {
    var input = control.querySelector('input');
    var buttons = control.querySelectorAll('button');
    buttons[0].addEventListener('click', function () { input.stepDown(); });
    buttons[1].addEventListener('click', function () { input.stepUp(); });
  });

  var uploadDemo = document.querySelector('[data-demo-extra="upload"]');
  if (uploadDemo) {
    var live = uploadDemo.querySelector('.upload-live');
    var uploadInput = live.querySelector('input');
    var uploadButton = live.querySelector('.upload-trigger');
    var fileExample = document.querySelector('.upload-example .file-item');
    var dropExample = document.querySelector('.dropzone-example .dropzone');
    var files = [];

    function option(group) {
      return uploadDemo.querySelector('[' + group + '].is-on').getAttribute(group);
    }

    function showFiles(names) {
      var single = option('data-upload-type') === 'one';
      files = single ? names.slice(0, 1) : files.concat(names);
      var uploaded = uploadDemo.querySelector('[data-upload-state="uploaded"]');
      setSelected(uploaded.parentElement, '.opt__chip', uploaded);
      drawUpload();
    }

    function drawUpload() {
      var kind = option('data-upload-kind');
      var state = option('data-upload-state');
      var single = option('data-upload-type') === 'one';
      uploadInput.multiple = !single;
      live.replaceChildren(uploadInput);
      var names = state === 'default' ? [] : (files.length ? files : ['File.pdf']);
      if (single) names = names.slice(0, 1);
      if (kind === 'file' && !names.length) names = ['File.pdf'];
      var target = live;
      if (kind === 'dropzone') {
        target = dropExample.cloneNode(true);
        target.tabIndex = 0;
        target.setAttribute('role', 'button');
        target.addEventListener('click', function (e) {
          if (!e.target.closest('button')) uploadInput.click();
        });
        target.addEventListener('keydown', function (e) {
          if (e.target === target && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            uploadInput.click();
          }
        });
        target.addEventListener('dragover', function (e) {
          e.preventDefault();
          target.classList.add('is-active');
        });
        target.addEventListener('dragleave', function () { target.classList.remove('is-active'); });
        target.addEventListener('drop', function (e) {
          e.preventDefault();
          target.classList.remove('is-active');
          showFiles(Array.from(e.dataTransfer.files, function (f) { return f.name; }));
        });
        live.appendChild(target);
      } else if (kind === 'uploader' && (!single || !names.length)) {
        live.appendChild(uploadButton);
      }
      names.forEach(function (name, index) {
        var row = fileExample.cloneNode(true);
        row.querySelector('.file-item__name').textContent = name;
        if (state !== 'uploading') row.querySelector('.file-item__percent').remove();
        var remove = row.querySelector('button');
        remove.setAttribute('aria-label', 'Удалить ' + name);
        remove.addEventListener('click', function () {
          files.splice(index, 1);
          row.remove();
          if (!files.length && kind === 'uploader') uploadDemo.querySelector('[data-upload-state="default"]').click();
        });
        target.appendChild(row);
      });
    }

    uploadButton.addEventListener('click', function () { uploadInput.click(); });
    uploadInput.addEventListener('change', function () {
      if (uploadInput.files.length) showFiles(Array.from(uploadInput.files, function (f) { return f.name; }));
      uploadInput.value = '';
    });
    uploadDemo.addEventListener('click', function (e) {
      var chip = e.target.closest('.opt__chip');
      if (chip) {
        setSelected(chip.parentElement, '.opt__chip', chip);
        if (chip.dataset.uploadState === 'default') files = [];
        drawUpload();
      } else if (e.target.closest('[data-reset-extra]')) {
        files = [];
        uploadDemo.querySelectorAll('.opt__row').forEach(function (row) {
          setSelected(row, '.opt__chip', row.firstElementChild);
        });
        drawUpload();
      }
    });
    drawUpload();
  }
})();
