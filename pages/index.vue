<template>
    <div>
        <app-bar/>
        <div class="ma-3">
          <div class="d-flex">
            <v-spacer></v-spacer>
            <v-btn class="mr-3" href="/opd"><v-icon>mdi-menu</v-icon>OPD</v-btn>
            <v-btn @click="dialogTambahPeriode = true"><v-icon>mdi-plus</v-icon>Tambah</v-btn>
          </div>
          <v-data-table
            :headers="headerPeriode"
            :items="listPeriode"
            class="elevation-1 mt-3"
          >
            <template v-slot:item.action="{ item }">
              <div>
                <v-btn class="mr-1" @click="prosesScan = 'belum', dialogScan = true,pickPeriode = item" small color="#e3b732"><v-icon small class="mr-2">mdi-data-matrix-scan</v-icon>Scan</v-btn>
                <v-btn @click="dialogDetail = true,pickPeriode = item,getDetail(item)" class="mx-1" small color="orange"><v-icon small class="mr-2">mdi-apps-box</v-icon>Detail</v-btn>
                <v-btn small color="error" class="mx-1"><v-icon small class="mr-2">mdi-trash-can-outline</v-icon>Delete</v-btn>
                <v-btn @click="pickPeriode = item,getDataLaporan(item,'excel')" small color="success" class="mx-1"><v-icon small class="mr-2">mdi-file-excel</v-icon>Excel</v-btn>
                <v-btn @click="pickPeriode = item,dataLaporanWord = item,dialogDownloadWOrd = true" small color="blue" class="ml-1"><v-icon small class="mr-2">mdi-file-word</v-icon>Word</v-btn>
                <v-btn @click="pickPeriode = item,getDataLaporan(item,'laporan')" style="color:white" small color="purple" class="ml-1"><v-icon small class="mr-2">mdi-file-word</v-icon>Laporan</v-btn>
              </div>
            </template>
          </v-data-table>
        </div>
        

        <v-dialog v-model="dialogTambahPeriode" width="600">
          <v-card>
            <v-card-title
              dense
              style="background-color: #0288b5;"
              class="headline  d-flex align-center justify-space-between"
            >
              <div style="color:white">Tambah Periode</div>

              <v-btn icon @click="dialogTambahPeriode = false">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>
            <div class="pa-3">
              <div>Tahun</div>
              <v-text-field
                v-model="isianPeriode.tahun"
                label="Tahun"
                solo
                dense
                type="number"
                required
                hide-details
              ></v-text-field>
              <div class="mt-3">Bulan</div>
              <v-select
                v-model="isianPeriode.bulan"
                :items="listBulan"
                item-text="value"
                item-value="data"
                label="Bulan"
                solo
                dense
                hide-details
              ></v-select>
            </div>
            <div class="py-3">
              <div class="d-flex mr-3">
                <v-spacer></v-spacer>
                <v-btn class="mr-2">Cancel</v-btn>
                <v-btn @click="submitPeriode()">Submit</v-btn>
              </div>
            </div>
          </v-card>
        </v-dialog>
        <v-dialog persistent v-model="dialogScan" width="600">
          <v-card>
            <v-card-title
              dense
              style="background-color: #0288b5;"
              class="headline  d-flex align-center justify-space-between"
            >
              <div style="color:white">Scan Folder</div>

              <v-btn v-if="prosesScan === 'belum'" icon @click="dialogScan = false,listFolder=[],prosesScan = 'belum'">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>
            <div v-if="prosesScan === 'belum'">
              <div class="pa-3">
                <v-data-table
                  :headers="headerScanner"
                  :items="listFolder"
                  :items-per-page="10"
                  class="elevation-1 mt-3"
                >
                  <template v-slot:item.ba="{ item }">
                      <div  v-for="data in item.children" :key="data.name">
                        {{ data.name }}
                      </div>
                  </template>
                </v-data-table>
              </div>
              <div class="py-3">
                <div class="d-flex mr-3">
                  <v-spacer></v-spacer>
                  <v-btn small @click="dialogScan = false,listFolder=[],prosesScan = 'belum'" class="mr-2">Cancel</v-btn>
                  <v-btn class="mx-2" small @click="getScan()">Cek Folder</v-btn>
                  <v-btn v-if="listFolder.length >0" small @click="prosesScan = 'sedang',goToEkstraksi2()">Start Scan</v-btn>
                  
                </div>
              </div>
            </div>
            <div v-if="prosesScan === 'sedang'">
              <div class="pa-3">
                <center>
                  <div>
                    Proses Scanning
                  </div>
                  <div>
                    <v-progress-linear :value="loaderScan"></v-progress-linear>
                  </div>
                  <div>
                    {{loaderScan}}%
                  </div>
                </center>
              </div>
            </div>
            <div v-if="prosesScan === 'selesai'">
              <div class="pa-3">
                <center>
                  <div>
                    scan selesai, sedang input ke database...
                    <div>
                      <v-progress-linear :value="loaderScan"></v-progress-linear>
                    </div>
                    <div>
                      {{loaderScan}}%
                    </div>
                  </div>
                </center>
              </div>
            </div>
          </v-card>
        </v-dialog>
        <v-dialog v-model="dialogDetail" fullscreen persistent>
          <v-card v-if="pickPeriode !== null">
            <v-card-title
              dense
              style="background-color: #0288b5;"
              class="headline  d-flex align-center justify-space-between"
            >
              <div style="color:white">{{ 'ID:'+pickPeriode.id + ' - ' + listBulan.find(b => b.data == pickPeriode.bulan).value + ' ' + pickPeriode.tahun }}</div>

              <v-btn @click="dialogDetail = false">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>
            <div class="pa-3">
              <v-data-table
                :headers="headerDetail"
                :items="dataDetail"
                :items-per-page="10"
                class="elevation-1 mt-3"
              >
                <template v-slot:item.ukpd="{ item }">
                  <div>
                    <!-- <v-text-field
                    v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat"
                    solo
                    dense
                    hide-details
                    v-model="isEdit.data.ukpd"
                    ></v-text-field> -->
                    <v-autocomplete
                        v-model="isEdit.data.ukpd"
                        v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat"
                        :items="listUkpd"
                        solo
                        hide-details
                        dense
                        chips
                        small-chips
                        label="Outlined"
                    ></v-autocomplete>
                    <div v-else>{{ item.ukpd }}</div>
                  </div>
                </template>
                <!-- <template v-slot:item.opd="{ item }">
                  <div>
                    <v-text-field
                    v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat"
                    solo
                    dense
                    hide-details
                    v-model="isEdit.data.opd"
                    ></v-text-field>
                    <div v-else>{{ item.opd }}</div>
                  </div>
                </template> -->
                <template v-slot:item.opd="{ item }">
                  <div>
                    <v-autocomplete
                        v-model="isEdit.data.opd"
                        v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat"
                        :items="listOpd"
                        solo
                        dense
                        hide-details
                        chips
                        small-chips
                        label="Outlined"
                    ></v-autocomplete>
                    <!-- <v-select
                      v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat"
                      solo
                      dense
                      hide-details
                      :items="listOpd"
                      v-model="isEdit.data.opd"
                    ></v-select> -->
                    <div v-else>{{ item.opd }}</div>
                  </div>
                </template>
                <template v-slot:item.jenis="{ item }">
                  <div>
                    <v-autocomplete
                        v-model="isEdit.data.jenis"
                        v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat"
                        :items="dataJenis"
                        solo
                        dense
                        chips
                        hide-details
                        small-chips
                        multiple
                        label="Outlined"
                    ></v-autocomplete>
                    <!-- <v-select
                      v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat"
                      solo
                      dense
                      hide-details
                      :items="dataJenis"
                      v-model="isEdit.data.jenis"
                    ></v-select> -->
                    <div v-else>{{ item.jenis }}</div>
                  </div>
                </template>
                <template v-slot:item.keterangan="{ item }">
                  <div>
                    <v-text-field
                    v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat"
                    solo
                    dense
                    hide-details
                    v-model="isEdit.data.keterangan"
                    styke="width:400px"
                    ></v-text-field>
                    <div v-else>{{ item.keterangan }}</div>
                  </div>
                </template>
                <template v-slot:item.format="{ item }">
                  <div>
                    {{ 'Melakukan ' + item.jenis + ' - ' + item.keterangan + ' di ' + item.ukpd }}
                    <!-- <div v-if="item.jenis === 'Troubleshooting'">
                      {{ 'Melakukan troubleshooting jaringan - '+item.keterangan+' di '+item.skpd+' jakarta utara' }}
                    </div>
                    <div v-else-if="item.jenis === 'Multimedia'">
                      {{ 'Melakukan pendampingan, vidcon dan multimedia - '+item.keterangan+' di '+item.skpd+' jakarta utara' }}
                    </div>
                    <div v-else-if="item.jenis === 'Instalasi'">
                      {{ 'Melakukan instalasi jaringan - '+item.keterangan+' di '+item.skpd+' jakarta utara' }}
                    </div>
                    <div v-else-if="item.jenis === 'Survey atau Monitoring'">
                      {{ 'Melakukan monitoring jaringan - '+item.keterangan+' di '+item.skpd+' jakarta utara' }}
                    </div> -->
                  </div>
                </template>
                <template v-slot:item.iamgeba="{ item }">
                    <div  v-viewer="{movable:true}">
                      <img width="50px" 
                      :src="urlimage+item.image_ba"
                      />
                    </div>
                </template>
                <template v-slot:item.imagegiat="{ item }">
                  <div class="d-flex">
                    <div class="mr-1" v-if="item.image_giat_a !== 'null'" v-viewer="{movable:true}">
                      <img width="50px" 
                      :src="urlimage+item.image_giat_a"
                      />
                    </div>
                    <div class="mr-1" v-if="item.image_giat_b !== 'null'" v-viewer="{movable:true}">
                      <img width="50px" 
                      :src="urlimage+item.image_giat_b"
                      />
                    </div>
                    <div class="mr-1" v-if="item.image_giat_c !== 'null'" v-viewer="{movable:true}">
                      <img width="50px" 
                      :src="urlimage+item.image_giat_c"
                      />
                    </div>
                    <div v-if="item.image_giat_d !== 'null'" v-viewer="{movable:true}">
                      <img width="50px" 
                      :src="urlimage+item.image_giat_d"
                      />
                    </div>
                  </div>
                </template>
                <template v-slot:item.action="{ item }">
                  <div class="my-2">
                    <div v-if="isEdit.edit && item.id_giat === isEdit.data.id_giat">
                      <v-btn @click="postEditGiat()" color="success" small><v-icon small>mdi-content-save</v-icon>Save</v-btn>
                      <v-btn @click="closeEdit()" color="error" small><v-icon small>mdi-close</v-icon>Cancel</v-btn>
                    </div>
                    <div v-else>
                      <v-btn @click="goToEdit(item)" color="#e3b732" class="mr-2" small><v-icon small>mdi-pencil</v-icon>Edit</v-btn>
                      <v-btn @click="dialogHapusDetail = true,baHapusDetail=item.no,idHapusDetail=item.id_giat" color="error" small><v-icon small>mdi-delete-empty</v-icon>Hapus</v-btn>
                    </div>
                    <div>
                      <v-btn @click="goToSendPjlp(item)" color="success" small><v-icon small>mdi-content-save</v-icon>EPJLP</v-btn>
                    </div>
                  </div>
                </template>
              </v-data-table>
            </div>
          </v-card>
        </v-dialog>
        <v-dialog v-model="dialogHapusDetail" width="500">
          <v-card>
            <v-card-title class="text-h5 grey lighten-2">
              Hapus Data
            </v-card-title>

            <v-card-text class="mt-3 d-flex">
              Anda yakin ingin menbghapus data BA <div class="ml-1" style="font-weight: bold;">{{ baHapusDetail }}</div> ?
            </v-card-text>

            <v-divider></v-divider>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="error"
                text
                @click="dialogHapusDetail = false"
              >
                Cancel
              </v-btn>
              <v-btn
                color="primary"
                text
                @click="goHapus()"
              >
                Ya, Hapus
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <v-dialog v-model="dialogDownloadWOrd" width="500">
          <v-card>
            <v-card-title class="text-h5 grey lighten-2">
              Download Laporan
            </v-card-title>

            <div class="mx-3 my-3">
              <div>Nama</div>
              <h3>{{ dataUserLogin?.nama || 'Guest' }}</h3>
              <!-- <v-select
                v-model="pickUser"
                :items="listUser"
                item-text="nama"
                label="Nama"
                solo
                dense
                hide-details
                return-object
              ></v-select> -->
              <div class="mt-4">input no Laporan</div>
              <v-text-field hide-details solo dense placeholder="No Laporan" v-model="noLaporan"></v-text-field>
              <div class="mt-4">input no Tugas</div>
              <v-text-field hide-details solo dense placeholder="No Laporan" v-model="noTugas"></v-text-field>
              <div class="d-flex justify-space-between align-center">
                <div class="mt-4">
                  <div>input Tanggal Tugas</div>
                  <div v-if="tglTugas">{{ tglTugas }}</div>
                </div>
                <v-menu
                  v-model="menuPickTgl"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  min-width="290px"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn
                      color="primary"
                      dark
                      v-bind="attrs"
                      v-on="on"
                      class="mt-3"
                    >
                      Pilih Tanggal
                    </v-btn>
                  </template>
  
                  <v-date-picker
                    v-model="tglTugas"
                    @input="menuPickTgl = false"
                  ></v-date-picker>
                </v-menu>
              </div>
            </div>

            <v-divider></v-divider>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="error"
                text
                @click="dialogDownloadWOrd = false"
              >
                Cancel
              </v-btn>
              <v-btn
                color="primary"
                text
                :disabled="tglTugas === null || noLaporan === '' || noTugas === '' ? true : false"
                @click="getDataLaporan(dataLaporanWord,'word')"
              >
                Ya, Download
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <v-dialog v-model="dialogEpjlp" width="1000">
          <v-card v-if="dataEpjlp !== null">
            <v-card-title class="text-h5 grey lighten-2">
              Kirim to E-PJLP
            </v-card-title>

            <div class="mx-3 my-3">
              <center>
                <h4>kirim BA {{ noBaEpjlp }}</h4>
              </center>
              <br>
              <v-data-table
                :headers="headergiatepjlp"
                :items="dataEpjlp"
                class="elevation-1 mt-3"
              ></v-data-table>
              <br>
              <!-- <div>Nama</div>
              <v-select
                v-model="pickUser"
                :items="listUser"
                item-text="nama"
                label="Nama"
                solo
                dense
                hide-details
                return-object
              ></v-select> -->
            </div>

            <v-divider></v-divider>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="error"
                text
                @click="dialogEpjlp = false"
              >
                Cancel
              </v-btn>
              <v-btn v-if="loadingInput" color="primary">
                <v-progress-circular
                  indeterminate
                  color="white"
                ></v-progress-circular>
              </v-btn>
              <v-btn
                v-else
                color="primary"
                text
                @click="loadingInput = true, kirimPjlp()"
                >
                <!-- :disabled="pickUser === null ? true : false" -->
                Ya, Kirim
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
    </div>
</template>
<script>
import { mapActions } from 'vuex'
import moment from 'moment'
moment.locale('id');
// import Viewer from 'v-viewer'
// import 'viewerjs/dist/viewer.css'
// import { icon } from 'leaflet'
// import L from 'leaflet'
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import ImageModule from "@slosarek/docxtemplater-image-module-free";
import { saveAs } from "file-saver"; // npm install file-saver
import createReport from "docx-templates";
import { exportBA } from "@/utils/exportExcel.js";
import sizeOf from "image-size";

export default {
  data: () => ({
    listPeriode:[],
    dialogDownloadWOrd:false,
    dataEpjlp:null,
    noBaEpjlp:null,
    headergiatepjlp:[
      { text: 'Tanggal', value: 'tanggalGiat' },
      { text: 'Kategori', value: 'jenisgiat' },
      { text: 'Lokasi', value: 'ukpd' },
      { text: 'Unit', value: 'opd' },
      { text: 'Uraian', value: 'uraianTugas' },
    ],
    dialogEpjlp:false,
    noLaporan : '',
    noTugas : '',
    menuPickTgl: false,
    tglTugas: null,
    dataLaporanWord: null,
    urlimage:'http://10.15.130.33:40/file/data/',
    dialogTambahPeriode:false,
    dialogScan:false,
    pickUser:null,
    listUser : [
      {
        nama: "BOY ISKANDAR",
        nip: "197111112025211037",
        laporan: 2,
        idpjlp:20
      },
      {
        nama: "SLAMET SUPRIYADI",
        nip: "198509102025211152",
        laporan: 3,
        idpjlp:23
      },
      {
        nama: "SYAHRI ANWAR",
        nip: "198512022025211109",
        laporan: 2,
        idpjlp:22
      },
      {
        nama: "GALIH RAHINOTOMO",
        nip: "198512302025211152",
        laporan: 3,
        idpjlp:18
      },
      {
        nama: "BAYU EKO PRASETYO",
        nip: "3172021910930007",
        laporan: 1,
        idpjlp:21
      },
      {
        nama: "SUTOMO",
        nip: "3172022305910002",
        laporan: 1,
        idpjlp:19
      }
    ],
    dataJenis:['Pemeliharaan/Survey','Troubleshooting','Instalasi','Penataan','Konfigurasi','Pemeriksaan Perangkat','Multimedia'],
    listOpdNew:[],
    listOpd:[
        'Inspektorat Provinsi DKI Jakarta',
        'Dinas Pendidikan',
        'Dinas Kesehatan',
        'Dinas Bina Marga',
        'Dinas Sumber Daya Air',
        'Dinas Cipta Karya, Tata Ruang dan Pertanahan',
        'Dinas Perumahan Rakyat dan Kawasan Permukiman',
        'Satpol PP Provinsi DKI Jakarta',
        'Dinas Penanggulangan Kebakaran dan Penyelamatan',
        'Dinas Sosial',
        'Dinas Tenaga Kerja, Transmigrasi dan Energi',
        'Dinas Pemberdayaan, Perlindungan Anak dan Pengendalian Penduduk',
        'Dinas Ketahanan Pangan, Kelautan dan Pertanian',
        'Dinas Lingkungan Hidup',
        'Dinas Kependudukan dan Pencatatan Sipil',
        'Dinas Perhubungan',
        'Dinas Komunikasi, Informatika dan Statistik',
        'Dinas Penanaman Modal dan Pelayanan Terpadu Satu Pintu',
        'Dinas Pemuda dan Olahraga',
        'Dinas Kebudayaan',
        'Dinas Perpustakaan dan Kearsipan',
        'Dinas Pariwisata dan Ekonomi Kreatif',
        'Dinas Pertamanan dan Hutan Kota',
        'Dinas Perindustrian, Perdagangan, Koperasi, Usaha Kecil dan Menengah',
        'Badan Perencanaan Pembangunan Daerah',
        'Badan Pengelolaan Keuangan Daerah',
        'Badan Pendapatan Daerah',
        'Badan Pengelolaan Aset Daerah',
        'Badan Pembinaan Badan Usaha Milik Daerah',
        'Badan Pelayanan Pengadaan Barang Jasa',
        'Badan Kepegawaian Daerah',
        'Badan Pengembangan Sumber Daya Manusia',
        'Badan Penanggulangan Bencana Daerah',
        'Badan Kesatuan Bangsa dan Politik',
        'Kota Administrasi Jakarta Utara',
        'Kecamatan Cilincing',
        'Kecamatan Koja',
        'Kecamatan Kelapa Gading',
        'Kecamatan Tanjung Priok',
        'Kecamatan Pademangan',
        'Kecamatan Penjaringan',
        'Bawaslu RI'
    ],
    listUkpd:[
        'Inspektorat Pembantu Kota JU',
        'Suku Dinas Pendidikan Wilayah 1',
        'Suku Dinas Pendidikan Wilayah 2',
        'Suku Dinas Kesehatan',
        'RSU Cilincing',
        'RSU Koja',
        'RSU Pademangan',
        'RSU Tanjung Priok',
        'RSU Tugu Koja',
        'Puskesmas Kecamatan Cilincing',
        'Puskesmas Kecamatan Koja',
        'Puskesmas Kecamatan Kelapa Gading',
        'Puskesmas Kecamatan Tanjung Priok',
        'Puskesmas Kecamatan Pademangan',
        'Puskesmas Kecamatan Penjaringan',
        'Ambulan Gawat Darurat Sunter',
        'Kecamatan Cilincing',
        'Kecamatan Koja',
        'Kecamatan Kelapa Gading',
        'Kecamatan Tanjung Priok',
        'Kecamatan Pademangan',
        'Kecamatan Penjaringan',
        'Suku Dinas Bina Marga',
        'Suku Dinas Sumber Daya Air',
        'Suku Dinas Cipta Karya, Tata Ruang dan Pertanahan',
        'Suku Dinas Perumahan Rakyat dan Kawasan Permukiman',
        'Rusunawa Kapuk Muara',
        'Rusunawa Kelapa Gading',
        'Rusunawa Marunda',
        'Rusunawa Muara Angke',
        'Rusunawa Nagrak (Tower13)',
        'Rusunawa Nagrak II',
        'Rusunawa Padat Karya',
        'Rusunawa Penjaringan',
        'Rusunawa Rorotan',
        'Rusunawa Semper Barat',
        'Rusunawa Sukapura',
        'Rusunawa Waduk Pluit',
        'Satpol PP Kota Adm Jakarta Utara',
        'Suku Dinas Penanggulangan Kebakaran dan Penyelamatan',
        'Sudin Pemadam Kebakaran',
        'Sektor Kelapa Gading Timur',
        'Sektor Koja',
        'Sektor Penjaringan',
        'Pos Gaya Motor',
        'Pos Kalibaru',
        'Pos Kelapa Gading Barat',
        'Pos Muara Angke',
        'Pos Muara Baru',
        'Pos Pademangan Barat',
        'Pos Pademangan Timur',
        'Pos Pegangsaan Dua',
        'Pos Penjaringan',
        'Pos Pluit',
        'Pos Podomoro',
        'Pos Rorotan',
        'Pos Teluk Gong',
        'Pos Warakas',
        'Suku Dinas Sosial',
        'Panti Sosial Asuhan Anak Putra Utama 2',
        'Posko Logistik',
        'Rumah Perlindungan Orang Terlantar',
        'Sasana Tresna Werdha Kebon Bawang',
        'Unit Informasi Layanan Sosial',
        'Islamic Centre',
        'Suku Dinas Tenaga Kerja, Transmigrasi dan Energi',
        'Suku Dinas Pemberdayaan, Perlindungan Anak dan Pengendalian Penduduk',
        'Suku Dinas Ketahanan Pangan, Kelautan dan Pertanian',
        'Rumah Potong Hewan Unggas Bebek Rorotan',
        'Gudang Alat dan Obat Kontrasepsi',
        'Kantor PPISHP Pluit',
        'Kantor Unit Pengelola Pelabuhan Perikanan',
        'Suku Dinas Lingkungan Hidup',
        'Suku Dinas Kependudukan dan Pencatatan Sipil',
        'Suku Dinas Perhubungan',
        'Suku Dinas Komunikasi, Informatika dan Statistik',
        'Suku Dinas Penanaman Modal dan Pelayanan Terpadu Satu Pintu',
        'Suku Dinas Pemuda dan Olahraga',
        'Gedung Serbaguna Sunter',
        'GOR Koja',
        'GOR Pademangan',
        'GOR Tanjung Priok',
        'GOR Kamal Muara',
        'GOR Sekda Saefullah',
        'GOR Semper',
        'Kolam Renang Gading Boulevard',
        'Kolam Renang Rawabadak',
        'Kolam Renang Sunter',
        'Kolam Renang Taman Clover',
        'Lapangan SB Muara Angke',
        'Lapangan Tenis Rawabadak',
        'Layar dan Jetski',
        'Stadion Kamal Muara',
        'Stadion SB Rawabadak',
        'Stadion SB Sunter',
        'Wisma Atlet Bahtera Jaya',
        'GRJU Kelapa Gading',
        'Gedung Judo Kelapa Gading',
        'Suku Dinas Kebudayaan',
        'Museum Bahari',
        'Museum Rumah Si Pitung',
        'Pusat Pelatihan Seni Budaya (PPSB)',
        'Suku Dinas Perpustakaan dan Kearsipan',
        'Depo Arsip Semper Barat',
        'Suku Dinas Pariwisata dan Ekonomi Kreatif',
        'Suku Dinas Pertamanan dan Hutan Kota',
        'TPU Jempatan Sampi',
        'TPU Kampung Mangga',
        'TPU Malaka IV',
        'TPU Plumpang',
        'TPU Rorotan',
        'TPU Semper',
        'TPU Sungai Bambu',
        'TPU Tegal Kunir',
        'Suku Dinas Perindustrian, Perdagangan, Koperasi, Usaha Kecil dan Menengah',
        'Balai Metrologi',
        'Tempat Kumpul Kreatif (TKK)',
        'Suku Badan Perencanaan Pembangunan Daerah',
        'Suku Badan Pengelolaan Keuangan Daerah',
        'Suku Badan Pendapatan Daerah',
        'UPPRD Cilincing',
        'UPPRD Koja',
        'UPPRD Kelapa Gading',
        'UPPRD Tanjung Priok',
        'UPPRD Penjaringan',
        'KIR Cilincing',
        'Suku Badan Pengelolaan Aset Daerah',
        'Suku Badan Pembinaan Badan Usaha Milik Daerah',
        'Suku Badan Pelayanan Pengadaan Barang Jasa',
        'Suku Badan Kepegawaian Daerah',
        'Suku Badan Pengembangan Sumber Daya Manusia',
        'Suku Badan Penanggulangan Bencana Daerah',
        'Suku Badan Kesatuan Bangsa dan Politik',
        'Bagian Pemerintahan',
        'Bagian Hukum',
        'Bagian Kepegawaian, Ketatalaksanaan dan Pelayanan Publik',
        'Bagian Perekonomian',
        'Bagian Pembangunan dan Lingkungan Hidup',
        'Bagian Umum dan Protokol',
        'Bagian Program, Pelaporan dan Keuangan',
        'Bagian Kesejahteraan Rakyat',
        'Dharma Wanita Persatuan',
        'TP PKK JU',
        'Persatuan Wartawan Indonesia',
        'Kelurahan Cilincing',
        'Kelurahan Kalibaru',
        'Kelurahan Marunda',
        'Kelurahan Rorotan',
        'Kelurahan Semper Barat',
        'Kelurahan Semper Timur',
        'Kelurahan Sukapura',
        'Kelurahan Koja',
        'Kelurahan Lagoa',
        'Kelurahan Rawabadak Selatan',
        'Kelurahan Rawabadak Utara',
        'Kelurahan Tugu Selatan',
        'Kelurahan Tugu Utara',
        'Kelurahan Kelapa Gading Barat',
        'Kelurahan Kelapa Gading Timur',
        'Kelurahan Pegangsaan Dua',
        'Kelurahan Kebon Bawang',
        'Kelurahan Papanggo',
        'Kelurahan Sungai Bambu',
        'Kelurahan Sunter Agung',
        'Kelurahan Sunter Jaya',
        'Kelurahan Tanjung Priok',
        'Kelurahan Warakas',
        'Kelurahan Ancol',
        'Kelurahan Pademangan Barat',
        'Kelurahan Pademangan Timur',
        'Kelurahan Kamal Muara',
        'Kelurahan Kapuk Muara',
        'Kelurahan Pejagalan',
        'Kelurahan Penjaringan',
        'Kelurahan Pluit',
        'Badan Pengawas Pemilihan Umum'
    ],
    listOpdUkpd:[],
    listBulan:[
      { data:'1', value:'Januari' },
      { data:'2', value:'Februari' },
      { data:'3', value:'Maret' },
      { data:'4', value:'April' },
      { data:'5', value:'Mei' },
      { data:'6', value:'Juni' },
      { data:'7', value:'Juli' },
      { data:'8', value:'Agustus' },
      { data:'9', value:'September' },
      { data:'10', value:'Oktober' },
      { data:'11', value:'November' },
      { data:'12', value:'Desember' },
    ],
    isianPeriode:{
      tahun:'',
      bulan:''
    },
    isEdit:{
      edit:false,
      data:''
    },
    pickPeriode:null,
    headerPeriode:[
      { text: 'Id', value: 'id' },
      { text: 'Tahun', value: 'tahun' },
      { text: 'Bulan', value: 'bulan_text' },
      // { text: 'Total BA', value: '' },
      { text: 'Action', value: 'action' },
    ],
    headerScanner:[
      {text:'Tanggal', value:'name'},
      {text:'No BA', value:'ba'},
    ],
    listFolder:[],
    prosesScan:'belum',
    loaderScan:0,
    hasilScan : {},
    dataUserLogin: null,

    dialogDetail:false,
    dialogHapusDetail:false,
    idHapusDetail:'',
    baHapusDetail:'',
    dataDetail : [],
    dataLaporan:[],
    headerDetail:[
      {text:'No BA', value:'no'},
      {text:'Tanggal BA', value:'tanggal_ba'},
      {text:'UKPD', value:'ukpd'},
      {text:'OPD', value:'opd'},
      {text:'Jenis', value:'jenis'},
      {text:'Keterangan', value:'keterangan'},
      {text:'Format ASN', value:'format'},
      {text:'Image BA', value:'iamgeba'},
      {text:'Image Giat', value:'imagegiat'},
      {text:'Action', value:'action'},
    ],
    loadingInput:false,
  }),
  computed: {
    
  },
  methods: {
    ...mapActions({
      setAlert: 'alert/set',
      setAuth: 'auth/set'
    }),
    formatNomorBA(num) {
      const str = String(num);
      if (str.length >= 4) return str;     // 4 digit atau lebih → langsung return
      return str.padStart(4, '0');         // kurang dari 4 digit → tambahkan 0
    },
    goToSendPjlp(item){
      this.noBaEpjlp = item.no

      const hasilArray = item.jenis.split(';').map(j => ({
        ...item,
        jenis: j.trim()
      }));
      const periode = `${this.pickPeriode.tahun}-${String(this.pickPeriode.bulan).padStart(2, '0')}`;
      // dataJenis:['Pemeliharaan/Survey','Troubleshooting','Instalasi','Penataan','Konfigurasi','Pemeriksaan Perangkat','Multimedia'],
      for (let i = 0; i < hasilArray.length; i++) {
        if (hasilArray[i].jenis === 'Pemeliharaan/Survey') {
          hasilArray[i].jenisgiat = 'Melakukan pengecekan dan pemeliharaan sistem komputer dan jaringan'
        }else if (hasilArray[i].jenis === 'Troubleshooting') {
          hasilArray[i].jenisgiat = 'Mendiagnosis dan memecahkan masalah (troubleshooting) sistem, jaringan dan hardware yang rumit/kompleks'
        }else if (hasilArray[i].jenis === 'Instalasi') {
          hasilArray[i].jenisgiat = 'Melakukan instalasi/re-instalasi jaringan (crimping, splicing dan testing)'
        }else if (hasilArray[i].jenis === 'Penataan') {
          hasilArray[i].jenisgiat = 'Melaksanakan penataan sarana dan prasarana perangkat jaringan'
        }else if (hasilArray[i].jenis === 'Konfigurasi') {
          hasilArray[i].jenisgiat = 'Melakukan konfigurasi pada perangkat jaringan'
        }else if (hasilArray[i].jenis === 'Pemeriksaan Perangkat') {
          hasilArray[i].jenisgiat = 'Melakukan pemeriksaan keamanan kelistrikan pada peralatan jaringan'
        }else if (hasilArray[i].jenis === 'Multimedia') {
          hasilArray[i].jenisgiat = 'Memfasilitasi serta melakukan pendampingan teknis penggunaan peralatan teknologi multimedia'
        }
        hasilArray[i].uraianTugas = `${hasilArray[i].jenis} - ${hasilArray[i].keterangan}`
        hasilArray[i].tanggalGiat = `${this.pickPeriode.tahun}-${String(this.pickPeriode.bulan).padStart(2, '0')}-${String(hasilArray[i].tanggal_ba).padStart(2, '0')}`
      }

      this.dialogEpjlp = true
      this.dataEpjlp = hasilArray
      
      
      console.log('pjlp', this.dataEpjlp);
      console.log('pickPeriode', this.pickPeriode)
    },
    async urlToFile(url, filename) {
      const response = await fetch(url);
      const blob = await response.blob();
      return new File([blob], filename, { type: blob.type });
    },
    // async kirimPjlp() {
    //   let total = this.dataEpjlp.length;
    //   let sukses = 0;
    //   let gagal = 0;

    //   const requests = this.dataEpjlp.map(async (item, i) => {
    //     try {
    //       const form = new FormData();

    //       // ===== TEXT =====
    //       form.append('user_id', this.pickUser.idpjlp);
    //       form.append('tanggal', item.tanggalGiat);
    //       form.append('jam_mulai', '07:30');
    //       form.append('jam_selesai', '16:00');
    //       form.append('kategori', item.jenisgiat);
    //       form.append('uraian', item.uraianTugas);
    //       form.append('lokasi', item.ukpd);
    //       form.append('nama_unit', item.opd);

    //       // ===== LAMPIRAN DARI LINK FOTO =====
    //       if (item.image_giat_a) {
    //         const filename = `foto_${i + 1}.jpg`;
    //         const file = await this.urlToFile('http://10.15.130.33:40/file/data/'+item.image_giat_a, filename);
    //         form.append('lampiran', file);
    //       }

    //       await this.$axios.post('/send_pjlp', form, {
    //         headers: {
    //           'Content-Type': 'multipart/form-data'
    //         },
    //         timeout: 20000
    //       });

    //       sukses++;
    //       console.log(`✅ [${i + 1}/${total}] Berhasil`);

    //     } catch (error) {
    //       gagal++;
    //       console.error(
    //         `❌ [${i + 1}/${total}] Gagal`,
    //         error.response?.data || error.message
    //       );
    //     }
    //   });

    //   await Promise.all(requests);

    //   // ===== ALERT =====
    //   if (sukses === total) {
    //     this.setAlert({
    //       status: true,
    //       color: 'success',
    //       text: `SEMUA DATA BERHASIL TERKIRIM (${sukses}/${total})`
    //     });
    //   } else {
    //     this.setAlert({
    //       status: true,
    //       color: 'warning',
    //       text: `HANYA ${sukses} DARI ${total} DATA YANG BERHASIL TERKIRIM`
    //     });
    //   }

    //   this.dialogEpjlp = false;
    //   this.dataEpjlp = null;
    //   this.pickUser = null;
    // },
    async downloadLaporan(){
      console.log('item laporan', this.pickPeriode);
      const tahun = this.pickPeriode.tahun
      let survey = 0
      let troubleshooting = 0
      let instalasi = 0
      let penataan = 0
      let konfigurasi = 0
      let pemeriksaan = 0
      let multimedia = 0

      this.dataLaporan.sort((a, b) => Number(a.no) - Number(b.no));

      for (let i = 0; i < this.dataLaporan.length; i++) {
        if (this.dataLaporan[i].jenis.includes("Pemeliharaan/Survey")) {
          survey += 1
        }
        if (this.dataLaporan[i].jenis.includes("Troubleshooting")) {
          troubleshooting += 1
        }
        if (this.dataLaporan[i].jenis.includes("Instalasi")) {
          instalasi += 1
        }
        if (this.dataLaporan[i].jenis.includes("Penataan")) {
          penataan += 1
        }
        if (this.dataLaporan[i].jenis.includes("Konfigurasi")) {
          konfigurasi += 1
        }
        if (this.dataLaporan[i].jenis.includes("Pemeriksaan Perangkat")) {
          pemeriksaan += 1
        }
        if (this.dataLaporan[i].jenis.includes("Multimedia")) {
          multimedia += 1
        }
      }


      const uniqueOpdUkpd = Array.from(
        new Map(
          this.dataLaporan.map(item => [
            `${item.opd}||${item.ukpd}`, // key unik
            { opd: item.opd, ukpd: item.ukpd }
          ])
        ).values()
      );

      for (let i = 0; i < uniqueOpdUkpd.length; i++) {
        uniqueOpdUkpd[i].nu = i+1
      }


      

      let dataLaporan = JSON.parse(JSON.stringify(this.dataLaporan))
      dataLaporan.sort((a, b) => Number(a.no) - Number(b.no));
      for (let i = 0; i < dataLaporan.length; i++) {
          dataLaporan[i].fotolap = new URL(dataLaporan[i].image_giat_a,this.urlimage).href
          dataLaporan[i].no_ba = this.formatNomorBA(dataLaporan[i].no)+'/ID/2025'
          dataLaporan[i].tgl_ba = `${dataLaporan[i].tanggal_ba}-${this.pickPeriode.bulan_text.substring(0, 3)}-${this.pickPeriode.tahun.slice(-2)}`
          dataLaporan[i].hari = this.getNamaHari(`${dataLaporan[i].tanggal_ba}-${this.pickPeriode.bulan}-${this.pickPeriode.tahun}`)
          dataLaporan[i].keterangan_ba = `Sudah di TL ${dataLaporan[i].lokasi === 'null' ? '' : '; '+dataLaporan[i].lokasi}`
          dataLaporan[i].no_urut = i+1
      }

      const dataAtas = dataLaporan.slice(0, 3);
      const sisaData = dataLaporan.slice(3);
      const sheetsLaporanAtas = this.chunkArray(dataAtas, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });
      const sheetsLaporanBawah = this.chunkArray(sisaData, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });
      const sheetsLaporan = [...sheetsLaporanAtas,...sheetsLaporanBawah]
      // sheetsLaporan.push(sheetsLaporanAtas)
      // sheetsLaporan.push(sheetsLaporanBawah)
      
      
      let bulan_up = `${this.pickPeriode.bulan_text.toUpperCase()} ${this.pickPeriode.tahun}`
      let bulan = `${this.pickPeriode.bulan_text} ${this.pickPeriode.tahun}`

      
      
      console.log("bulan",bulan);
      console.log("tahun",tahun);
      console.log("survey",survey);
      console.log("troubleshooting",troubleshooting);
      console.log("instalasi",instalasi);
      console.log("penataan",penataan);
      console.log("konfigurasi",konfigurasi);
      console.log("pemeriksaan",pemeriksaan);
      console.log("multimedia",multimedia);
      console.log("uniqueOpdUkpd",uniqueOpdUkpd);
      console.log('dataLaporan', dataLaporan);
      
      
      

      
      

      

      async function urlToBuffer(url) {
        const res = await fetch(url);
        const arrayBuffer = await res.arrayBuffer();
        return arrayBuffer; // ArrayBuffer langsung dipakai
      }

      var templateUrl = "/template/temp_laporan.docx";

      
      const res = await fetch(templateUrl);
      const templateArrayBuffer = await res.arrayBuffer();

      const zip = new PizZip(templateArrayBuffer);
      // const imageOpts = {
      //   async getImage(tagValue) {
      //     const res = await fetch(tagValue);
      //     return await res.arrayBuffer(); // ini tetap
      //   },

      //   async getSize(imgBuffer, tagValue) {
      //     return new Promise((resolve) => {
      //       const img = new Image();
      //       img.onload = function () {
      //         const maxWidth = 100; // lebar di Word (px kira-kira)
      //         const ratio = img.height / img.width;
      //         const height = maxWidth * ratio;
      //         resolve([maxWidth, height]);
      //       };
      //       img.src = tagValue; // PENTING: pakai URL, bukan buffer
      //     });
      //   }
      // };
      const imageOpts = {
        async getImage(tagValue) {
          const res = await fetch(tagValue);
          return await res.arrayBuffer();
        },

        async getSize(imgBuffer, tagValue) {
          return new Promise((resolve) => {
            const img = new Image();
            img.onload = function () {
              const isPortrait = img.height > img.width;

              const maxWidth = isPortrait ? 90 : 130;

              const ratio = img.height / img.width;
              const height = maxWidth * ratio;

              resolve([maxWidth, height]);
            };

            img.src = tagValue;
          });
        }
      };

      const imageModule = new ImageModule(imageOpts);

      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        modules: [imageModule],
      });

// console.log("survey",survey);
//       console.log("troubleshooting",troubleshooting);
//       console.log("instalasi",instalasi);
//       console.log("penataan",penataan);
//       console.log("konfigurasi",konfigurasi);
//       console.log("pemeriksaan",pemeriksaan);
//       console.log("multimedia",multimedia);
//       console.log("uniqueOpdUkpd",uniqueOpdUkpd);
      try {
        await doc.renderAsync({
          // laporan: dataLaporanLoop
          bulan_up:bulan_up,
          bulan:bulan,
          survey:survey,
          troubleshooting:troubleshooting,
          instalasi:instalasi,
          penataan:penataan,
          konfigurasi:konfigurasi,
          pemeriksaan:pemeriksaan,
          multimedia:multimedia,
          uq:uniqueOpdUkpd,
          dl:dataLaporan,
          // nama:this.dataUserLogin.nama,
          // nip:this.dataUserLogin.nip,
          // periodetanggal:periodetanggal,
          // no_laporan: this.noLaporan,
          // noTugas:this.noTugas,
          // tglTugas:moment(this.tglTugas).format('D MMMM YYYY'),
          // sheetsLaporan: sheetsLaporan,
          // tglttd:tglttd,
          // sampaitanggal:sampaitanggal
        });
      } catch (err) {
        console.error("Render Error:", err);
        return;
      }

      const outBuffer = doc.getZip().generate({ type: "arraybuffer" });
      const blob = new Blob([outBuffer], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
      saveAs(blob, `laporan seksi id ${bulan} .docx`);

      console.log("Sukses membuat output.docx");

      
      
      
      
      
    },  
    async kirimPjlp(){
      console.log('userr', this.pickUser);

      const jsonepjlp = []

      for (let i = 0; i < this.dataEpjlp.length; i++) {
        jsonepjlp.push({
          "user_id": this.dataUserLogin.idpjlp,
          "tanggal": this.dataEpjlp[i].tanggalGiat,
          "jam_mulai": "07:30",
          "jam_selesai": "16:00",
          "kategori": this.dataEpjlp[i].jenisgiat,
          "uraian": this.dataEpjlp[i].uraianTugas,
          "lokasi": this.dataEpjlp[i].ukpd,
          "nama_unit": this.dataEpjlp[i].opd,
          "image_giat_a": this.dataEpjlp[i].image_giat_a,
        })
      }

      console.log('jsonepjlp',jsonepjlp);
      
      
      let total = jsonepjlp.length;
      let sukses = 0;
      let gagal = 0;

      const requests = jsonepjlp.map((item, i) => {
        return this.$axios.post(
          '/send_pjlp',
          item,
          {
            headers: {
              'Content-Type': 'application/json'
            },
            timeout: 10000
          }
        )
        .then((response) => {
          sukses++;
          console.log(`✅ [${i + 1}/${total}] Berhasil`, response.data);
        })
        .catch((error) => {
          gagal++;
          console.error(
            `❌ [${i + 1}/${total}] Gagal`,
            error.response?.data || error.message
          );
        });
      });

      Promise.all(requests).then(() => {
        console.log('==========================');

        if (sukses === total) {
          this.setAlert({
            status: true,
            color: 'success',
            text: `SEMUA DATA BERHASIL TERKIRIM (${sukses}/${total})`,
          });

          console.log(`🎉 SEMUA DATA BERHASIL TERKIRIM (${sukses}/${total})`);
        } else {
          this.setAlert({
            status: true,
            color: 'warning',
            text: `HANYA ${sukses} DARI ${total} DATA YANG BERHASIL TERKIRIM`,
          });

          console.log(`⚠️ HANYA ${sukses} DARI ${total} DATA YANG BERHASIL TERKIRIM`);
        }
        this.loadingInput = false
        this.dialogEpjlp = false
        this.dataEpjlp = null
        this.pickUser = null
      });

    },
    async generateExcel2(item){
      const data = []
      let survey = 0
      let troubleshooting = 0
      let instalasi = 0
      let penataan = 0
      let konfigurasi = 0
      let pemeriksaan = 0
      let multimedia = 0

      this.dataLaporan.sort((a, b) => Number(a.no) - Number(b.no));

      for (let i = 0; i < this.dataLaporan.length; i++) {
        if (this.dataLaporan[i].jenis.includes("Pemeliharaan/Survey")) {
          survey += 1
        }
        if (this.dataLaporan[i].jenis.includes("Troubleshooting")) {
          troubleshooting += 1
        }
        if (this.dataLaporan[i].jenis.includes("Instalasi")) {
          instalasi += 1
        }
        if (this.dataLaporan[i].jenis.includes("Penataan")) {
          penataan += 1
        }
        if (this.dataLaporan[i].jenis.includes("Konfigurasi")) {
          konfigurasi += 1
        }
        if (this.dataLaporan[i].jenis.includes("Pemeriksaan Perangkat")) {
          pemeriksaan += 1
        }
        if (this.dataLaporan[i].jenis.includes("Multimedia")) {
          multimedia += 1
        }
        this.dataLaporan[i].tanggal = `${this.dataLaporan[i].tanggal_ba}-${item.bulan_text.substring(0, 3)}-${item.tahun.slice(-2)}` //"1-Sep-25",
        this.dataLaporan[i].nomor_ba = this.formatNomorBA(this.dataLaporan[i].no)+'/ID/2025'// "0417/ID/2025",
        this.dataLaporan[i].format_asn = `Melakukan ${this.dataLaporan[i].jenis} - ${this.dataLaporan[i].keterangan} di ${this.dataLaporan[i].ukpd}`
        // {{ 'Melakukan ' + item.jenis + ' - ' + item.keterangan + ' di ' + item.ukpd }}
      }

      const summary = {
        "Pemeliharaan/Survey": survey,
        Troubleshooting: troubleshooting,
        Instalasi: instalasi,
        Penataan: penataan,
        Konfigurasi: konfigurasi,
        "Pemeriksaan Perangkat": pemeriksaan,
        Multimedia: multimedia
      };

      console.log('sumary', summary);
      console.log('this.dataLaporan', this.dataLaporan);

       exportBA(this.dataLaporan,summary,item.bulan_text,item.tahun);
      
      
      // dataJenis:['Pemeliharaan/Survey','Troubleshooting','Instalasi','Penataan','Konfigurasi','Pemeriksaan Perangkat','Multimedia']
    },
    async generateExcel(item){
      const data = []
      let troubleshooting = 0
      let survey = 0
      let multimedia = 0
      let instalasi = 0

      this.dataLaporan.sort((a, b) => Number(a.no) - Number(b.no));

      for (let i = 0; i < this.dataLaporan.length; i++) {
        if (this.dataLaporan[i].jenis === 'Multimedia') {
          multimedia += 1
        }else if (this.dataLaporan[i].jenis === 'Survey atau Monitoring') {
          survey += 1
        }else if (this.dataLaporan[i].jenis === 'Instalasi') {
          instalasi += 1
        }else if (this.dataLaporan[i].jenis === 'Troubleshooting') {
          troubleshooting += 1
        }
        data.push({
          tanggal: `${this.dataLaporan[i].tanggal_ba}-${item.bulan_text.substring(0, 3)}-${item.tahun.slice(-2)}`, //"1-Sep-25",
          nomor_ba: this.formatNomorBA(this.dataLaporan[i].no)+'/ID/2025',// "0417/ID/2025",
          skpd: this.dataLaporan[i].skpd === 'null' ? '' : this.dataLaporan[i].skpd,
          jenis: this.dataLaporan[i].jenis === 'null' ? '' : this.dataLaporan[i].jenis,
          permasalahan: this.dataLaporan[i].keterangan === 'null' ? '' : this.dataLaporan[i].keterangan,
          tindak_lanjut: `Sudah di TL ${this.dataLaporan[i].lokasi === 'null' ? '' : '; '+this.dataLaporan[i].lokasi}`,
          pic: "",
          kontak: "",
        })
      }
      const summary = {
        Troubleshooting: troubleshooting,
        Multimedia: multimedia,
        "Survey atau Monitoring": survey,
        Instalasi: instalasi,
      };
      

      exportBA(data,summary);
    },
    chunkArray(arr, chunkSize) {
      const result = [];
      for (let i = 0; i < arr.length; i += chunkSize) {
        result.push(arr.slice(i, i + chunkSize));
      }
      return result;
    },
    getHttpData(url, callback) {
      https
        .request(url, function (response) {
          if (response.statusCode !== 200) {
            return callback(
              new Error(
                `Request to ${url} failed, status code: ${response.statusCode}`
              )
            );
          }

          const data = new Stream();
          response.on("data", function (chunk) {
            data.push(chunk);
          });
          response.on("end", function () {
            callback(null, data.read());
          });
          response.on("error", function (e) {
            callback(e);
          });
        })
        .end();
    },
    async urlToBuffer(url) {
      const res = await fetch(url);
      const arrayBuffer = await res.arrayBuffer();
      return Buffer.from(arrayBuffer);
    },
    getNamaHari(tanggalStr) {
      // Pisahkan string menjadi [dd, mm, yyyy]
      const [dd, mm, yyyy] = tanggalStr.split("-").map(Number);

      // Buat objek Date (bulan dimulai dari 0)
      const tanggal = new Date(yyyy, mm - 1, dd);

      // Array nama hari
      const namaHari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

      // Ambil nama hari
      return namaHari[tanggal.getDay()];
    },
    getTanggalAkhir(bulan, tahun) {
      // bulan 1-12 → dikurangi 1 karena Date bulan mulai dari 0
      const tanggalTerakhir = new Date(tahun, bulan, 0);
      return tanggalTerakhir.getDate(); // Ambil tanggal (1-31)
    },
    async generateWord2(item){
      let dataLaporan = JSON.parse(JSON.stringify(this.dataLaporan))
      dataLaporan.sort((a, b) => Number(a.no) - Number(b.no));
      for (let i = 0; i < dataLaporan.length; i++) {
          dataLaporan[i].fotolap = new URL(dataLaporan[i].image_giat_a,this.urlimage).href
          dataLaporan[i].no_ba = this.formatNomorBA(dataLaporan[i].no)+'/ID/2025'
          dataLaporan[i].tgl_ba = `${dataLaporan[i].tanggal_ba}-${this.pickPeriode.bulan_text.substring(0, 3)}-${this.pickPeriode.tahun.slice(-2)}`
          dataLaporan[i].hari = this.getNamaHari(`${dataLaporan[i].tanggal_ba}-${this.pickPeriode.bulan}-${this.pickPeriode.tahun}`)
          dataLaporan[i].keterangan_ba = `Sudah di TL ${dataLaporan[i].lokasi === 'null' ? '' : '; '+dataLaporan[i].lokasi}`
          dataLaporan[i].no_urut = i+1
      }

      const dataAtas = dataLaporan.slice(0, 3);
      const sisaData = dataLaporan.slice(3);
      const sheetsLaporanAtas = this.chunkArray(dataAtas, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });
      const sheetsLaporanBawah = this.chunkArray(sisaData, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });
      const sheetsLaporan = [...sheetsLaporanAtas,...sheetsLaporanBawah]
      // sheetsLaporan.push(sheetsLaporanAtas)
      // sheetsLaporan.push(sheetsLaporanBawah)
      
      
      let bulan = `${this.pickPeriode.bulan_text.toUpperCase()} ${this.pickPeriode.tahun}`
      let sampaitanggal = this.getTanggalAkhir(this.pickPeriode.bulan,this.pickPeriode.tahun)
      let periodetanggal = `1 - ${sampaitanggal} ${this.pickPeriode.bulan_text} ${this.pickPeriode.tahun}`
      let tglttd = `${sampaitanggal} ${this.pickPeriode.bulan_text} ${this.pickPeriode.tahun}`

      console.log('dataLaporan',dataLaporan);
      console.log('pickPeriode',this.pickPeriode);
      console.log('laporan data atas', sheetsLaporanAtas);
      console.log('laporan data bawah', sheetsLaporanBawah);
      console.log('laporan data all', sheetsLaporan);
      
      
      console.log('bulan',bulan);
      console.log('nama', this.dataUserLogin.nama);
      console.log('nama', this.dataUserLogin.nip);
      
      console.log('periodetanggal',periodetanggal);
      console.log('tglttd',tglttd);
      console.log('no laporan', this.noLaporan);
      console.log('surat tugas', this.noTugas);
      console.log('tgl tugas', moment(this.tglTugas).format('D MMMM YYYY'));
      
      

      
      

      

      async function urlToBuffer(url) {
        const res = await fetch(url);
        const arrayBuffer = await res.arrayBuffer();
        return arrayBuffer; // ArrayBuffer langsung dipakai
      }

      if (this.dataUserLogin.laporan === 1) {
        var templateUrl = "/template/temp_pjlp.docx"; // letakkan di static/
      }else if (this.dataUserLogin.laporan === 2) {
        var templateUrl = "/template/temp_pw2.docx"; // letakkan di static/
      }else if (this.dataUserLogin.laporan === 3) {
        var templateUrl = "/template/temp_pw3.docx"; // letakkan di static/
      }
      
      const res = await fetch(templateUrl);
      const templateArrayBuffer = await res.arrayBuffer();

      const zip = new PizZip(templateArrayBuffer);
      // const imageOpts = {
      //   async getImage(tagValue) {
      //     const res = await fetch(tagValue);
      //     return await res.arrayBuffer(); // ini tetap
      //   },

      //   async getSize(imgBuffer, tagValue) {
      //     return new Promise((resolve) => {
      //       const img = new Image();
      //       img.onload = function () {
      //         const maxWidth = 100; // lebar di Word (px kira-kira)
      //         const ratio = img.height / img.width;
      //         const height = maxWidth * ratio;
      //         resolve([maxWidth, height]);
      //       };
      //       img.src = tagValue; // PENTING: pakai URL, bukan buffer
      //     });
      //   }
      // };
      const imageOpts = {
        async getImage(tagValue) {
          const res = await fetch(tagValue);
          return await res.arrayBuffer();
        },

        async getSize(imgBuffer, tagValue) {
          return new Promise((resolve) => {
            const img = new Image();
            img.onload = function () {
              const isPortrait = img.height > img.width;

              const maxWidth = isPortrait ? 90 : 130;

              const ratio = img.height / img.width;
              const height = maxWidth * ratio;

              resolve([maxWidth, height]);
            };

            img.src = tagValue;
          });
        }
      };

      const imageModule = new ImageModule(imageOpts);

      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        modules: [imageModule],
      });


      try {
        await doc.renderAsync({
          // laporan: dataLaporanLoop
          bulan:bulan,
          nama:this.dataUserLogin.nama,
          nip:this.dataUserLogin.nip,
          periodetanggal:periodetanggal,
          no_laporan: this.noLaporan,
          noTugas:this.noTugas,
          tglTugas:moment(this.tglTugas).format('D MMMM YYYY'),
          sheetsLaporan: sheetsLaporan,
          tglttd:tglttd,
          sampaitanggal:sampaitanggal
        });
      } catch (err) {
        console.error("Render Error:", err);
        return;
      }

      const outBuffer = doc.getZip().generate({ type: "arraybuffer" });
      const blob = new Blob([outBuffer], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
      saveAs(blob, `laporan ${this.dataUserLogin.nama} ${bulan} .docx`);

      console.log("Sukses membuat output.docx");

      this.dialogDownloadWOrd = false
      this.noLaporan = ''
      this.noTugas = ''
      this.tglTugas = null
      this.pickUser = null
    },
    async generateWord(item){
      let dataLaporan = JSON.parse(JSON.stringify(this.dataLaporan))
      dataLaporan.sort((a, b) => Number(a.no) - Number(b.no));
      let instalasi = []
      let troubleshooting = []
      let multimedia = []
      let survey = []
      for (let i = 0; i < dataLaporan.length; i++) {
          dataLaporan[i].fotolap = new URL(dataLaporan[i].image_giat_a,this.urlimage).href
          dataLaporan[i].no_ba = this.formatNomorBA(dataLaporan[i].no)+'/ID/2025'
          dataLaporan[i].tgl_ba = `${dataLaporan[i].tanggal_ba}-${this.pickPeriode.bulan_text.substring(0, 3)}-${this.pickPeriode.tahun.slice(-2)}`
          dataLaporan[i].hari = this.getNamaHari(`${dataLaporan[i].tanggal_ba}-${this.pickPeriode.bulan}-${this.pickPeriode.tahun}`)
          dataLaporan[i].keterangan_ba = `Sudah di TL ${dataLaporan[i].lokasi === 'null' ? '' : '; '+dataLaporan[i].lokasi}`
          if (dataLaporan[i].jenis === "Troubleshooting") {
            troubleshooting.push(dataLaporan[i])
          }else if (dataLaporan[i].jenis === "Survey atau Monitoring") {
            survey.push(dataLaporan[i])
          }else if (dataLaporan[i].jenis === "Multimedia") {
            multimedia.push(dataLaporan[i])
          }else if (dataLaporan[i].jenis === "Instalasi") {
            instalasi.push(dataLaporan[i])
          }
      }

      for (let i = 0; i < instalasi.length; i++) {
        instalasi[i].no_urut = i+1
      }
      for (let i = 0; i < multimedia.length; i++) {
        multimedia[i].no_urut = i+1
      }
      for (let i = 0; i < survey.length; i++) {
        survey[i].no_urut = i+1
      }
      for (let i = 0; i < troubleshooting.length; i++) {
        troubleshooting[i].no_urut = i+1
      }

      const sheetsTroubleshooting = this.chunkArray(troubleshooting, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });
      const sheetsInstalasi = this.chunkArray(instalasi, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });
      const sheetsMultimedia = this.chunkArray(multimedia, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });
      const sheetsSurvey = this.chunkArray(survey, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });
      

      let dataTroubleshooting = troubleshooting.length > 0 ? true : false
      let dataInstalasi = instalasi.length > 0 ? true : false
      let dataSurvey = survey.length > 0 ? true : false
      let dataMultimedia = multimedia.length > 0 ? true : false
      
      let bulan = `${this.pickPeriode.bulan_text.toUpperCase()} ${this.pickPeriode.tahun}`
      let sampaitanggal = this.getTanggalAkhir(this.pickPeriode.bulan,this.pickPeriode.tahun)
      let periodetanggal = `1 - ${sampaitanggal} ${this.pickPeriode.bulan_text} ${this.pickPeriode.tahun}`
      let tglttd = `${sampaitanggal} ${this.pickPeriode.bulan_text} ${this.pickPeriode.tahun}`

      console.log('dataLaporan',dataLaporan);
      console.log('pickPeriode',this.pickPeriode);
      
      console.log('jumlah troubleshooting',dataTroubleshooting);
      console.log('troubleshooting',sheetsTroubleshooting);

      console.log('jumlah survey',dataSurvey);
      console.log('survey',sheetsSurvey);
      
      console.log('jumlah multimedia',dataMultimedia);
      console.log('multimedia',sheetsMultimedia);
      
      console.log('jumlah instalasi',dataInstalasi);
      console.log('instalasi',sheetsInstalasi);

      console.log('bulan',bulan);
      console.log('periodetanggal',periodetanggal);
      console.log('tglttd',tglttd);

      
      

      

      async function urlToBuffer(url) {
        const res = await fetch(url);
        const arrayBuffer = await res.arrayBuffer();
        return arrayBuffer; // ArrayBuffer langsung dipakai
      }

      const templateUrl = "/template/temp_fix.docx"; // letakkan di static/
      const res = await fetch(templateUrl);
      const templateArrayBuffer = await res.arrayBuffer();

      const zip = new PizZip(templateArrayBuffer);

      const imageOpts = {
        getImage: async (tagValue) => {
          return await urlToBuffer(tagValue);
        },
        getSize: () => [100, 100], // ukuran gambar
      };

      const imageModule = new ImageModule(imageOpts);

      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        modules: [imageModule],
      });

      const dataLaporanLoop = [
        { nama: "Hendy", foto: "https://i.ibb.co/KcPqQk26/active.png" },
        { nama: "Budi", foto: "https://i.ibb.co/KcPqQk26/active.png" },
        { nama: "Siti", foto: "https://i.ibb.co/KcPqQk26/active.png" },
      ];

      try {
        await doc.renderAsync({
          nama: "Hendy",
          foto: "https://i.ibb.co/KcPqQk26/active.png",
          // laporan: dataLaporanLoop
          dataMultimedia: dataMultimedia,
          sheetsMultimedia: sheetsMultimedia,
          dataSurvey: dataSurvey,
          sheetsSurvey: sheetsSurvey,
          dataTroubleshooting: dataTroubleshooting,
          sheetsTroubleshooting: sheetsTroubleshooting,
          dataInstalasi: dataInstalasi,
          sheetsInstalasi: sheetsInstalasi,
          bulan:bulan,
          periodetanggal:periodetanggal,
          tglttd:tglttd,
          no_laporan: this.noLaporan,
          sampaitanggal:sampaitanggal
        });
      } catch (err) {
        console.error("Render Error:", err);
        return;
      }

      const outBuffer = doc.getZip().generate({ type: "arraybuffer" });
      const blob = new Blob([outBuffer], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
      saveAs(blob, `laporan ${bulan} .docx`);

      console.log("Sukses membuat output.docx");

      this.dialogDownloadWOrd = false
      this.noLaporan = ''
    },
    async getDataLaporanWord(){
      console.log('item',item);

      // ambil file template dari folder static sebagai ArrayBuffer
      const template = await fetch("/template/temp.docx");
      const arrayBuffer = await template.arrayBuffer();

      const ImageModule = (await import("docxtemplater-image-module-free")).default;

      //  const imgOpts = {
      //   centered: false,
      //   fileType: "docx",

      //   // tagValue berupa string URL, karena kita setData: fotolap: "https://..."
      //   getImage: async (tagValue) => {
      //     if (!tagValue) {
      //       const noimg = await fetch("/images/noimage.png");
      //       return noimg.arrayBuffer();
      //     }
      //     const res = await fetch(tagValue);
      //     return res.arrayBuffer();
      //   },

      //   // ukuran gambar
      //   getSize: () => {
      //     return [160, 120];
      //   }
      // };
       const imageModule = new ImageModule({
          centered: false,
          fileType: "docx",
          getImage: async (tagValue) => {
            // ambil gambar dari URL
            const res = await fetch(tagValue);
            if (!res.ok) throw new Error(`Failed to fetch image: ${tagValue}`);
            return res.arrayBuffer();
          },
          getSize: () => [50, 50], // ukuran gambar
        });

      // const imageOpts = {
      //   centered: false,
      //   fileType: "docx",

      //   // Ambil gambar dari URL
      //   getImage: async function (tagValue) {
      //     return new Promise(function (resolve, reject) {
      //       getHttpData(tagValue, function (err, data) {
      //         if (err) {
      //           return reject(err);
      //         }
      //         resolve(data);
      //       });
      //     });
      //   },

      //   // Ukuran gambar
      //   getSize() {
      //     return [150, 150];
      //   },
      // };

      const zip = new PizZip(arrayBuffer);
      // const imageModule = new ImageModule(opts);

      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        modules: [imageModule],
      });

      
      let dataLaporan = JSON.parse(JSON.stringify(this.dataLaporan))
      dataLaporan.sort((a, b) => Number(a.no) - Number(b.no));
      for (let i = 0; i < dataLaporan.length; i++) {
        dataLaporan[i].no_urut = i+1
        dataLaporan[i].tesimg = 'https://picsum.photos/300'
        dataLaporan[i].fotolap = new URL(
          dataLaporan[i].image_giat_a,
          this.urlimage
        ).href;
        // dataLaporan[i].fotolap = this.urlimage+dataLaporan[i].image_giat_a
        // dataLaporan[i]
      }
      console.log('dataLaporan',dataLaporan);
      
      const sheets = this.chunkArray(dataLaporan, 4).map((group, idx) => {
        // isi nomor otomatis per sheet
        const rows = group.map((item, i) => ({
          ...item
        }));

        return { rows };
      });

      console.log('sheets',sheets);
      
      doc.setData({
        nama: "Hendy Triatmoko",
        sheets: sheets
      })
      

      try {
        doc.render();
      } catch (error) {
        console.log("ERROR:", error);
        return;
      }

      const out = doc.getZip().generate({
        type: "blob",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

      saveAs(out, "laporan.docx");
    },
    async getDataLaporan(item,file){
      await this.$axios
        .get('/periode_detailv2', {
          params: {
            id_periode: item.id,
          },
        })
        .then((response) => {
          let { data } = response
          // this.iklan = data

          this.dataLaporan = data.result
          console.log('dataLaporan', this.dataLaporan);
          // console.log('ss',item);
          
          if (file === 'excel') {
            this.generateExcel2(item)            
          }else if(file === 'word'){
            // console.log('picuserr', this.pickUser);
            
            this.generateWord2(item)
          }else{
            this.downloadLaporan()
          }
          
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
        })
    },
    goToEdit(data){
      this.isEdit = {
        edit:true,
        data: JSON.parse(JSON.stringify(data))
      }
      this.isEdit.data.jenis = this.isEdit.data.jenis.split(';')
      console.log('is edit',this.isEdit);
    },
    closeEdit(){
      this.isEdit = {
        edit:false,
        data:''
      }
    },
    async postEditGiat(){
      let formData = new FormData()

          formData.set('id_giat', this.isEdit.data.id_giat)
          formData.set('ukpd', this.isEdit.data.ukpd)
          formData.set('opd', this.isEdit.data.opd)
          formData.set('jenis', this.isEdit.data.jenis.join(';'))
          formData.set('keterangan', this.isEdit.data.keterangan)

          await this.$axios
            .post('/edit_detailv2', formData, {
              // headers: { Authorization: 'Bearer ' + this.user.token },
            })
            .then((response) => {
              let { data } = response
              console.log(data);
              this.setAlert({
                  status: true,
                  color: 'success',
                  text: 'Edit Data Berhasil',
                })
              this.getDetail(this.pickPeriode)
              this.closeEdit()
            })
            .catch((error) => {
              let responses = error.response.data
              console.log(responses.api_message)
              this.setAlert({
                  status: true,
                  color: 'error',
                  text: responses.message,
                })
            })
    },
    formatDate(date) {
      return moment.utc(date).format('DD MMM YYYY, HH:mm')
    },
    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    },
    async prosesEkstraksi(item) {
      // simulasi proses yang butuh 3–12 detik
      const waktu = Math.floor(Math.random() * 9000) + 3000;
      console.log(`Proses ${item} (${waktu / 1000}s)...`);
      await new Promise(resolve => setTimeout(resolve, waktu));
    },
    async goToEkstraksi2() {
      let jumlahba = 0
      let banow = 0
      for (let i = 0; i < this.listFolder.length; i++) {
        jumlahba += this.listFolder[i].children.length
      }
      for (let i = 0; i < this.listFolder.length; i++) {
        console.log(`tanggal ke :`+this.listFolder[i].name);
        for (let j = 0; j < this.listFolder[i].children.length; j++) {
          const start = Date.now();
          console.log(`Iterasi ke-${j + 1}, folder:`, this.listFolder[i].children[j]);

          for (let k = 0; k < this.listFolder[i].children[j].children.length; k++) {
            if (this.listFolder[i].children[j].children[k].name === 'ba.png' || this.listFolder[i].children[j].children[k].name === 'ba.jpeg' || this.listFolder[i].children[j].children[k].name === 'ba.jpg') {
              console.log(this.listFolder[i].children[j].children[k].name);
              banow += 1
              console.log('masuk scan');
              
              await this.getEkstraksi(this.listFolder[i].children[j].children[k].base64)
              this.listFolder[i].children[j].scan = this.hasilScan
            }
          }
          // Hitung waktu proses yang sudah berlalu
          const elapsed = Date.now() - start;
          const remaining = Math.max(0, 15000 - elapsed); // 15 detik total per iterasi

          console.log(`Waktu proses: ${elapsed / 1000}s, delay: ${remaining / 1000}s`);

          // Delay jika perlu agar total jadi 10 detik
          if (remaining > 0) {
            await new Promise(resolve => setTimeout(resolve, remaining));
          }

          this.loaderScan = Math.ceil((banow/jumlahba)*100)
        }
      }
      console.log("Semua iterasi selesai ✅");
      this.prosesScan= 'selesai'

      console.log('ini periode',this.pickPeriode);
      

      console.log(this.listFolder);
      this.submitTodDb2()
    },
    async getScan(){
      await this.$axios
        .get('/scan', {
        })
        .then((response) => {
          let { data } = response
          this.listFolder = data.content

          console.log('data',this.listFolder);
          // this.goToEkstraksi(folder) 
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
        })
    },
    async getEkstraksi(base){
      console.log('masuk sini');
      
      const body = {
        "contents": [
          {
            "parts": [
              {
                "inlineData": {
                  "mimeType": "image/png",
                 "data": base
                }
              },
              {
                "text": `Ekstrak semua data dari kotak formulir ini dengan format JSON berikut: 
                        {ukpd: ?, opd: ?, jenis: ?, keterangan: ?}. 
                        Pastikan Jenis Pekerjaan hanya mencakup opsi yang tertandai dalam kotak dan tidak ada data yang array 
                        dan data jenis pekerjaan adalah list berikut
                        (Pemeliharaan/Survey, Troubleshooting, Instalasi, Penataan, Konfigurasi, Pemeriksaan Perangkat, Multimedia)
                        jika jenis pekerjaan yang tertandai lebih dari satu maka dipisahkan dengan titik koma tanpa spasi per itemnya,
                        untuk data ukpd dan opd mengikuti aturan data berikut
                        ${JSON.stringify(this.listOpdUkpd)}
                        semua dalam bentuk key value dari 4 data diatas.`
              }
            ]
          }
        ]
      };
      await this.$axios
      .post('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=AIzaSyAiu5-3xOEKsBicQqjULFR0IbyRCkR2DI8', body, {
          // headers: { Authorization: this.DataToken }
      })
      .then((response) => {
          let {data} = response
          let respon = data.candidates[0].content.parts[0].text
          respon = respon.replace(/```json|```/g, "").trim()
          console.log('hasil scan',respon)

          this.hasilScan = JSON.parse(respon);
          console.log('hasil scan',this.hasilScan)
          // return hasil;
      })
      .catch((error) => {
          let responses = error.response.data
          this.setAlert({
          status: true,
          color: 'error',
          text: responses.api_message,
          })
      })
    },
    async getPeriode(){
      await this.$axios
        .get('/periode', {
        })
        .then((response) => {
          let { data } = response
          this.listPeriode = data.result

          console.log('ini bulan',this.listPeriode);
          

          for (let i = 0; i < this.listPeriode.length; i++) {
            if (this.listPeriode[i].bulan === '1') {
              this.listPeriode[i].bulan_text='Januari'
            }else if (this.listPeriode[i].bulan === '2') {
              this.listPeriode[i].bulan_text='Februari'
            }else if (this.listPeriode[i].bulan === '3') {
              this.listPeriode[i].bulan_text='Maret'
            }else if (this.listPeriode[i].bulan === '4') {
              this.listPeriode[i].bulan_text='April'
            }else if (this.listPeriode[i].bulan === '5') {
              this.listPeriode[i].bulan_text='Mei'
            }else if (this.listPeriode[i].bulan === '6') {
              this.listPeriode[i].bulan_text='Juni'
            }else if (this.listPeriode[i].bulan === '7') {
              this.listPeriode[i].bulan_text='Juli'
            }else if (this.listPeriode[i].bulan === '8') {
              this.listPeriode[i].bulan_text='Agustus'
            }else if (this.listPeriode[i].bulan === '9') {
              this.listPeriode[i].bulan_text='September'
            }else if (this.listPeriode[i].bulan === '10') {
              this.listPeriode[i].bulan_text='Oktober'
            }else if (this.listPeriode[i].bulan === '11') {
              this.listPeriode[i].bulan_text='November'
            }else if (this.listPeriode[i].bulan === '12') {
              this.listPeriode[i].bulan_text='Desember'
            }
            
          }
          this.listPeriode.sort((a, b) => Number(b.id) - Number(a.id));
          console.log('data',this.listPeriode);
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
        })
    },
    async submitPeriode(){
      // console.log('isianPeriode',this.isianPeriode);
      let formData = new FormData()

      formData.set('bulan', this.isianPeriode.bulan)
      formData.set('tahun', this.isianPeriode.tahun)

      await this.$axios
        .post('/periode', formData, {
          // headers: { Authorization: 'Bearer ' + this.user.token },
        })
        .then((response) => {
          let { data } = response
          console.log('post',data);
          
          this.dialogTambahPeriode = false
          this.isianPeriode={
            tahun:'',
            bulan:''
          }
          this.getPeriode()
          this.setAlert({
            status: true,
            color: 'success',
            text: data.message,
          })
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
          this.setAlert({
              status: true,
              color: 'error',
              text: responses.message,
          })
        })
    },
    async submitTodDb2(){
      for (let i = 0; i < this.listFolder.length; i++) {
        for (let j = 0; j < this.listFolder[i].children.length; j++) {
          console.log('data start', j+1);
          console.log('id_periode', this.pickPeriode.id);

          console.log('tanggal_ba', this.listFolder[i].name);
          console.log('no_ba', this.listFolder[i].children[j].name);
          console.log('tes',this.listFolder[i].children[j].scan);
          
          console.log('ukpd', this.listFolder[i].children[j].scan.ukpd ? this.listFolder[i].children[j].scan.ukpd : null);
          console.log('opd', this.listFolder[i].children[j].scan.opd ? this.listFolder[i].children[j].scan.opd : null);
        //   console.log('lokasi', this.listFolder[i].children[j].scan.lokasi ? this.listFolder[i].children[j].scan.lokasi : null);
          console.log('jenis', this.listFolder[i].children[j].scan.jenis ? this.listFolder[i].children[j].scan.jenis : null);
          console.log('keterangan', this.listFolder[i].children[j].scan.keterangan ? this.listFolder[i].children[j].scan.keterangan : null);

          let ba = null
          let image_a = null
          let image_b = null
          let image_c = null
          let image_d = null

          for (let k = 0; k < this.listFolder[i].children[j].children.length; k++) {
            if (this.listFolder[i].children[j].children[k].name === 'ba.png' || this.listFolder[i].children[j].children[k].name === 'ba.jpg' || this.listFolder[i].children[j].children[k].name === 'ba.jpeg') {
              ba = this.listFolder[i].children[j].children[k].name
            }else{
              if (image_a === null) {
                image_a = this.listFolder[i].children[j].children[k].name
              }else if(image_b === null){
                image_b = this.listFolder[i].children[j].children[k].name
              }
              else if(image_c === null){
                image_c = this.listFolder[i].children[j].children[k].name
              }
              else if(image_d === null){
                image_d = this.listFolder[i].children[j].children[k].name
              }
            }    
          }

          console.log('image_ba', ba);
          console.log('image_giat_a', image_a);
          console.log('image_giat_b', image_b);
          console.log('image_giat_c', image_c);
          console.log('image_giat_d', image_d);

          console.log('data end');
          let jenis = this.listFolder[i].children[j].scan.jenis ? this.listFolder[i].children[j].scan.jenis : null
          let jenis_ba = null
          if (jenis === 'Multimedia') {
            jenis_ba = 'Multimedia'
          }else if (jenis === 'Troubleshooting') {
            jenis_ba = 'Troubleshooting'
          }else if (jenis === 'Instalasi') {
            jenis_ba = 'Instalasi'
          }else if (jenis.includes('Survey')) {
            jenis_ba = 'Survey atau Monitoring'
          }
          console.log('jenis_ba',jenis_ba);

          let formData = new FormData()

          formData.set('id_periode', this.pickPeriode.id)
          formData.set('tanggal_ba', this.listFolder[i].name)
          formData.set('no_ba', this.listFolder[i].children[j].name)
          formData.set('ukpd', this.listFolder[i].children[j].scan.ukpd ? this.listFolder[i].children[j].scan.ukpd : null)
          formData.set('opd', this.listFolder[i].children[j].scan.opd ? this.listFolder[i].children[j].scan.opd : null)
          formData.set('jenis', this.listFolder[i].children[j].scan.jenis ? this.listFolder[i].children[j].scan.jenis : null)
          formData.set('keterangan', this.listFolder[i].children[j].scan.keterangan ? this.listFolder[i].children[j].scan.keterangan : null)
          formData.set('image_ba', ba ? this.pickPeriode.id+'/'+this.listFolder[i].name+'/'+this.listFolder[i].children[j].name+'/'+ba : null)
          formData.set('image_giat_a', image_a ? this.pickPeriode.id+'/'+this.listFolder[i].name+'/'+this.listFolder[i].children[j].name+'/'+image_a : null)
          formData.set('image_giat_b', image_b ? this.pickPeriode.id+'/'+this.listFolder[i].name+'/'+this.listFolder[i].children[j].name+'/'+image_b : null)
          formData.set('image_giat_c', image_c ? this.pickPeriode.id+'/'+this.listFolder[i].name+'/'+this.listFolder[i].children[j].name+'/'+image_c : null)
          formData.set('image_giat_d', image_d ? this.pickPeriode.id+'/'+this.listFolder[i].name+'/'+this.listFolder[i].children[j].name+'/'+image_d : null)

          await this.$axios
            .post('/scanv2', formData, {
              // headers: { Authorization: 'Bearer ' + this.user.token },
            })
            .then((response) => {
              let { data } = response
              console.log(data);
              
            })
            .catch((error) => {
              let responses = error.response.data
              console.log(responses.api_message)
              this.setAlert({
                  status: true,
                  color: 'error',
                  text: responses.message,
                })
            })
          
        }
      }
      this.dialogScan = false
      this.listFolder = []
      this.setAlert({
        status: true,
        color: 'success',
        text: 'berhasil input ke db',
      })
    },
    async getDetail(item){
      await this.$axios
        .get('/periode_detailv2', {
          params: {
            id_periode: item.id,
          },
        })
        .then((response) => {
          let { data } = response
          // this.iklan = data
          this.dataDetail = data.result
          this.dataDetail.sort((a, b) => Number(b.no) - Number(a.no));
          console.log('data', this.dataDetail);
          
          
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
        })
    },
    async goHapus(){
      let formData = new FormData()

          formData.set('id_giat', this.idHapusDetail)
          await this.$axios
            .post('/delete_detail', formData, {
              // headers: { Authorization: 'Bearer ' + this.user.token },
            })
            .then((response) => {
              let { data } = response
              console.log(data);
              this.dialogHapusDetail = false
              this.setAlert({
                  status: true,
                  color: 'success',
                  text: 'Edit Data Berhasil',
                })
              this.getDetail(this.pickPeriode)
            })
            .catch((error) => {
              let responses = error.response.data
              console.log(responses.api_message)
              this.setAlert({
                  status: true,
                  color: 'error',
                  text: responses.message,
                })
            })
    },
    async getOpd(){
      await this.$axios
        .get('/opd', {
        })
        .then((response) => {
          let { data } = response
          var listOpdNew = data.result
          this.listOpd = []
          for (let i = 0; i < listOpdNew.length; i++) {
            this.listOpd.push(listOpdNew[i].opd)
          }
          // this.listOpdNew = data.result

          console.log('ini listOpd',this.listOpd);
          
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
        })
    },
    async getSkpd(){
      await this.$axios
        .get('/skpd', {
        })
        .then((response) => {
          let { data } = response
          var listUkpd = data.result
          this.listUkpd = []
          for (let i = 0; i < listUkpd.length; i++) {
            this.listUkpd.push(listUkpd[i].ukpd)
          }
          // this.listOpdNew = data.result

          console.log('ini listUkpd',this.listUkpd);
          
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
        })
    },
    async getOpdSkpd(){
      await this.$axios
        .get('/opdskpd', {
        })
        .then((response) => {
          let { data } = response
          this.listOpdUkpd = []
          var listOpdUkpd = data.result

          // let arr = [
          //                   {
          //                       "opd": "Inspektorat Provinsi DKI Jakarta",
          //                       "ukpd": [
          //                       "Inspektorat Pembantu Kota Jakarta Utara"
          //                       ]
          //                   },
          //                   {
          //                       "opd": "Dinas Pendidikan",
          //                       "ukpd": [
          //                       "'Suku Dinas Pendidikan Wilayah 1'",
          //                       "'Suku Dinas Pendidikan Wilayah 2'"
          //                       ]
          //                   },
          //                 ]
          for (let i = 0; i < listOpdUkpd.length; i++) {
            var opdukpd = {
              "opd": listOpdUkpd[i].opd,
              "ukpd":[]
            }
            for (let j = 0; j < listOpdUkpd[i].ukpd.length; j++) {
              opdukpd.ukpd.push(listOpdUkpd[i].ukpd[j].ukpd)
            }
            this.listOpdUkpd.push(opdukpd)
          }

          console.log('ini this.listOpdUkpd', JSON.stringify(this.listOpdUkpd));
          
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
        })
    },
  },
  created(){
    // this.getScan()
    // this.getEkstraksi()
    this.getPeriode()
    this.getOpd()
    this.getSkpd()
    this.getOpdSkpd()
  },
  mounted(){
    const data = localStorage.getItem('user_login');

    // ✅ sudah login
    this.dataUserLogin = JSON.parse(data);
    console.log('data user login', this.dataUserLogin);
    
  }
}
</script>

<style>

</style>