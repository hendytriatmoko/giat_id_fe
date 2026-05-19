<template>
    <div>
        <app-bar/>
        <v-container>
            <div class="d-flex align-center">
                <h3>List OPD</h3>
                <v-spacer></v-spacer>
                <v-btn @click="dialogOpd = true"><v-icon>mdi-plus</v-icon>Tambah OPD</v-btn>
            </div>
            <v-divider class="mt-3"></v-divider>
            <v-treeview
              :items="listOpd"
              item-key="id_opd"
              item-text="name"
              open-on-click
              activatable
            >

              <template v-slot:prepend="{ open }">
                <v-icon>
                  {{ open ? 'mdi-folder-open' : 'mdi-folder' }}
                </v-icon>
              </template>

              <template v-slot:append="{ item }">

                <!-- Parent -->
                <template v-if="item.id_opd">

                  <!-- Button tambah selalu ada -->
                  <v-btn
                    icon
                    small
                    @click.stop="plusAction(item)"
                  >
                    <v-icon color="green">
                      mdi-plus-circle
                    </v-icon>
                  </v-btn>

                  <!-- Jika parent tidak punya children -->
                  <v-btn
                    v-if="!item.children || item.children.length === 0"
                    icon
                    small
                    @click.stop="deleteParent(item)"
                  >
                    <v-icon color="red">
                      mdi-delete
                    </v-icon>
                  </v-btn>

                </template>

                <!-- Children -->
                <template v-else>
                  <v-btn
                    icon
                    small
                    @click.stop="deleteChild(item)"
                  >
                    <v-icon color="red">
                      mdi-delete
                    </v-icon>
                  </v-btn>
                </template>

              </template>

            </v-treeview>
        </v-container>
        <v-dialog persistent v-model="dialogOpd" width="600">
          <v-card>
            <v-card-title
              dense
              style="background-color: #0288b5;"
              class="headline  d-flex align-center justify-space-between"
            >
              <div style="color:white">Tambah OPD</div>

              <v-btn @click="dialogOpd = false,namaOpd=''">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>
            <div class="pa-3">
                <div>Nama OPD</div>
                <v-text-field
                solo
                dense
                hide-details
                v-model="namaOpd"
                styke="width:400px"
                ></v-text-field>
            </div>
            <v-divider></v-divider>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="error"
                text
                @click="dialogOpd = false,namaOpd=''"
              >
                Cancel
              </v-btn>
              <v-btn
                color="primary"
                text
                @click="kirimOpd()"
              >
                Kirim
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <v-dialog persistent v-model="dialogSkpd" width="600">
          <v-card>
            <v-card-title
              dense
              style="background-color: #0288b5;"
              class="headline  d-flex align-center justify-space-between"
            >
              <div style="color:white">Tambah UKPD</div>

              <v-btn @click="dialogSkpd = false,namaOpd=''">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>
            <div class="pa-3">
                <center>
                    <h4>{{ opdKlik !== null ? opdKlik.name : '' }}</h4>
                </center>
                <div>Nama UKPD</div>
                <v-text-field
                solo
                dense
                hide-details
                v-model="namaUkpd"
                styke="width:400px"
                ></v-text-field>
            </div>
            <v-divider></v-divider>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="error"
                text
                @click="dialogSkpd = false,namaUkpd=''"
              >
                Cancel
              </v-btn>
              <v-btn
                color="primary"
                text
                @click="kirimSkpd()"
              >
                Kirim
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <v-dialog persistent v-model="dialogDelSkpd" width="600">
          <v-card>
            <v-card-title
              dense
              style="background-color: #0288b5;"
              class="headline  d-flex align-center justify-space-between"
            >
              <div style="color:white">Delete UKPD</div>

              <v-btn @click="dialogDelSkpd = false,skpdKlik=null">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>
            <div class="pa-3">
                <center>
                    <div>Apakah yakin ingin menghapus UKPD berikut?</div>
                    <h4>{{ skpdKlik !== null ? skpdKlik.name : '' }}</h4>
                </center>
            </div>
            <v-divider></v-divider>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="error"
                text
                @click="dialogDelSkpd = false,skpdKlik=null"
              >
                Cancel
              </v-btn>
              <v-btn
                color="primary"
                text
                @click="postDelSkpd()"
              >
                Kirim
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <v-dialog persistent v-model="dialogDelOpd" width="600">
          <v-card>
            <v-card-title
              dense
              style="background-color: #0288b5;"
              class="headline  d-flex align-center justify-space-between"
            >
              <div style="color:white">Delete OPD</div>

              <v-btn @click="dialogDelOpd = false,opdKlik=null">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>
            <div class="pa-3">
                <center>
                    <div>Apakah yakin ingin menghapus OPD berikut?</div>
                    <h4>{{ opdKlik !== null ? opdKlik.name : '' }}</h4>
                </center>
            </div>
            <v-divider></v-divider>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn
                color="error"
                text
                @click="dialogDelOpd = false,opdKlik=null"
              >
                Cancel
              </v-btn>
              <v-btn
                color="primary"
                text
                @click="postDelOpd()"
              >
                Kirim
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

export default {
  data: () => ({
    listOpd:[],
    tree:[],
    dialogOpd : false,
    namaOpd:'',
    namaUkpd:'',
    initiallyOpen: ['public'],
    opdKlik:null,
    dialogSkpd:false,
    dialogDelSkpd:false,
    skpdKlik:null,
    dialogDelOpd:false
  }),
  computed: {
    
  },
  methods: {
    ...mapActions({
      setAlert: 'alert/set',
      setAuth: 'auth/set'
    }),
    async getOpdSkpd(){
      await this.$axios
        .get('/opdskpd', {
        })
        .then((response) => {
          let { data } = response
          var listOpdUkpd = data.result
          this.listOpd = []

          for (let i = 0; i < listOpdUkpd.length; i++) {
            const opd = {
                name : listOpdUkpd[i].opd,
                id_opd : listOpdUkpd[i].id_opd,
                children:[]
            }
            // this.listOpd.push(opd)
            for (let j = 0; j < listOpdUkpd[i].ukpd.length; j++) {
                
                const ukpd = {
                    name : listOpdUkpd[i].ukpd[j].ukpd,
                    id_ukpd : listOpdUkpd[i].ukpd[j].id_ukpd
                }
                opd.children.push(ukpd)
            }
            this.listOpd.push(opd)
          }

          console.log('ini listOpdUkpd',listOpdUkpd);
          console.log('ini this listOpdUkpd',this.listOpd);
          
        })
        .catch((error) => {
          let responses = error.response.data
          console.log(responses.api_message)
        })
    },
    async kirimOpd(){
        let formData = new FormData()

        formData.set('namaOpd', this.namaOpd)

        console.log('this.namaOpd',this.namaOpd);
        

        await this.$axios
        .post('/opd', formData, {
            // headers: { Authorization: 'Bearer ' + this.user.token },
        })
        .then((response) => {
            let { data } = response
            console.log(data);
            this.setAlert({
                status: true,
                color: 'success',
                text: 'Tambah Data Berhasil',
            })
            this.getOpdSkpd()
            this.namaOpd = ''
            this.dialogOpd = false
            // this.closeEdit()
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
    plusAction(item){
        this.opdKlik = item,
        console.log(item);
        this.dialogSkpd = true
    },
    async kirimSkpd(){
        let formData = new FormData()
        formData.set('namaUkpd', this.namaUkpd)
        formData.set('idOpd', this.opdKlik.id_opd)

        console.log('this.namaUkpd',this.namaUkpd);
        

        await this.$axios
        .post('/skpd', formData, {
            // headers: { Authorization: 'Bearer ' + this.user.token },
        })
        .then((response) => {
            let { data } = response
            console.log(data);
            this.setAlert({
                status: true,
                color: 'success',
                text: 'Tambah Data Berhasil',
            })
            this.getOpdSkpd()
            this.namaUkpd = ''
            this.dialogSkpd = false
            // this.closeEdit()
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
    deleteChild(item){
      this.dialogDelSkpd = true
      this.skpdKlik = item
      console.log('this.skpdKlik',this.skpdKlik);
    },
    deleteParent(item){
      this.dialogDelOpd = true
      this.opdKlik = item
      console.log('this.opdKlik',this.opdKlik);
    },
    async postDelSkpd(){
      console.log('this.skpdKlik',this.skpdKlik);    
      let formData = new FormData()

      formData.set('idSkpd', this.skpdKlik.id_ukpd)

      // console.log('this.namaOpd',this.namaOpd);
      

      await this.$axios
      .post('/delskpd', formData, {
          // headers: { Authorization: 'Bearer ' + this.user.token },
      })
      .then((response) => {
          let { data } = response
          console.log(data);
          this.setAlert({
              status: true,
              color: 'success',
              text: 'Hapus Data Berhasil',
          })
          this.getOpdSkpd()
          this.dialogDelSkpd = false
          // this.closeEdit()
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
    async postDelOpd(){
      console.log('this.opdKlik',this.opdKlik);    
      let formData = new FormData()

      formData.set('idOpd', this.opdKlik.id_opd)

      // console.log('this.namaOpd',this.namaOpd);
      

      await this.$axios
      .post('/delopd', formData, {
          // headers: { Authorization: 'Bearer ' + this.user.token },
      })
      .then((response) => {
          let { data } = response
          console.log(data);
          this.setAlert({
              status: true,
              color: 'success',
              text: 'Hapus Data Berhasil',
          })
          this.getOpdSkpd()
          this.dialogDelOpd = false
          // this.closeEdit()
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
  },
  created(){    
    this.getOpdSkpd()
  }
}
</script>

<style>

</style>