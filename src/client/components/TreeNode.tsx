import { createSignal, For } from "solid-js";
import './TreeNode.css';

// The API paths for our CMDB REST endpoints
const HIERARCHY_API = "/api/x_solidjs_example/cmdb_explorer/hierarchy";
const RULES_API = "/api/x_solidjs_example/cmdb_explorer/rules";

interface CMDBNode {
    name: string;
    label: string;
    hasChildren: boolean;
}

interface CMDBRules {
    identification: Array<{
        name: string;
        priority: string;
        active: string;
    }>;
    reconciliation: Array<{
        name: string;
        priority: string;
        active: string;
    }>;
}

interface TreeNodeProps {
    node: CMDBNode;
}

export function TreeNode(props: TreeNodeProps) {
    const [isOpen, setIsOpen] = createSignal(false);
    const [children, setChildren] = createSignal<CMDBNode[]>([]);
    const [rules, setRules] = createSignal<CMDBRules | null>(null);
    const [isLoading, setIsLoading] = createSignal(false);
    const [rulesLoading, setRulesLoading] = createSignal(false);

    const toggle = async () => {
        if (!isOpen() && props.node.hasChildren) {
            setIsLoading(true);
            try {
                // Kinder dynamisch nachladen
                const res = await fetch(`${HIERARCHY_API}?tableName=${props.node.name}`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'X-UserToken': window.g_ck,
                },
            });
                const data = await res.json();
                setChildren(data.result || data);
            } catch (error) {
                console.error('Error loading hierarchy:', error);
                setChildren([]);
            }
            setIsLoading(false);
        }
        setIsOpen(!isOpen());
    };

    const fetchRules = async () => {
        setRulesLoading(true);
        try {
            // Regeln für diesen Knoten laden
            const res = await fetch(`${RULES_API}?tableName=${props.node.name}`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'X-UserToken': window.g_ck,
                },
            });
            const data = await res.json();
            setRules(data.result || data);
        } catch (error) {
            console.error('Error loading rules:', error);
            setRules({ identification: [], reconciliation: [] });
        }
        setRulesLoading(false);
    };

    const toggleRules = () => {
        if (rules()) {
            setRules(null); // Hide rules if they're already showing
        } else {
            fetchRules(); // Load and show rules
        }
    };

    return (
        <div class="tree-node">
            <div class="node-container">
                {props.node.hasChildren && (
                    <span onClick={toggle} class="toggle">
                        {isLoading() ? '[...]' : isOpen() ? '[-]' : '[+]'}
                    </span>
                )}
                <span class="node-label" onClick={toggleRules}>
                    {props.node.label || props.node.name} ({props.node.name})
                </span>
                {rulesLoading() && <span class="loading"> Lädt Regeln...</span>}
            </div>
            
            {rules() && (
                <div class="rules-display">
                    <strong>Identification Rules:</strong>
                    <ul>
                        <For each={rules().identification} fallback={<li>Keine</li>}>
                            {rule => <li>{rule.name} - <i>{rule.description}</i></li>}
                        </For>
                    </ul>
                     <strong>Reconciliation Rules:</strong>
                    <ul>
                        <For each={rules().reconciliation} fallback={<li>Keine</li>}>
                            {rule => <li>{rule.name} (Prio: {rule.priority}) - Attribute: {rule.attributes}</li>}
                        </For>
                    </ul>
                </div>
            )}

            {isOpen() && (
                <div class="children-container">
                    <For each={children()}>
                        {node => <TreeNode node={node} />}
                    </For>
                </div>
            )}
        </div>
    );
}