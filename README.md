# CMDB Rule Explorer

Ein ServiceNow-Prototyp zur Exploration der CMDB-Tabellenhierarchie mit zugehörigen Identification- und Reconciliation-Regeln.

## Funktionen

### CMDB Explorer Tab
- **Tabellenhierarchie**: Dynamisches Erkunden der CMDB-Tabellenhierarchie basierend auf `sys_db_object`
- **Regel-Anzeige**: Anzeige von Identification- und Reconciliation-Regeln für jede Tabelle
- **Interaktive UI**: SolidJS-basierte Benutzeroberfläche mit Tree-Navigation

### Reconciliation Manager Tab 🆕
- **Konflikt-Erkennung**: Automatische Erkennung von Regelkonflikten
- **Precedence-Visualisierung**: Klare Darstellung der Regel-Prioritäten basierend auf ServiceNow's 3-stufigem Precedence-System
- **Attribut-Lookup**: Eingabe von Attributen zur Anzeige der zugehörigen Reconciliation-Regeln
- **Hierarchie-Pfad**: Visualisierung der Vererbungskette von `cmdb_ci` zur ausgewählten Klasse

📖 **Detaillierte Dokumentation**: Siehe [RECONCILIATION_MANAGER.md](./RECONCILIATION_MANAGER.md)

## API Endpunkte

### CMDB Explorer APIs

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

### Reconciliation Manager APIs 🆕

### 3. Reconciliation Analyze API
- **Path**: `/api/x_solidjs_example/cmdb_explorer/reconciliation/analyze`
- **Method**: GET
- **Parameter**: `tableName` (erforderlich)
- **Beschreibung**: Analysiert alle Reconciliation-Regeln für eine Klasse, erkennt Konflikte und berechnet Precedence

### 4. Reconciliation Lookup API
- **Path**: `/api/x_solidjs_example/cmdb_explorer/reconciliation/lookup`
- **Method**: POST
- **Body**: `{ "tableName": "string", "attributes": ["string"] }`
- **Beschreibung**: Sucht Reconciliation-Regeln für spezifische Attribute

## Projektstruktur

```
src/
├── client/                    # SolidJS Frontend
│   ├── app.tsx               # Hauptkomponente mit Tab-Navigation
│   ├── app.css              # Styling
│   ├── index.html           # HTML Template
│   ├── main.tsx             # Entry Point
│   └── components/
│       ├── TreeNode.tsx     # Tree-Navigation Komponente
│       ├── TreeNode.css     # Tree-Styling
│       ├── SearchBox.tsx    # Suchbox für CI-Klassen
│       ├── SearchBox.css    # Suchbox-Styling
│       ├── ReconciliationManager.tsx  # 🆕 Reconciliation Rule Manager
│       └── ReconciliationManager.css  # 🆕 Manager-Styling
├── fluent/                   # ServiceNow Fluent API
│   ├── index.now.ts         # API Registrierung
│   ├── cmdb-rest-api.now.ts # REST API Definition (erweitert)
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

### CMDB Explorer Tab

1. **Hierarchie erkunden**: Klicken Sie auf `[+]` neben einer Tabelle, um ihre Untertabellen zu laden
2. **Regeln anzeigen**: Klicken Sie auf den Tabellennamen, um die zugehörigen Identification- und Reconciliation-Regeln anzuzeigen
3. **Navigation**: Die Baumstruktur zeigt die vollständige CMDB-Klassenhierarchie

### Reconciliation Manager Tab 🆕

1. **CI-Klasse auswählen**: Suchen und wählen Sie eine CI-Klasse zur Analyse
2. **Analyse-Ergebnisse prüfen**:
   - Hierarchie-Pfad ansehen
   - Konflikte und Warnungen überprüfen
   - Effektive Regeln nach Precedence-Auflösung sehen
   - Alle Regeln in der Hierarchie anzeigen
3. **Attribut-Lookup**: Attribute eingeben (komma-separiert) um zu sehen, welche Regeln sie abdecken

📖 Siehe [RECONCILIATION_MANAGER.md](./RECONCILIATION_MANAGER.md) für detaillierte Anleitung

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
- ✅ Reconciliation Rule Manager mit Konflikt-Erkennung
- ✅ Attribut-basierte Regel-Suche
- ✅ Precedence-Visualisierung

## Dokumentation

- [README.md](./README.md) - Hauptdokumentation
- [RECONCILIATION_MANAGER.md](./RECONCILIATION_MANAGER.md) - Reconciliation Manager Anleitung
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment-Anleitung
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Fehlerbehebung