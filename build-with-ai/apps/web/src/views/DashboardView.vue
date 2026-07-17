<script setup lang="ts">
import { computed, onMounted } from "vue";
import BaseCard from "@/components/ui/BaseCard.vue";
import { useExpenseStore } from "@/stores/expenseStore";

const expenseStore = useExpenseStore();

const headlineTotal = computed(() =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(expenseStore.monthTotal / 100)
);

onMounted(async () => {
  await expenseStore.loadHealth();
  await expenseStore.loadDashboardContext();
  expenseStore.loadDemoExpenses();
});
</script>

<template>
  <BaseCard class="hero-card reveal-1">
    <div>
      <p class="eyebrow">Month to date spend</p>
      <h2>{{ headlineTotal }}</h2>
      <p class="muted">Updated from your connected backend service.</p>
      <p class="muted">{{ expenseStore.activeHouseholdName }} · {{ expenseStore.activeHouseholdMeta }}</p>
    </div>
    <div class="status-pill" :class="{ online: expenseStore.apiHealthy }">
      API {{ expenseStore.apiHealthy ? "Online" : "Offline" }}
    </div>
  </BaseCard>

  <section class="grid reveal-2">
    <BaseCard tone="sand" class="card">
      <h3>Daily Capture</h3>
      <p>Add a purchase in under 10 seconds with category memory.</p>
      <ul>
        <li>Quick amount entry</li>
        <li>Recent merchant hints</li>
        <li>One-tap category</li>
      </ul>
    </BaseCard>

    <BaseCard tone="mint" class="card">
      <h3>Budget Signal</h3>
      <p>Spot overspending before the month closes.</p>
      <ul>
        <li>Household-wide visibility</li>
        <li>Weekly momentum pulse</li>
        <li>Threshold alerts</li>
      </ul>
    </BaseCard>

    <BaseCard tone="coral" class="card">
      <h3>Recent Entries</h3>
      <p>Live sample list from local store scaffold.</p>
      <ul>
        <li v-for="item in expenseStore.recent" :key="item.id">
          {{ item.label }} - {{ item.amountLabel }}
        </li>
      </ul>
    </BaseCard>
  </section>
</template>
