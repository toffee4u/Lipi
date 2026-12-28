# Diagram JSON Schema (`schemaVersion: 1`)

Lipi defines a strict, validated, executable-code-free JSON schema for structured handwritten or clean diagrams (`src/schemas/diagramSchema.ts`).

## Root Object

| Field | Type | Required | Description |
|---|---|---|---|
| `schemaVersion` | `1` | Yes | Must equal `1`. |
| `type` | `"diagram"` | Optional | Identifies diagram payload. |
| `id` | `string` | Yes | Unique diagram identifier. |
| `title` | `string` | Yes | Display title & SVG filename slug. |
| `width` / `height` | `number` | Yes | Logical coordinate space (`80–4000`). |
| `style` | `object` | Optional | `renderMode` (`"handwritten"` \| `"clean"`), `strokeColor`, `strokeWidth`, `roughness`, `fontFamily`, `fontSize`, `seed`. |
| `elements` | `DiagramElement[]` | Yes | Up to 500 elements, nesting depth ≤ 6. |

## Supported Element Types

- **Geometry**: `rectangle`, `rounded_rect`, `circle`, `ellipse`, `polygon`, `line`, `polyline`, `bezier`, `arrow`, `double_arrow`, `connector`, `bracket`, `dimension`, `axes`, `freehand`, `group`, `image`.
- **Text & Math**: `text`, `math`.
- **Electronics & Physics**: `resistor`, `capacitor`, `inductor`, `voltage_source`, `current_source`, `ground`, `switch`, `diode`, `zener`, `led`, `npn`, `pnp`, `transformer`, `logic_gate`, `pn_junction`, `lens`.

## Anchor Connectors

Any `arrow`, `double_arrow`, or `connector` referencing `from` and `to` element IDs dynamically resolves edge anchors (`n`, `s`, `e`, `w`, or auto-selected facing side). Moving a connected element updates attached connectors automatically.

## Security Guarantees

- JSON payloads are never evaluated via `eval` or `new Function`.
- `image` sources beginning with `javascript:`, `vbscript:`, or `data:text/html` are rejected.
- Maximum JSON size is 512 KB.

## Minimal Example

```json
{
  "schemaVersion": 1,
  "type": "diagram",
  "id": "diagram-001",
  "title": "Simple Process Flow",
  "width": 600,
  "height": 240,
  "style": {
    "renderMode": "handwritten",
    "strokeColor": "#1b3b8c",
    "strokeWidth": 1.8,
    "roughness": 0.7,
    "fontFamily": "Kalam",
    "fontSize": 19,
    "seed": 12345
  },
  "elements": [
    { "id": "input", "type": "rounded_rect", "x": 35, "y": 85, "width": 135, "height": 64, "text": "Input" },
    { "id": "process", "type": "rounded_rect", "x": 230, "y": 85, "width": 140, "height": 64, "text": "Process" },
    { "id": "c1", "type": "arrow", "from": "input", "to": "process", "label": "parse" }
  ]
}
```
