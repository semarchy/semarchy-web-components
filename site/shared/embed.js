/* Semarchy embed helper (runs inside each component page).
   - Tells the WordPress page how tall the component is, so the iframe can fit it exactly.
   - Makes links open in the main window instead of inside the frame.
   - Reads ?bg=offwhite from the URL.
   - Offers SemarchyEmbed.track(name, detail) for components that want to report clicks.
   Messages carry only the component id, its height, and event names. */
(function () {
	'use strict';

	var params = new URLSearchParams(window.location.search);
	var inFrame = window.parent && window.parent !== window;
	var root = document.documentElement;
	var id = params.get('id') || window.location.pathname.replace(/\/+$/, '').split('/').pop() || 'component';

	if (inFrame) { root.classList.add('is-embedded'); }
	if (params.get('bg') === 'offwhite') { root.setAttribute('data-bg', 'offwhite'); }

	function send(message) {
		if (!inFrame) { return; }
		message.source = 'semarchy-embed';
		message.id = id;
		window.parent.postMessage(message, '*');
	}

	var lastHeight = 0;
	function reportHeight() {
		var height = Math.ceil(document.body.getBoundingClientRect().height);
		if (height > 0 && height !== lastHeight) {
			lastHeight = height;
			send({ type: 'height', height: height });
		}
	}

	/* Links leave the frame: the main window navigates. */
	document.addEventListener('click', function (event) {
		var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
		if (link && inFrame && !link.getAttribute('target')) { link.setAttribute('target', '_top'); }
	}, true);

	if ('ResizeObserver' in window) {
		new ResizeObserver(reportHeight).observe(document.body);
	}
	window.addEventListener('load', reportHeight);
	window.addEventListener('resize', reportHeight);
	if (document.fonts && document.fonts.ready) { document.fonts.ready.then(reportHeight); }

	/* The host page can ask for the height again (for example after it was hidden). */
	window.addEventListener('message', function (event) {
		var data = event.data;
		if (data && data.source === 'semarchy-embed-host' && data.type === 'ping') {
			lastHeight = 0;
			reportHeight();
		}
	});

	window.SemarchyEmbed = {
		track: function (name, detail) { send({ type: 'event', name: String(name), detail: detail || {} }); },
		refresh: function () { lastHeight = 0; reportHeight(); }
	};

	reportHeight();

	/* WordPress can delay the page's scripts until the visitor scrolls or moves the mouse,
	   or for 5 seconds. Heights sent before then are lost and the frame keeps its default
	   1150px, so repeat the height every second for the first 20 seconds. */
	var repeats = 0;
	var repeater = window.setInterval(function () {
		lastHeight = 0;
		reportHeight();
		repeats += 1;
		if (repeats >= 20) { window.clearInterval(repeater); }
	}, 1000);
})();
