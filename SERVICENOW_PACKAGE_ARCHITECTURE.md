# ServiceNow SDK Package Architecture

A comprehensive guide to understanding and using the ServiceNow SDK ecosystem in this project.

## Table of Contents

1. [Overview](#overview)
2. [Package Ecosystem Structure](#package-ecosystem-structure)
3. [Three Categories of APIs](#three-categories-of-servicenow-types--apis)
4. [How the Project Uses ServiceNow Components](#how-the-project-uses-servicenow-components)
5. [Quick Reference Guide](#quick-reference-when-to-use-each-package)
6. [Key Architectural Insights](#key-architectural-insights)
7. [Environment Requirements](#environment-requirements)
8. [Implementation Patterns](#implementation-patterns)
9. [Next Steps for Extension](#recommended-next-steps-for-your-project)

---

## Overview

The ServiceNow SDK is a modern, source-driven development framework that allows developers to define ServiceNow applications using TypeScript/JavaScript instead of the traditional UI-based configuration. This project uses the **ServiceNow Fluent** language (a declarative DSL implemented in TypeScript) to define application metadata that gets compiled and deployed to ServiceNow instances.

### Key Benefits of This Approach

- **Version Control**: All application metadata is in code, not in the database
- **Type Safety**: Full TypeScript support for API definitions and server-side scripts
- **Reproducible Deployments**: Consistent, automated deployment process
- **Modern Development**: Works with npm, pnpm, Git, and standard CI/CD pipelines

---

## Package Ecosystem Structure

The ServiceNow SDK consists of **11 interconnected packages** (mostly versioned at `4.0.0`), organized into a clear dependency hierarchy:

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    @servicenow/sdk (4.0.0)                  │
│                     [Main Entry Point]                       │
│                                                               │
│  Exports: ./api, ./lsp, ./core, ./global, ./browser         │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
   ┌────────────┐  ┌─────────────┐  ┌──────────────┐
   │  sdk-core  │  │  sdk-cli    │  │   sdk-api    │
   │  (4.0.0)   │  │  (4.0.0)    │  │   (4.0.0)    │
   │ [Runtime]  │  │ [Tools]     │  │[Orchestration]
   └────────────┘  └─────────────┘  └──────────────┘
        │                │                │
        │                └────────┬───────┘
        │                         │
        ▼                         ▼
   ┌──────────────┐      ┌──────────────────────┐
   │ glide (26.x) │      │ sdk-build-core (4.0) │
   │ [Types]      │      │ [Build Infrastructure]
   └──────────────┘      └──────────────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
                    ▼                           ▼
            ┌──────────────────┐      ┌──────────────────┐
            │ sdk-repack (4.0) │      │sdk-build-plugins │
            │[Bundling]        │      │[Specialized Logic]
            └──────────────────┘      └──────────────────┘
                    │
                    ▼
            ┌──────────────────────────┐
            │ isomorphic-rollup (1.2.1)│
            │[Cross-env Rollup Plugins]│
            └──────────────────────────┘
```

### Package Dependency Matrix

| Package Name | Version | Primary Role | Key Dependencies | Node Requirement |
|:---|:---|:---|:---|:---|
| **`@servicenow/sdk`** | 4.0.0 | Main SDK entry point | `sdk-core`, `sdk-cli` (opt), `sdk-api` (opt) | ≥20.18.0 |
| **`@servicenow/sdk-core`** | 4.0.0 | Base runtime & types | None (Core Leaf) | ≥20.18.0 |
| **`@servicenow/sdk-api`** | 4.0.0 | API orchestration & templates | `sdk-build-core`, `sdk-build-plugins` | ≥20.18.0 |
| **`@servicenow/sdk-cli`** | 4.0.0 | Command line interface | `sdk-api`, `sdk-build-core` | ≥20.18.0 |
| **`@servicenow/sdk-build-core`** | 4.0.0 | Build system infrastructure | `sdk-core` | ≥20.18.0 |
| **`@servicenow/sdk-build-plugins`** | 4.0.0 | Specialized build logic | `glide`, `sdk-build-core`, `sdk-repack` | ≥20.18.0 |
| **`@servicenow/sdk-repack`** | 4.0.0 | Artifact transformation/bundling | `isomorphic-rollup`, `sdk-build-core` | ≥20.18.0 |
| **`@servicenow/glide`** | 26.0.1 | Glide API type definitions | None (Type Leaf) | ≥16.16.0 |
| **`@servicenow/isomorphic-rollup`** | 1.2.1 | Cross-environment Rollup plugins | `sass` | Any |
| **`@servicenow/sdk-repack`** | 4.0.0 | NPM package bundling | `isomorphic-rollup` | ≥20.18.0 |
| **`@servicenow/eslint-plugin-sdk-app-plugin`** | 4.0.0 | Rhino compatibility linting | None | ≥20.18.0 |

### Build Pipeline Chain

```
Source Code (*.now.ts, *.tsx)
    ↓
sdk-build-core (TypeScript compilation, code transformation)
    ↓
sdk-build-plugins (ServiceNow-specific transformations)
    ↓
sdk-repack (NPM package bundling)
    ↓
isomorphic-rollup (Cross-environment bundling)
    ↓
Deployable Artifacts
    ↓
ServiceNow Instance
```

---

## Three Categories of ServiceNow Types & APIs

### Category A: Fluent SDK (`@servicenow/sdk/core`) ← **Primary Development API**

The **Fluent SDK** is used to define application metadata programmatically in TypeScript. This is the core API for this project.

**Package Location**: `/node_modules/@servicenow/sdk-core/`

**Source Structure**:
```
sdk-core/src/
├── db/                    → Table, Record, Column definitions
│   ├── Table.ts          → Table() function
│   ├── Column.ts         → Column base types
│   ├── StringColumn.ts   → String field type
│   ├── IntegerColumn.ts  → Integer field type
│   ├── DateTimeColumn.ts → DateTime field type
│   ├── BooleanColumn.ts  → Boolean field type
│   ├── ReferenceColumn.ts → Reference field type
│   └── ChoiceColumn.ts   → Choice field type
├── ui/                    → UI definition components
│   ├── UiPage.ts         → Page hosting component
│   ├── UiAction.ts       → Action definition
│   └── List.ts           → List definition
├── rest/                  → REST API definitions
│   └── RestApi.ts        → REST API router
├── script/                → Script-based definitions
│   └── ScriptInclude.ts  → Server-side script class
├── app/                   → Application-level definitions
│   └── App.ts            → Application root
├── sys/                   → System-level definitions
│   └── Table.ts          → System table definitions
├── util/                  → Utility helpers
│   ├── Now.ts            → ID generation utilities
│   └── Constants.ts      → Global constants
└── fluent/                → Fluent language helpers
```

**Key Exports**:

```typescript
// Database Metadata Definition
import { 
  Table,              // Define a table
  StringColumn,       // String field (varchar)
  IntegerColumn,      // Integer field
  DateTimeColumn,     // DateTime field
  BooleanColumn,      // Boolean field
  ReferenceColumn,    // Reference to another table
  ChoiceColumn,       // Dropdown/choice field
  TextColumn,         // Long text field
  DecimalColumn,      // Decimal/float field
  CurrencyColumn      // Currency field
} from '@servicenow/sdk/core'

// REST API Definition
import { RestApi } from '@servicenow/sdk/core'

// UI Page Definition
import { UiPage, UiAction } from '@servicenow/sdk/core'

// Script Include Definition
import { ScriptInclude } from '@servicenow/sdk/core'

// Global Type Definitions (required in all *.now.ts files)
import '@servicenow/sdk/global'
```

**Common Properties Across Definitions**:

```typescript
// $id: Unique identifier for the artifact
// name: Internal name (no spaces)
// label: Display name in ServiceNow UI
// description: Human-readable description
// owner: User/group that owns the definition
// import_set: Data import set configuration
// custom: Boolean indicating if it's a custom artifact
```

---

### Category B: Glide Scriptable APIs (`@servicenow/glide`) ← **Server-Side Script API**

The **Glide API** provides TypeScript type definitions for ServiceNow's traditional server-side JavaScript APIs. These types are used within the `script` tagged templates in Fluent definitions.

**Package Location**: `/node_modules/@servicenow/glide/`

**Type File Structure**:
```
glide/dist/
├── types/                 → Core type definitions
│   ├── GlideRecord.d.ts   → Database query/manipulation
│   ├── GlideSystem.d.ts   → System functions (gs object)
│   ├── GlideDateTime.d.ts → Date/time operations
│   ├── GlideElement.d.ts  → Field-level operations
│   ├── RESTAPIRequest.d.ts  → REST request context
│   ├── RESTAPIResponse.d.ts → REST response context
│   └── index.d.ts         → Main type exports
├── sn_cmdb/               → CMDB-specific APIs
│   └── index.d.ts         → CMDB operations
├── sn_auth/               → Authentication APIs
├── sn_discovery/          → Discovery-specific APIs
├── sn_notification/       → Notification APIs
├── sn_ui/                 → UI-related APIs
├── sn_dt/                 → Data Table APIs
├── sn_clotho/             → Flow Designer APIs
├── sn_ais/                → Generative AI APIs
└── util/                  → Utility functions
```

**Core Types Available**:

```typescript
// Database operations
GlideRecord                 // Query and manipulate records
GlideElement               // Work with individual fields
GlideQuery                 // Query builder
GlideAggregate            // Aggregate queries

// System functions (usually accessed via 'gs' global)
GlideSystem               // System-level operations
  gs.info()               // Log info message
  gs.warn()               // Log warning message
  gs.error()              // Log error message
  gs.getUser()            // Get current user
  gs.getSession()         // Get session info

// Date/time
GlideDateTime             // Date/time object
GlideDate                 // Date only
GlideTime                 // Time only
GlideTimezone            // Timezone operations

// REST API context (inside script handlers)
RESTAPIRequest           // Request object (headers, params, body)
RESTAPIResponse          // Response object (setStatus, setBody)

// CMDB-specific (from sn_cmdb namespace)
IdentificationEngine     // CMDB identification operations
ReconciliationEngine     // CMDB reconciliation
```

**Namespace Imports**:

```typescript
// Import from specific namespaces
import type { IdentificationEngine } from '@servicenow/glide/sn_cmdb'
import type { NotificationService } from '@servicenow/glide/sn_notification'
import type { DiscoverySchedule } from '@servicenow/glide/sn_discovery'

// Or use wildcard import for all types
import type * as GlideTypes from '@servicenow/glide'
```

---

### Category C: Local Project Extensions ← **Browser-Side Globals**

Project-specific TypeScript definitions that extend the global `Window` interface and other browser globals specific to ServiceNow.

**Location**: `src/client/global.d.ts`

**Purpose**: Provides type safety for ServiceNow-injected globals in the browser environment.

**Example**:
```typescript
declare global {
  interface Window {
    g_ck: string              // CSRF token for API authentication
    g_user: {                 // Current user object
      userName: string
      userId: string
      realName: string
    }
    // Add other ServiceNow globals as needed
  }
}
```

---

## How the Project Uses ServiceNow Components

This project demonstrates all major Fluent API patterns. Here are the concrete implementations:

### Pattern 1: Backend Metadata Definition (Table)

**File**: `src/fluent/tables/incident.now.ts`

```typescript
import '@servicenow/sdk/global'
import { Table, StringColumn, DateTimeColumn, IntegerColumn } from '@servicenow/sdk/core'

export const x_cmdb_explorer_incident = Table({
    name: 'x_cmdb_explorer_incident',
    label: 'Incident',
    extends: 'task',                    // Extend from base 'task' table
    description: 'Custom incident table for CMDB Explorer',
    
    schema: {
        number: StringColumn({
            label: 'Number',
            maxLength: 40,
            read_only: true,
            default: 'javascript:global.getNextObjNumberPadded();'
        }),
        x_cmdb_explorer_short_description: StringColumn({
            label: 'Short Description',
            maxLength: 160,
            mandatory: true,            // Required field
        }),
        x_cmdb_explorer_description: StringColumn({
            label: 'Description',
            maxLength: 4000,
        }),
        x_cmdb_explorer_status: StringColumn({
            label: 'Status',
            maxLength: 40,
            choices: {
                new: { label: 'New', sequence: 0 },
                in_progress: { label: 'In Progress', sequence: 1 },
                on_hold: { label: 'On Hold', sequence: 2 },
                resolved: { label: 'Resolved', sequence: 3 },
                closed: { label: 'Closed', sequence: 4 },
            },
            default: 'new',
        }),
        x_cmdb_explorer_priority: IntegerColumn({
            label: 'Priority',
            choices: {
                '1': { label: 'Critical', sequence: 0 },
                '2': { label: 'High', sequence: 1 },
                '3': { label: 'Moderate', sequence: 2 },
                '4': { label: 'Low', sequence: 3 },
            },
            default: '3',
        }),
        x_cmdb_explorer_opened_at: DateTimeColumn({
            label: 'Opened At',
            default: 'javascript:new GlideDateTime().getDisplayValue();',
        }),
        x_cmdb_explorer_resolved_at: DateTimeColumn({
            label: 'Resolved At',
        }),
    },
    
    // Access Control
    accessible_from: 'public',
    caller_access: 'tracking',
    
    // CRUD Operations
    actions: ['create', 'read', 'update', 'delete'],
    allow_web_service_access: true,
    
    // Auto-numbering
    auto_number: {
        prefix: 'INC',
        number: 1000,
        number_of_digits: 7
    }
})
```

**Key Concepts**:
- `name`: Internal table identifier (used in code)
- `label`: Human-readable name displayed in ServiceNow UI
- `schema`: Field definitions object
- `choices`: Dropdown options with sequences (order)
- `mandatory`: Required field validation
- `default`: JavaScript expression or static value
- `extends`: Inherit from existing table (inheritance)
- `actions`: CRUD capabilities

---

### Pattern 2: Scripted REST API (Fluent + Glide)

**File**: `src/fluent/cmdb-rest-api.now.ts`

```typescript
import { RestApi } from '@servicenow/sdk/core'

RestApi({
    $id: Now.ID['cmdb-explorer-api'],
    name: 'CMDB Explorer API',
    service_id: 'cmdb_explorer',
    description: 'API for exploring CMDB table hierarchy and rules',
    consumes: 'application/json',
    produces: 'application/json',
    
    routes: [
        {
            $id: Now.ID['cmdb-hierarchy-get'],
            name: 'hierarchy',
            path: '/hierarchy',
            description: 'Get child tables of a CMDB table',
            
            parameters: [
                {
                    name: 'tableName',
                    required: false,
                    $id: Now.ID['cmdb-hierarchy-get-tableName'],
                    shortDescription: 'The name of the table to get children for. Defaults to cmdb_ci if not provided.'
                }
            ],
            
            method: 'GET',
            
            script: script`
                // Inside script block: Pure ES5 JavaScript with Glide APIs
                // TypeScript features are NOT available here!
                // This is compiled to ES5 for ServiceNow Rhino engine
                
                (function process(request, response) {
                    var tableName = request.queryParams.tableName;
                    var children = [];

                    if (!tableName) {
                        tableName = 'cmdb_ci';  // Default starting point
                    }

                    try {
                        // GlideRecord for querying sys_db_object table
                        var grTable = new GlideRecord('sys_db_object');
                        grTable.addQuery('super_class.name', tableName);
                        grTable.query();

                        while (grTable.next()) {
                            var childTableName = grTable.getValue('name');
                            children.push({
                                "name": childTableName,
                                "label": grTable.getDisplayValue('label') || childTableName,
                                "hasChildren": hasChildren(childTableName)
                            });
                        }

                        response.setStatus(200);
                        response.setBody(children);
                        
                    } catch (e) {
                        gs.info("Error in hierarchy API: " + e.message, "CMDB Explorer");
                        response.setStatus(500);
                        response.setBody({
                            error: "Failed to retrieve hierarchy: " + e.message,
                            children: children
                        });
                    }

                    // Helper function
                    function hasChildren(tableName) {
                        try {
                            var grCheck = new GlideRecord('sys_db_object');
                            grCheck.addQuery('super_class.name', tableName);
                            grCheck.setLimit(1);
                            grCheck.query();
                            return grCheck.hasNext();
                        } catch (e) {
                            gs.info("Error checking children for " + tableName + ": " + e.message, "CMDB Explorer");
                            return false;
                        }
                    }

                })(request, response);
            `,
        }
    ]
})
```

**Key Concepts**:
- `$id`: Unique identifier using `Now.ID` system
- `service_id`: API service identifier (used in URL: `/api/[scope]/[service_id]`)
- `path`: Route path (appended to service_id)
- `method`: HTTP method (GET, POST, PUT, DELETE, PATCH)
- `parameters`: Query/body parameters with validation
- `script` tag: ES5 JavaScript executed on the server
- `request`: Object with `queryParams`, `headers`, `body`
- `response`: Object with `setStatus()`, `setBody()` methods
- `GlideRecord`: Database query interface

**Important Constraints in `script` blocks**:
- ❌ NO TypeScript (classes, interfaces, generics)
- ❌ NO arrow functions
- ❌ NO let/const (use var)
- ❌ NO template literals
- ✅ YES GlideRecord
- ✅ YES GlideSystem (gs)
- ✅ YES GlideDateTime
- ✅ YES Traditional try/catch

---

### Pattern 3: UI Pages (Fluent)

**File**: `src/fluent/ui-pages/cmdb-explorer.now.ts`

```typescript
import { UiPage } from '@servicenow/sdk/core'
import cmdbExplorerPage from '../../client/index.html'

UiPage({
    $id: Now.ID['cmdb-explorer-page'],
    endpoint: 'x_cmdb_explorer_cmdb_explorer.do',
    label: 'CMDB Explorer',
    description: 'Interactive CMDB table hierarchy explorer',
    
    html: cmdbExplorerPage,
    direct: true,  // Serve HTML directly without wrapping
    
    // Access Control
    accessible_from: 'public',
})
```

**Key Concepts**:
- `endpoint`: URL where the page is accessible (e.g., `/x_cmdb_explorer_cmdb_explorer.do`)
- `html`: Imported HTML/content to serve
- `direct`: Whether to serve HTML directly or wrapped in ServiceNow frame
- The HTML file is compiled and embedded in the deployment artifact

**HTML File**: `src/client/index.html`
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>CMDB Explorer</title>
</head>
<body>
    <div id="app"></div>
    <!-- SolidJS app mounts here -->
    <script type="module" src="./main.tsx"></script>
</body>
</html>
```

---

### Pattern 4: Client-Side Integration

**File**: `src/client/services/IncidentService.ts`

```typescript
export class IncidentService {
    private tableName = 'x_cmdb_explorer_incident'

    async getIncidents(): Promise<Incident[]> {
        const response = await fetch(`/api/now/table/${this.tableName}`, {
            method: 'GET',
            headers: {
                Accept: 'application/json',
                'X-UserToken': window.g_ck,  // CSRF token from global
            },
        })

        if (!response.ok) {
            throw new Error(`Failed to fetch incidents: ${response.statusText}`)
        }

        const data = await response.json()
        return data.result || []
    }

    async createIncident(incident: Incident): Promise<Incident> {
        const response = await fetch(`/api/now/table/${this.tableName}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-UserToken': window.g_ck,
            },
            body: JSON.stringify(incident),
        })

        if (!response.ok) {
            throw new Error(`Failed to create incident: ${response.statusText}`)
        }

        const data = await response.json()
        return data.result[0]
    }

    // Similar methods for update, delete...
}
```

**Key Concepts**:
- Frontend uses standard `fetch` API (no ServiceNow SDK)
- MUST include `X-UserToken` header with `window.g_ck` (CSRF token)
- Uses standard ServiceNow REST table API: `/api/now/table/[table_name]`
- Custom REST APIs defined in Fluent are accessed similarly
- Response format: `{ result: [...] }`

---

## Quick Reference: When to Use Each Package

| **Task** | **Import From** | **Function/Class** | **File Location** | **Environment** |
|---|---|---|---|---|
| Define a database table | `@servicenow/sdk/core` | `Table()` | `src/fluent/tables/*.now.ts` | Fluent (TypeScript) |
| Add string field | `@servicenow/sdk/core` | `StringColumn()` | `src/fluent/tables/*.now.ts` | Fluent |
| Add integer field | `@servicenow/sdk/core` | `IntegerColumn()` | `src/fluent/tables/*.now.ts` | Fluent |
| Add datetime field | `@servicenow/sdk/core` | `DateTimeColumn()` | `src/fluent/tables/*.now.ts` | Fluent |
| Add choice/dropdown | `@servicenow/sdk/core` | `ChoiceColumn()` | `src/fluent/tables/*.now.ts` | Fluent |
| Create custom REST API | `@servicenow/sdk/core` | `RestApi()` | `src/fluent/*.now.ts` | Fluent |
| Host a UI page | `@servicenow/sdk/core` | `UiPage()` | `src/fluent/ui-pages/*.now.ts` | Fluent |
| Create script class | `@servicenow/sdk/core` | `ScriptInclude()` | `src/fluent/*.now.ts` | Fluent |
| Query database (server) | `@servicenow/glide` | `GlideRecord` | Inside `script` tags | Glide (ES5) |
| Log messages | `@servicenow/glide` | `GlideSystem` (gs) | Inside `script` tags | Glide (ES5) |
| Work with dates (server) | `@servicenow/glide` | `GlideDateTime` | Inside `script` tags | Glide (ES5) |
| Get REST request data | `@servicenow/glide` | `RESTAPIRequest` | Inside `script` tags | Glide (ES5) |
| Send REST response | `@servicenow/glide` | `RESTAPIResponse` | Inside `script` tags | Glide (ES5) |
| Call REST API (client) | `fetch` API | Native `fetch()` | `src/client/**/*.ts` | Browser (ES6+) |
| Type globals (browser) | Local extension | Declare in `global.d.ts` | `src/client/global.d.ts` | Browser |

---

## Key Architectural Insights

### Insight 1: The `script` Tagged Template Bridge

The `script` tagged template is a **critical feature** that bridges TypeScript and ES5 JavaScript:

```typescript
// In a *.now.ts file (Fluent definition)
script`
    // This becomes pure ES5 JavaScript on deployment
    // You have full access to Glide APIs:
    var gr = new GlideRecord('incident');
    gr.query();
    while (gr.next()) {
        gs.info('Record: ' + gr.getValue('number'));
    }
    
    // But NO TypeScript features here:
    // ❌ No classes/interfaces
    // ❌ No arrow functions
    // ❌ No const/let
    // ❌ No template literals
    // ❌ No async/await
`
```

**Why**: ServiceNow instances run JavaScript on the Rhino engine, which is an older JavaScript runtime. The build process transpiles all TypeScript to ES5 for compatibility.

---

### Insight 2: The Entry Point Pattern

All Fluent definitions use a consistent pattern:

```typescript
// 1. Import types and globals
import '@servicenow/sdk/global'
import { RestApi } from '@servicenow/sdk/core'

// 2. Call the function (registration happens at import time)
RestApi({
    name: 'My API',
    // ... configuration
})

// 3. NO explicit export needed!
// The function call itself registers the definition
```

The registration occurs when the module is imported, not when it's explicitly exported. This is why the main entry point (`src/fluent/index.now.ts`) simply imports all other `.now.ts` files.

---

### Insight 3: Assembly Point Pattern

The `src/fluent/index.now.ts` file is the **assembly point** for all definitions:

```typescript
// Add your Fluent APIs here and in other now.ts files under src/fluent

import './cmdb-rest-api.now'         // Register all REST APIs
import './ui-pages/cmdb-explorer.now' // Register all UI pages
import './background-worker.now'      // Register all script includes
import './tables/incident.now'        // Register all tables (optional if auto-discovered)
```

When the SDK build process starts, it looks for this entry point and recursively imports all definitions, registering them in the deployment manifest.

---

### Insight 4: The Build and Deployment Chain

```
Source Files (*.now.ts, *.tsx, HTML)
    ↓
SDK Build Core
    - Compile TypeScript to JavaScript
    - Transform Fluent API calls to ServiceNow XML
    - Extract server-side scripts from templates
    - Generate IDs and references
    ↓
SDK Build Plugins
    - Apply ServiceNow-specific transformations
    - Validate schemas and field types
    - Check for naming conventions
    ↓
SDK Repack
    - Bundle NPM dependencies (if any)
    - Prepare artifacts for ServiceNow format
    ↓
Isomorphic Rollup
    - Create standalone bundles
    - Minify/optimize code
    - Generate source maps
    ↓
Deployment Artifact
    - Service Now Update Set XML
    - Manifests and metadata
    - Bundled JavaScript
    ↓
ServiceNow Instance
    - Install as application
    - Register tables, APIs, pages
    - Deploy code and configurations
```

---

### Insight 5: Separation of Concerns

The project cleanly separates three layers:

```
┌─────────────────────────────────────┐
│ Browser (SolidJS Frontend)          │
│ - TypeScript/JSX                    │
│ - Modern ES6+ syntax                │
│ - fetch API for communication       │
└────────────┬────────────────────────┘
             │ HTTP/REST
             ↓
┌─────────────────────────────────────┐
│ ServiceNow REST APIs (Fluent)        │
│ - Handler logic in Glide (ES5)      │
│ - GlideRecord queries               │
│ - Type-safe (in TypeScript file)    │
└────────────┬────────────────────────┘
             │ ServiceNow Internal
             ↓
┌─────────────────────────────────────┐
│ ServiceNow Backend                  │
│ - Database (sys_db_object, etc.)    │
│ - BusinessRules, Workflows          │
│ - Integrations, plugins             │
└─────────────────────────────────────┘
```

---

## Environment Requirements

All ServiceNow SDK v4.0.0 packages require:

| Requirement | Minimum Version | Reason |
|:---|:---|:---|
| Node.js | ≥ 20.18.0 | Modern JavaScript features, security updates |
| pnpm | ≥ 10.8.0 | Workspace management, monorepo support |
| IDE API | ^1.0 | ServiceNow IDE integration (optional) |

**Why these specific versions?**
- Node 20.18.0 introduced important security patches and module resolution improvements
- pnpm 10.8.0 improved workspace linking and dependency resolution
- The SDK extensively uses modern Node APIs (native fetch, web streams, etc.)

---

## Implementation Patterns

### Pattern: Creating a Custom Table

**Step 1**: Create a new file `src/fluent/tables/my-table.now.ts`

```typescript
import '@servicenow/sdk/global'
import { Table, StringColumn, IntegerColumn, ReferenceColumn } from '@servicenow/sdk/core'

export const x_my_scope_my_table = Table({
    name: 'x_my_scope_my_table',
    label: 'My Table',
    schema: {
        name: StringColumn({
            label: 'Name',
            mandatory: true,
        }),
        parent: ReferenceColumn({
            label: 'Parent',
            reference_to: 'x_my_scope_my_table',  // Self-reference for hierarchy
        }),
        count: IntegerColumn({
            label: 'Count',
            default: '0',
        }),
    },
    actions: ['create', 'read', 'update', 'delete'],
})
```

**Step 2**: Register it in `src/fluent/index.now.ts`

```typescript
import './tables/my-table.now'
```

---

### Pattern: Creating a Custom REST Endpoint

**Step 1**: Add a new route to `src/fluent/cmdb-rest-api.now.ts`

```typescript
{
    $id: Now.ID['my-endpoint'],
    name: 'my-endpoint',
    path: '/my-endpoint',
    method: 'POST',
    parameters: [
        {
            name: 'tableName',
            required: true,
            $id: Now.ID['my-endpoint-tableName'],
        }
    ],
    script: script`
        (function process(request, response) {
            try {
                var tableName = request.queryParams.tableName;
                var body = JSON.parse(request.body);
                
                // Your business logic here
                var result = processData(tableName, body);
                
                response.setStatus(200);
                response.setBody({ success: true, data: result });
            } catch (e) {
                response.setStatus(400);
                response.setBody({ success: false, error: e.message });
            }
            
            function processData(table, data) {
                // Implementation
                return data;
            }
        })(request, response);
    `,
}
```

---

### Pattern: Calling ServiceNow APIs from Frontend

**Step 1**: Create a service class

```typescript
// src/client/services/MyService.ts
export class MyService {
    async callMyEndpoint(tableName: string, data: any) {
        const response = await fetch(
            `/api/x_my_scope_my_api/my-endpoint?tableName=${tableName}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-UserToken': window.g_ck,
                },
                body: JSON.stringify(data),
            }
        )

        if (!response.ok) {
            throw new Error(`API error: ${response.statusText}`)
        }

        return await response.json()
    }
}
```

**Step 2**: Use in a component

```typescript
// src/client/components/MyComponent.tsx
import { createSignal } from 'solid-js'
import { MyService } from '../services/MyService'

export function MyComponent() {
    const [loading, setLoading] = createSignal(false)
    const [error, setError] = createSignal<string | null>(null)

    const service = new MyService()

    const handleClick = async () => {
        try {
            setLoading(true)
            setError(null)
            const result = await service.callMyEndpoint('incident', {
                short_description: 'Test',
            })
            console.log('Result:', result)
        } catch (err) {
            setError((err as Error).message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <button onClick={handleClick} disabled={loading()}>
                {loading() ? 'Loading...' : 'Call API'}
            </button>
            {error() && <p class="error">{error()}</p>}
        </div>
    )
}
```

---

## Recommended Next Steps for Your Project

### To Extend the Application

1. **Add a new table**:
   - Create `src/fluent/tables/[name].now.ts`
   - Define schema using `Table()` and column types
   - Import in `src/fluent/index.now.ts`

2. **Add a new REST endpoint**:
   - Add a new route to `src/fluent/cmdb-rest-api.now.ts`
   - Write server-side logic in the `script` tag using Glide APIs
   - Test via curl or Postman

3. **Add a new UI component**:
   - Create `src/client/components/[Name].tsx` (SolidJS)
   - Create corresponding service class if needed
   - Import and use in `src/client/app.tsx`

4. **Add a new UI page**:
   - Create `src/fluent/ui-pages/[name].now.ts`
   - Define `UiPage()` pointing to HTML/client app
   - Register in `src/fluent/index.now.ts`

### To Debug Issues

1. **Type errors in Fluent definitions**:
   - Check `@servicenow/sdk-core/src/` for available options
   - Ensure correct TypeScript syntax (not ES5)

2. **Runtime errors in REST APIs**:
   - Check browser DevTools Network tab for response errors
   - Use `gs.info()` logging in script handlers
   - Check ServiceNow system logs (System Logs in ServiceNow UI)

3. **Build failures**:
   - Check `node_modules/@servicenow/sdk-build-core/` for build configuration
   - Review build error messages (usually very detailed)
   - Verify all imports are from correct packages

### To Optimize Performance

1. **Minimize Glide queries in REST handlers**:
   - Add query filters early (`.addQuery()`)
   - Use `.setLimit()` to restrict results
   - Index frequently queried fields

2. **Cache frontend data**:
   - Use SolidJS signals for state management
   - Implement request deduplication
   - Consider client-side caching strategies

3. **Optimize database queries**:
   - Create indexes on frequently filtered columns
   - Use reference columns efficiently
   - Monitor query performance

---

## FAQ

### Q: Can I use TypeScript in `script` blocks?
**A**: No. The `script` tag content is compiled to ES5 JavaScript for the Rhino engine. No TypeScript features, arrow functions, or modern syntax.

### Q: Where is my table actually created?
**A**: The Fluent `Table()` definition is compiled to ServiceNow's XML format and deployed to the target ServiceNow instance, where it creates or updates the table definition.

### Q: How do I access `window.g_ck` in TypeScript?
**A**: Extend the `Window` interface in `src/client/global.d.ts`:
```typescript
declare global {
  interface Window {
    g_ck: string
  }
}
```

### Q: Can I import npm packages in Fluent files?
**A**: Yes, for browser-side code (SolidJS components). For server-side `script` blocks, only built-in Glide APIs are available.

### Q: How do I debug server-side script execution?
**A**: Use `gs.info()`, `gs.warn()`, and `gs.error()` to log messages. View them in the ServiceNow UI under System Logs or in the API response.

### Q: What's the difference between `@servicenow/sdk` and `@servicenow/sdk-core`?
**A**: 
- `@servicenow/sdk` is the main package (consumer-facing), includes CLI and orchestration
- `@servicenow/sdk-core` contains the actual Fluent API definitions and runtime

### Q: Can I reference tables from other scopes?
**A**: Yes, but be careful with cross-scope references. Use the full qualified table name (e.g., `sn_cmdb.cmdb_ci`).

---

## Additional Resources

### Official Documentation
- [ServiceNow SDK Documentation](https://www.servicenow.com/docs/csh?topicname=servicenow-sdk-landing&version=latest)
- [Fluent Language Overview](https://www.servicenow.com/docs/csh?version=latest&topicname=servicenow-fluent.html)
- [Glide API Reference](https://docs.servicenow.com/bundle/washingtondc-api-reference/page/script/sdk/task/create-use-javascript-modules.html)

### In This Repository
- `README.md` - Project overview and setup
- `RECONCILIATION_MANAGER.md` - Reconciliation-specific documentation
- `DEPLOYMENT.md` - Deployment guide
- `TROUBLESHOOTING.md` - Common issues and solutions

### Related Files
- `src/fluent/` - All Fluent definitions
- `src/client/` - Frontend application (SolidJS)
- `node_modules/@servicenow/sdk-core/src/` - SDK source code
- `node_modules/@servicenow/glide/dist/` - Glide type definitions

---

## Document Metadata

- **Created**: January 25, 2026
- **Last Updated**: January 25, 2026
- **Coverage**: ServiceNow SDK 4.0.0, Glide 26.0.1, isomorphic-rollup 1.2.1
- **Project**: sn-cmdb-explorer
- **Scope**: Comprehensive package architecture and usage guide
