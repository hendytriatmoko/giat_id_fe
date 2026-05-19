// plugins/vue2-leaflet.js
import Vue from 'vue'
import { LMap, LTileLayer, LMarker, LTooltip, LPopup } from 'vue2-leaflet'
import 'leaflet/dist/leaflet.css'

// register komponen secara global
Vue.component('l-map', LMap)
Vue.component('l-tile-layer', LTileLayer)
Vue.component('l-marker', LMarker)
Vue.component('l-tooltip', LTooltip)
Vue.component('l-popup', LPopup)

// Fix: path icon default (agar marker image tidak “missing”)
import L from 'leaflet'
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
})
