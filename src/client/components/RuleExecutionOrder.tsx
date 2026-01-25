import { createSignal, createEffect, For, Show } from "solid-js";
import './RuleExecutionOrder.css';

declare global {
    interface Window {
        g_ck: string;
    }
}

const SEARCH_API = "/api/x_cmdb_explorer/cmdb_explorer/search";
const EXECUTION_ORDER_API = "/api/x_cmdb_explorer/cmdb_explorer/reconciliation/execution-order";

interface ExecutionOrderRule {
    sysId: string;
    name: string;
    ruleType: 'dynamic' | 'static';
    className: string;
    classLabel: string;
    attributes: string;
    isGeneric: boolean;
    priority: number;
    active: boolean;
    filterCondition: string;
    discoverySource: string;
    dataSource: string;
    executionOrder: number;
    classLevel: number;
    matchesAttribute: boolean;
}

interface ClassLevelGroup {
    className: string;
    classLabel: string;
    level: number;
    rules: ExecutionOrderRule[];
}

interface ExecutionOrderResult {
    className: string;
    hierarchyPath: Array<{ name: string; label: string }>;
    selectedAttribute: string | null;
    rulesInExecutionOrder: ExecutionOrderRule[];
    classLevelGroups: ClassLevelGroup[];
    multisourceEnabled?: boolean;
}

export function RuleExecutionOrder() {
    const [searchTerm, setSearchTerm] = createSignal("");
    const [searchResults, setSearchResults] = createSignal<any[]>([]);
    const [isSearching, setIsSearching] = createSignal(false);
    
    const [selectedClass, setSelectedClass] = createSignal<string>("");
    const [selectedAttribute, setSelectedAttribute] = createSignal<string>("");
    const [attributeList, setAttributeList] = createSignal<string[]>([]);
    
    const [executionResult, setExecutionResult] = createSignal<ExecutionOrderResult | null>(null);
    const [isLoading, setIsLoading] = createSignal(false);
    
    const [expandedRules, setExpandedRules] = createSignal<Set<string>>(new Set());
    
    // Debounce timer for search
    let searchTimeout: NodeJS.Timeout | null = null;

    // Search for CI classes
    const performSearch = async () => {
        const term = searchTerm().trim();
        if (term.length < 2) {
            setSearchResults([]);
            return;
        }

        setIsSearching(true);
        try {
            const response = await fetch(`${SEARCH_API}?searchTerm=${encodeURIComponent(term)}`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'X-UserToken': window.g_ck,
                },
            });
            
            const data = await response.json();
            setSearchResults(data.result || data);
        } catch (error) {
            console.error('Error searching:', error);
            setSearchResults([]);
        }
        setIsSearching(false);
    };

    // Fetch execution order for selected class
    const fetchExecutionOrder = async (className: string, attribute?: string) => {
        setIsLoading(true);
        setExecutionResult(null);

        try {
            let url = `${EXECUTION_ORDER_API}?tableName=${encodeURIComponent(className)}`;
            if (attribute && attribute.trim()) {
                url += `&attribute=${encodeURIComponent(attribute.trim())}`;
            }

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'X-UserToken': window.g_ck,
                },
            });
            
            const data = await response.json();
            setExecutionResult(data.result || data);
            
            // Extract unique attributes for dropdown
            const result = data.result || data;
            if (result.rulesInExecutionOrder) {
                const attrs = new Set<string>();
                result.rulesInExecutionOrder.forEach((rule: ExecutionOrderRule) => {
                    if (rule.attributes && rule.attributes !== '*') {
                        rule.attributes.split(',').forEach(attr => {
                            const trimmed = attr.trim();
                            if (trimmed) attrs.add(trimmed);
                        });
                    }
                });
                setAttributeList(Array.from(attrs).sort());
            }
        } catch (error) {
            console.error('Error fetching execution order:', error);
        }
        setIsLoading(false);
    };

    // Handle class selection
    const selectClass = (className: string) => {
        setSelectedClass(className);
        setSelectedAttribute("");
        setSearchResults([]);
        setSearchTerm("");
        fetchExecutionOrder(className);
    };

    // Handle attribute selection
    const selectAttribute = (attribute: string) => {
        setSelectedAttribute(attribute);
        if (selectedClass()) {
            fetchExecutionOrder(selectedClass(), attribute);
        }
    };

    // Toggle rule expansion
    const toggleRuleExpansion = (sysId: string) => {
        const expanded = new Set(expandedRules());
        if (expanded.has(sysId)) {
            expanded.delete(sysId);
        } else {
            expanded.add(sysId);
        }
        setExpandedRules(expanded);
    };

    const handleSearchInput = (value: string) => {
        setSearchTerm(value);
        
        // Clear previous timeout
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }
        
        // Set new timeout for debounced search
        searchTimeout = setTimeout(() => {
            performSearch();
        }, 800); // Debounce delay: wait 800ms after user stops typing
    };

    return (
        <div class="rule-execution-order">
            <h1>Reconciliation Rule Execution Order</h1>
            <div class="description">
                <p>
                    View the exact order in which reconciliation rules will be executed for a selected CI class.
                    Optionally filter by a specific attribute to see which rules apply.
                </p>
            </div>

            {/* Class Selector Section */}
            <div class="selector-section">
                <h2>1. Select CI Class</h2>
                <div class="search-container">
                    <input
                        type="text"
                        placeholder="Search for CI class (e.g., cmdb_ci_server)..."
                        value={searchTerm()}
                        onInput={(e) => handleSearchInput(e.currentTarget.value)}
                        class="search-input"
                    />
                    {isSearching() && <span class="spinner-small">🔄</span>}
                </div>

                <Show when={searchResults().length > 0}>
                    <div class="search-results">
                        <For each={searchResults()}>
                            {(result) => (
                                <div 
                                    class="search-result-item"
                                    classList={{ selected: selectedClass() === result.name }}
                                    onClick={() => selectClass(result.name)}
                                >
                                    <div class="result-label">{result.label}</div>
                                    <div class="result-class-name">{result.name}</div>
                                </div>
                            )}
                        </For>
                    </div>
                </Show>

                <Show when={selectedClass()}>
                    <div class="selected-info">
                        <strong>Selected Class:</strong> {selectedClass()}
                    </div>
                </Show>
            </div>

            {/* Attribute Filter Section */}
            <Show when={selectedClass() && attributeList().length > 0}>
                <div class="selector-section">
                    <h2>2. Filter by Attribute (Optional)</h2>
                    <div class="attribute-filter">
                        <select
                            class="attribute-select"
                            value={selectedAttribute()}
                            onChange={(e) => selectAttribute(e.currentTarget.value)}
                        >
                            <option value="">-- All Attributes --</option>
                            <For each={attributeList()}>
                                {(attr) => <option value={attr}>{attr}</option>}
                            </For>
                        </select>
                        <Show when={selectedAttribute()}>
                            <button 
                                class="clear-button"
                                onClick={() => selectAttribute("")}
                            >
                                Clear
                            </button>
                        </Show>
                    </div>
                </div>
            </Show>

            {/* Loading State */}
            <Show when={isLoading()}>
                <div class="loading-section">
                    <div class="spinner"></div>
                    <p>Loading execution order...</p>
                </div>
            </Show>

            {/* Execution Order Results */}
            <Show when={executionResult()}>
                {(result) => (
                    <>
                        {/* Hierarchy Path */}
                        <div class="hierarchy-section">
                            <h2>Class Hierarchy</h2>
                            <div class="hierarchy-path">
                                <For each={result().hierarchyPath}>
                                    {(item, index) => (
                                        <>
                                            <span class="hierarchy-item">{item.label}</span>
                                            {index() < result().hierarchyPath.length - 1 && (
                                                <span class="hierarchy-arrow"> → </span>
                                            )}
                                        </>
                                    )}
                                </For>
                            </div>
                        </div>

                        {/* Multisource Warning */}
                        <Show when={result().multisourceEnabled === false}>
                            <div class="multisource-warning">
                                <div class="warning-icon">⚠️</div>
                                <div class="warning-content">
                                    <strong>Dynamic Reconciliation Rules Disabled</strong>
                                    <p>
                                        The system property <code>glide.identification_engine.multisource_enabled</code> is set to <strong>false</strong>.
                                        Dynamic reconciliation rules will not be executed or displayed in the order below.
                                    </p>
                                    <p>
                                        To enable dynamic rules, update this property:
                                        <a 
                                            href="/sys_properties_list.do?sysparm_query=name=glide.identification_engine.multisource_enabled" 
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            class="property-link"
                                        >
                                            Configure in System Properties →
                                        </a>
                                    </p>
                                </div>
                            </div>
                        </Show>

                        {/* Execution Order by Class Level */}
                        <div class="execution-section">
                            <h2>Rule Execution Order</h2>
                            <Show when={result().selectedAttribute}>
                                <p class="filter-notice">
                                    Showing rules for attribute: <strong>{result().selectedAttribute}</strong>
                                </p>
                            </Show>

                            <Show when={result().rulesInExecutionOrder.length === 0}>
                                <div class="no-rules">
                                    No reconciliation rules found for this class.
                                </div>
                            </Show>

                            <For each={result().classLevelGroups}>
                                {(classGroup) => (
                                    <div class="class-level-group">
                                        <h3 class="class-level-header">
                                            <span class="class-level-name">{classGroup.classLabel}</span>
                                            <span class="class-level-badge">Level {classGroup.level}</span>
                                        </h3>

                                        <Show when={classGroup.rules.length === 0}>
                                            <div class="no-rules-in-class">No rules defined at this level</div>
                                        </Show>

                                        <For each={classGroup.rules}>
                                            {(rule) => (
                                                <div 
                                                    class="rule-item"
                                                    classList={{
                                                        'inactive': !rule.active,
                                                        'highlighted': rule.matchesAttribute && result().selectedAttribute !== null,
                                                        'dimmed': !rule.matchesAttribute && result().selectedAttribute !== null
                                                    }}
                                                >
                                                    <div class="rule-main" onClick={() => toggleRuleExpansion(rule.sysId)}>
                                                        <div class="rule-order">
                                                            <span class="order-number">{rule.executionOrder}</span>
                                                        </div>
                                                        
                                                        <div class="rule-content">
                                                            <div class="rule-title-row">
                                                                <span class="rule-name">{rule.name}</span>
                                                                <div class="rule-badges">
                                                                    {/* Active/Inactive Badge */}
                                                                    <span 
                                                                        class="badge badge-status"
                                                                        classList={{
                                                                            'badge-active': rule.active,
                                                                            'badge-inactive': !rule.active
                                                                        }}
                                                                        title={rule.active ? 'Active' : 'Inactive'}
                                                                    >
                                                                        {rule.active ? '✓' : '✗'}
                                                                    </span>

                                                                    {/* Rule Type Badge */}
                                                                    <span 
                                                                        class="badge badge-type"
                                                                        classList={{
                                                                            'badge-dynamic': rule.ruleType === 'dynamic',
                                                                            'badge-static': rule.ruleType === 'static'
                                                                        }}
                                                                        title={rule.ruleType === 'dynamic' ? 'Dynamic Rule' : 'Static Rule'}
                                                                    >
                                                                        {rule.ruleType === 'dynamic' ? '⚡' : '📋'}
                                                                    </span>

                                                                    {/* Generic/Specific Badge */}
                                                                    <span 
                                                                        class="badge badge-scope"
                                                                        classList={{
                                                                            'badge-generic': rule.isGeneric,
                                                                            'badge-specific': !rule.isGeneric
                                                                        }}
                                                                        title={rule.isGeneric ? 'Generic (All Attributes)' : 'Specific Attributes'}
                                                                    >
                                                                        {rule.isGeneric ? '*' : '🎯'}
                                                                    </span>

                                                                    {/* Priority Badge (for static rules) */}
                                                                    <Show when={rule.ruleType === 'static'}>
                                                                        <span 
                                                                            class="badge badge-priority"
                                                                            title={`Priority: ${rule.priority}`}
                                                                        >
                                                                            P{rule.priority}
                                                                        </span>
                                                                    </Show>

                                                                    {/* Filter Condition Badge */}
                                                                    <Show when={rule.filterCondition && rule.filterCondition.trim()}>
                                                                        <span 
                                                                            class="badge badge-filter"
                                                                            title="Has filter condition"
                                                                        >
                                                                            🔍
                                                                        </span>
                                                                    </Show>
                                                                </div>
                                                            </div>

                                                            <div class="rule-details">
                                                                <span class="detail-item">
                                                                    <strong>Attributes:</strong> {rule.attributes || '*'}
                                                                </span>
                                                                <Show when={rule.discoverySource}>
                                                                    <span class="detail-item">
                                                                        <strong>Source:</strong> {rule.discoverySource}
                                                                    </span>
                                                                </Show>
                                                            </div>
                                                        </div>

                                                        <div class="expand-icon">
                                                            <span classList={{
                                                                'expanded': expandedRules().has(rule.sysId)
                                                            }}>
                                                                ▼
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Expandable Details */}
                                                    <Show when={expandedRules().has(rule.sysId)}>
                                                        <div class="rule-expanded">
                                                            <div class="expanded-section">
                                                                <strong>Rule ID:</strong> {rule.sysId}
                                                            </div>
                                                            <Show when={rule.filterCondition && rule.filterCondition.trim()}>
                                                                <div class="expanded-section">
                                                                    <strong>Filter Condition:</strong>
                                                                    <pre class="filter-condition">{rule.filterCondition}</pre>
                                                                </div>
                                                            </Show>
                                                            <Show when={rule.dataSource}>
                                                                <div class="expanded-section">
                                                                    <strong>Data Source:</strong> {rule.dataSource}
                                                                </div>
                                                            </Show>
                                                            <div class="expanded-section">
                                                                <strong>Class:</strong> {rule.classLabel} ({rule.className})
                                                            </div>
                                                        </div>
                                                    </Show>
                                                </div>
                                            )}
                                        </For>
                                    </div>
                                )}
                            </For>
                        </div>

                        {/* Legend */}
                        <div class="legend-section">
                            <h3>Legend</h3>
                            <div class="legend-grid">
                                <div class="legend-item">
                                    <span class="badge badge-active">✓</span>
                                    <span>Active Rule</span>
                                </div>
                                <div class="legend-item">
                                    <span class="badge badge-inactive">✗</span>
                                    <span>Inactive Rule</span>
                                </div>
                                <div class="legend-item">
                                    <span class="badge badge-dynamic">⚡</span>
                                    <span>Dynamic Rule</span>
                                </div>
                                <div class="legend-item">
                                    <span class="badge badge-static">📋</span>
                                    <span>Static Rule</span>
                                </div>
                                <div class="legend-item">
                                    <span class="badge badge-generic">*</span>
                                    <span>Generic (All Attributes)</span>
                                </div>
                                <div class="legend-item">
                                    <span class="badge badge-specific">🎯</span>
                                    <span>Specific Attributes</span>
                                </div>
                                <div class="legend-item">
                                    <span class="badge badge-priority">P1</span>
                                    <span>Priority Level</span>
                                </div>
                                <div class="legend-item">
                                    <span class="badge badge-filter">🔍</span>
                                    <span>Has Filter Condition</span>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </Show>
        </div>
    );
}
