<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import BaseButton from "@/components/ui/BaseButton.vue";
import BaseCard from "@/components/ui/BaseCard.vue";
import BaseInput from "@/components/ui/BaseInput.vue";
import { useAuthStore } from "@/stores/authStore";

const authStore = useAuthStore();
const router = useRouter();

const name = ref("");
const currency = ref("USD");
const timezone = ref("America/New_York");
const inviteEmail = ref("");
const inviteRole = ref<"OWNER" | "EDITOR" | "VIEWER">("EDITOR");
const message = ref("");
const error = ref("");

const createHouseholdFlow = async () => {
  error.value = "";
  message.value = "";
  try {
    await authStore.createInitialHousehold(name.value, currency.value.toUpperCase(), timezone.value);
    message.value = "Household created. You can now invite family members.";
    await router.push("/");
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Could not create household";
  }
};

const invite = async () => {
  error.value = "";
  message.value = "";
  try {
    await authStore.inviteToHousehold(inviteEmail.value, inviteRole.value);
    message.value = `Invitation role ${inviteRole.value} prepared for ${inviteEmail.value}.`;
    inviteEmail.value = "";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Could not invite user";
  }
};
</script>

<template>
  <section class="grid reveal-1">
    <BaseCard tone="mint" class="wide-card">
      <p class="eyebrow">Phase 1 Onboarding</p>
      <h2 class="section-title">Create your household</h2>

      <form class="stack" @submit.prevent="createHouseholdFlow">
        <BaseInput v-model="name" label="Household name" placeholder="The Martins" />
        <BaseInput v-model="currency" label="Currency code" placeholder="USD" />
        <BaseInput v-model="timezone" label="Timezone" placeholder="America/New_York" />

        <BaseButton type="submit" :disabled="authStore.busy">Create household</BaseButton>
      </form>
    </BaseCard>

    <BaseCard tone="coral" class="wide-card">
      <p class="eyebrow">Member Setup</p>
      <h2 class="section-title">Invite a family member</h2>

      <form class="stack" @submit.prevent="invite">
        <BaseInput v-model="inviteEmail" label="Member email" type="email" placeholder="name@example.com" />

        <label class="ui-field">
          <span>Role</span>
          <select v-model="inviteRole">
            <option value="OWNER">Owner</option>
            <option value="EDITOR">Editor</option>
            <option value="VIEWER">Viewer</option>
          </select>
        </label>

        <BaseButton type="submit" variant="secondary">Invite member</BaseButton>
      </form>

      <p v-if="message" class="success-text">{{ message }}</p>
      <p v-if="error" class="error-text">{{ error }}</p>
    </BaseCard>
  </section>
</template>
