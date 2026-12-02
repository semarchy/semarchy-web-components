/* Maturity explorer: click a stage to open its panel.
   Keyboard: arrow keys move between stages. Previous/Next inside the panel wrap around. */
(function () {
	'use strict';

	function init(root) {
		var cards = Array.prototype.slice.call(root.querySelectorAll('.sem-mx__card'));
		var panels = Array.prototype.slice.call(root.querySelectorAll('.sem-mx__panel'));
		var group = root.querySelector('.sem-mx__stages');
		if (!cards.length || cards.length !== panels.length) { return; }

		root.classList.add('sem-mx--js');

		var start = parseInt(root.getAttribute('data-default'), 10) || 1;
		var current = Math.min(Math.max(start, 1), cards.length) - 1;

		function select(index, moveFocus) {
			current = (index + cards.length) % cards.length;
			cards.forEach(function (card, n) {
				var on = n === current;
				card.setAttribute('aria-pressed', on ? 'true' : 'false');
				card.parentNode.classList.toggle('is-active', on);
			});
			panels.forEach(function (panel, n) { panel.hidden = n !== current; });
			if (moveFocus) { cards[current].focus(); }
		}

		function track() {
			if (window.SemarchyEmbed) { window.SemarchyEmbed.track('stage_selected', { stage: current + 1 }); }
		}

		cards.forEach(function (card, n) {
			card.addEventListener('click', function () { select(n, false); track(); });
		});

		if (group) {
			group.addEventListener('keydown', function (event) {
				if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
					event.preventDefault(); select(current + 1, true); track();
				} else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
					event.preventDefault(); select(current - 1, true); track();
				}
			});
		}

		panels.forEach(function (panel) {
			panel.addEventListener('click', function (event) {
				var button = event.target.closest ? event.target.closest('[data-action]') : null;
				if (!button || !panel.contains(button)) { return; }
				select(current + (button.getAttribute('data-action') === 'next' ? 1 : -1), false);
				track();
			});
		});

		select(current, false);
	}

	Array.prototype.forEach.call(document.querySelectorAll('.sem-mx'), init);
})();
