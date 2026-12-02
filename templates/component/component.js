/* Starter script. Rename this file with the component.
   To report a click to the WordPress page: window.SemarchyEmbed.track('something_clicked', { detail: 'value' }); */
(function () {
	'use strict';
	Array.prototype.forEach.call(document.querySelectorAll('.sem-component'), function (root) {
		root.classList.add('is-ready');
	});
})();
