import { createSignal, createResource, For, Show } from "solid-js";
import './ReconciliationManager.css';

// Extend Window interface to include g_ck property
declare global {
    interface Window {
        g_ck: string
    }
}

const SEARCH_API = "/api/x_solidjs_example/cmdb_explorer/search";
const ANALYZE_API = "/api/x_solidjs_example/cmdb_explorer/reconciliation/analyze";
const LOOKUP_API = "/api/x_solidjs_example/cmdb_explorer/reconciliation/lookup";

interface AnalyzeResult {
    className: string;
    hierarchyPath: Array<{ name: string; label: string }>;
    allRules: Array<any>;
    effectiveRules: Array<{
        attribute: string;
        rule: any;
        precedenceLevel: number;
        precedenceReason: string;
    }>;
    conflicts: Array<{
        attribute: string;
        conflictingRules: Array<any>;
        reason: string;
    }>;
    warnings: Array<{
        type: string;
        message: string;
        affectedAttributes?: string[];
    }>;
}

interface LookupResult {
    className: string;
    requestedAttributes: string[];
    matchingRules: Array<{
        attribute: string;
        rules: Array<any>;
        effectiveRule: any;
        alternativeRules: Array<any>;
        warning?: string;
    }>;
}

export function ReconciliationManager() {
    const [selectedClass, setSelectedClass] = createSignal<string>("");
    const [searchTerm, setSearchTerm] = createSignal("");
    const [searchResults, setSearchResults] = createSignal<any[]>([]);
    const [isSearching, setIsSearching] = createSignal(false);
    
    const [analyzeResult, setAnalyzeResult] = createSignal<AnalyzeResult | null>(null);
    const [isAnalyzing, setIsAnalyzing] = createSignal(false);
    
    const [attributeInput, setAttributeInput] = createSignal("");
    const [lookupResult, setLookupResult] = createSignal<LookupResult | null>(null);
    const [isLookingUp, setIsLookingUp] = createSignal(false);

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

    // Analyze selected class
    const analyzeClass = async (className: string) => {
        setSelectedClass(className);
        setAnalyzeResult(null);
        setLookupResult(null);
        setIsAnalyzing(true);

        try {
            const response = await fetch(`${ANALYZE_API}?tableName=${encodeURIComponent(className)}`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'X-UserToken': window.g_ck,
                },
            });
            
            const data = await response.json();
            setAnalyzeResult(data.result || data);
        } catch (error) {
            console.error('Error analyzing:', error);
        }
        setIsAnalyzing(false);
    };

    // Lookup attributes
    const lookupAttributes = async () => {
        const attrs = attributeInput()
            .split(',')
            .map(a => a.trim())
            .filter(a => a.length > 0);

        if (attrs.length === 0 || !selectedClass()) {
            return;
        }

        setIsLookingUp(true);
        try {
            const response = await fetch(LOOKUP_API, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-UserToken': window.g_ck,
                },
                body: JSON.stringify({
                    tableName: selectedClass(),
                    attributes: attrs
                }),
            });
            
            const data = await response.json();
            setLookupResult(data.result || data);
        } catch (error) {
            console.error('Error looking up attributes:', error);
        }
        setIsLookingUp(false);
    };

    const getPrecedenceLevelBadge = (level: number) => {
        if (level === 1) return { class: 'precedence-high', text: 'Highest Precedence' };
        if (level === 2) return { class: 'precedence-medium', text: 'Medium Precedence' };
        return { class: 'precedence-low', text: 'Low Precedence' };
    };

    const handleSearchInput = (value: string) => {
        setSearchTerm(value);
        setTimeout(() => {
            if (searchTerm() === value) {
                performSearch();
            }
        }, 300);
    };

    return (
        <div class="reconciliation-manager">
            <h1>Reconciliation Rule Manager</h1>
            <div class="description">
                <p>Analyze reconciliation rules, detect conflicts, and understand rule precedence for CMDB classes.</p>
            </div>

            {/* Class Selector */}
            <div class="class-selector-section">
                <h2>1. Select CI Class</h2>
                <div class="search-input-container">
                    <input
                        type="text"
                        placeholder="Search for CI class..."
                        value={searchTerm()}
                        onInput={(e) => handleSearchInput(e.currentTarget.value)}
                        class="search-input"
                    />
                    {isSearching() && <div class="search-spinner">🔄</div>}
                </div>

                <Show when={searchResults().length > 0}>
                    <div class="search-results-compact">
                        <For each={searchResults()}>
                            {(result) => (
                                <div 
                                    class="search-result-item-compact"
                                    classList={{ selected: selectedClass() === result.name }}
                                    onClick={() => analyzeClass(result.name)}
                                >
                                    <strong>{result.label}</strong> ({result.name})
                                </div>
                            )}
                        </For>
                    </div>
                </Show>

                <Show when={selectedClass()}>
                    <div class="selected-class-info">
                        <strong>Selected:</strong> {selectedClass()}
                    </div>
                </Show>
            </div>

            {/* Analysis Results */}
            <Show when={isAnalyzing()}>
                <div class="loading-section">
                    <div class="spinner"></div>
                    <p>Analyzing reconciliation rules...</p>
                </div>
            </Show>

            <Show when={analyzeResult()}>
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

                        {/* Conflicts */}
                        <Show when={result().conflicts.length > 0}>
                            <div class="conflicts-section">
                                <h2>⚠️ Conflicts Detected</h2>
                                <For each={result().conflicts}>
                                    {(conflict) => (
                                        <div class="conflict-card">
                                            <h3>Attribute: {conflict.attribute}</h3>
                                            <p class="conflict-reason">{conflict.reason}</p>
                                            <div class="conflicting-rules">
                                                <For each={conflict.conflictingRules}>
                                                    {(rule) => (
                                                        <div class="conflict-rule">
                                                            <strong>{rule.name}</strong>
                                                            <span class="rule-detail">Class: {rule.classLabel}</span>
                                                            <span class="rule-detail">Priority: {rule.priority}</span>
                                                        </div>
                                                    )}
                                                </For>
                                            </div>
                                        </div>
                                    )}
                                </For>
                            </div>
                        </Show>

                        {/* Warnings */}
                        <Show when={result().warnings.length > 0}>
                            <div class="warnings-section">
                                <h2>⚡ Warnings</h2>
                                <For each={result().warnings}>
                                    {(warning) => (
                                        <div class="warning-card">
                                            <p>{warning.message}</p>
                                        </div>
                                    )}
                                </For>
                            </div>
                        </Show>

                        {/* Effective Rules */}
                        <div class="effective-rules-section">
                            <h2>Effective Reconciliation Rules</h2>
                            <p class="section-description">
                                These are the rules that will actually be applied, after precedence resolution:
                            </p>
                            
                            <Show when={result().effectiveRules.length === 0}>
                                <div class="no-rules">No effective reconciliation rules found.</div>
                            </Show>

                            <div class="rules-grid">
                                <For each={result().effectiveRules}>
                                    {(effective) => {
                                        const badge = getPrecedenceLevelBadge(effective.precedenceLevel);
                                        return (
                                            <div class="rule-card">
                                                <div class="rule-header">
                                                    <h3>{effective.attribute === '*' ? 'Apply to All' : effective.attribute}</h3>
                                                    <span class={`precedence-badge ${badge.class}`}>
                                                        {badge.text}
                                                    </span>
                                                </div>
                                                <div class="rule-body">
                                                    <div class="rule-info-row">
                                                        <span class="label">Rule Name:</span>
                                                        <span class="value">{effective.rule.name}</span>
                                                    </div>
                                                    <div class="rule-info-row">
                                                        <span class="label">Class:</span>
                                                        <span class="value">
                                                            {effective.rule.classLabel}
                                                            {effective.rule.isDirect && 
                                                                <span class="direct-badge">DIRECT</span>
                                                            }
                                                        </span>
                                                    </div>
                                                    <div class="rule-info-row">
                                                        <span class="label">Priority:</span>
                                                        <span class="value">{effective.rule.priority}</span>
                                                    </div>
                                                    <div class="rule-info-row">
                                                        <span class="label">Reason:</span>
                                                        <span class="value reason">{effective.precedenceReason}</span>
                                                    </div>
                                                    <Show when={effective.rule.discoverySource}>
                                                        <div class="rule-info-row">
                                                            <span class="label">Source:</span>
                                                            <span class="value">{effective.rule.discoverySource}</span>
                                                        </div>
                                                    </Show>
                                                </div>
                                            </div>
                                        );
                                    }}
                                </For>
                            </div>
                        </div>

                        {/* All Rules */}
                        <div class="all-rules-section">
                            <h2>All Rules (Including Overridden)</h2>
                            <p class="section-description">
                                Complete list of all rules found in the hierarchy:
                            </p>
                            <div class="rules-table-container">
                                <table class="rules-table">
                                    <thead>
                                        <tr>
                                            <th>Attribute(s)</th>
                                            <th>Rule Name</th>
                                            <th>Class</th>
                                            <th>Priority</th>
                                            <th>Status</th>
                                            <th>Type</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <For each={result().allRules}>
                                            {(rule) => (
                                                <tr classList={{ inactive: !rule.active }}>
                                                    <td>{rule.attributes}</td>
                                                    <td>{rule.name}</td>
                                                    <td>
                                                        {rule.classLabel}
                                                        {rule.isDirect && <span class="table-direct-badge">DIRECT</span>}
                                                    </td>
                                                    <td>{rule.priority}</td>
                                                    <td>
                                                        <span class={rule.active ? 'status-active' : 'status-inactive'}>
                                                            {rule.active ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {rule.isApplyToAll ? 
                                                            <span class="type-apply-all">Apply to All</span> : 
                                                            <span class="type-specific">Specific</span>
                                                        }
                                                    </td>
                                                </tr>
                                            )}
                                        </For>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </Show>

            {/* Attribute Lookup */}
            <Show when={selectedClass()}>
                <div class="attribute-lookup-section">
                    <h2>2. Lookup Rules by Attributes</h2>
                    <p class="section-description">
                        Enter one or more attribute names (comma-separated) to see which reconciliation rules would handle them:
                    </p>
                    
                    <div class="lookup-input-group">
                        <input
                            type="text"
                            placeholder="e.g., serial_number, name, ip_address"
                            value={attributeInput()}
                            onInput={(e) => setAttributeInput(e.currentTarget.value)}
                            class="attribute-input"
                        />
                        <button 
                            onClick={lookupAttributes}
                            disabled={!attributeInput().trim() || isLookingUp()}
                            class="lookup-button"
                        >
                            {isLookingUp() ? 'Looking up...' : 'Lookup Rules'}
                        </button>
                    </div>

                    <Show when={lookupResult()}>
                        {(result) => (
                            <div class="lookup-results">
                                <h3>Lookup Results for: {result().className}</h3>
                                <For each={result().matchingRules}>
                                    {(match) => (
                                        <div class="attribute-match-card">
                                            <div class="attribute-match-header">
                                                <h4>Attribute: {match.attribute}</h4>
                                                {match.warning && (
                                                    <span class="warning-badge">{match.warning}</span>
                                                )}
                                            </div>
                                            
                                            <Show when={match.effectiveRule}>
                                                <div class="effective-rule-highlight">
                                                    <strong>✓ Effective Rule:</strong>
                                                    <div class="rule-details">
                                                        <div>{match.effectiveRule.rule.name}</div>
                                                        <div class="rule-meta">
                                                            {match.effectiveRule.rule.classLabel} | 
                                                            Priority: {match.effectiveRule.rule.priority} | 
                                                            {match.effectiveRule.reason}
                                                        </div>
                                                    </div>
                                                </div>
                                            </Show>

                                            <Show when={match.alternativeRules.length > 0}>
                                                <div class="alternative-rules">
                                                    <strong>Alternative Rules (Lower Precedence):</strong>
                                                    <For each={match.alternativeRules}>
                                                        {(alt) => (
                                                            <div class="alt-rule">
                                                                <div>{alt.rule.name}</div>
                                                                <div class="rule-meta-small">
                                                                    {alt.rule.classLabel} | Priority: {alt.rule.priority}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </For>
                                                </div>
                                            </Show>
                                        </div>
                                    )}
                                </For>
                            </div>
                        )}
                    </Show>
                </div>
            </Show>
        </div>
    );
}
