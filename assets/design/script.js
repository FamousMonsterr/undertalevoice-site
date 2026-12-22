/* Undertale - подсветка текущего раздела и копирование ссылки страницы. */
(function () {
  'use strict';

  var links = Array.prototype.slice.call(document.querySelectorAll('.ut-nav a[href^="#"]'));
  if (links.length) {
    var map = {};
    var ids = [];
    var ticking = false;

    links.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      if (document.getElementById(id)) {
        map[id] = link;
        ids.push(id);
      }
    });

    function updateNav() {
      ticking = false;
      var probe = window.innerHeight * 0.36;
      var active = null;
      ids.forEach(function (id) {
        var section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= probe) {
          active = id;
        }
      });
      ids.forEach(function (id) {
        if (id === active) {
          map[id].setAttribute('aria-current', 'true');
        } else {
          map[id].removeAttribute('aria-current');
        }
      });
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateNav);
      }
    }, { passive: true });
    updateNav();
  }

  function flashButton(btn) {
    if (!btn.dataset.label) {
      btn.dataset.label = btn.textContent;
    }
    btn.textContent = btn.dataset.done || btn.dataset.label;
    btn.classList.add('is-copied');
    window.clearTimeout(Number(btn.dataset.timer || 0));
    btn.dataset.timer = String(window.setTimeout(function () {
      btn.textContent = btn.dataset.label;
      btn.classList.remove('is-copied');
    }, 2000));
  }

  function fallbackCopy(value, btn) {
    var field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(field);
    field.select();
    try {
      if (document.execCommand('copy')) {
        flashButton(btn);
      }
    } catch (e) {}
    document.body.removeChild(field);
  }

  document.querySelectorAll('[data-copy-url]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.dataset.copyUrl || window.location.href;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(
          function () { flashButton(btn); },
          function () { fallbackCopy(value, btn); }
        );
      } else {
        fallbackCopy(value, btn);
      }
    });
  });
})();
