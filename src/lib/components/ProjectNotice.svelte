<script>
	import * as config from '$lib/config';
	import { onMount } from 'svelte';

	/**
	 * The localStorage key for the closed notice. src/app.html reads the same key.
	 * @type {string}
	 */
	const storageKey = 'sgb-notice-dismissed';

	let mounted = false;
	let dismissed = false;

	onMount(() => {
		try {
			dismissed = localStorage.getItem(storageKey) === config.projectNotice.id;
		} catch {
			// Storage is blocked: show the notice
		}
		mounted = true;
	});

	function dismiss() {
		const { id } = config.projectNotice;
		try {
			localStorage.setItem(storageKey, id);
		} catch {
			// Storage is blocked: hide the notice for this visit only
		}
		document.documentElement.dataset.noticeDismissed = id;
		dismissed = true;
		// Move the focus to the main content, so keyboard users do not lose their position
		const main = document.getElementById('page-content');
		if (main) {
			main.setAttribute('tabindex', '-1');
			main.focus();
		}
	}
</script>

<section
	id="project-notice"
	class="bg-secondary-500 text-black"
	aria-label="Hinweis zum Projektstatus"
	hidden={dismissed}
>
	<div class="mx-auto flex max-w-screen-xl items-start gap-3 py-2 pl-4 pr-2">
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 512 512"
			class="mt-3 h-5 w-5 flex-none fill-current"
			aria-hidden="true"
			><!--!Font Awesome Free 6.5.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2024 Fonticons, Inc.--><path
				d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM216 336h24V272H216c-13.3 0-24-10.7-24-24s10.7-24 24-24h48c13.3 0 24 10.7 24 24v88h8c13.3 0 24 10.7 24 24s-10.7 24-24 24H216c-13.3 0-24-10.7-24-24s10.7-24 24-24zm40-208a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"
			/></svg
		>
		<p class="flex-1 py-2">
			<strong>{config.projectNotice.lead}</strong>
			{config.projectNotice.text}
		</p>
		<button
			type="button"
			class="flex h-11 w-11 flex-none items-center justify-center rounded-full hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
			class:invisible={!mounted}
			aria-label="Hinweis schliessen"
			on:click={dismiss}
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 384 512"
				class="h-5 w-5 fill-current"
				aria-hidden="true"
				><!--!Font Awesome Free 6.5.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2024 Fonticons, Inc.--><path
					d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"
				/></svg
			>
		</button>
	</div>
</section>
