import { defineStore } from "pinia";
import { getHealth, getMyHouseholds } from "@/services/apiClient";

interface RecentItem {
  id: string;
  label: string;
  amountMinor: number;
  amountLabel: string;
}

const demoData: RecentItem[] = [
  { id: "1", label: "Groceries", amountMinor: 8400, amountLabel: "$84.00" },
  { id: "2", label: "School Supplies", amountMinor: 2675, amountLabel: "$26.75" },
  { id: "3", label: "Weekend Fuel", amountMinor: 5120, amountLabel: "$51.20" }
];

export const useExpenseStore = defineStore("expense", {
  state: () => ({
    apiHealthy: false,
    monthTotal: 0,
    recent: [] as RecentItem[],
    activeHouseholdName: "",
    activeHouseholdMeta: ""
  }),
  actions: {
    async loadHealth() {
      try {
        const response = await getHealth();
        this.apiHealthy = response.status === "ok";
      } catch {
        this.apiHealthy = false;
      }
    },
    async loadDashboardContext() {
      try {
        const context = await getMyHouseholds();
        const first = context.memberships[0];
        this.activeHouseholdName = first?.household.name ?? "No household yet";
        this.activeHouseholdMeta = first
          ? `${first.household.currency} · ${first.household.timezone}`
          : "Complete onboarding to create one";
      } catch {
        this.activeHouseholdName = "Sign in required";
        this.activeHouseholdMeta = "Protected dashboard data unavailable";
      }
    },
    loadDemoExpenses() {
      this.recent = demoData;
      this.monthTotal = demoData.reduce((sum, item) => sum + item.amountMinor, 0);
    }
  }
});
