import { createResource, createSignal, Show } from "solid-js";
import { TreeNode } from './components/TreeNode';
import { SearchBox } from './components/SearchBox';
import { ReconciliationManager } from './components/ReconciliationManager';
import { RuleExecutionOrder } from './components/RuleExecutionOrder';
import { ComponentShowcase } from './components/ComponentShowcase';
import { BackgroundWorker } from './components/BackgroundWorker';
import './app.css';

const HIERARCHY_API = "/api/x_cmdb_explorer/cmdb_explorer/hierarchy";

interface CMDBNode {
    name: string;
    label: string;
    hasChildren: boolean;
}

interface HierarchyPathItem {
    name: string;
    label: string;
}

type TabType = 'explorer' | 'reconciliation' | 'execution-order' | 'showcase' | 'background-worker';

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
    const [activeTab, setActiveTab] = createSignal<TabType>('explorer');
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
        <div class="cmdb-app">
            {/* Tab Navigation */}
            <div class="tab-navigation">
                <button 
                    class={`tab-button ${activeTab() === 'explorer' ? 'active' : ''}`}
                    onClick={() => setActiveTab('explorer')}
                >
                    📊 CMDB Explorer
                </button>
                <button 
                    class={`tab-button ${activeTab() === 'reconciliation' ? 'active' : ''}`}
                    onClick={() => setActiveTab('reconciliation')}
                >
                    🔍 Reconciliation Manager
                </button>
				<button 
					class={`tab-button ${activeTab() === 'execution-order' ? 'active' : ''}`}
					onClick={() => setActiveTab('execution-order')}
				>
					⚡ Rule Execution Order
				</button>
				<button 
					class={`tab-button ${activeTab() === 'showcase' ? 'active' : ''}`}
					onClick={() => setActiveTab('showcase')}
				>
					🎨 SNC Components
				</button>
				<button 
					class={`tab-button ${activeTab() === 'background-worker' ? 'active' : ''}`}
					onClick={() => setActiveTab('background-worker')}
				>
					⚙️ Background Worker
				</button>
				
            </div>

			{/* Tab Content */}
			<div class="tab-content">
				<Show when={activeTab() === 'explorer'}>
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
                </Show>

                <Show when={activeTab() === 'reconciliation'}>
                    <ReconciliationManager />
                </Show>

				<Show when={activeTab() === 'execution-order'}>
					<RuleExecutionOrder />
				</Show>

				<Show when={activeTab() === 'showcase'}>
					<ComponentShowcase />
				</Show>

				<Show when={activeTab() === 'background-worker'}>
					<BackgroundWorker />
				</Show>
			</div>
		</div>
	);
}

export default App;