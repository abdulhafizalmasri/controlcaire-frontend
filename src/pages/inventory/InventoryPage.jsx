import StockSummary from "./components/StockSummary";
import InventoryHistory from "./components/InventoryHistory";
import AddPurchasePanel from "./components/AddPurchasePanel";

export default function InventoryPage() {
  return (
    <div>
      <h1>Inventory</h1>

      <StockSummary />

      <InventoryHistory />

      <AddPurchasePanel />

      <p>Inventory page is under construction.</p>
    </div>
  );
}
