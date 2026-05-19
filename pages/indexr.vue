<template>
    <div>
        <app-bar/>
        <div class="mx-6 my-2">
            <v-row dense no-gutters>
                <v-col cols="9">
                    <div class="ma-2">
                        <div>
                        <!-- tombol fullscreen awal -->
                        <!-- <v-card width="150px" class="pl-2">
                            <center>
                            <div v-if="!isFullScreen && loading" @click="enterFullScreen" class="mb-2">
                            Fullscreen <v-icon large>mdi-fullscreen</v-icon>
                            </div>
                            </center>
                        </v-card> -->
                        
                        <client-only>
                            <div style="min-height: 800px;" v-if="loading" :class="['map-wrapper', { fullscreen: isFullScreen }]">
                            <l-map
                                ref="mapRef"
                                :zoom="zoom"
                                :center="center"
                                style="width: 100%; height: 100%;"
                                
                            >
                                <l-tile-layer :url="tileUrl" />

                                <l-marker
                                v-for="(p, i) in points"
                                :key="i"
                                :lat-lng="[p.lat, p.lng]"
                                :icon="p.marker ? null : getRedIcon()"
                                @click="dataDialog = JSON.parse(JSON.stringify(p)), dialogDetail = true"
                                >
                                <l-tooltip @click="dataDialog = JSON.parse(JSON.stringify(p)) ,dialogDetail = true" :options="{direction: 'top', interactive: true}">
                                    <div @click="dataDialog = JSON.parse(JSON.stringify(p)) ,dialogDetail = true" style="cursor: pointer;">
                                    <strong>{{ p.kecamatan }} {{ p.kelurahan ? ' - '+p.kelurahan :''}}</strong>
                                    <br>
                                    <div @click="dataDialog = JSON.parse(JSON.stringify(p)) ,dialogDetail = true" v-for="item in p.device" :key="item.name">
                                        <div @click="dataDialog = JSON.parse(JSON.stringify(p)) ,dialogDetail = true">{{item.name}} - 
                                        <v-btn small dense class="my-1 pa-2" :color="item.state === 'OFFLINE' ? 'red' : 'green'" style="color: white;">{{ item.state === 'OFFLINE' ? "Tidak Akif" : "Aktif" }}</v-btn>
                                        </div>                      
                                    </div>
                                    </div>
                                </l-tooltip>
                                </l-marker>
                            </l-map>

                            <!-- tombol exit fullscreen muncul di fullscreen mode -->
                            <button
                                v-if="isFullScreen"
                                class="exit-btn"
                                @click="exitFullScreen"
                            >
                                ✕
                            </button>
                            <button
                                v-if="!isFullScreen"
                                class="exit-btn"
                                @click="enterFullScreen"
                            >
                                Fullscreen <v-icon color="white" large>mdi-fullscreen</v-icon>
                            </button>
                            </div>
                            <v-skeleton-loader
                            v-else
                            v-bind="attrs"
                            type="table-heading, list-item-two-line, image, table-tfoot"
                        ></v-skeleton-loader>
                        </client-only>
                        </div>
                    </div>
                </v-col>
                <v-col cols="3">
                    <div class="ma-2">
                        <v-card min-height="800px" class="pa-2">
                        <div class="d-flex justify-space-between">
                            <div style="color:white">x</div>
                            <div><h3>Device</h3></div>
                            <div>
                            <v-menu offset-y>
                                <template v-slot:activator="{ on, attrs }">
                                <!-- <v-btn
                                    color="primary"
                                    dark
                                    v-bind="attrs"
                                    v-on="on"
                                >
                                    Dropdown
                                </v-btn> -->
                                <v-btn small v-bind="attrs"
                                    v-on="on" dark color="primary">
                                    <v-icon>mdi-filter-multiple</v-icon> {{ filterAktif ? 'Active' : 'Inactive' }}
                                </v-btn>
                                </template>
                                <v-list>
                                <v-list-item :style="filterAktif ? 'background-color: #c3d1db;' : ''" @click="filterAktif = true" link>
                                    <v-list-item-title>Active</v-list-item-title>
                                </v-list-item>
                                <v-list-item :style="!filterAktif ? 'background-color: #c3d1db;' : ''" @click="filterAktif = false" link>
                                    <v-list-item-title>Inactive</v-list-item-title>
                                </v-list-item>
                                </v-list>
                            </v-menu>
                            
                            </div>
                        </div>
                        <v-divider class="my-2"></v-divider>
                        <div class="mt-3" style="height:750px;overflow-y: scroll;">
                            <v-simple-table>
                            <thead>
                                <tr>
                                <th class="text-left">
                                    Nama
                                </th>
                                <th class="text-left">
                                    Status
                                </th>
                                </tr>
                            </thead>
                            <tbody>
                                <template v-for="item in devices">
                                <tr
                                    v-if="filterAktif ? item.state === 'ONLINE' : item.state === 'OFFLINE'"
                                    :key="item.name"
                                >
                                    <td>{{ item.name }}</td>
                                    <td>
                                    <v-btn small dense class="my-1 pa-2" :color="item.state ==='OFFLINE' ? 'red' : 'green'" style="color: white;">{{ item.state === 'OFFLINE' ? "Inactive" : "Active" }}</v-btn>
                                    </td>
                                </tr>
                                </template>
                            </tbody>
                            </v-simple-table>
                        </div>
                        </v-card>
                    </div>
                    </v-col>
            </v-row>
        </div>
        <v-dialog style="z-index: 100000;" v-model="dialogDetail" width="800">
      <v-card >
        <v-toolbar
          color="primary"
          dense
          v-if="dataDialog"
          dark
        >
          {{ dataDialog.kecamatan }} {{ dataDialog.kelurahan ? ' - '+dataDialog.kelurahan :''}}
        </v-toolbar>
        <div class="pa-3" v-if="dataDialog">
          <v-tabs v-model="tabDetail" dense centered>
            <v-tab dense>
              Device
            </v-tab>
            <v-tab>
              Topologi
            </v-tab>
          </v-tabs>
          <v-tabs-items v-model="tabDetail">
            <v-tab-item>
              <div class="mt-3">
                <template>
                  <v-data-table
                    :headers="headerDeviceDetail"
                    :items="dataDialog.device"
                    :items-per-page="5"
                    class="elevation-1"
                  >
                    <template v-slot:item.state="{ item }">
                      <v-chip :color="item.state === 'ONLINE' ? 'green' : 'red'" dark>
                        {{ item.state === 'ONLINE' ? 'Aktif' : 'Tidak Aktif' }}
                      </v-chip>
                    </template>
                </v-data-table>
                </template>
              </div>
            </v-tab-item>
            <v-tab-item>
              <div>
                <center>
                <div  v-viewer="{movable:true}">
                  <img :key="keyTopologi" width="200px" 
                  :src="computedTopologiUrl"
                  />
                  <!-- :src="dataDialog.kelurahan === '' ? '/topologi/'+dataDialog.kecamatan+'.png' : '/topologi/'+dataDialog.kelurahan+'.png'"  -->
                </div>
                <div class="pa-3">
                  <v-btn v-if="!isUpload" @click="isUpload = !isUpload" small class="my-2">
                    Upload Topologi
                  </v-btn>
                  <image-uploader
                    v-else
                    v-model="dataDialog.topologi"
                    :quality="0.7"
                    :scaleRatio="0.5"
                    accept="image/*"
                    :preview="false"
                    :className="['fileinput', { 'fileinput--loaded': hasImage }]"
                    :autoRotate="true"
                    outputFormat="blob"
                    @input="setImage()"
                    id="fototop"
                  >
                    <label for="fototop" slot="upload-label">
                      <div class="d-flex pa-3" style="border-radius:10px;border:1px solid black;width:300px;">
                        <v-tooltip bottom>
                          <template v-slot:activator="{ on }">
                            <v-img
                              :src="dataDialog.previewTop"
                              contain
                              :width="100"
                              :height="100"
                              v-on="on"
                            ></v-img>
                            
                          </template>
                          <span>Pilih Foto</span>
                        </v-tooltip>
                        <div class="pt-3 ml-3">
                          <v-btn @click="isUpload = !isUpload, dataDialog.topologi = null, dataDialog.previewTop = '/photoinput.png'" small><v-icon small>mdi-close</v-icon>cancel</v-btn>
                          <br></br>
                          <v-btn :disabled="dataDialog.topologi === null || 
                                      dataDialog.topologi === '' ? true : false" 
                                      @click="uploadFile()"
                          small><v-icon small>mdi-check</v-icon>upload</v-btn>
                        </div>
                      </div>
                    </label>
                  </image-uploader>
                </div>
                </center>
              </div>
            </v-tab-item>
          </v-tabs-items>
        </div>
        <v-card-actions class="justify-end">
          <v-btn
            text
            @click="dialogDetail = false"
          >Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    </div>
</template>
<script>
import { mapActions } from 'vuex'
import moment from 'moment'
// import Viewer from 'v-viewer'
// import 'viewerjs/dist/viewer.css'
// import { icon } from 'leaflet'
// import L from 'leaflet'

export default {
  data: () => ({
    zoom: 13,
    filterAktif:true,
    keyTopologi:0,
    center: [-6.1248618,106.8520437],
    tileUrl: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    points: [
        { lat: -6.116764, lng: 106.892684, kecamatan: 'KECAMATAN TANJUNG PRIUK', kelurahan: '', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.119601, lng: 106.875301, kecamatan: 'KECAMATAN TANJUNG PRIUK', kelurahan: 'WARAKAS', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.113121, lng: 106.881342, kecamatan: 'KECAMATAN TANJUNG PRIUK', kelurahan: 'TANJUNG PRIUK', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.149667, lng: 106.867336, kecamatan: 'KECAMATAN TANJUNG PRIUK', kelurahan: 'SUNTER JAYA', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.139295, lng: 106.871255, kecamatan: 'KECAMATAN TANJUNG PRIUK', kelurahan: 'SUNTER AGUNG', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.118792, lng: 106.882128, kecamatan: 'KECAMATAN TANJUNG PRIUK', kelurahan: 'SUNGAI BAMBU', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.129844, lng: 106.872155, kecamatan: 'KECAMATAN TANJUNG PRIUK', kelurahan: 'PAPANGGO', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.116048, lng: 106.888601, kecamatan: 'KECAMATAN TANJUNG PRIUK', kelurahan: 'KEBON BAWANG', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },

        { lat: -6.126654, lng: 106.794022, kecamatan: 'KECAMATAN PENJARINGAN', kelurahan: '', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1221621, lng: 106.7755982, kecamatan: 'KECAMATAN PENJARINGAN', kelurahan: 'PLUIT', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1263175, lng: 106.8010912, kecamatan: 'KECAMATAN PENJARINGAN', kelurahan: 'PENJARINGAN', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.133585, lng: 106.7795746, kecamatan: 'KECAMATAN PENJARINGAN', kelurahan: 'PEJAGALAN', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1373375, lng: 106.7637601, kecamatan: 'KECAMATAN PENJARINGAN', kelurahan: 'KAPUK MUARA', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.0981438, lng: 106.7139799, kecamatan: 'KECAMATAN PENJARINGAN', kelurahan: 'KAMAL MUARA', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },

        { lat: -6.1331893, lng: 106.834552, kecamatan: 'KECAMATAN PADEMANGAN', kelurahan: '', desc: 'Detail A', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1406115, lng: 106.8394768, kecamatan: 'KECAMATAN PADEMANGAN', kelurahan: 'PADEMANGAN TIMUR', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1368348, lng: 106.8328056, kecamatan: 'KECAMATAN PADEMANGAN', kelurahan: 'PADEMANGAN BARAT', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1239922, lng: 106.8172003, kecamatan: 'KECAMATAN PADEMANGAN', kelurahan: 'ANCOL', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },

        { lat: -6.1180959, lng: 106.9102365, kecamatan: 'KECAMATAN KOJA', kelurahan: '', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.121772, lng: 106.913022, kecamatan: 'KECAMATAN KOJA', kelurahan: 'TUGU UTARA', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.130964, lng: 106.907653, kecamatan: 'KECAMATAN KOJA', kelurahan: 'TUGU SELATAN', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.119258, lng: 106.898889, kecamatan: 'KECAMATAN KOJA', kelurahan: 'RAWA BADAK UTARA', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.128228, lng: 106.898926, kecamatan: 'KECAMATAN KOJA', kelurahan: 'RAWA BADAK SELATAN', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1140863, lng: 106.9107092, kecamatan: 'KECAMATAN KOJA', kelurahan: 'LAGOA', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1123394, lng: 106.8973717, kecamatan: 'KECAMATAN KOJA', kelurahan: 'KOJA', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },

        { lat: -6.162636, lng: 106.9080149, kecamatan: 'KECAMATAN KELAPA GADING', kelurahan: '', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.154332, lng: 106.910750, kecamatan: 'KECAMATAN KELAPA GADING', kelurahan: 'PEGANGSAAN', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.166663, lng: 106.902381, kecamatan: 'KECAMATAN KELAPA GADING', kelurahan: 'KELAPA GADING TIMUR', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1629185, lng: 106.8847224, kecamatan: 'KECAMATAN KELAPA GADING', kelurahan: 'KELAPA GADING BARAT', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },

        { lat: -6.102363, lng: 106.939213, kecamatan: 'KECAMATAN CILINCING', kelurahan: '', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1481015, lng: 106.923979, kecamatan: 'KECAMATAN CILINCING', kelurahan: 'SUKAPURA', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1138249, lng: 106.9259382, kecamatan: 'KECAMATAN CILINCING', kelurahan: 'SEMPER TIMUR', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.129925, lng: 106.926798, kecamatan: 'KECAMATAN CILINCING', kelurahan: 'SEMPER BARAT', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1519033, lng: 106.9559265, kecamatan: 'KECAMATAN CILINCING', kelurahan: 'ROROTAN', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.1247046, lng: 106.9582028, kecamatan: 'KECAMATAN CILINCING', kelurahan: 'MARUNDA', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.102365, lng: 106.928953, kecamatan: 'KECAMATAN CILINCING', kelurahan: 'KALIBARU', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.109091, lng: 106.939034, kecamatan: 'KECAMATAN CILINCING', kelurahan: 'CILINCING', desc: 'Detail B', topologi:"",previewTop:"/photoinput.png" },
        { lat: -6.121845, lng: 106.917510, kecamatan: 'JIC JAKARTA UTARA', kelurahan: '', desc: 'Detail B', topologi:"" }
      
    ],
    isFullScreen: false,
    dialogDetail:false,
    dataDialog:[],
    tabDetail:null,
    headerDeviceDetail: [
      { text: 'Nama Perangkat', value: 'name' },
      { text: 'IP', value: 'ipAddress' },
      { text: 'Mac', value: 'macAddress' },
      { text: 'Model', value: 'model' },
      { text: 'Status', value: 'state' },
    ],
    // activeIcon: L.icon({
    //   iconUrl: 'active.png',  // path logo aktif
    //   iconSize: [35, 35],
    //   iconAnchor: [17, 35],
    //   popupAnchor: [0, -35]
    // }),
    // inactiveIcon: L.icon({
    //   iconUrl: 'inactive.png', // path logo tidak aktif
    //   iconSize: [35, 35],
    //   iconAnchor: [17, 35],
    //   popupAnchor: [0, -35]
    // }),
    devices:[],
    loading:false,
    previewUrl:null,
    hasImage: false,
    isUpload:false,
  }),
  computed: {
    computedTopologiUrl() {
      const base = this.dataDialog.kelurahan === ''
        ? `/topologi/${this.dataDialog.kecamatan}.png`
        : `/topologi/${this.dataDialog.kelurahan}.png`

      // tambahkan timestamp biar browser ambil versi baru
      return `${base}?t=${this.keyTopologi}`
    }
  },
  methods: {
    ...mapActions({
      setAlert: 'alert/set',
      setAuth: 'auth/set'
    }),
    async uploadFile() {
      const formData = new FormData()
      // append file dengan nama default "topologi.png"
      formData.append("file", this.dataDialog.topologi, this.dataDialog.kelurahan === '' ? this.dataDialog.kecamatan : this.dataDialog.kelurahan)
      formData.append("namaFile", this.dataDialog.kelurahan === '' ? this.dataDialog.kecamatan : this.dataDialog.kelurahan) // tanpa ekstensi

      try {
        const res = await this.$axios.$post("/topupload", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        })
        // alert("File uploaded: " + res.url)
        this.setAlert({
            status: true,
            color: 'success',
            text: 'upload success',
        })
        this.isUpload = !this.isUpload
        this.dataDialog.topologi = null
        this.dataDialog.previewTop = '/photoinput.png'
        this.keyTopologi = Date.now()
        console.log("Upload response:", res)
      } catch (err) {
        console.error("Upload error:", err)
      }
    },
    setImage() {
      this.hasImage = true
      // this.image = file
      this.onFileChange()
    },
    onFileChange() {
      const reader = new FileReader()

      reader.onload = (e) => {
        this.dataDialog.previewTop = e.target.result
      }
      reader.readAsDataURL(this.dataDialog.topologi)
      console.log('dataTop', this.dataDialog);
      
    },
    async getDevice(){
        this.loading = false
        var params = new URLSearchParams();
        
        // params.append("id_file", id);
        

        var request = {
            params: params
        };
        await this.$axios
            .get('/unifi/devices',request)
            .then((response) => {
            let { data } = response.data
            this.devices = data.filter(device => device.features[0] === 'accessPoint')
            this.devices.sort((a, b) => a.name.localeCompare(b.name))
            // this.devices = data.filter(device => device.type === 'uap')
            // this.devices.sort((a, b) => a.name.localeCompare(b.name))
            // // this.dataFile = data[0]
            // // this.getText(this.dataFile.file)
            // // console.log('list file devices', this.devices)
            // this.titikPola(this.devices)
            // // console.log('list tgl', this.arrayDate)
            console.log('dat',this.devices);
            this.titikPola(this.devices)
            })
            .catch((error) => {
            let responses = error.response.data
            this.setAlert({
                status: true,
                color: 'error',
                text: responses,
            })
            })
    },
    searchAfterDash(A, B) {
      // ambil bagian setelah karakter "-"
      let parts = B.split("-");
      let afterDash = parts[1] ? parts[1].trim() : "";

      // cek apakah A ada di dalam bagian setelah "-"
      return afterDash.includes(A);
    },
    noDash(text) {
      return !text.includes("-");
    },
    async titikPola(device){
      console.log('titik device',device);
      // let Bad = 'triatmoko'
      // let parts = Bad.split("-");
      // let afterDash = parts[1] ? parts[1].trim() : "";
      // console.log('afterDash',afterDash);
      
      for (let i = 0; i < this.points.length; i++) {
        let titik = []
        for (let j = 0; j < device.length; j++) {
          if(this.searchAfterDash(this.points[i].kelurahan,device[j].name) && this.points[i].kelurahan !== ""){
            // console.log('this.points[i].kelurahan,device[j].name',this.points[i].kelurahan,device[j].name);
            titik.push(device[j])
          }
          if (this.points[i].kelurahan === "" && this.noDash(device[j].name) && device[j].name.includes(this.points[i].kecamatan)) {
            titik.push(device[j])
          }
          // console.log(device[j].name,this.noDash(device[j].name));
          
          // let parts = device[j].name.split("-");
          // let afterDash = parts[1] ? parts[1].trim() : "";
          // if (afterDash) {
          //   console.log('afterDash',afterDash);
          //   if (this.device[j].name.includes(afterDash)) {
          //     // titik.push(this.device[j])
          //     console.log(this.device[j].name,"-",afterDash);
              
          //   }
          // }
        }
        this.points[i].device = titik
      }
      for (let i = 0; i < this.points.length; i++) {
        this.points[i].marker = true
        for (let j = 0; j < this.points[i].device.length; j++) {
          if (this.points[i].device[j].state === 'OFFLINE') {
            this.points[i].marker = false
            break
          }
        }
      }
      console.log('titik pola',this.points);
      this.loading = true
    },
    enterFullScreen() {
      this.isFullScreen = true
      this.$nextTick(() => {
        if (this.$refs.mapRef && this.$refs.mapRef.mapObject) {
          this.$refs.mapRef.mapObject.invalidateSize()
        }
      })
    },
    getRedIcon() {
      if (!process.client || !L) return null

      return L.icon({
        iconUrl: require('@/static/inactive.png'),
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [20, -40]
      })
    },
  },
  created(){
    this.getDevice()
  }
}
</script>

<style>
#fototop {
  display: none;
}
.map-wrapper {
  position: relative;
  height: 400px;
  width: 100%;
}
.viewer-container {
  z-index: 120000 !important;
}

.map-wrapper.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
}

/* tombol exit fullscreen */
.exit-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0,0,0,0.5);
  color: white;
  border: none;
  padding: 8px 12px;
  font-size: 18px;
  border-radius: 4px;
  cursor: pointer;
  z-index: 10000;
}
</style>