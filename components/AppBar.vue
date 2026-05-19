<template>
  <div>
    <v-app-bar app color="#0288b5" dark hide-on-scroll>
      <v-card style="background:transparent" elevation="0" to="/">
        <div class="d-flex" style="align-items: center">
          <img style="width:60px" src="kominfo depan.png"></img>
          <h3 class="ml-3">GIAT ID</h3>
        </div>
      </v-card>
      <!-- <v-app-bar-title>Karakterikasi</v-app-bar-title> -->
      <v-spacer></v-spacer>
      <div class="d-flex align-center">
        <h3><h3>{{ user?.nama || 'Guest' }}</h3></h3>
        <v-btn small color="red" dark class="ml-2" @click="logout">
          <v-icon left>mdi-logout</v-icon>
          Logout
        </v-btn>
      </div>
      <!-- <v-card class="mr-6" elevation="0" style="background:black"> -->
        
      <!-- </v-card> -->
    </v-app-bar>
    
  </div>
</template>

<script>
export default {
  data: () => ({
    user: null,
  }),
  methods: {
    logout() {
      // hapus data login
      localStorage.removeItem('user_login');

      // redirect ke login
      this.$router.push('/login');
    }
  },
  created(){
    // const user = JSON.parse(localStorage.getItem('user_login'));
    // console.log('data login',user);
    // console.log('user bar', this.dataUser)
  },
  mounted() {
    const data = localStorage.getItem('user_login');

    if (!data) {
      // ❌ belum login → redirect
      this.$router.push('/login');
      return;
    }

    // ✅ sudah login
    this.user = JSON.parse(data);
  }
}
</script>

<style>

</style>