interface RecentItem {
    id: string;
    label: string;
    amountMinor: number;
    amountLabel: string;
}
export declare const useExpenseStore: import("pinia").StoreDefinition<"expense", {
    apiHealthy: boolean;
    monthTotal: number;
    recent: RecentItem[];
    activeHouseholdName: string;
    activeHouseholdMeta: string;
}, {}, {
    loadHealth(): Promise<void>;
    loadDashboardContext(): Promise<void>;
    loadDemoExpenses(): void;
}>;
export {};
