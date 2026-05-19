<template>
  <div>
    <v-container>
      <v-layout wrap>
        <v-flex sm12 md4 offset-md4>
          <v-card 
            elevation="4" 
            light tag="section" 
            style="margin: 15vh auto !important; border: none !important; box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px !important;"
          >

            <v-card-title style="background-color: #0288b5;">
              <v-layout align-center justify-space-between>
                <v-flex>
                  <v-img style="margin: 20px;" :alt="platformName" width="150" class="mx-auto" contain position="center right" src="kominfo depan.png"></v-img>
                </v-flex>
              </v-layout>
            </v-card-title>

            <v-divider></v-divider>

            <v-card-text>
              <p>Sign in with your name and password:</p>
              <v-form>
                <div>Nama</div>
                <v-select
                  v-model="pickUser"
                  :items="listUser"
                  item-text="nama"
                  label="Nama"
                  solo
                  dense
                  hide-details
                  return-object
                ></v-select>

                <v-text-field
                  outline
                  hide-details
                  label="Password"
                  :append-icon="value ? 'mdi-eye-off' : 'mdi-eye'" 
                  @click:append="() => (value = !value)"
                  @keyup.enter="login()"
                  :type="value ? 'password' : 'text'"
                  v-model="password"
                 >
                </v-text-field>
              </v-form>
            </v-card-text>

            <v-divider></v-divider>

            <v-card-actions :class="{ 'pa-3': $vuetify.breakpoint.smAndUp }">
              <!-- <v-btn color="info" flat>
                Forgot password?
              </v-btn> -->

              <v-spacer></v-spacer>
              
              <v-btn small color="info" @click="login()">
                <v-icon left>mdi-lock</v-icon>
                Login
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-flex>
      </v-layout>
    </v-container>
    </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
export default {
  name: 'Login',
  components: {
    AppBar: () =>
      import(/* webpackChunkName: "app-bar" */ '@/components/AppBar.vue'),
  },
  data: () => ({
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
      },
      {
        nama: "HENDI",
        nip: "123",
        laporan: null,
        idpjlp:null
      },
      {
        nama: "HILMAN",
        nip: "123",
        laporan: null,
        idpjlp:null
      },
      {
        nama: "HADI",
        nip: "123",
        laporan: null,
        idpjlp:null
      },
      {
        nama: "WASIKIN",
        nip: "123",
        laporan: null,
        idpjlp:null
      },
    ],
    pickUser:null,
    email:'',
    password:'',
    value:true,
  }),
  methods: {
      ...mapActions({
      setAlert: 'alert/set',
      setAuth: 'auth/set',
    }),
    async login() {
      // validasi pilih user
      if (!this.pickUser) {
        // alert('Pilih user dulu');
        this.setAlert({
          status: true,
          color: 'error',
          text: 'Pilih user dulu',
        })
        return;
      }

      // validasi password
      if (!this.password) {
        // alert('Password wajib diisi');
        this.setAlert({
          status: true,
          color: 'error',
          text: 'Password wajib diisi',
        })
        return;
      }

      // cek password = nip
      if (this.password !== this.pickUser.nip) {
        // alert('Password salah');
        this.setAlert({
          status: true,
          color: 'error',
          text: 'Password salah',
        })
        return;
      }

      // ===== SIMPAN KE LOCAL STORAGE =====
      const userData = {
        nama: this.pickUser.nama,
        nip: this.pickUser.nip,
        idpjlp: this.pickUser.idpjlp,
        laporan: this.pickUser.laporan,
        isLogin: true
      };

      localStorage.setItem('user_login', JSON.stringify(userData));

      // optional: vuex kalau dipakai
      this.setAuth(userData);

      // alert('Login berhasil');
      this.setAlert({
          status: true,
          color: 'success',
          text: 'Login berhasil',
        })

      // redirect
      this.$router.push('/'); // sesuaikan route kamu
    }
  },
  created(){
    // this.getUser()
  },
}
</script>
