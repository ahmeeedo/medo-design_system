/**
 * The parts of a component for dist/manifest.json, read from the types with the TypeScript compiler: what a developer
 * can import on the page of the component, with every prop that matters. docgen, which Storybook uses, sees only the
 * props a component file declares itself – a Row without `id`, a Step without props, a Table without `selectedKeys`.
 *
 *   part      a component (`<Row>`) or a function (`toast()`) that a module of the page exports, with the first
 *             sentence of its JSDoc.
 *   props     the props med.o declares, then the ones React Aria brings that apps use (INHERITED). A description comes
 *             from our JSDoc, then from React Aria's, then from the shared list of the Storybook.
 *   types     the object types these props name (`DialogAction`, `UploadFile`), with their fields.
 */
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('./', import.meta.url)).replaceAll('\\', '/');

/** Plain React props that say nothing about a component. */
const EXCLUDED = new Set(['key', 'ref']);
/** Props from React Aria that apps set. The rest of them (`onHoverStart`, `slot`) works but is not listed. */
const INHERITED = [
  'id', 'items', 'columns', 'defaultItems', 'textValue',
  'value', 'defaultValue', 'onChange', 'onChangeEnd', 'inputValue', 'defaultInputValue', 'onInputChange',
  'isSelected', 'defaultSelected', 'selectionMode', 'selectedKeys', 'defaultSelectedKeys', 'selectedKey', 'defaultSelectedKey', 'onSelectionChange', 'disabledKeys', 'disallowEmptySelection',
  'expandedKeys', 'defaultExpandedKeys', 'onExpandedChange',
  'sortDescriptor', 'onSortChange', 'allowsSorting', 'isRowHeader', 'renderEmptyState',
  'isOpen', 'defaultOpen', 'onOpenChange', 'isDismissable', 'isKeyboardDismissDisabled', 'shouldCloseOnSelect',
  'minValue', 'maxValue', 'step', 'valueLabel', 'formatOptions', 'granularity', 'hourCycle', 'placeholderValue', 'isDateUnavailable',
  'isDisabled', 'isPending', 'isRequired', 'isReadOnly', 'isInvalid', 'isIndeterminate', 'validate', 'validationBehavior', 'validationErrors',
  'name', 'form', 'type', 'inputMode', 'autoComplete', 'pattern', 'minLength', 'maxLength', 'autoFocus',
  'onPress', 'onAction', 'onSubmit', 'onClear', 'onRemove', 'onBlur',
  'href', 'target', 'keyboardActivation', 'placement', 'offset', 'delay', 'closeDelay',
  'acceptedFileTypes', 'allowsMultiple', 'srcSet', 'sizes', 'aria-label', 'aria-labelledby',
  'className', 'style',
]; // prettier-ignore
/** From React's own DOM types only these: every other HTML attribute is covered by one sentence (`htmlAttributes`). */
const FROM_DOM = new Set(['srcSet', 'sizes', 'className', 'style']);
/** Listed last, in one wording, wherever the type is declared. */
const PLAIN = new Set(['className', 'style']);
/**
 * Inherited props in our words, one wording on every page. The ones the Storybook describes too are in its shared list
 * (prop-docs.ts). React Aria's own text is the fallback.
 */
const INHERITED_DOCS = {
  isPending: 'An action is running: shows a spinner and ignores presses. The button keeps the focus.',
  valueLabel: 'The value in words (“2 of 3 files”), in place of the percentage.',
  className: 'Class for your own styles.',
  style: 'Inline styles, for example a width.',
  id: 'Key of the item, unique in its list. Handlers and selections use it.',
  textValue: 'The content as plain text, for type-ahead and screen readers. Needed when the children are not plain text.',
  columns: 'Columns for a dynamic header or row; `children` then renders one of them.',
  isSelected: 'On or off, controlled. Use with `onChange`.',
  defaultSelected: 'On at the first render, uncontrolled.',
  selectedKeys: 'Selected items by their `id`, controlled. Use with `onSelectionChange`.',
  defaultSelectedKeys: 'Selected items on first render, uncontrolled.',
  disallowEmptySelection: 'One item always stays selected.',
  expandedKeys: 'Open sections or rows by their `id`, controlled. Use with `onExpandedChange`.',
  defaultExpandedKeys: 'Open sections or rows on first render, uncontrolled.',
  onExpandedChange: 'Called with the ids of everything that is open.',
  inputValue: 'Text in the field, controlled. Use with `onInputChange`.',
  defaultInputValue: 'Text in the field on first render, uncontrolled.',
  onInputChange: 'Called with the text on every change, for example to search on the server.',
  sortDescriptor: 'The sorted column and its direction: `{ column: \'date\', direction: \'descending\' }`. Controlled, use with `onSortChange`.',
  onSortChange: 'Called with the new `sortDescriptor`. Sort the rows in your code.',
  allowsSorting: 'The header sorts by this column.',
  isRowHeader: 'The column that names the row. Screen readers read it with every cell.',
  shouldCloseOnSelect: 'Closes when something is selected.',
  granularity: 'Smallest unit in the field: `day` for a date, `minute` for a date with a time.',
  hourCycle: '12 or 24 hours. Default: the language decides.',
  validate: 'Your own check: gets the value and returns an error message, or nothing when it is valid.',
  validationBehavior: '`native` (default) stops the form from being sent while the value is wrong. `aria` only shows the message.',
  validationErrors: 'Messages from the server by field name, for example from a server action.',
  name: 'Name of the value in the form data.',
  form: 'Id of the form it belongs to, when it stands outside of it.',
  inputMode: 'On-screen keyboard for the field, such as `numeric`.',
  autoComplete: 'What the browser can fill in, such as `email` or `street-address`.',
  pattern: 'Regular expression the value must match.',
  minLength: 'Fewest characters allowed.',
  maxLength: 'Most characters one can type. For a limit people may cross, use `characterLimit`.',
  autoFocus: 'Takes the focus when it appears. Only when the page is for this field.',
  onBlur: 'Called when the focus leaves the field.',
  onRemove: 'Called with the ids of the removed items. Take them out of your list.',
  target: '`_blank` opens a new tab.',
  'aria-labelledby': 'Id of the element that names it, such as the heading above.',
};
/** The shared wording holds only next to another prop: `value` of a Button is not the one of a field. */
const NEEDS = { value: 'defaultValue', isIndeterminate: 'isSelected', onAction: 'items', onSubmit: 'onClear', name: 'validate', form: 'name', maxLength: 'characterLimit', target: 'href', autoComplete: 'validate' };
/** The id where it is not the key of an item in a list, by React Aria's text. */
const ID_DOCS = [
  [/of the tab/, 'Connects a Tab with its TabPanel: both have the same `id`.'],
  [/ToggleButtonGroup/, 'Key of the button in the `selectedKeys` of its group.'],
  [/^The element's/, 'Id of the element, for example for a submit button outside of a form.'],
];
const ON_ACTION = 'Called when this item is activated with a click, a tap or Enter.';
const ORDER = new Map(INHERITED.map((name, index) => [name, index]));
const LONG_TYPE = 160;

/** Helper types of React Aria, as what an app passes. */
const PLAIN_TYPES = [
  [/\w+Props<T>\['children'\]/g, 'ReactNode | ((item: T) => ReactNode)'],
  [/^string \| number \| bigint \| boolean \| ReactElement<.*$/, 'ReactNode'],
  [/MappedDateValue<T>/g, 'DateValue'],
  [/NonNullable<ValueType<M>>/g, 'Key | Key[]'],
  [/(?:Change)?ValueType<M>/g, 'Key | null | Key[]'],
  [/(?:ValueOf|ValidationType|ComboBoxValidationValue)<M>/g, 'Key | Key[]'],
  [/\bValidationError\b/g, 'string | string[]'],
  [/\bReact\./g, ''],
  [/=> any$/, '=> void'],
  [/^StyleOrFunction<.*>$/, 'CSSProperties'],
  [/^ClassNameOrFunction<.*>$/, 'string'],
];

const slashes = (file) => file.replaceAll('\\', '/');

export function createPartsReader(sharedPropDocs) {
  const config = ts.parseJsonConfigFileContent(ts.readConfigFile(`${root}tsconfig.json`, ts.sys.readFile).config, ts.sys, root);
  const program = ts.createProgram(config.fileNames.filter((file) => !/\.stories\.tsx$/.test(file)), config.options);
  const checker = program.getTypeChecker();

  // The id and the ref every component takes (RootProps) say nothing about one of them, so they count as inherited.
  const own = (declaration) => {
    const file = slashes(declaration.getSourceFile().fileName);
    return file.startsWith(`${root}src/`) && !file.endsWith('/utils/rootProps.ts');
  };
  const docOf = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim();
  const resolved = (symbol) => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);

  /** A type as the author wrote it (`DialogAction`, `'sm' | 'md'`), without `| undefined`; an inherited one as TypeScript prints it. */
  function typeText(symbol, node) {
    const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
    const written = declaration && own(declaration) && declaration.type?.getText().replace(/\s+/g, ' ');
    // `Props['x']` names a type nobody sees; the checker prints what it stands for.
    if (written && !/\w\[['"]/.test(written)) return withChoices(written.replace(/^\| /, ''), declaration);
    const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, node));
    const values = type.isUnion() ? type.types : [type];
    if (values.every((t) => t.isStringLiteral())) return values.map((t) => `'${t.value}'`).join(' | ');
    const flags = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
    const text = checker.typeToString(type, node, flags).replace(/"([^"]*)"/g, "'$1'").replace(/\bReact\./g, '');
    return text.length > LONG_TYPE ? checker.typeToString(type, node, ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope).replace(/"([^"]*)"/g, "'$1'") : text;
  }

  /** Names of choices (`ButtonVariant`) become the choices themselves (`'primary' | 'secondary'`): that is what one types. */
  function withChoices(text, declaration) {
    const inScope = checker.getSymbolsInScope(declaration, ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Alias);
    return text.replace(/(?<!['\w.])[A-Z]\w+(?!['\w<[])/g, (name) => {
      const symbol = inScope.find((s) => s.getName() === name);
      const alias = symbol && resolved(symbol).declarations?.find((d) => ts.isTypeAliasDeclaration(d) && own(d));
      const choices = alias && alias.type.getText().replace(/\s+/g, ' ').replace(/^\| /, '');
      return choices && /^('[^']*'|(number|string|boolean)(\[\])?)( \| ('[^']*'|(number|string|boolean)(\[\])?))*$/.test(choices) ? choices : name;
    });
  }

  /** The type for a reader: `T extends DateValue` is a DateValue, `M` is 'single' or 'multiple'. */
  function plainType(text, generics) {
    const plain = PLAIN_TYPES.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), text);
    return generics.reduce((result, { name, limit }) => result.replace(new RegExp(`\\b${name}\\b`, 'g'), limit), plain);
  }

  /** The type parameters of a component that stand for something special, not for any object. */
  const genericsOf = (signature) =>
    (signature.getTypeParameters() ?? []).flatMap((parameter) => {
      const constraint = checker.getBaseConstraintOfType(parameter);
      // An alias of ours (`Value`) says nothing outside of its file: its members do.
      const local = constraint?.isUnion() && constraint.aliasSymbol?.declarations?.some(own);
      const limit = local ? constraint.types.map((t) => checker.typeToString(t)).join(' | ') : constraint && checker.typeToString(constraint, undefined, ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope).replaceAll('"', "'");
      return !limit || /^(object|unknown|\{\})$/.test(limit) ? [] : [{ name: parameter.symbol.getName(), limit: limit === 'SelectionMode' ? "'single' | 'multiple'" : limit }];
    });

  /** The defaults in the destructured parameter: `{ size = 'md' }`. */
  function defaultsOf(declaration) {
    const pattern = declaration?.parameters?.[0]?.name;
    if (!pattern || !ts.isObjectBindingPattern(pattern)) return new Map();
    return new Map(pattern.elements.filter((e) => e.initializer).map((e) => [(e.propertyName ?? e.name).getText().replace(/['"]/g, ''), e.initializer.getText()]));
  }

  /** Whether an inherited prop says something about this component; `names` are all the props it takes. */
  function listed(symbol, names) {
    const name = symbol.getName();
    if (symbol.declarations?.every((d) => slashes(d.getSourceFile().fileName).includes('/@types/react/'))) return FROM_DOM.has(name);
    const isField = names.has('validate') || names.has('onSubmit');
    // The DOM id of an element; the `id` of an item in a list is its key.
    if (name === 'id') return names.has('validationErrors') || !/^The element's unique identifier/.test(docOf(symbol));
    // The object behind a row or an option, for React Aria's cache.
    if (name === 'value') return !/dynamic collections/.test(docOf(symbol));
    // A press is the event of a button or a link; a choice reports onChange, an item onAction.
    if (name === 'onPress') return !names.has('onChange') && !names.has('onAction') && !names.has('isInvalid') && !names.has('selectionMode') && !(names.has('value') && !names.has('type'));
    if (name === 'onBlur' || name === 'autoFocus') return isField;
    return true;
  }

  /** Our wording of an inherited prop, or React Aria's own text without its links. */
  function inheritedDoc(symbol, names) {
    const name = symbol.getName();
    if (name === 'id') return ID_DOCS.find(([pattern]) => pattern.test(docOf(symbol)))?.[1] ?? INHERITED_DOCS.id;
    const ours = INHERITED_DOCS[name] ?? sharedPropDocs[name];
    if (ours && (!NEEDS[name] || names.has(NEEDS[name]))) return ours;
    if (name === 'onAction') return ON_ACTION;
    return docOf(symbol).replace(/ ?See \[[^\]]*\]\([^)]*\)\.?/g, '').replace(/^Handler that is called/, 'Called').trim();
  }

  /** Whether the component passes HTML attributes on to its element. */
  const takesAttributes = (type) => checker.getPropertiesOfType(type).some((s) => s.getName() === 'title' && s.declarations?.every((d) => slashes(d.getSourceFile().fileName).includes('/@types/react/')));

  function fields(type, node, { inherited = true, defaults = new Map(), generics = [] } = {}) {
    const list = [];
    const names = new Set(checker.getPropertiesOfType(type).map((s) => s.getName()));
    for (const symbol of checker.getPropertiesOfType(type)) {
      const name = symbol.getName();
      if (EXCLUDED.has(name) || name.startsWith('__')) continue;
      const mine = !PLAIN.has(name) && (symbol.declarations?.some(own) ?? false);
      if (!mine && !(inherited && ORDER.has(name) && listed(symbol, names))) continue;
      const doc = mine ? docOf(symbol) : inheritedDoc(symbol, names);
      if (/^@?(internal|deprecated)\b/i.test(doc) || symbol.getJsDocTags(checker).some((tag) => ['internal', 'private', 'deprecated'].includes(tag.name))) continue;
      list.push({
        name,
        type: plainType(typeText(symbol, node), generics),
        required: !(symbol.flags & ts.SymbolFlags.Optional),
        default: defaults.get(name),
        description: doc || sharedPropDocs[name] || '',
        ...(!mine && { inherited: true }),
      });
    }
    const rank = (field) => (field.inherited ? 1 + (ORDER.get(field.name) ?? 0) : 0);
    return list.sort((a, b) => rank(a) - rank(b));
  }

  /** The med.o object types a set of props names, and the ones those name in turn. */
  function typesOf(module, props, found = new Map()) {
    const names = new Set(props.flatMap((prop) => prop.type?.match(/\b[A-Z]\w+/g) ?? []));
    for (const name of names) {
      if (found.has(name)) continue;
      const symbol = typeNamed(module, name);
      const declaration = symbol?.declarations?.find((d) => (ts.isInterfaceDeclaration(d) || ts.isTypeAliasDeclaration(d)) && own(d));
      if (!declaration) continue;
      const type = checker.getDeclaredTypeOfSymbol(symbol);
      const properties = type.isUnion() ? [] : fields(type, declaration, { inherited: false });
      if (!properties.length) continue;
      const entry = { name, description: docOf(symbol) || undefined, fields: properties };
      found.set(name, entry);
      typesOf(module, entry.fields, found);
    }
    return found;
  }

  /** A type by its name, as the module sees it: declared there, or imported. */
  function typeNamed(module, name) {
    const source = program.getSourceFile(`${root}src/${module}.tsx`) ?? program.getSourceFile(`${root}src/${module}.ts`);
    const symbol = checker.getSymbolsInScope(source, ts.SymbolFlags.Type | ts.SymbolFlags.Alias).find((s) => s.getName() === name);
    return symbol && checker.getExportSymbolOfSymbol(resolved(symbol));
  }

  /** The @param text of a destructured parameter, which TypeScript does not connect by name. */
  function paramDoc(signature, parameter) {
    const index = signature.getParameters().indexOf(parameter);
    const tag = signature.getJsDocTags().filter((t) => t.name === 'param')[index];
    return ts.displayPartsToString(tag?.text).replace(/^\S+ /, '').replace(/\s+/g, ' ');
  }

  /** One export of a module: a component, a function, or undefined for what is neither (a type, a constant, a hook). */
  function readPart(module, name) {
    const source = program.getSourceFile(`${root}src/${module}.tsx`) ?? program.getSourceFile(`${root}src/${module}.ts`);
    const moduleSymbol = source && checker.getSymbolAtLocation(source);
    const exported = moduleSymbol && checker.getExportsOfModule(moduleSymbol).find((s) => s.getName() === name);
    if (!exported) return undefined;
    const symbol = resolved(exported);
    const declaration = symbol.valueDeclaration;
    if (!declaration) return undefined;
    // The JSDoc of our re-export (`export { DialogTrigger } from …`) wins over the one of React Aria.
    const specifier = exported.declarations?.find(ts.isExportSpecifier);
    const reexport = specifier && ts.getTextOfJSDocComment(specifier.parent.parent.jsDoc?.at(-1)?.comment);
    const description = (reexport || docOf(exported) || docOf(symbol)).replace(/\s+/g, ' ') || undefined;
    const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
    const parameters = (signature) =>
      signature.getParameters().map((p) => ({
        // A destructured parameter has no name of its own.
        name: p.getName().startsWith('__') ? 'options' : p.getName(),
        type: p.valueDeclaration?.type?.getText().replace(/\s+/g, ' ') ?? checker.typeToString(checker.getTypeOfSymbolAtLocation(p, declaration)),
        required: !(p.valueDeclaration?.questionToken || p.valueDeclaration?.initializer),
        description: docOf(p) || paramDoc(signature, p),
      }));
    if (symbol.flags & ts.SymbolFlags.Class) return { kind: 'class', name, description, props: parameters(type.getConstructSignatures()[0]) };
    const signature = type.getCallSignatures()[0];
    if (!signature || /^use[A-Z]/.test(name)) return undefined;
    if (/^[a-z]/.test(name)) {
      if (!description || /^default[A-Z]/.test(name)) return undefined;
      return { kind: 'function', name, description, props: parameters(signature) };
    }
    const parameter = signature.getParameters()[0];
    if (!parameter) return { kind: 'component', name, description, props: [] };
    const propsType = checker.getTypeOfSymbolAtLocation(parameter, declaration);
    const props = fields(propsType, declaration, { defaults: defaultsOf(declaration), generics: genericsOf(signature) });
    return { kind: 'component', name, description, props, ...(takesAttributes(propsType) && { htmlAttributes: true }) };
  }

  return { readPart, typesOf: (module, props) => [...typesOf(module, props).values()] };
}
