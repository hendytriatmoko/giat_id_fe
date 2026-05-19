<template>
  <div>
    <div id="map" ref="mapContainer" style="width: 100%; height: 500px;"></div>
  </div>
</template>

<script>
export default {
  mounted() {
    // pastikan Mapbox GL JS hanya dijalankan di client
    const mapboxgl = this.$mapbox

    mapboxgl.accessToken = 'YOUR_MAPBOX_ACCESS_TOKEN' // kalau Mapbox resmi
    this.map = new mapboxgl.Map({
      container: this.$refs.mapContainer,
      style: 'mapbox://styles/mapbox/streets-v11', // style Mapbox
      center: [106.816, -6.2], // [lng, lat]
      zoom: 13
    })

    // tambahkan fullscreen control
    this.map.addControl(new mapboxgl.FullscreenControl(), 'top-right')

    // marker
    const marker = new mapboxgl.Marker()
      .setLngLat([106.816, -6.2])
      .addTo(this.map)

    // popup
    const popup = new mapboxgl.Popup({ offset: 25 })
      .setHTML('<h3>Lokasi A</h3><p>Detail A</p>')

    marker.setPopup(popup) // klik marker → popup muncul

    // optional: hover tooltip
    marker.getElement().addEventListener('mouseenter', () => popup.addTo(this.map))
    marker.getElement().addEventListener('mouseleave', () => popup.remove())
  },
  beforeDestroy() {
    if (this.map) this.map.remove()
  }
}
</script>

<style>
/* container mapbox harus ada ukuran */
#map {
  width: 100%;
  height: 500px;
}
</style>
