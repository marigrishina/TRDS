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

  window.addEventListener('hashchange', route);
  route();
})();

/* ---------- Интерактивность страниц ---------- */
(function () {
  'use strict';

  function esc(text) {
    return String(text).replace(/[&<>"]/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
    });
  }

  function icon(id, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /* Копирование имени иконки в каталоге */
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

  /* Стрелки числового поля: в плитках Text Field и в панели «Примера» */
  document.querySelectorAll('.number-control').forEach(function (control) {
    var input = control.querySelector('input');
    control.querySelectorAll('button').forEach(function (button, index) {
      button.addEventListener('click', function () {
        if (index === 0) { input.stepDown(); } else { input.stepUp(); }
      });
    });
  });

  /* Selection Control: тип (checkbox, radio, toggle), размер, выбранность, состояние */
  function controlHtml(type, size, selected, state) {
    var cls = 'ctrl ctrl--' + type + (size === 'm' ? ' ctrl--m' : size === 's' ? ' ctrl--s' : '') +
      (selected === 'on' ? ' is-on' : '') + (state && state !== 'default' ? ' is-' + state : '');
    return type === 'toggle' ? '<span class="' + cls + '"></span>' : '<span class="' + cls + '">' + icon('i-check') + '</span>';
  }

  /* Текст зоны загрузки: слово-ссылка «выберите» выделяется жирным, как в образцах */
  function zoneHtml(text) {
    var link = 'выберите';
    var at = String(text).indexOf(link);
    if (at === -1) { return esc(text); }
    return esc(text.slice(0, at)) + '<b>' + esc(link) + '</b>' + esc(text.slice(at + link.length));
  }

  /* Каталог выбора иконок — те же группы и имена, что на странице Icons */
  var iconGroups = [];
  var iconNames = {};
  document.querySelectorAll('.icon-section').forEach(function (section) {
    var items = [];
    section.querySelectorAll('.icon-card').forEach(function (card) {
      var use = card.querySelector('use');
      if (!use) { return; }
      var item = { id: use.getAttribute('href').slice(1), name: card.getAttribute('data-icon-copy') || '' };
      iconNames[item.id] = item.name;
      items.push(item);
    });
    if (items.length) { iconGroups.push({ title: section.querySelector('h2').textContent, items: items }); }
  });

  var picker = document.createElement('div');
  picker.className = 'icon-picker';
  picker.hidden = true;
  var pickerMore = null;

  function closePicker() {
    picker.hidden = true;
    if (pickerMore) { pickerMore.setAttribute('aria-expanded', 'false'); }
    pickerMore = null;
  }

  function openPicker(more, read) {
    var row = more.closest('.opt__row');
    var key = row.closest('[data-key]').dataset.key;
    if (!picker.hidden && picker.parentNode === row) { closePicker(); return; }
    closePicker();
    picker.dataset.key = key;
    picker.innerHTML = iconGroups.map(function (group) {
      return '<div class="icon-picker__cap">' + esc(group.title) + '</div>' + group.items.map(function (item) {
        return '<button class="icon-picker__item" type="button" data-value="' + item.id + '" title="' + esc(item.name) +
          '" aria-label="' + esc(item.name) + '">' + icon(item.id) + '</button>';
      }).join('');
    }).join('');
    row.appendChild(picker);
    picker.hidden = false;
    pickerMore = more;
    more.setAttribute('aria-expanded', 'true');
    markChips(picker, read(key));
  }

  function markChips(root, value) {
    root.querySelectorAll('[data-value]').forEach(function (chip) {
      chip.classList.toggle('is-on', chip.getAttribute('data-value') === String(value));
    });
  }

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.icon-picker, .opt__more')) { closePicker(); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closePicker(); }
  });

  /* Для каждого вида образца — свои значения по умолчанию и функция отрисовки */
  var configs = {

    badge: {
      defaults: { comp: 'badge', icon: 'on', iconId: 'i-info', arrow: 'on', text: 'Badge', size: 'l', view: 'light', color: 'brand-blue' },
      render: function (stage, d) {
        var s = d.state;
        var cls = 'badge ' + (s.view === 'bright' ? 'badge--bright ' : 'badge--light ') + s.color + (s.size === 's' ? ' badge--sm' : '');
        var html = '';
        if (s.comp === 'icon') {
          cls += ' badge--icon';
          html = icon(s.iconId);
        } else {
          if (s.icon === 'on') { html += icon(s.iconId); }
          html += esc(s.text);
          if (s.arrow === 'on') { html += icon('i-arrow-up-right'); }
          if (!html) { cls += ' badge--icon'; }
        }
        stage.innerHTML = '<span class="' + cls + '">' + html + '</span>';
      }
    },

    chip: {
      defaults: { comp: 'selectable', state: 'default', size: 'l', selected: 'off', color: 'brand-blue', icon: 'on', iconId: 'i-check', closeId: 'i-close-md', text: 'Chip' },
      render: function (stage, d) {
        var s = d.state;
        var cls = 'chip' + (s.size === 'm' ? ' chip--md' : s.size === 's' ? ' chip--sm' : '');
        if (s.comp === 'removable') { cls += ' chip--removable'; }
        if (s.color !== 'brand-blue') { cls += ' chip--' + s.color; }
        if (s.selected === 'on') { cls += ' is-selected'; }
        if (s.state !== 'default') { cls += ' is-' + s.state; }
        var html = (s.comp === 'selectable' && s.icon === 'on' ? icon(s.iconId) : '') + esc(s.text) +
          (s.comp === 'removable' ? icon(s.closeId) : '');
        var attrs = ' type="button" aria-pressed="' + String(s.selected === 'on') + '"' +
          (s.state === 'disabled' ? ' aria-disabled="true"' : '');
        stage.innerHTML = '<button class="' + cls + '"' + attrs + '>' + html + '</button>';
      }
    },

    selection: {
      defaults: { comp: 'control', type: 'radio', state: 'default', size: 'l', selected: 'on', desc: 'on', title: 'Label', descText: 'Description' },
      render: function (stage, d) {
        var s = d.state;
        var html = controlHtml(s.type, s.size, s.selected, s.state);
        if (s.comp === 'label') {
          var text = '<span class="ctrl-label__title">' + esc(s.title) + '</span>' +
            (s.desc === 'on' ? '<span class="ctrl-label__desc">' + esc(s.descText) + '</span>' : '');
          html = '<span class="ctrl-label' + (s.desc === 'off' ? ' ctrl-label--center' : '') +
            (s.state === 'disabled' ? ' is-disabled' : '') + '">' + html +
            '<span class="ctrl-label__text">' + text + '</span></span>';
        }
        stage.innerHTML = '<div>' + html + '</div>';
      }
    },

    /* Dropdown: Stroke Item (строка с символами по краям), Symbol Item (вложенный символ), List (карточка строк).
       У List каждая строка настраивается отдельно и хранит настройки обоих видов */
    dropdown: (function () {
      var itemDefaults = { state: 'default', type: 'default', label: 'Label', desc: 'on', descText: 'Description', left: 'on', leftType: 'icon', leftIconId: 'i-caret-down', right: 'on', rightType: 'icon', rightIconId: 'i-caret-down' };
      var symbolDefaults = { symbol: 'icon', iconId: 'i-caret-down', symState: 'default', bIcon: 'on', bIconId: 'i-info', bArrow: 'on', bText: 'Badge', bSize: 'l', bView: 'light', bColor: 'brand-blue', cType: 'checkbox', cSelected: 'on', cSize: 'l', sLabel: 'Label' };
      var itemKeys = Object.keys(itemDefaults);
      var symbolKeys = Object.keys(symbolDefaults);

      /* по умолчанию строка — Selection Control + Label, как в образце Dropdown/List */
      function row(kind, selected) {
        var copy = clone(itemDefaults);
        var symbol = clone(symbolDefaults);
        symbol.symbol = 'control';
        symbol.cSelected = selected;
        Object.keys(symbol).forEach(function (key) { copy[key] = symbol[key]; });
        copy.kind = kind;
        return copy;
      }

      function symbolHtml(symbol, type) {
        if (type === 'badge') {
          var badge = 'badge ' + (symbol.bView === 'bright' ? 'badge--bright ' : 'badge--light ') + symbol.bColor +
            (symbol.bSize === 's' ? ' badge--sm' : '');
          return '<span class="dropdown__slot"><span class="' + badge + '">' +
            (symbol.bIcon === 'on' ? icon(symbol.bIconId) : '') + esc(symbol.bText) +
            (symbol.bArrow === 'on' ? icon('i-arrow-up-right') : '') + '</span></span>';
        }
        if (type === 'control') {
          return '<span class="dropdown__slot">' +
            controlHtml(symbol.cType, symbol.cSize, symbol.cSelected, symbol.symState === 'disabled' ? 'disabled' : 'default') + '</span>';
        }
        return icon(symbol.iconId, 'dropdown__icon');
      }

      /* слот символа: выключенный символ скрыт, но держит место (как в «Только текст») */
      function slotHtml(item, side, symbol) {
        var type = item[side + 'Type'];
        if (type === 'icon') {
          return icon(item[side + 'IconId'], 'dropdown__icon' + (item[side] === 'on' ? '' : ' is-hidden'));
        }
        return item[side] === 'on' ? symbolHtml(symbol, type) : '<span class="dropdown__slot is-hidden"></span>';
      }

      function strokeHtml(item, symbol, extra, attrs) {
        var bare = item.desc === 'off' && item.left === 'off' && item.right === 'off';
        var cls = 'dropdown' + (bare ? ' dropdown--text-only' : '') +
          (item.state !== 'default' ? ' dropdown--' + item.state : '') +
          (item.type !== 'default' ? ' dropdown--' + item.type : '') + (extra || '');
        return '<div' + (attrs || '') + ' class="' + cls + '">' + slotHtml(item, 'left', symbol) +
          '<span class="dropdown__body"><span class="dropdown__label">' + esc(item.label) + '</span>' +
          (item.desc === 'on' ? '<span class="dropdown__desc">' + esc(item.descText) + '</span>' : '') +
          '</span>' + slotHtml(item, 'right', symbol) + '</div>';
      }

      return {
        defaults: {
          comp: 'stroke',
          item: clone(itemDefaults),
          symbol: clone(symbolDefaults),
          list: { count: 3, current: 0, rows: [row('symbol', 'on'), row('symbol', 'off'), row('symbol', 'off'), row('stroke', 'off'), row('symbol', 'off')] }
        },
        /* настройки Stroke Item лежат в item (или в текущей строке List), Symbol Item — в symbol (или в строке);
           kind — вид настраиваемого элемента: строка List или сам выбранный компонент; list — сама карточка */
        keyGroup: function (key) {
          if (key === 'kind') { return 'kind'; }
          if (key === 'count' || key === 'current') { return 'list'; }
          if (itemKeys.indexOf(key) !== -1) { return 'item'; }
          if (symbolKeys.indexOf(key) !== -1) { return 'symbol'; }
          return null;
        },
        target: function (state, group) {
          if (group === 'list') { return state.list; }
          if (state.comp === 'list') { return state.list.rows[state.list.current]; }
          if (group === 'kind') { return { kind: state.comp }; }
          return group === 'item' ? state.item : state.symbol;
        },
        /* «Строк» и «Строка» — числа */
        parse: function (key, value) {
          return key === 'current' || key === 'count' ? Number(value) : value;
        },
        sync: function (d) {
          var list = d.state.list;
          if (list.current >= list.count) { list.current = list.count - 1; }
          d.panel.querySelectorAll('[data-key="current"] .opt__chip').forEach(function (chip) {
            chip.hidden = Number(chip.getAttribute('data-value')) >= list.count;
          });
        },
        click: function (d, event) {
          var line = event.target.closest('[data-row]');
          if (line && d.state.comp === 'list') { d.commit('current', line.getAttribute('data-row')); }
        },
        render: function (stage, d) {
          var s = d.state;
          if (s.comp === 'stroke') { stage.innerHTML = strokeHtml(s.item, s.symbol); return; }
          if (s.comp === 'symbol') {
            stage.innerHTML = '<span class="dropdown-symbol' + (s.symbol.symState === 'disabled' ? ' is-disabled' : '') + '">' +
              symbolHtml(s.symbol, s.symbol.symbol) + '</span>';
            return;
          }
          stage.innerHTML = '<div class="dropdown-list">' + s.list.rows.slice(0, s.list.count).map(function (r, index) {
            var editing = index === s.list.current ? ' is-editing' : '';
            if (r.kind === 'stroke') { return strokeHtml(r, r, editing, ' data-row="' + index + '"'); }
            return '<div class="dropdown-list__row' + editing + (r.symState === 'disabled' ? ' is-disabled' : '') +
              '" data-row="' + index + '">' + symbolHtml(r, r.symbol) +
              '<span class="dropdown-list__text">' + esc(r.sLabel) + '</span></div>';
          }).join('') + '</div>';
        }
      };
    })(),

    /* Button: состав собирается из четырёх элементов — Иконка, Текст, Счётчик, Стрелка */
    button: {
      defaults: { kind: 'button', state: 'default', size: 'm', style: 'primary', icon: 'off', iconId: 'i-file-blank', text: 'on', textValue: 'Действие', counter: 'off', count: 0, arrow: 'off', arrowId: 'i-arrow-up-right', iconOnlyId: 'i-file-blank' },
      /* хотя бы один элемент состава остаётся включённым */
      canToggle: function (d, key, next) {
        var parts = ['icon', 'text', 'counter', 'arrow'];
        if (next === 'on' || parts.indexOf(key) === -1) { return true; }
        return parts.some(function (part) { return part !== key && d.state[part] === 'on'; });
      },
      render: function (stage, d) {
        var s = d.state;
        var cls = 'btn btn--' + s.style + (s.size === 'l' ? ' btn--large' : s.size === 's' ? ' btn--small' : '');
        if (s.state === 'hover' || s.state === 'active' || s.state === 'focus') { cls += ' is-' + s.state; }
        var attrs = s.state === 'disabled' ? ' disabled' : '';
        var html = '';
        if (s.kind === 'icon') {
          cls += ' btn--icon';
          html = icon(s.iconOnlyId);
          attrs += ' aria-label="Действие"';
        } else {
          if (s.icon === 'on') { html += icon(s.iconId); }
          var text = s.text === 'on' ? String(s.textValue).trim() : '';
          if (text) { html += '<span class="btn__text">' + esc(text) + '</span>'; } else { cls += ' btn--no-text'; }
          if (s.counter === 'on') { html += '<span class="btn__counter">' + s.count + '</span>'; }
          if (s.arrow === 'on') { html += icon(s.arrowId); }
        }
        stage.innerHTML = '<button class="' + cls + '" type="button"' + attrs + '>' + html + '</button>';
      }
    },

    select: {
      defaults: { state: 'default', open: false, size: 'l', fill: 'placeholder', label: 'Label', required: 'on', descText: 'Description', placeholderText: 'Placeholder', valueText: 'Select', leadId: 'i-search-magnifying-glass', trailId: 'i-caret-down', labelIconId: 'i-info', descIconId: 'i-info' },
      /* список раскрыт только в состоянии Open */
      changed: function (d, key) {
        if (key === 'state') { d.state.open = d.state.state === 'open'; }
      },
      click: function (d, event) {
        var trigger = event.target.closest('.select-trigger');
        if (trigger && !trigger.disabled) { d.state.open = !d.state.open; d.draw(); return; }
        var option = event.target.closest('.select-menu button');
        if (option) {
          d.state.valueText = option.textContent;
          d.state.fill = 'value';
          d.state.open = false;
          d.sync();
          d.draw();
        }
      },
      render: function (stage, d) {
        var s = d.state;
        var filled = s.fill === 'value';
        var cls = 'select select--single select-trigger' +
          (s.size === 'm' ? ' select--medium' : s.size === 's' ? ' select--small' : '') +
          (s.state !== 'default' && s.state !== 'open' ? ' is-' + s.state : '') + (s.open ? ' is-open' : '');
        stage.innerHTML = '<div class="field select-demo-field">' +
          '<div class="field__label">' + icon(s.labelIconId, 'field__info') + '<span>' + esc(s.label) +
          (s.required === 'on' ? ' <span class="field__required">*</span>' : '') + '</span></div>' +
          '<button class="' + cls + '" type="button" aria-expanded="' + String(s.open) + '"' +
          (s.state === 'disabled' ? ' disabled' : '') + '>' + icon(s.leadId, 'input-icon-static') +
          '<span class="select__value' + (filled ? '' : ' is-placeholder') + '">' + esc(filled ? s.valueText : s.placeholderText) + '</span>' +
          icon(s.trailId, 'select__icon') + '</button>' +
          '<div class="select-menu"' + (s.open ? '' : ' hidden') + '><button type="button">Option 1</button>' +
          '<button type="button">Option 2</button><button type="button">Option 3</button></div>' +
          '<div class="field__desc">' + icon(s.descIconId, 'field__info') + '<span>' + esc(s.descText) + '</span></div></div>';
      }
    },

    'text-field': {
      defaults: { kind: 'input', state: 'default', size: 'l', fill: 'placeholder', label: 'Label', required: 'on', descText: 'Description', placeholder: 'Placeholder', valueText: 'Text', value: '', icon: 'on', iconId: 'i-arrow-up-right', labelIconId: 'i-info', descIconId: 'i-info' },
      /* Placeholder показывает пустое поле, Value — текст; правка текста Value меняет и содержимое поля */
      changed: function (d, key, value) {
        var s = d.state;
        if (key === 'fill') { s.value = s.fill === 'value' ? s.valueText : ''; }
        else if (key === 'valueText' && s.fill === 'value') { s.value = value; }
      },
      /* ввод в само поле не перерисовывает сцену — значение сохраняется в состоянии */
      input: function (d, event) {
        var field = event.target.closest('.demo__stage .input');
        if (field) { d.state.value = field.value; }
      },
      after: function (d, event, target) {
        var isState = target && target.classList.contains('opt__chip') && target.closest('[data-key]').dataset.key === 'state';
        var field = d.stage.querySelector('.input');
        if (isState && d.state.state === 'typing' && field) { field.focus({ preventScroll: true }); }
      },
      render: function (stage, d) {
        var s = d.state;
        var multiline = s.kind === 'textarea';
        var cls = 'input ' + (multiline ? 'input--textarea' : 'input--with-icon') +
          (s.size === 'm' ? ' input--medium' : s.size === 's' ? ' input--small' : '') +
          (s.state === 'typing' ? ' is-focus' : s.state !== 'default' ? ' is-' + s.state : '');
        var placeholder = s.state === 'typing' ? '' : s.placeholder;
        var attrs = ' id="text-demo-input" placeholder="' + esc(placeholder) + '"' + (s.state === 'disabled' ? ' disabled' : '');
        var field = multiline
          ? '<textarea class="' + cls + '"' + attrs + '>' + esc(s.value) + '</textarea>'
          : '<input class="' + cls + '" type="text"' + attrs + ' value="' + esc(s.value) + '">' +
            (s.icon === 'on' ? icon(s.iconId, 'input-icon') : '');
        stage.innerHTML = '<div class="field text-demo-field">' +
          '<div class="field__label">' + icon(s.labelIconId, 'field__info') + '<span>' + esc(s.label) +
          (s.required === 'on' ? ' <span class="field__required">*</span>' : '') + '</span></div>' +
          '<div class="field__control">' + field + '</div>' +
          '<div class="field__desc' + (s.state === 'error' ? ' is-error' : s.state === 'success' ? ' is-success' : '') + '">' +
          icon(s.descIconId, 'field__info') + '<span>' + esc(s.descText) + '</span></div></div>';
      }
    },

    /* Upload Zone: выбранные файлы никуда не отправляются, показываются только их имена */
    upload: {
      defaults: { kind: 'uploader', state: 'default', type: 'one', buttonText: 'Загрузить', zoneText: 'Перетащите или выберите файл', fileName: 'File.pdf', uploadId: 'i-cloud-upload', fileId: 'i-file-blank', removeId: 'i-close-md' },
      init: function (d) {
        d.files = [];
        d.live = d.stage.querySelector('.upload-live');
        d.uploadInput = d.live.querySelector('input[type="file"]');
        d.uploadButton = d.live.querySelector('.upload-trigger');
        d.fileExample = document.querySelector('.upload-example .file-item');
        d.dropExample = document.querySelector('.dropzone-example .dropzone');
        d.showFiles = function (names) {
          d.files = d.state.type === 'one' ? names.slice(0, 1) : d.files.concat(names);
          d.state.state = 'uploaded';
          d.sync();
          d.draw();
        };
        d.uploadButton.addEventListener('click', function () { d.uploadInput.click(); });
        d.uploadInput.addEventListener('change', function () {
          if (d.uploadInput.files.length) {
            d.showFiles(Array.prototype.map.call(d.uploadInput.files, function (file) { return file.name; }));
          }
          d.uploadInput.value = '';
        });
      },
      reset: function (d) { d.files = []; },
      /* в состоянии Default файлов нет */
      changed: function (d, key) {
        if (key === 'state' && d.state.state === 'default') { d.files = []; }
      },
      render: function (stage, d) {
        var s = d.state;
        var single = s.type === 'one';
        d.uploadInput.multiple = !single;
        d.live.replaceChildren(d.uploadInput);
        var names = s.state === 'default' ? [] : (d.files.length ? d.files.slice() : [s.fileName]);
        if (single) { names = names.slice(0, 1); }
        if (s.kind === 'file' && !names.length) { names = [s.fileName]; }
        var target = d.live;
        if (s.kind === 'dropzone') {
          target = d.dropExample.cloneNode(true);
          target.tabIndex = 0;
          target.setAttribute('role', 'button');
          target.querySelector('.dropzone__prompt use').setAttribute('href', '#' + s.uploadId);
          target.querySelector('.dropzone__prompt span').innerHTML = zoneHtml(s.zoneText);
          target.addEventListener('click', function (event) {
            if (!event.target.closest('button')) { d.uploadInput.click(); }
          });
          target.addEventListener('keydown', function (event) {
            if (event.target === target && (event.key === 'Enter' || event.key === ' ')) {
              event.preventDefault();
              d.uploadInput.click();
            }
          });
          target.addEventListener('dragover', function (event) {
            event.preventDefault();
            target.classList.add('is-active');
          });
          target.addEventListener('dragleave', function () { target.classList.remove('is-active'); });
          target.addEventListener('drop', function (event) {
            event.preventDefault();
            target.classList.remove('is-active');
            d.showFiles(Array.prototype.map.call(event.dataTransfer.files, function (file) { return file.name; }));
          });
          d.live.appendChild(target);
        } else if (s.kind === 'uploader' && (!single || !names.length)) {
          d.uploadButton.innerHTML = icon(s.uploadId) + esc(s.buttonText);
          d.live.appendChild(d.uploadButton);
        }
        names.forEach(function (name, index) {
          var row = d.fileExample.cloneNode(true);
          row.querySelector('.file-item__icon use').setAttribute('href', '#' + s.fileId);
          row.querySelector('.file-item__remove use').setAttribute('href', '#' + s.removeId);
          row.querySelector('.file-item__name').textContent = name;
          if (s.state !== 'uploading') { row.querySelector('.file-item__percent').remove(); }
          var remove = row.querySelector('button');
          remove.setAttribute('aria-label', 'Удалить ' + name);
          remove.addEventListener('click', function () {
            d.files.splice(index, 1);
            if (!d.files.length && s.kind === 'uploader') { d.state.state = 'default'; }
            d.sync();
            d.draw();
          });
          target.appendChild(row);
        });
      }
    }
  };

  /* ---------- Карточка «Пример»: настройки в панели меняют образец на сцене ---------- */
  /* Свойства хранятся в состоянии карточки. Панель описывается в HTML:
     data-key — свойство; data-toggle — переключатель on/off;
     data-show="key=v1|v2;key2=v3" — при каких значениях настройка видима (условия через «;» — «и», группы через запятую — «или»);
     data-icons — ряд иконок для выбора ( id через пробел ). */
  document.querySelectorAll('.demo[data-demo]').forEach(function (demo) {
    var cfg = configs[demo.dataset.demo];
    if (!cfg) { return; }
    var panel = demo.querySelector('.demo__panel');
    var stage = demo.querySelector('.demo__stage');
    var d = { el: demo, cfg: cfg, panel: panel, stage: stage, state: clone(cfg.defaults) };

    /* ряд иконок: чипы + кнопка «…» для всей библиотеки */
    panel.querySelectorAll('[data-icons]').forEach(function (line) {
      line.innerHTML = line.getAttribute('data-icons').split(/\s+/).map(function (id) {
        var name = iconNames[id] || id;
        return '<button class="opt__chip opt__chip--icon" type="button" data-value="' + id + '" title="' + esc(name) +
          '" aria-label="' + esc(name) + '">' + icon(id) + '</button>';
      }).join('') + '<button class="opt__chip opt__chip--icon opt__more" type="button" aria-label="Все иконки" aria-expanded="false">' +
        icon('i-more-horizontal') + '</button>';
    });

    var controls = Array.prototype.slice.call(panel.querySelectorAll('[data-key]'));

    /* свойство лежит в корне состояния или в своей группе (item / symbol / текущая строка List) */
    function holder(key) {
      var group = cfg.keyGroup ? cfg.keyGroup(key) : null;
      return group && cfg.target ? cfg.target(d.state, group) : d.state;
    }
    function read(key) { return holder(key)[key]; }
    function write(key, value) { holder(key)[key] = value; }

    function visible(rule) {
      return rule.split(',').some(function (variant) {
        return variant.split(';').every(function (cond) {
          var parts = cond.trim().split('=');
          return parts[1].split('|').indexOf(String(read(parts[0]))) !== -1;
        });
      });
    }

    /* панель приводится в соответствие с состоянием: чипы, переключатели, поля, видимость настроек */
    function sync() {
      if (cfg.sync) { cfg.sync(d); }
      controls.forEach(function (el) {
        var value = String(read(el.dataset.key));
        if (el.hasAttribute('data-toggle')) {
          el.setAttribute('data-toggle', value);
          var toggle = el.querySelector('.opt__switch');
          if (toggle) {
            toggle.setAttribute('aria-checked', String(value === 'on'));
            toggle.querySelector('.ctrl--toggle').classList.toggle('is-on', value === 'on');
          }
        } else if (el.querySelector('.opt__chip')) {
          markChips(el, value);
        } else if ('value' in el && String(el.value) !== value) {
          el.value = value;
        }
      });
      panel.querySelectorAll('[data-show]').forEach(function (el) {
        el.hidden = !visible(el.getAttribute('data-show'));
      });
      if (!picker.hidden && panel.contains(picker)) {
        /* ряд с каталогом скрылся (сменился компонент или элемент) — каталог закрывается */
        var host = picker.parentElement;
        while (host !== panel && !host.hidden) { host = host.parentElement; }
        if (host !== panel) { closePicker(); }
        else { markChips(picker, read(picker.dataset.key)); }
      }
    }

    function draw() { cfg.render(stage, d); }

    function commit(key, value) {
      if (cfg.parse) { value = cfg.parse(key, value); }
      var prev = read(key);
      if (prev === value) { return false; }
      write(key, value);
      if (cfg.changed) { cfg.changed(d, key, value); }
      sync();
      draw();
      return true;
    }

    d.read = read;
    d.commit = commit;
    d.sync = sync;
    d.draw = draw;
    if (cfg.init) { cfg.init(d); }

    demo.addEventListener('click', function (event) {
      var target = event.target.closest('.demo__reset, .opt__more, .icon-picker__item, .opt__chip, .opt__switch');
      if (!target) {
        if (cfg.click) { cfg.click(d, event); }
        return;
      }
      if (target.classList.contains('demo__reset')) {
        closePicker();
        d.state = clone(cfg.defaults);
        if (cfg.reset) { cfg.reset(d); }
        sync();
        draw();
      } else if (target.classList.contains('opt__more')) {
        openPicker(target, read);
      } else if (target.classList.contains('icon-picker__item')) {
        commit(picker.dataset.key, target.getAttribute('data-value'));
      } else if (target.classList.contains('opt__chip')) {
        commit(target.closest('[data-key]').dataset.key, target.getAttribute('data-value'));
      } else {
        var key = target.closest('[data-key]').dataset.key;
        var next = read(key) === 'on' ? 'off' : 'on';
        if (!cfg.canToggle || cfg.canToggle(d, key, next)) { commit(key, next); }
      }
      if (cfg.after) { cfg.after(d, event, target); }
    });

    demo.addEventListener('input', function (event) {
      var field = event.target.closest('[data-key]');
      if (field && 'value' in field) {
        var value = field.value;
        if (field.type === 'number') {
          var min = Number(field.min) || 0;
          value = isNaN(parseInt(value, 10)) ? min : Math.min(Number(field.max) || Infinity, Math.max(min, parseInt(value, 10)));
        }
        var prev = read(field.dataset.key);
        if (prev !== value) {
          write(field.dataset.key, value);
          if (cfg.changed) { cfg.changed(d, field.dataset.key, value); }
          draw();
        }
        return;
      }
      if (cfg.input) { cfg.input(d, event); }
    });

    /* поле осталось без фокуса: показать в нём значение из состояния (например, 999 вместо 1234) */
    demo.addEventListener('change', function (event) {
      if (event.target.closest('.demo__panel [data-key]')) { sync(); }
    });

    sync();
    draw();
  });
})();
