<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import BaseButton from "@/components/ui/BaseButton.vue";
import BaseCard from "@/components/ui/BaseCard.vue";
import BaseInput from "@/components/ui/BaseInput.vue";
import { useAuthStore } from "@/stores/authStore";

const router = useRouter();
const authStore = useAuthStore();
const mode = ref<"login" | "register">("login");
const displayName = ref("");
const email = ref("");
const password = ref("");
const error = ref("");

const submit = async () => {
  error.value = "";
  try {
    if (mode.value === "login") {
      await authStore.loginWithPassword(email.value, password.value);
    } else {
      await authStore.registerAccount(email.value, password.value, displayName.value);
    }

    if (authStore.needsOnboarding) {
      await router.push("/onboarding");
      return;
    }

    await router.push("/");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Authentication failed";
  }
};
</script>

<template>
  <section class="auth-layout reveal-1">
    <BaseCard tone="sand">
      <p class="eyebrow">Welcome to Family Ledger</p>
      <h2 class="section-title">{{ mode === "login" ? "Sign in" : "Create account" }}</h2>
      <p class="muted">Secure, household-based expense tracking with role control.</p>

      <form class="stack" @submit.prevent="submit">
        <BaseInput
          v-if="mode === 'register'"
          v-model="displayName"
          label="Display name"
          placeholder="How should we call you?"
        />
        <BaseInput v-model="email" label="Email" type="email" autocomplete="email" />
        <BaseInput
          v-model="password"
          label="Password"
          type="password"
          :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
        />

        <p v-if="error" class="error-text">{{ error }}</p>

        <div class="inline-actions">
          <BaseButton type="submit" :disabled="authStore.busy">
            {{ authStore.busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account" }}
          </BaseButton>
          <BaseButton
            type="button"
            variant="ghost"
            @click="mode = mode === 'login' ? 'register' : 'login'"
          >
            {{ mode === "login" ? "Need an account?" : "Already registered?" }}
          </BaseButton>
        </div>
      </form>
    </BaseCard>
  </section>
</template>
