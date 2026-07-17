import { createRouter, createWebHistory, type RouterHistory } from "vue-router";
import { useAuthStore } from "./stores/authStore";
import AuthView from "./views/AuthView.vue";
import DashboardView from "./views/DashboardView.vue";
import OnboardingView from "./views/OnboardingView.vue";

const routes = [
  {
    path: "/auth",
    name: "auth",
    component: AuthView,
    meta: { guestOnly: true }
  },
  {
    path: "/onboarding",
    name: "onboarding",
    component: OnboardingView,
    meta: { requiresAuth: true }
  },
  {
    path: "/",
    name: "dashboard",
    component: DashboardView,
    meta: { requiresAuth: true }
  }
] as const;

export const buildRouter = (history?: RouterHistory) => {
  const router = createRouter({
    history: history ?? createWebHistory(),
    routes: [...routes]
  });

  router.beforeEach((to) => {
    const authStore = useAuthStore();

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      return { name: "auth" };
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
      return authStore.needsOnboarding ? { name: "onboarding" } : { name: "dashboard" };
    }

    if (to.name === "dashboard" && authStore.needsOnboarding) {
      return { name: "onboarding" };
    }

    return true;
  });

  return router;
};

export const router = buildRouter();
