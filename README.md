# CMDB Rule Explorer

Ein ServiceNow-Prototyp zur Exploration der CMDB-Tabellenhierarchie mit zugehörigen Identification- und Reconciliation-Regeln.

## Funktionen

- **Tabellenhierarchie**: Dynamisches Erkunden der CMDB-Tabellenhierarchie basierend auf `sys_db_object`
- **Regel-Anzeige**: Anzeige von Identification- und Reconciliation-Regeln für jede Tabelle
- **Interaktive UI**: SolidJS-basierte Benutzeroberfläche mit Tree-Navigation

## API Endpunkte

### 1. Hierarchy API
- **Path**: `/api/x_cmdb_prototype_cmdb_explorer/hierarchy`
- **Method**: GET
- **Parameter**: `tableName` (optional, Standard: `cmdb_ci`)
- **Beschreibung**: Liefert direkte Untertabellen einer gegebenen CMDB-Tabelle

### 2. Rules API
- **Path**: `/api/x_cmdb_prototype_cmdb_explorer/rules`  
- **Method**: GET
- **Parameter**: `tableName` (erforderlich)
- **Beschreibung**: Liefert Identification- und Reconciliation-Regeln für eine spezifische Tabelle

## Projektstruktur

```
src/
├── client/                    # SolidJS Frontend
│   ├── app.tsx               # Hauptkomponente
│   ├── app.css              # Styling
│   ├── index.html           # HTML Template
│   ├── main.tsx             # Entry Point
│   └── components/
│       ├── TreeNode.tsx     # Tree-Navigation Komponente
│       └── TreeNode.css     # Tree-Styling
├── fluent/                   # ServiceNow Fluent API
│   ├── index.now.ts         # API Registrierung
│   ├── cmdb-rest-api.now.ts # REST API Definition
│   └── ui-pages/
│       └── cmdb-explorer.now.ts # UI Page Definition
└── server/
    └── tsconfig.json        # TypeScript Konfiguration
```

## Setup und Deployment

1. **Dependencies installieren**:
   ```bash
   npm install
   ```

2. **Projekt bauen**:
   ```bash
   npm run build
   ```

3. **In ServiceNow deployieren**:
   ```bash
   npm run deploy
   ```

4. **UI Page aufrufen**: 
   - Navigieren zu: `/x_solidjs_example_cmdb_explorer.do`

## Verwendung

1. **Hierarchie erkunden**: Klicken Sie auf `[+]` neben einer Tabelle, um ihre Untertabellen zu laden
2. **Regeln anzeigen**: Klicken Sie auf den Tabellennamen, um die zugehörigen Identification- und Reconciliation-Regeln anzuzeigen
3. **Navigation**: Die Baumstruktur zeigt die vollständige CMDB-Klassenhierarchie

## Technische Details

- **Frontend**: SolidJS mit TypeScript
- **Backend**: ServiceNow Scripted REST APIs
- **Datenquellen**: 
  - `sys_db_object` für Tabellenhierarchie
  - `cmdb_identifier` für Identification Rules
  - `cmdb_reconciliation_rule` für Reconciliation Rules

## Entwicklung

- Die APIs verwenden GlideRecord für Datenbankabfragen
- Das Frontend nutzt SolidJS Signals für Reaktivität  
- Alle Komponenten sind TypeScript-typisiert
- CSS verwendet moderne Flexbox-Layouts

## Nächste Schritte

- Erweiterte Filterung und Suche
- Export-Funktionalität für Regeln
- Performance-Optimierungen für große Hierarchien
- Zusätzliche Rule-Typen (Discovery, etc.)