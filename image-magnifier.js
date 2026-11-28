(() => {
	const hoverPointer = window.matchMedia('(hover: hover) and (pointer: fine)');

	function initialize(img) {
		if (!img.naturalWidth || img.closest('.magnify-auto, .print-only') ||
			img.classList.contains('no-magnify')) {
			return;
		}

		const wrapper = document.createElement('span');
		wrapper.className = 'magnify-auto';
		wrapper.dataset.zoom = img.getAttribute('data-zoom') || '2.6';
		img.parentNode.insertBefore(wrapper, img);
		wrapper.appendChild(img);

		const lens = document.createElement('span');
		lens.className = 'magnify-lens';
		lens.setAttribute('aria-hidden', 'true');
		wrapper.appendChild(lens);

		const hide = () => wrapper.classList.remove('active');

		function update(clientX, clientY) {
			if (!hoverPointer.matches) {
				hide();
				return;
			}

			const rect = img.getBoundingClientRect();
			const frame = wrapper.getBoundingClientRect();
			const style = window.getComputedStyle(img);
			const left = parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
			const right = parseFloat(style.borderRightWidth) + parseFloat(style.paddingRight);
			const top = parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
			const bottom = parseFloat(style.borderBottomWidth) + parseFloat(style.paddingBottom);
			const width = rect.width - left - right;
			const height = rect.height - top - bottom;
			if (width <= 0 || height <= 0) {
				hide();
				return;
			}

			// Match the complete image's displayed dimensions, including any frame spacing.
			const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
			const imageWidth = img.naturalWidth * scale;
			const imageHeight = img.naturalHeight * scale;
			const x = clientX - rect.left - left - (width - imageWidth) / 2;
			const y = clientY - rect.top - top - (height - imageHeight) / 2;
			if (x < 0 || y < 0 || x > imageWidth || y > imageHeight) {
				hide();
				return;
			}

			const configuredZoom = Number(wrapper.dataset.zoom);
			const zoom = Number.isFinite(configuredZoom) && configuredZoom > 1 ? configuredZoom : 2.6;
			const lensWidth = lens.offsetWidth;
			const lensHeight = lens.offsetHeight;
			lens.style.left = `${clientX - frame.left - lensWidth / 2}px`;
			lens.style.top = `${clientY - frame.top - lensHeight / 2}px`;
			lens.style.backgroundImage = `url(${JSON.stringify(img.currentSrc || img.src)})`;
			lens.style.backgroundSize = `${imageWidth * zoom}px ${imageHeight * zoom}px`;
			lens.style.backgroundPosition = `${lensWidth / 2 - x * zoom}px ${lensHeight / 2 - y * zoom}px`;
			wrapper.classList.add('active');
		}

		wrapper.addEventListener('pointerenter', event => update(event.clientX, event.clientY));
		wrapper.addEventListener('pointermove', event => update(event.clientX, event.clientY));
		wrapper.addEventListener('pointerleave', hide);
		window.addEventListener('blur', hide);
		hoverPointer.addEventListener('change', hide);
		if (typeof ResizeObserver !== 'undefined') {
			new ResizeObserver(hide).observe(wrapper);
		}
	}

	document.querySelectorAll('figure img').forEach(img => {
		if (img.complete) {
			initialize(img);
		} else {
			img.addEventListener('load', () => initialize(img), { once: true });
		}
	});
})();
