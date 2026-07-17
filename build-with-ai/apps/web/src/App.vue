<script setup lang="ts">
import { useRouter } from "vue-router";
import BaseButton from "@/components/ui/BaseButton.vue";
import { useAuthStore } from "@/stores/authStore";

const router = useRouter();
const authStore = useAuthStore();

const logout = async () => {
  await authStore.signOut();
  await router.push("/auth");
};
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <div class="brand-wrap">
        <p class="eyebrow">Family Finance OS</p>
        <h1>Family Ledger</h1>
      </div>
      <div class="header-actions">
        <p class="subtitle">Track every day, decide every month.</p>
        <nav class="chip-nav">
          <RouterLink to="/">Dashboard</RouterLink>
          <RouterLink v-if="authStore.isAuthenticated" to="/onboarding">Setup</RouterLink>
          <RouterLink v-if="!authStore.isAuthenticated" to="/auth">Auth</RouterLink>
          <BaseButton v-if="authStore.isAuthenticated" variant="ghost" @click="logout">Sign out</BaseButton>
        </nav>
      </div>
    </header>

    <main class="page-grid">
      <router-view />
    </main>
  </div>
</template>
