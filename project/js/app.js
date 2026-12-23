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
    button.addEventListener('click', function () {
      var name = button.getAttribute('data-icon-copy');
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
    function closeMenu() { menu.hidden = true; trigger.setAttribute('aria-expanded','false'); trigger.classList.remove('is-open'); }
    trigger.addEventListener('click', function () { if (trigger.disabled) return; menu.hidden = !menu.hidden; trigger.setAttribute('aria-expanded',String(!menu.hidden)); trigger.classList.toggle('is-open',!menu.hidden); });
    menu.addEventListener('click', function (e) { var option=e.target.closest('button'); if (!option) return; trigger.querySelector('.select__value').textContent=option.textContent; closeMenu(); });
    selectDemo.addEventListener('click', function(e) {
      var state=e.target.closest('[data-select-state]'), size=e.target.closest('[data-select-size]'), fill=e.target.closest('[data-select-fill]');
      if (state) { setSelected(state.parentElement,'.opt__chip',state); trigger.classList.remove('is-hover','is-open','is-disabled','is-error','is-success'); trigger.disabled=state.dataset.selectState==='disabled'; if (state.dataset.selectState!=='default') trigger.classList.add('is-'+state.dataset.selectState); if (state.dataset.selectState==='open') { menu.hidden=false; trigger.setAttribute('aria-expanded','true'); } else closeMenu(); }
      if (size) { setSelected(size.parentElement,'.opt__chip',size); trigger.classList.remove('select--medium','select--small'); if(size.dataset.selectSize==='m')trigger.classList.add('select--medium'); if(size.dataset.selectSize==='s')trigger.classList.add('select--small'); }
      if (fill) { setSelected(fill.parentElement,'.opt__chip',fill); trigger.querySelector('.select__value').textContent=fill.dataset.selectFill==='value'?'Select':'Placeholder'; }
      if (e.target.closest('[data-reset-extra]')) { trigger.disabled=false; trigger.className='select select--single select-trigger'; trigger.querySelector('.select__value').textContent='Placeholder'; closeMenu(); selectDemo.querySelectorAll('.opt__chip').forEach(function(b){b.classList.toggle('is-on',b.dataset.selectState==='default'||b.dataset.selectSize==='l'||b.dataset.selectFill==='placeholder');}); }
    });
  }
  var fieldDemo = document.querySelector('[data-demo-extra="text-field"]');
  if (fieldDemo) {
    var input=fieldDemo.querySelector('#text-demo-input'), control=input.parentElement, label=fieldDemo.querySelector('.field__label'), desc=fieldDemo.querySelector('.field__desc');
    fieldDemo.addEventListener('click',function(e){
      var kind=e.target.closest('[data-field-kind]'),state=e.target.closest('[data-field-state]'),size=e.target.closest('[data-field-size]'),fill=e.target.closest('[data-field-fill]');
      if(kind){setSelected(kind.parentElement,'.opt__chip',kind); if(kind.dataset.fieldKind==='textarea'){var ta=document.createElement('textarea');ta.id=input.id;ta.className='input input--textarea';ta.placeholder=input.placeholder;input.replaceWith(ta);input=ta;control=ta.parentElement;var trailingIcon=control.querySelector('.input-icon');if(trailingIcon)trailingIcon.hidden=true;}else if(input.tagName!=='INPUT'){var inp=document.createElement('input');inp.id=input.id;inp.className='input input--with-icon';inp.placeholder='Placeholder';input.replaceWith(inp);input=inp;control=inp.parentElement;var trailingIcon=control.querySelector('.input-icon');if(trailingIcon)trailingIcon.hidden=false;}}
      if(state){setSelected(state.parentElement,'.opt__chip',state); input.disabled=state.dataset.fieldState==='disabled'; input.classList.remove('is-hover','is-focus','is-error','is-success'); desc.classList.remove('is-error','is-success'); if(['hover','typing','error','success'].includes(state.dataset.fieldState))input.classList.add(state.dataset.fieldState==='typing'?'is-focus':'is-'+state.dataset.fieldState); if(state.dataset.fieldState==='error')desc.classList.add('is-error'); if(state.dataset.fieldState==='success')desc.classList.add('is-success');}
      if(size){setSelected(size.parentElement,'.opt__chip',size);input.classList.remove('input--medium','input--small');if(size.dataset.fieldSize==='m')input.classList.add('input--medium');if(size.dataset.fieldSize==='s')input.classList.add('input--small');}
      if(fill){setSelected(fill.parentElement,'.opt__chip',fill);input.value=fill.dataset.fieldFill==='value'?'Text':'';input.placeholder='Placeholder';}
      if(e.target.closest('[data-reset-extra]')){input.disabled=false;input.className='input input--with-icon';input.value='';input.placeholder='Placeholder';desc.className='field__desc';fieldDemo.querySelectorAll('.opt__chip').forEach(function(b){b.classList.toggle('is-on',b.dataset.fieldKind==='input'||b.dataset.fieldState==='default'||b.dataset.fieldSize==='l'||b.dataset.fieldFill==='placeholder');});if(input.tagName!=='INPUT'){var fresh=document.createElement('input');fresh.id='text-demo-input';fresh.className='input input--with-icon';fresh.placeholder='Placeholder';input.replaceWith(fresh);input=fresh;control=fresh.parentElement;}var trailingIcon=control.querySelector('.input-icon');if(trailingIcon)trailingIcon.hidden=false;}
    });
  }
  var uploadDemo=document.querySelector('[data-demo-extra="upload"]');
  if(uploadDemo){
    var live=uploadDemo.querySelector('.upload-live');
    function bindUploadInput(){
      var input=live.querySelector('#upload-demo-input');
      if(!input)return;
      input.addEventListener('change',function(){
        var files=Array.from(input.files||[]); if(!files.length)return;
        var list=live.querySelector('.upload-file-list');
        if(!list){list=document.createElement('div');list.className='upload-file-list';live.appendChild(list);}
        files.slice(0,4).forEach(function(file){
          var row=document.createElement('div'); row.className='file-item';
          row.innerHTML='<svg class="icon file-item__icon"><use href="#i-file-blank"/></svg><div class="file-item__body" style="--progress:100%"><span class="file-item__name"></span></div><button class="file-item__remove" type="button" aria-label="Удалить файл"><svg class="icon"><use href="#i-close-md"/></svg></button>';
          row.querySelector('.file-item__name').textContent=file.name;
          row.querySelector('.file-item__remove').addEventListener('click',function(){row.remove();if(!list.querySelector('.file-item'))list.remove();});
          list.appendChild(row);
        });
        input.value='';
      });
    }
    bindUploadInput();
    uploadDemo.addEventListener('click',function(e){
      if(e.target.closest('.upload-trigger'))live.querySelector('#upload-demo-input').click();
      if(e.target.closest('[data-reset-extra]')){live.innerHTML='<button class="btn btn--outline upload-trigger" type="button"><svg class="icon"><use href="#i-cloud-upload"/></svg>Загрузить</button><input type="file" class="visually-hidden" id="upload-demo-input" multiple>';bindUploadInput();}
    });
  }
})();
