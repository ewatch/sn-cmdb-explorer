import { createSignal, For, Show } from "solid-js";
import './SearchBox.css';

// Extend Window interface to include g_ck property
declare global {
    interface Window {
        g_ck: string
    }
}

const SEARCH_API = "/api/x_solidjs_example/cmdb_explorer/search";

interface SearchResult {
    name: string;
    label: string;
    hierarchyPath: Array<{
        name: string;
        label: string;
    }>;
    hasChildren: boolean;
}

interface SearchBoxProps {
    onTableSelect: (tableName: string, hierarchyPath: SearchResult['hierarchyPath']) => void;
}

export function SearchBox(props: SearchBoxProps) {
    const [searchTerm, setSearchTerm] = createSignal("");
    const [searchResults, setSearchResults] = createSignal<SearchResult[]>([]);
    const [isSearching, setIsSearching] = createSignal(false);
    const [showResults, setShowResults] = createSignal(false);

    const performSearch = async () => {
        const term = searchTerm().trim();
        if (term.length < 2) {
            setSearchResults([]);
            setShowResults(false);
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
            setShowResults(true);
        } catch (error) {
            console.error('Error searching:', error);
            setSearchResults([]);
            setShowResults(false);
        }
        setIsSearching(false);
    };

    const handleInputChange = (value: string) => {
        setSearchTerm(value);
        // Debounce search
        setTimeout(() => {
            if (searchTerm() === value) {
                performSearch();
            }
        }, 300);
    };

    const handleResultClick = (result: SearchResult) => {
        props.onTableSelect(result.name, result.hierarchyPath);
        setShowResults(false);
        setSearchTerm("");
    };

    const clearSearch = () => {
        setSearchTerm("");
        setSearchResults([]);
        setShowResults(false);
    };

    return (
        <div class="search-box">
            <div class="search-input-container">
                <input
                    type="text"
                    placeholder="Suche nach CI-Klasse oder Label..."
                    value={searchTerm()}
                    onInput={(e: any) => handleInputChange(e.target.value)}
                    class="search-input"
                />
                {searchTerm() && (
                    <button onClick={clearSearch} class="clear-button">✕</button>
                )}
                {isSearching() && <div class="search-spinner">🔄</div>}
            </div>
            
            <Show when={showResults() && searchResults().length > 0}>
                <div class="search-results">
                    <For each={searchResults()}>
                        {(result) => (
                            <div class="search-result-item" onClick={() => handleResultClick(result)}>
                                <div class="result-main">
                                    <strong>{result.label}</strong> ({result.name})
                                </div>
                                <div class="result-hierarchy">
                                    <span class="hierarchy-label">Pfad: </span>
                                    <For each={result.hierarchyPath}>
                                        {(pathItem, index) => (
                                            <>
                                                <span class="hierarchy-item">{pathItem.label}</span>
                                                {index() < result.hierarchyPath.length - 1 && (
                                                    <span class="hierarchy-separator"> → </span>
                                                )}
                                            </>
                                        )}
                                    </For>
                                </div>
                            </div>
                        )}
                    </For>
                </div>
            </Show>
            
            <Show when={showResults() && searchResults().length === 0 && !isSearching()}>
                <div class="search-results">
                    <div class="no-results">Keine Ergebnisse für "{searchTerm()}" gefunden.</div>
                </div>
            </Show>
        </div>
    );
}