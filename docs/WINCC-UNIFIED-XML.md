# WinCC Unified XML engineering interchange

BaseHmiTypes is the canonical home of this format. The [wire specification](WINCC-UNIFIED-XML.html) defines the shared schema, defaults, types, values, identities, ownership and verification. The namespace is `urn:s7mcp:wincc-unified:2`; its name does not restrict the format to S7Mcp.

## Required producer equivalence

Exporting the same saved screen through the TIA add-in and through a native TIA project reader must describe the same engineering semantics. Formatting, namespace prefixes, object IDs and omission of values equal to catalog defaults may differ. Controls, properties, ordered ownership, localized text, event bodies, shared globals, asynchronous execution, triggers, dynamizations, creation parameters and references must not differ. Unsaved TIA changes must be saved before comparing with an offline project reader.

BaseHmiTypes must represent those semantics in its object model. Both C# and TypeScript importers and exporters must operate on that model. Retaining the original XML for source inspection is useful, but returning that original XML is not an implementation of model export. Model edits must be reflected in exported XML.

Screen scope includes the screen and every owned control/part/event/dynamization. Project images, global tags, global script modules, connections and library definitions remain dependencies in the containing project. A standalone preview can show a named missing-resource placeholder; supplying that project can resolve the resource. A screen export is not a project backup.

## Export and completeness

Export returns XML and a separate list of warnings describing missing mappings. Unsupported but valid screen content must not prevent producing an inspection export. Malformed names, invalid XML characters or structurally invalid model input still require validation. Export results enumerate omissions separately; a complete exporter accounts for every semantic field in its declared content. The XML envelope has no completeness flag and import never requires one. Actual unsupported content is handled by validation and target-capability preflight.

The target is complete export for all supported Unified screen/control types in both languages. Missing mappings are implementation defects, not a permanent reduced-model design. Native-source adapters must supply version-aware engineering values rather than inferring missing settings from rendered HTML. Preview coverage and engineering export coverage are independent.

## Conformance checks

1. Capture representative screens through the add-in and load the same saved project through the native reader.
2. Convert both through the full BaseHmiTypes model and export with the shared format definition.
3. Compare semantic graphs after resolving defaults and object references. Check every field and ordered collection; image names must agree even when bytes are project dependencies.
4. Import the native-reader export into an isolated TIA destination with the dependencies available. Re-export and compare the graph, including scripts, globals, async flags, triggers and dynamics.
5. Edit individual model fields before export to prove output is generated from the model. Cover nested groups, IO controls, faceplates, screen windows, shapes and language variants.
6. Report unsupported/provider-private fields explicitly. A successful parse, preview or import call alone does not establish completeness.

Implementation gaps and observed coverage are tracked separately in [the coverage assessment](UNIFIED-XML-COVERAGE.md).

## Script model

`HmiTextScriptAction.SourceCode/sourceCode` and `HmiScriptProperty.Script/script` hold the editable body when a callable signature is supplied. `FunctionName/functionName`, `ParameterNames/parameterNames`, `Async/async` and `GlobalDefinitionAreaScriptCode/globalDefinitionAreaScriptCode` retain independent engineering settings. A consumer assembles an executable function; the XML writer writes the body and shared definitions separately. Existing actions containing a complete executable source remain supported when these optional signature/definition fields are absent. Generated function names are host metadata, not additional script statements in the XML body.

`HmiScriptTrigger` retains Disabled, automatic tags, explicit tags, every fixed cycle and CustomCycle with its project cycle name in `CustomDuration/customDuration` and ordered tag names. Despite the SDK field name, `CustomDuration` is a project cycle name, not a duration literal. The SDK exposes an empty tag entry for modes other than explicit tags; automatic tag discovery belongs to the runtime and must not rewrite that engineering setting. Preserving these settings must not depend on whether a preview runtime currently executes that scheduling mode.


## Editable tag and resource bindings

`HmiPropertyBindingSettings` is attached to the dynamic property alongside its preview fallback. `PropertyName`, `TagName`, `Address`, `DataType`, `PlcTag`, `ReadOnly` and `UseIndirectAddressing` describe the engineering link; `ResourceList` selects a resource-list binding. The shared `HmiValueConverter` stores the condition type and ordered typed range and bitmask entries in `MappingTable`, including alternate and flashing values. UInt64 masks use `ulong` in C# and `bigint` in TypeScript; do not serialize them through imprecise JavaScript numbers. Owned input-behavior, font and padding bindings use the same model.

To export with a released selected catalog, construct `HmiScreenToUnifiedXmlConverter(catalogXml)` in either language and call `Convert/convert` with the edited screen and device name. Catalog XML is the immutable encoding contract, never the original screen export. The no-argument constructor uses the shared schema. See [implementation coverage](UNIFIED-XML-COVERAGE.md) for mapped controls, diagnostics and remaining native-source work.


## Compact model export

Scalar values are attributes: geometry, colors, flags, references, authorization names and property-event selectors. When a catalog declares an `attribute-map`, unshared scalar-only font, padding and content parts are promoted to prefixed attributes on their owner, for example `font-family="Arial"`, `font-size="14"` and `padding-left="4"`. A part with a binding, owned content or a shared identity remains an element. Ordered collections, localized text and multiline script bodies remain child elements; they are semantic data, not generic property/value wrappers.

Writers omit ordinary scalar values equal to the shared format defaults. Language entries remain explicit even when their formatted payload is empty. They omit IDs with no references and type selectors when the tag has one contract. Shared-object references and ambiguous typed contracts retain their selectors. This compaction must reproduce the same full engineering graph when expanded; a small document must not discard settings. The host always supplies the single bundled schema and its stable defaults. Screen exports contain no catalog ID, fingerprint, or embedded schema.

[This generated screen example](examples/compact-model.screen.xml) shows the actual writer output. Its geometry and appearance are attributes, its localized captions contain language entries with direct text and HTML children, and its event script is plain element text. Empty script globals can be necessary to override a nonempty catalog default. Coverage and completeness diagnostics belong to the separate export result, independently of compactness.

## Property events and PLC references

`HmiEventBinding.PropertyName/propertyName` distinguishes a property event from an ordinary control event. `EventName/eventName` holds `Change` or `QualityCodeChange`; the property name is a separate engineering path. The wire form is:

```xml
<property-event-handlers>
  <property-event-handler event-type="Change" property-name="Visible">
    <script>
      <global-definition-area-script-code xml:space="preserve"/>
      <script-code xml:space="preserve">Tags("Changed").Write(true);</script-code>
    </script>
  </property-event-handler>
</property-event-handlers>
```

Property event handlers are part of the shared schema. No separate catalog is selected when a screen has property events. C# and TypeScript accept optional explicit schema XML for controlled authoring tools and tests.

Native property-change and quality-change expandos are joined to the property's persisted dynamic key. Quality-code events apply to tag dynamizations. Script bodies, globals, async settings and qualified references use the same editable script model as ordinary events.

External PLC references come from the HMI tag's scoped soft link. The resolver matches the handle and owning consumer, retains the exact stored symbolic path (including arrays), and expands inherited structure-member paths. A disconnected target can still retain its saved path. A missing or ambiguous handle match is diagnosed instead of borrowing another consumer's path or inventing one from a GUID. These references are engineering metadata; exporting them does not read or write a PLC.


## TIA versions and shared contracts

There is one XML v2 wire format and one semantic model, not a separate XML language for each TIA release. Distinguish these version scopes:

| Scope | Meaning |
| --- | --- |
| Native project version | Chooses the saved-database reader. An original V17 database still needs its native reader. |
| Engineering API version | Identifies the API used by the producer/import adapter and its available features. |
| Configured HMI/Runtime version | Constrains device capabilities; it is separate from the project file version. |
| XML format version | Chooses our wire grammar; currently v2. |
| Bundled schema checksum | Internal package integrity metadata; never included in a screen document. |

The single definition is [`catalogs/unified/catalog.xml`](../catalogs/unified/catalog.xml). C#, TypeScript, the add-in and S7Mcp use the same descriptor. There are no per-TIA-major catalogs or loaders for superseded exported files. Exported documents do not select a catalog. Readers use the host's bundled definition; checksums stay inside schema assets and packaging metadata. Native project-version adapters remain necessary and are independent of XML compatibility.

Omitted scalar values use **our stable format defaults**, never the destination TIA defaults or values from a sample project. False, zero and empty strings are the ordinary defaults; Visible/Enabled are true and Opacity is one. Enum defaults are declared explicitly. Text starts with an empty language collection, without captured project cultures. Native adapters must materialize actual Siemens values before export, including inherited/style/default values, so different Siemens defaults cannot silently alter the result.

`apiVersion` is optional producer provenance. A known value is retained; unknown native provenance is omitted. It does not choose the schema or prove that a native/import adapter exists for that release. Target adapters check actual capabilities: absent optional empty collections and absent optional read-only null metadata carry no feature to restore. A nonempty unsupported feature or a differing read-only value must be reported.

## Wire rules

- Root: unified-export with version="2", optional apiVersion provenance and coverage metadata. A screen document contains one screen; device authoring contains one software with owned screen groups/screens/tag tables. There are no complete, scope, screen or device envelope attributes. Readers infer content from the child element and use the screen child's required name for identity. The destination device is selected by the caller. Export diagnostics remain separate; import performs structural validation and target-capability preflight. The existing model-reader SourceComplete/sourceComplete result remains false (not certified), since absence of a flag cannot certify engineering coverage.
- Scalars are attributes with readable kebab-case names. Parts such as font and padding use prefixed owner attributes when they have no nested behavior or shared identity. Parts with dynamics remain children.
- Booleans are True/False. Numeric values use invariant culture and the declared type range. Colors are #RRGGBB or #RRGGBBAA. Enum values use declared symbolic names. Strings preserve whitespace and XML escaping.
- Multilingual text uses `text`/`display-name`/`tool-tip-text` with `multilingual-text-item lang="en-GB"`. Formatted text uses direct mixed content; omitted content means native `<body><p/></body>`. Plain strings use an explicit `text` attribute, including `text=""`. Language entries are preserved, and an empty collection stays empty.
- Ordered compositions use child elements. `u:id` is needed only for a referenced object; `u:ref ref="..."` preserves sharing. `u:type` is needed only when a tag has multiple declared typed shapes, such as mapping-table values. Selectors use readable semantic names, such as `MappingTableEntryRange.Color`, `MappingTableEntryBitmask.Boolean` and `FaceplateInterface.String`; opaque numeric aliases such as `t5` are not used. Prefix `u` denotes `urn:s7mcp:wincc-unified:2:contract`.
- Script bodies and global definitions are child strings. Async state, event/property selectors and trigger settings are editable model values. XML-illegal script code units use an explicit typed UTF-16LE base64 payload; ordinary strings never silently replace illegal code units.
- Duplicate identities, dangling references, ambiguous selectors, invalid ranges and malformed XML are errors. Unknown semantic fields produce diagnostics; they are not a source-XML export fallback.
- The catalog contains type roles, typed property encodings, stable defaults, owned members, promoted-attribute maps and creation keys. Its ID is the SHA-256 of the normalized `types` subtree (namespace declarations removed, LINQ-to-XML DisableFormatting, UTF-8 without BOM). The manifest separately checks the whole XML bytes. These checksums are internal integrity metadata. They are not serialized into screen exports, which use the single bundled schema.

## Formatting and script line endings

C# and TypeScript exporters pretty-print structural XML with two-space indentation and LF line breaks. They do not insert indentation into multilingual payloads, including payloads consisting only of formatting elements. Text, tabs, leading/trailing spaces, blank paragraphs and paragraph attributes remain data; they are never trimmed to decide whether a translation is empty.

`script-code` and `global-definition-area-script-code` carry `xml:space="preserve"`. Their readable XML text uses LF. Export converts CRLF and bare CR line endings to LF; import reconstructs CRLF for the engineering script string. Existing CRLF is normalized first, so import never produces doubled carriage returns. Spaces, tabs and blank lines are preserved, including whitespace-only and empty script bodies. JavaScript escape sequences such as the two characters `\n` are not line endings and are not modified. Explicit UTF-16LE base64 payloads retain their code units instead of undergoing text normalization.

```xml
<script>
  <script-code xml:space="preserve">
HMIRuntime.Tags.SysFct.SetBitInTag("LockHeaderLeft", 0);
Tags("PictureNumber").Write(Screen.ScreenNumber);</script-code>
</script>
```

`xml:space` declares meaningful whitespace; it does not disable XML line-ending normalization. The LF/CRLF convention makes repeated `&#xD;` escapes unnecessary in readable scripts. Other text, including multilingual content and attribute values, does not use this script-specific normalization: carriage returns and attribute line breaks are escaped where necessary to preserve their characters.

## Multilingual text and direct HTML

Every translation remains a `multilingual-text-item` with a `lang` attribute. Omitting the formatted payload does **not** omit its language entry. An omitted language, an explicitly empty formatted translation, and an empty plain string are distinct:

```xml
<text>
  <multilingual-text-item lang="de-DE"/>
  <multilingual-text-item lang="en-GB">Start <b>pump</b></multilingual-text-item>
  <multilingual-text-item lang="en-US" text=""/>
</text>
```

The empty German entry reconstructs native `<body><p/></body>`. The English formatted entry reconstructs `<body><p>Start <b>pump</b></p></body>`. The last entry is a plain empty string. `<text/>` contains zero language entries; import does not invent translations or borrow project languages for it. Absence of an entire text property uses the declared empty collection default.

Formatted payload is mixed XML content directly inside the language entry. There is no escaped HTML attribute, outer `body` element, extra HTML namespace, or `xmlns` reset. Formatting tags inherit the format namespace. The codec treats all descendants of a multilingual entry as formatting data, even when a tag name matches an engineering control; they never create screen controls or execute scripts. HTML formatting element names are not restricted to the engineering control catalog. Attributes and mixed text remain ordered data. Literal/plain strings use `text="..."`, including literal angle brackets escaped as ordinary XML attribute content. Strings that merely resemble invalid body markup remain literal strings.

The public XML must be well-formed: close void elements such as `br` as `<br/>` and escape literal ampersands. On import, the codec converts formatting elements back to unqualified native markup and restores the native wrapper. Quotes, entity spelling, and empty-tag spacing may be canonicalized; character data, attribute values, whitespace and formatting structure are preserved. The model stores editable multilingual values; export never falls back to an original screen document.

### Omitting the redundant paragraph

The native outer `body` is implicit. A sole outer `p` is also implicit **only when it has no attributes and is the body's only node**. Its child text and inline formatting are lifted directly into the language entry. Multiple paragraphs, styled paragraphs, and whitespace outside a paragraph stay explicit:

```xml
<multilingual-text-item lang="de-DE"><p style="text-align:center">Centered</p><p>Second paragraph</p></multilingual-text-item>
```

Do not collapse styled empty paragraphs, spaces, line breaks, or multiple empty paragraphs into an empty translation. Only the canonical unstyled empty paragraph has the omitted-payload meaning.

With no paragraph flag, a top-level block element means that paragraphs remain explicit; otherwise import supplies the implicit single paragraph. Block detection is case-insensitive for `p`, `div`, `ul`, `ol`, `li`, `dl`, `dt`, `dd`, `table`, `thead`, `tbody`, `tfoot`, `tr`, `td`, `th`, `h1` through `h6`, `pre`, `blockquote`, `hr`, `section`, `article`, `header`, `footer`, `main`, `aside`, `nav`, `address`, `figure`, `figcaption`, `form`, `fieldset`, `details`, `summary`, `menu` and `center`. This list controls only wrapper inference; it is not a restriction on formatting tag names.

Most entries need no wrapper metadata. For unusual native values, `paragraph="False"` preserves inline/empty body content that originally had no paragraph; `paragraph="True"` preserves an implicit paragraph when top-level block content would otherwise imply explicit paragraph structure. Native body attributes are retained only when present, as `body-style`, `body-dir`, `body-lang`, and analogous `body-*` attributes. Native `xml:*` body attributes retain their XML-qualified names. These attributes are restored onto the native body, not onto an invented paragraph.

Plain `text` attributes cannot be combined with formatted child content or wrapper metadata. Invalid paragraph flags and foreign formatting namespaces are rejected. XML namespace declarations are not part of ordinary multilingual payloads. These rules are the same in C#, TypeScript, and the transfer adapter.

## Readable type selectors

The element name identifies an ordinary object, so a script needs no type attribute:

```xml
<script>
  <script-code xml:space="preserve">Tags("Start").Write(true);</script-code>
</script>
```

A faceplate interface can contain different value types even when their serialized text is identical. Here `u` is the contract namespace declared above:

```xml
<faceplate-interface u:type="FaceplateInterface.Int64" property-name="Count" value="42"/>
<faceplate-interface u:type="FaceplateInterface.String" property-name="Caption" value="42"/>
```

The first value is an integer and the second is a string. Their readable selectors preserve that distinction. C# and TypeScript emit no selector for a tag with one declared contract; a selector is required for a tag with multiple variants. Readers reject a missing, unknown or incompatible selector on an ambiguous tag. Declared contract IDs and internal part references use the same semantic names. Internal schema checksums may change when the bundled definition changes; screen XML carries no such fingerprint. Superseded numeric type aliases are not retained.

See the [generated compact example](examples/compact-model.screen.xml). The descriptor is the authoritative field-level reference; [coverage](UNIFIED-XML-COVERAGE.md) records implementation limits independently.


## Extended engineering settings and omissions

The fixed catalog is authored offline from installed public SDK metadata with `tools/UnifiedCatalogBuilder`. Runtime export does not generate contracts or copy defaults from a project. New fields are optional; explicit nulls, variant values, nullable owned parts and shared owned references retain their distinctions.

`UnifiedEngineering` / `unifiedEngineering` exposes SDK property names and ordered owned objects independently of neutral preview coverage. Neutral scalar edits override their mapped engineering values. Other owned collections remain editable through the engineering graph. Anonymous collections declared with `identity="position"` bind by ordered slot and concrete type; named collections still require matching ordered identity keys. Additional destination entries and incompatible types are rejected.

`u:Warnings/u:Warning` preserves explicit getter omissions. The model exposes them through `UnifiedExportWarnings` / `unifiedExportWarnings`, and export diagnostics repeat them. A warning retains the destination value for that omitted setting; it does not invent a replacement. Other read failures make capture incomplete. Hidden provider data and unsupported public font projections are outside this format's completeness claim.
