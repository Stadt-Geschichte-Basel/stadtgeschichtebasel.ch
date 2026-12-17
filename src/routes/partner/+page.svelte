<script>
	import {
		CircleLayer,
		GeoJSON,
		MapLibre,
		Popup,
		Control,
		NavigationControl,
		ScaleControl,
		SymbolLayer
	} from 'svelte-maplibre';
	import { onMount } from 'svelte';
	import * as config from '$lib/config';
	import Head from '$lib/components/Head.svelte';
	import svg from '$lib/images/location-dot-solid.svg';

	/** @type {import('./$types').PageData} */
	export let data;

	let map;
	let features = data.features.map((feature) => ({
		properties: feature.properties,
		geometry: feature.geometry,
		label: feature.properties.label,
		name: feature.properties.name
	}));
	// eslint-disable-next-line no-unused-vars
	let selectedFeature = null;

	function flyToFeature(feature, zoomLevel = 18) {
		map.flyTo({
			center: feature.geometry.coordinates,
			zoom: zoomLevel,
			speed: 0.5
		});
	}

	function handleSelectChange(event) {
		const selectedFeature = features.find((f) => f.label === event.target.value);
		if (selectedFeature) {
			flyToFeature(selectedFeature);
		}
	}

	// German labels for the map and its controls, because the page language is German
	const mapLocale = {
		'Map.Title': 'Karte der Kooperationspartner',
		'NavigationControl.ZoomIn': 'Vergrössern',
		'NavigationControl.ZoomOut': 'Verkleinern',
		'NavigationControl.ResetBearing':
			'Ziehen, um die Karte zu drehen. Klicken, um nach Norden auszurichten',
		'AttributionControl.ToggleAttribution': 'Quellenangaben ein- oder ausblenden',
		'Popup.Close': 'Popup schliessen'
	};

	onMount(() => {
		let img = new Image(26, 34);
		img.onload = () => map.addImage('marker', img);
		img.onerror = () => console.error('Failed to load map marker image.');
		img.src = svg;
	});
</script>

<Head title="Partner | Alle Kooperationspartner*innen von {config.title}" />

<h1 class="sr-only">Kooperationspartner*innen</h1>

<a
	href="#partnerliste"
	class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded focus:bg-white focus:p-2 focus:shadow-md"
	>Zur Liste aller Partner springen</a
>

<section class="h-screen w-full" aria-label="Karte der Kooperationspartner">
	<MapLibre
		style="https://vectortiles.geo.admin.ch/styles/ch.swisstopo.lightbasemap.vt/style.json"
		class="h-full w-full"
		zoom={14}
		maxZoom={20}
		center={[7.59274, 47.55094]}
		maxBounds={[
			[5.94, 45.81],
			[10.51, 47.81]
		]}
		locale={mapLocale}
		bind:map
	>
		<Control position="top-left">
			<label class="sr-only" for="partner-select">Partner auf der Karte anzeigen</label>
			<select
				id="partner-select"
				class="max-w-[calc(100vw-5rem)] rounded bg-white p-2 text-xl shadow-md"
				on:change={handleSelectChange}
			>
				<option value="">Springe zu ...</option>
				{#each features as feature}
					<option value={feature.label}>{feature.name.trim()}</option>
				{/each}
			</select>
		</Control>
		<NavigationControl position="top-right" />
		<ScaleControl position="top-right" />
		<GeoJSON
			id="data"
			{data}
			cluster={{
				radius: 700,
				maxZoom: 15
			}}
		>
			<CircleLayer
				applyToClusters
				id="clusters"
				hoverCursor="pointer"
				paint={{
					'circle-color': '#3A1E3E',
					'circle-radius': ['step', ['get', 'point_count'], 20, 3, 30, 6, 40],
					'circle-stroke-color': '#FFFFFF',
					'circle-stroke-width': 1
				}}
				on:click={(e) => {
					map.flyTo({
						center: e.detail.features[0].geometry.coordinates,
						zoom: map.getZoom() + 3,
						speed: 0.5
					});
				}}
			/>
			<SymbolLayer
				id="cluster_labels"
				interactive={false}
				applyToClusters
				layout={{
					'text-field': ['get', 'point_count'],
					'text-font': ['Frutiger Neue Bold'],
					'text-size': 20,
					'text-offset': [0, 0.15],
					'text-allow-overlap': true
				}}
				paint={{
					'text-color': '#FFFFFF'
				}}
			/>
			<SymbolLayer
				id="collaborations"
				interactive
				applyToClusters={false}
				hoverCursor="pointer"
				layout={{
					'icon-image': 'marker',
					'icon-allow-overlap': true,
					'icon-overlap': 'always',
					'text-field': ['get', 'label'],
					'text-font': ['Frutiger Neue Bold'],
					'text-size': 19,
					'text-justify': 'auto',
					'text-variable-anchor': ['left', 'right', 'bottom', 'top'],
					'text-radial-offset': 0.8,
					'text-allow-overlap': true
				}}
				paint={{
					'text-color': '#3A1E3E',
					'text-halo-color': '#FFFFFF',
					'text-halo-width': 2
				}}
				on:click={(e) => (selectedFeature = e.detail.features?.[0]?.properties)}
			>
				<Popup openOn="click" offset={[0, -10]} let:features closeOnClickInside>
					{@const props = features?.[0]?.properties}
					<h3 class="text-lg font-bold">{props.name}</h3>
					<p class="text-sm">{props.address}</p>
					<p class="text-sm">
						<a href={props.website} target="_blank" rel="noopener nofollow" class="anchor"
							>Zur Webseite</a
						>
					</p>
				</Popup>
			</SymbolLayer>
		</GeoJSON>
	</MapLibre>
</section>

<section
	id="partnerliste"
	class="mx-auto max-w-screen-xl bg-white p-4"
	aria-labelledby="partnerliste-titel"
>
	<h2 id="partnerliste-titel" class="h2">Liste aller Partner</h2>
	<p>Diese Liste enthält dieselben Angaben wie die Karte.</p>
	<ul class="list-none p-0">
		{#each features as feature}
			<li class="py-2">
				<a href={feature.properties.website} class="anchor font-bold" rel="noopener nofollow"
					>{feature.name.trim()}</a
				><br />
				<span>{feature.properties.address}</span>
			</li>
		{/each}
	</ul>
</section>
