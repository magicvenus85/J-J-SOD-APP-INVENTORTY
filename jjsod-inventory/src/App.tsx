import "./App.css";
import InventoryCard from "./components/InventoryCard";

function App() {
  return (
    <div className="app">

      <h1>J&JSod Inventory</h1>

      <div className="inventory-grid">

       <InventoryCard id="Palmetto" name="St. Augustine Palmetto" />
<InventoryCard id="Raleigh" name="St. Augustine Raleigh" />
<InventoryCard id="tifway419" name="Bermuda Tifway 419" />
<InventoryCard id="celebration" name="Bermuda Celebration" />
<InventoryCard id="zeon" name="Zoysia Zeon / Emerald" />
<InventoryCard id="palisade" name="Zoysia Palisade" />
<InventoryCard id="provista" name="St. Augustine ProVista" />
<InventoryCard id="tiftuf" name="Bermuda TifTuf" />

      </div>

    </div>
  );
}

export default App;