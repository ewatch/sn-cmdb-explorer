import { createResource, createSignal, Show } from "solid-js";
import { TreeNode } from './components/TreeNode';
import { SearchBox } from './components/SearchBox';
import './app.css';

const HIERARCHY_API = "/api/x_solidjs_example/cmdb_explorer/hierarchy";

interface CMDBNode {
    name: string;
    label: string;
    hasChildren: boolean;
}

interface HierarchyPathItem {
    name: string;
    label: string;
}

const fetchRootNode = async () => {
    // We manually create the root node for cmdb_ci since it's the starting point
    const rootNode = {
        name: 'cmdb_ci',
        label: 'Configuration Item',
        hasChildren: true
    };
    return rootNode;
}

function App() {
    const [rootNode] = createResource(fetchRootNode);
    const [selectedPath, setSelectedPath] = createSignal<HierarchyPathItem[] | null>(null);
    const [selectedTable, setSelectedTable] = createSignal<string | null>(null);

    const handleTableSelect = (tableName: string, hierarchyPath: HierarchyPathItem[]) => {
        setSelectedTable(tableName);
        setSelectedPath(hierarchyPath);
    };

    const clearSelection = () => {
        setSelectedTable(null);
        setSelectedPath(null);
    };

    return (
        <div class="cmdb-explorer">
            <h1>CMDB Regel-Explorer</h1>
            <div class="description">
                <p>Klicken Sie auf <strong>[+]</strong>, um eine Ebene zu erweitern und auf den <strong>Tabellennamen</strong>, um die zugehörigen Regeln anzuzeigen.</p>
                <p>Dieser Prototyp zeigt die CMDB-Tabellenhierarchie mit den zugehörigen Identification- und Reconciliation-Regeln.</p>
            </div>
            
            <SearchBox onTableSelect={handleTableSelect} />
            
            <Show when={selectedPath()}>
                <div class="selected-hierarchy">
                    <div class="hierarchy-header">
                        <h3>Ausgewählte CI-Klasse: {selectedTable()}</h3>
                        <button onClick={clearSelection} class="clear-selection-btn">
                            Auswahl löschen
                        </button>
                    </div>
                    <div class="hierarchy-path">
                        <strong>Hierarchiepfad:</strong>
                        <div class="path-display">
                            {selectedPath()?.map((item, index) => (
                                <>
                                    <span class="path-item">{item.label} ({item.name})</span>
                                    {index < selectedPath()!.length - 1 && (
                                        <span class="path-separator"> → </span>
                                    )}
                                </>
                            ))}
                        </div>
                    </div>
                </div>
            </Show>
            
            {rootNode.loading && <div class="loading">Lade CMDB-Basis...</div>}
            {rootNode() && <TreeNode node={rootNode()} />}
        </div>
    );
}

export default App;