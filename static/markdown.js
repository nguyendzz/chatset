var marked = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var marked_exports = {};
  __export(marked_exports, {
    Hooks: () => _Hooks,
    Lexer: () => _Lexer,
    Marked: () => Marked,
    Parser: () => _Parser,
    Renderer: () => _Renderer,
    TextRenderer: () => _TextRenderer,
    Tokenizer: () => _Tokenizer,
    defaults: () => _defaults,
    getDefaults: () => _getDefaults,
    lexer: () => lexer,
    marked: () => marked2,
    options: () => options,
    parse: () => parse,
    parseInline: () => parseInline,
    parser: () => parser,
    setOptions: () => setOptions,
    use: () => useExtension,
    walkTokens: () => walkTokens
  });
  function _getDefaults() {
    return {
      async: false,
      breaks: false,
      extensions: null,
      gfm: true,
      hooks: null,
      pedantic: false,
      renderer: null,
      silent: false,
      tokenizer: null,
      walkTokens: null
    };
  }
  var _defaults = _getDefaults();
  function changeDefaults(newDefaults) {
    _defaults = newDefaults;
  }
  var noopTest = { exec: () => null };
  function cachedIndentRegex(createRegex) {
    const cache = [];
    return (indent) => {
      const cacheIndex = Math.max(0, Math.min(3, indent - 1));
      let regex = cache[cacheIndex];
      if (!regex) {
        regex = createRegex(cacheIndex);
        cache[cacheIndex] = regex;
      }
      return regex;
    };
  }
  var caret = /(^|[^\[])\^/g;
  function edit(regex, opt = "") {
    let source = typeof regex === "string" ? regex : regex.source;
    const obj = {
      replace: (name, val) => {
        let valSource = typeof val === "string" ? val : val.source;
        valSource = valSource.replace(caret, "$1");
        source = source.replace(name, valSource);
        return obj;
      },
      getRegex: () => {
        return new RegExp(source, opt);
      }
    };
    return obj;
  }
  var supportsLookbehind = ((a = "") => {
    try {
      return !!new RegExp("(?<=1)(?<!1)" + a);
    } catch {
      return false;
    }
  })();
  var gfmTableDelimiter = /(?!-[ \t])(?:\|[ \t]*)?:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*(?:\|[ \t]*)?/;
  var gfmTableHeader = edit(/^ *([^\n ].*)\n {0,3}(delimiter)/).replace("delimiter", gfmTableDelimiter).getRegex();
  var gfmTaskMarker = /\[[\t\fxX\p{Z}]\]/u;
  var _other = {
    codeRemoveIndent: /^(?: {0,3}\t| {1,4})/gm,
    listInterruptsParagraph: /^ {0,3}(?:[*+-]|0{0,8}1[.)])[ \t]+[^ \t\n]/,
    indentCodeCompensation: /^( {1,3})(?:`{3}|~{3})/,
    beginningSpace: /^[ \t]{1,3}/,
    endingHash: /#$/,
    startingSpaceChar: /^ /,
    endingSpaceChar: / $/,
    endingSpaceTabChar: /[ \t]$/,
    nonSpaceChar: /[^ ]/,
    newLineCharGlobal: /\n/g,
    tabCharGlobal: /\t/g,
    leadingSpaceTab: /^[ \t]+/,
    leadingSpaceTabGlobal: /^[ \t]+/gm,
    multipleSpaceGlobal: /\s+/g,
    multipleSpaceTabGlobal: /[ \t\r\n]+/g,
    blankLine: /^[ \t]*$/,
    doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
    textIndentedContinuation: /^(?:\n(?: {4}| {0,3}\t)[ \t]*[^ \t\n][^\n]*)+/,
    blockquoteStart: /^ {0,3}>/,

    blockquoteSetextReplace: /\n {0,3}((?:=+|-+)[ \t]*)(?=\n|$)/g,
    blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,

    blockquoteMarkerWhitespace: /^( {0,3}>)(\t[ \t]*)/gm,
    blockquoteFenceOpen: /^ {0,3}(`{3,}(?=[^`]*$)|~{3,})/,
    blockquoteFenceClose: /^ {0,3}(`{3,}|~{3,})[ \t]*$/,
    blockquoteListItemStart: /^ {0,3}(?:[*+-]|\d{1,9}[.)])(?:[ \t]|$)/,
    nestedBlockMarker: /^ {0,3}(?:(?:[*+-]|\d{1,9}[.)])(?: |$)|> ?)/,
    listSetextUnderline: /^ {0,3}(?:=+|-+)[ \t]*$/,
    setextContinuationIndent: /\n[ \t]+/g,
    listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
    listIsTask: edit(/^marker[ \t]+\S/, "u").replace("marker", gfmTaskMarker).getRegex(),
    listReplaceTask: edit(/^marker[ \t]+/, "u").replace("marker", gfmTaskMarker).getRegex(),
    listTaskCheckbox: gfmTaskMarker,
    anyLine: /\n.*\n/,
    hrefBrackets: /^<(.*)>$/,
    tableHeader: edit(/^header(?:\n|$)/).replace("header", gfmTableHeader).getRegex(),
    tableDelimiter: /[:|]/,
    tableDelimiterRow: edit(/^(?=[- \t]*[:|])[ \t]*delimiter$/).replace("delimiter", gfmTableDelimiter).getRegex(),
    tableContent: /[^ \t\r\n]/,
    tableRowBlankLine: /\n[ \t]*$/,

    tableAlignChars: /^\||\|[ \t]*$/g,
    tableAlignRight: /^[ \t]*-+:[ \t]*$/,
    tableAlignCenter: /^[ \t]*:-+:[ \t]*$/,
    tableAlignLeft: /^[ \t]*:-+[ \t]*$/,
    startATag: /^<a /i,
    endATag: /^<\/a>/i,
    startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
    endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
    startAngleBracket: /^</,
    endAngleBracket: />$/,
    pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
    unicodeAlphaNumeric: /[\p{L}\p{N}\p{M}\p{Cf}]/u,
    numericCharacterReference: /&#(?:(\d{1,7})|[Xx]([A-Fa-f0-9]{1,6}));/,
    numericCharacterReferenceOrAmpersand: /&#(?:(\d{1,7})|[Xx]([A-Fa-f0-9]{1,6}));|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
    escapeTest: /[&<>"']/,
    escapeReplace: /[&<>"']/g,
    escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
    escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
    caret,
    percentDecode: /%25/g,
    findPipe: /\|/g,
    splitPipe: / \|/,
    slashPipe: /\\\|/g,
    carriageReturn: /\r\n|\r/g,
    spaceLine: /^ +$/gm,
    notSpaceStart: /^\S*/,
    endingNewline: /\n$/,
    listItemRegex: (bull) => new RegExp(`^( {0,3}${bull})((?:[	 ][^\\n]*)?(?:\\n|$))`),
    nextBulletRegex: cachedIndentRegex((indent) => new RegExp(`^ {0,${indent}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`)),
    hrRegex: cachedIndentRegex((indent) => new RegExp(`^ {0,${indent}}((?:-[ 	]*){3,}|(?:_[ 	]*){3,}|(?:\\*[ 	]*){3,})(?:\\n+|$)`)),

    fencesBeginRegex: cachedIndentRegex((indent) => new RegExp(`^ {0,${indent}}(?:\`{3,}(?=[^\`\\n]*(?:\\n|$))|~~~)`)),

    headingBeginRegex: cachedIndentRegex((indent) => new RegExp(`^ {0,${indent}}#{1,6}(?:[ \\t\\n]|$)`)),
    pedanticHeadingBeginRegex: cachedIndentRegex((indent) => new RegExp(`^ {0,${indent}}#`)),

    htmlBeginRegex: cachedIndentRegex((indent) => new RegExp(`^ {0,${indent}}(?:</?(?:${_tag})(?:[ \\t]+|\\n|$|/?>)|<(?:(?:script|pre|style|textarea)(?:[\\s>]|$)|!--)|<\\?|<![A-Za-z]|<!\\[CDATA\\[)`, "i")),
    blockquoteBeginRegex: cachedIndentRegex((indent) => new RegExp(`^ {0,${indent}}>`)),

    nestedContainerMarkers: /^(?: {0,3}(?:(?:[*+-]|\d{1,9}[.)])[ \t]+|>[ \t]?))+/,

    listTextInterrupt: /^(?:[><]|#{1,6}(?:[ \t]|$)|```|~~~|(?:[*+-]|\d{1,9}[.)])(?:[ \t]|$)|(?:=+|-+)[ \t]*$|(?:[-*_][ \t]*){3,}$)|\|/
  };
  var newline = /^(?:[ \t]*(?:\n|$))+/;
  var blockCode = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
  var fences = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}(?:(?=`)\1`*|(?=~)\1~*)[ \t]*(?=\n|$)|$)/;
  var hr = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
  var heading = /^ {0,3}(#{1,6})(?=[ \t\n]|$)(.*)(?:\n+|$)/;
  var headingInterrupt = / {0,3}#{1,6}(?:[ \t\n]|$)/;
  var bullet = / {0,3}(?:[*+-]|\d{1,9}[.)])/;
  var _tag = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
  var _htmlInterrupt = edit(" {0,3}(?:</?(?:tag)(?:[ \\t]+|\\n|/?>)|<(?:(?:script|pre|style|textarea)(?:[\\s>]|$)|!--)|<\\?|<![A-Za-z]|<!\\[CDATA\\[)").replace("tag", _tag).getRegex();
  var lheadingCore = /^(?!bull |blockCode|fences|blockquote|heading|html)((?:.|\n(?![ \t]*\n|listInterrupt|fences|blockquote|heading|hr|html))+?)\n {0,3}(=+|-+)[ \t]*(?:\n+|$)/;
  var createLheading = (core, headingInterruptRegex, listInterrupt = _other.listInterruptsParagraph) => {
    return edit(core).replace("listInterrupt", listInterrupt).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}(?=[^`\n]*(?:\n|$))|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, headingInterruptRegex).replace(/hr/g, / {0,3}(?:(?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/).replace(/html/g, _htmlInterrupt).getRegex();
  };
  var lheading = createLheading(lheadingCore, headingInterrupt);
  var lheadingStartBlockerCore = /^(?:bull |blockCode)/;
  var lheadingInterruptCore = /^(?:[ \t]*(?:\n|$)|listInterrupt|fences|blockquote|heading|hr|html)/;
  var lheadingContInterruptCore = /\n(?:[ \t]*\n|listInterrupt|fences|blockquote|heading|hr|html)/;
  var other = {
    ..._other,
    lheadingStartBlocker: createLheading(lheadingStartBlockerCore, headingInterrupt),
    lheadingLineInterrupt: createLheading(lheadingInterruptCore, headingInterrupt),
    lheadingContInterrupt: createLheading(lheadingContInterruptCore, headingInterrupt)
  };
  var _paragraph = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table|[ \t]+\n)[^\n]+)*)/;
  var blockText = /^[^\n]+/;
  var _blockLabel = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\\n]|\n(?![ \t]*\n))+/;
  var def = edit(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<(?:\\.|[^\n<>\\])*>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", _blockLabel).replace("title", /(?:"(?:\\[^\n]|\\(?=\n)|[^"\\\n]|\n(?![ \t]*\n))*"|'(?:\\[^\n]|\\(?=\n)|[^'\\\n]|\n(?![ \t]*\n))*'|\((?:\\[^\n]|\\(?=\n)|[^()\\\n]|\n(?![ \t]*\n))*\))/).getRegex();
  var list = edit(/^(bull)([ \t][^\n]*?)?(?:\n|$)/).replace(/bull/g, bullet).getRegex();
  var _comment = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
  var html = edit(
    "^ {0,3}(?:<(script|pre|style|textarea)(?:[\\s>]|$)[\\s\\S]*?(?:</(?:script|pre|style|textarea)>[^\\n]*\\n*|$)|comment[^\\n]*(\\n+|$)|<(?=\\?)[\\s\\S]*?(?:\\?>[^\\n]*\\n*|$)|<![A-Z][\\s\\S]*?(?:>[^\\n]*\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>[^\\n]*\\n*|$)|</?(tag)(?:[ \\t]+|\\n|/?>|$)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!(?:script|pre|style|textarea)(?![a-z0-9-]))([a-z][a-z0-9-]*)(?:attribute)*?[ \\t]*/?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</[a-z][a-z0-9-]*[ \\t]*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))",
    "i"
  ).replace("comment", _comment).replace("tag", _tag).replace("attribute", /[ \t]+[a-zA-Z:_][\w.:-]*(?:[ \t]*=[ \t]*"[^"\n]*"|[ \t]*=[ \t]*'[^'\n]*'|[ \t]*=[ \t]*[^\s"'=<>`]+)?/).getRegex();
  var createParagraph = (listInterrupt, headingInterruptRegex = headingInterrupt, gfm = false) => edit(_paragraph).replace("hr", hr).replace("heading", headingInterruptRegex).replace("|lheading", "").replace(gfm ? "table" : "|table", gfm ? other.tableHeader : "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", listInterrupt).replace("html", _htmlInterrupt).getRegex();
  var paragraph = createParagraph(other.listInterruptsParagraph);
  var gfmParagraph = createParagraph(other.listInterruptsParagraph, headingInterrupt, true);
  function getParagraphRule(rule) {
    return rule === gfmParagraph ? paragraph : rule;
  }
  var listStartsBlock = / {0,3}(?:[*+-]|\d{1,9}[.)])(?:[ \t]|\n|$)/;
  var blockquoteParagraph = createParagraph(listStartsBlock);
  var blockquoteLine = / {0,3}> ?(?:(?!blank)(paragraph)|[^\n]*)(?:\n|$)/;
  var createBlockquote = (paragraph2) => edit(/^(first)(?:next)*/).replace("first", edit(blockquoteLine).replace("blank", /[ \t]*(?:\n|$)| {4}/).getRegex()).replace("next", edit(blockquoteLine).replace("blank", /[ \t]*(?:\n|$)/).getRegex()).replace(/paragraph/g, paragraph2).getRegex();
  var blockquote = createBlockquote(blockquoteParagraph);
  var blockNormal = {
    blockquote,
    code: blockCode,
    def,
    fences,
    heading,
    hr,
    html,
    lheading,
    lheadingAfterDef: edit(lheading).replace("(?: {4}| {0,3}\\t)|", "").getRegex(),
    list,
    newline,
    paragraph,
    table: noopTest,
    text: blockText
  };
  var gfmTable = edit(/^header(?:\n((?:(?! *\n|hr|heading|blockquote|code|fences|list|html).*(?:\n|$))*)\n*|$)/).replace("header", gfmTableHeader).replace("hr", hr).replace("heading", headingInterrupt).replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*(?:\\n|$))|~~~)[^\\n]*(?:\\n|$)").replace("list", listStartsBlock).replace("html", _htmlInterrupt).getRegex();
  var blockGfm = {
    ...blockNormal,
    table: gfmTable,
    paragraph: gfmParagraph
  };
  var legacyHeadingInterrupt = / {0,3}#{1,6}(?:\s|$)/;
  var legacyLheading = createLheading(lheadingCore, legacyHeadingInterrupt, /bull /);
  var blockPedantic = {
    ...blockNormal,
    blockquote: createBlockquote(createParagraph(listStartsBlock, legacyHeadingInterrupt)),
    html: edit(
      `^ *(?:comment(?: *\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1>(?: *\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?>(?: *\\n{2,}|\\s*$))`
    ).replace("comment", _comment).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
    def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
    heading: /^(#{1,6})(.*)(?:\n+|$)/,
    fences: noopTest,

    lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
    paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " *#{1,6} *[^\n]").replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("lheading", legacyLheading).getRegex()
  };
  var escape = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
  var inlineCode = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
  var br = /^( {2,}|\\)\n(?!\s*$)[ \t]*/;
  var inlineText = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
  var _punctuation = /[\p{P}\p{S}]/u;
  var _punctuationOrSpace = /[\s\p{P}\p{S}]/u;
  var _notPunctuationOrSpace = /[^\s\p{P}\p{S}]/u;
  var punctuation = edit(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, _punctuationOrSpace).getRegex();
  var _openQuote = /[\p{Pi}\p{Ps}"']/u;
  var _punctuationGfmStrongEm = /(?!~)[\p{P}\p{S}]/u;
  var _punctuationOrSpaceGfmStrongEm = /(?!~)[\s\p{P}\p{S}]/u;
  var _notPunctuationOrSpaceGfmStrongEm = /(?:[^\s\p{P}\p{S}]|~)/u;
  var blockSkip = edit(/link|precode-code|html/, "g").replace("link", /\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-", supportsLookbehind ? "(?<!`)()" : "(^^|[^`])").replace("code", /(?<b>`+)[^`]+\k<b>(?!`)/).replace("html", /<(?! )(?:[^<>]*?>|(?=[^<>]*<))/).getRegex();
  var emStrongLDelimCore = /^(?:\*+(?:((?!\*)punct)|([^\s*]))?)|^_+(?:((?!_)punct)|([^\s_]))?/;
  var emStrongLDelim = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuation).getRegex();
  var emStrongLDelimGfm = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuationGfmStrongEm).getRegex();
  var emStrongLDelimPedanticCore = /^(?:\*+(?:((?!\*)(?!openQuote)punct)|([^\s*]))?)|^_+(?:((?!_)(?!openQuote)punct)|([^\s_]))?/;
  var emStrongLDelimPedantic = edit(emStrongLDelimPedanticCore, "u").replace(/openQuote/g, _openQuote).replace(/punct/g, _punctuation).getRegex();
  var emStrongRDelimAstCore = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
  var emStrongRDelimAst = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
  var emStrongRDelimAstGfm = edit(emStrongRDelimAstCore, "gu").replace(/\(\?=\[\\s\]\|\$\)/g, "(?=~*(?:[\\s]|$))").replace(/\(\?=punctSpace\|\$\)/g, "(?=~*(?:punctSpace|$))").replace(/\(\?=notPunctSpace\)/g, `(?=~*${_notPunctuationOrSpace.source})`).replace(/\(\?=punct\)/g, "(?=~*punct)").replace(/notPunctSpace/g, _notPunctuationOrSpaceGfmStrongEm).replace(/punctSpace/g, _punctuationOrSpaceGfmStrongEm).replace(/punct/g, _punctuationGfmStrongEm).getRegex();
  var emStrongRDelimAstPedanticCore = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)[\\s](\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|(?:(?!\\*)punct|notPunctSpace)(\\*+)(?!\\*)(?=notPunctSpace)";
  var emStrongRDelimAstPedantic = edit(emStrongRDelimAstPedanticCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
  var emStrongRDelimUnd = edit(
    "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)",
    "gu"
  ).replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
  var emStrongRDelimUndPedanticCore = "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)[\\s](_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)|(?:(?!_)punct|notPunctSpace)(_+)(?!_)(?=notPunctSpace)";
  var emStrongRDelimUndPedantic = edit(emStrongRDelimUndPedanticCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
  var delLDelim = edit(/^~~?(?:((?!~)punct)|[^\s~])/, "u").replace(/punct/g, _punctuation).getRegex();
  var delRDelimCore = "^[^~]+(?=[^~])|(?!~)punct(~~?)(?=[\\s]|$)|notPunctSpace(~~?)(?!~)(?=punctSpace|$)|(?!~)punctSpace(~~?)(?=notPunctSpace)|[\\s](~~?)(?!~)(?=punct)|(?!~)punct(~~?)(?!~)(?=punct)|notPunctSpace(~~?)(?=notPunctSpace)";
  var delRDelim = edit(delRDelimCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
  var anyPunctuation = /\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/g;
  var anyPunctuationOutsideCode = edit(/(`+)(?:[^`]|[^`][\s\S]*?[^`])\1(?!`)|`+|\\(punct)/, "gu").replace(/punct/g, _punctuation).getRegex();
  var autolink = edit(/^<(scheme:[^ \x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
  var _inlineComment = edit(_comment).replace("(?:-->|$)", "-->").getRegex();
  var tag = edit(
    "^comment|^</[a-zA-Z][a-zA-Z0-9-]*\\s*>|^<[a-zA-Z][a-zA-Z0-9-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>"
  ).replace("comment", _inlineComment).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
  var _inlineLabelBrackets = /\[(?:\\[\s\S]|[^\[\]\\])*\]/;
  var _inlineLabel = edit(/(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\])|[^\[\]\\`])*?/).replace("brackets", _inlineLabelBrackets).getRegex();
  var _bareHrefChar = /\\[^ \t\n\x00-\x1f]|\\(?=[ \t\n])|[^ \t\n\x00-\x1f\\()]/;
  var _bareHrefParens1 = edit(/\((?:char)*\)/).replace("char", _bareHrefChar).getRegex();
  var _bareHrefParens2 = edit(/\((?:char|p1)*\)/).replace("char", _bareHrefChar).replace("p1", _bareHrefParens1).getRegex();
  var _bareHrefParens3 = edit(/\((?:char|p2)*\)/).replace("char", _bareHrefChar).replace("p2", _bareHrefParens2).getRegex();
  var _bareHref = edit(/(?!<)(?:char|p3)+/).replace("char", _bareHrefChar).replace("p3", _bareHrefParens3).getRegex();
  var link = edit(/^!?\[(label)\]\([ \t\n]*(href)(?:(?:[ \t]+(?:\n[ \t]*)?|\n[ \t]*)(title))?[ \t\n]*\)/).replace("label", _inlineLabel).replace("href", edit(/<(?:\\.|[^\n<>\\])*>|bareHref|(?=\))/).replace("bareHref", _bareHref).getRegex()).replace("title", /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\((?:\\[\s\S]|[^()\\])*\)/).getRegex();
  var reflink = edit(/^!?\[(label)\]\[(ref)\]/).replace("label", _inlineLabel).replace("ref", _blockLabel).getRegex();
  var nolink = edit(/^!?\[(ref)\](?:\[\])?/).replace("ref", _blockLabel).getRegex();
  var _boundedBlockLabel = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\]){1,999}/;
  var _boundedInlineLabel = edit(/(?:[^\[\]\\`]*(?:\[(?:brackets|\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+(?!`)[^`]*?`+(?!`)|``+(?=\]))){0,999}?[^\[\]\\`]*?/).replace("brackets", _inlineLabelBrackets).getRegex();
  var reflinkSearch = edit("reflink|nolink(?!\\()", "g").replace("reflink", edit(/^!?\[(label)\]\[(ref)\]/).replace("label", _boundedInlineLabel).replace("ref", _boundedBlockLabel).getRegex()).replace("nolink", edit(/^!?\[(ref)\](?:\[\])?/).replace("ref", _boundedBlockLabel).getRegex()).getRegex();
  var _caseInsensitiveProtocol = /[hH][tT][tT][pP][sS]?|[fF][tT][pP]/;
  var _emailDomain = /[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![\w-])/;
  var _extendedEmail = edit(/[A-Za-z0-9._+-]+@domain/).replace("domain", _emailDomain).getRegex();
  var _extendedEmailProtocol = edit(/(?:mailto:email|xmpp:email(?:\/[A-Za-z0-9@.]+)?)/).replace(/email/g, _extendedEmail).getRegex();
  var inlineNormal = {
    anyPunctuation,
    anyPunctuationOutsideCode,
    autolink,
    blockSkip,
    br,
    code: inlineCode,

    del: noopTest,
    delLDelim: noopTest,
    delRDelim: noopTest,
    emStrongLDelim,
    emStrongRDelimAst,
    emStrongRDelimUnd,
    escape,
    link,
    nolink,
    punctuation,
    reflink,
    reflinkSearch,
    tag,
    text: inlineText,
    url: noopTest
  };
  var inlinePedantic = {
    ...inlineNormal,
    emStrongLDelim: emStrongLDelimPedantic,
    emStrongRDelimAst: emStrongRDelimAstPedantic,
    emStrongRDelimUnd: emStrongRDelimUndPedantic,
    link: edit(/^!?\[(label)\]\((.*?)\)/).replace("label", _inlineLabel).getRegex(),
    reflink: edit(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", _inlineLabel).getRegex()
  };
  function gfmText(withEmails) {
    return edit(/^(?:emailHead[^a-zA-Z0-9](?=emailProtocol)|(`+|~+|[^`~])(?:(?=[`~])|(?= {2,}\n)|emailAhead[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocolStart(?:protocol):\/\/|wwwStart|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9](?=emailProtocol)emailTail)))/).replace("emailHead", withEmails ? /[A-Za-z0-9.+-]+(?=@)|/ : "").replace("emailAhead", withEmails ? /(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|/ : "").replace("emailTail", withEmails ? /|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)/ : "").replace("protocolStart", supportsLookbehind ? "(?<![a-zA-Z])" : "").replace("protocol", _caseInsensitiveProtocol).replace(/emailProtocol/g, /(?:mailto|xmpp):/).replace("wwwStart", supportsLookbehind ? "(?<![^\\s*_~(])www\\." : "www\\.").getRegex();
  }
  function breaksText(text) {
    return edit(text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex();
  }
  var inlineGfm = {
    ...inlineNormal,
    emStrongRDelimAst: emStrongRDelimAstGfm,
    emStrongLDelim: emStrongLDelimGfm,
    delLDelim,
    delRDelim,
    url: edit(/^emailProtocol|^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("emailProtocol", _extendedEmailProtocol).replace("protocol", _caseInsensitiveProtocol).replace("email", edit(_extendedEmail).replace("@", "(@)").getRegex()).getRegex(),

    del: /^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/,
    text: gfmText(true)
  };
  var inlineBreaks = {
    ...inlineGfm,
    br: edit(br).replace("{2,}", "*").getRegex(),
    text: breaksText(inlineGfm.text)
  };
  var gfmEmail = {
    bare: edit(/(^|[^A-Za-z0-9._+-])[A-Za-z0-9._+-]+(?=@domain)/, "g").replace("domain", _emailDomain).getRegex(),
    urlStart: edit(/^(?:(?:protocol):\/\/|www\.[a-zA-Z0-9-]|(?:mailto|xmpp):)/).replace("protocol", _caseInsensitiveProtocol).getRegex(),
    text: gfmText(false)
  };
  var breaksEmail = { ...gfmEmail, text: breaksText(gfmEmail.text) };
  function getEmailRules(rules) {
    if (rules.url !== inlineGfm.url) return;
    if (rules.text === inlineGfm.text) return gfmEmail;
    if (rules.text === inlineBreaks.text) return breaksEmail;
  }
  var block = {
    normal: blockNormal,
    gfm: blockGfm,
    pedantic: blockPedantic
  };
  var inline = {
    normal: inlineNormal,
    gfm: inlineGfm,
    breaks: inlineBreaks,
    pedantic: inlinePedantic
  };
  var escapeReplacements = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  var getEscapeReplacement = (ch) => escapeReplacements[ch];
  function escapeHtmlEntities(html2, encode) {
    if (encode) {
      if (other.escapeTest.test(html2)) {
        return html2.replace(other.escapeReplace, getEscapeReplacement);
      }
    } else {
      if (other.escapeTestNoEncode.test(html2)) {
        return html2.replace(other.escapeReplaceNoEncode, getEscapeReplacement);
      }
    }
    return html2;
  }
  function decodeNumericCharacterReferences(text) {
    if (!other.numericCharacterReference.test(text)) {
      return text;
    }
    return text.replace(other.numericCharacterReferenceOrAmpersand, (ref, dec, hex) => {
      if (dec === void 0 && hex === void 0) {
        return "&amp;";
      }
      const code = dec === void 0 ? Number.parseInt(hex, 16) : Number.parseInt(dec, 10);
      if (code === 0 || code > 1114111 || code >= 55296 && code <= 57343) {
        return "�";
      }
      return code === 38 ? "&amp;" : String.fromCodePoint(code);
    });
  }
  function cleanUrl(href) {
    try {
      href = encodeURI(href).replace(other.percentDecode, "%");
    } catch {
      return null;
    }
    return href;
  }
  function splitCells(tableRow, count) {
    const row = tableRow.replace(other.findPipe, (match, offset, str) => {
      let start = offset;
      while (str[start - 1] === "\\") start--;
      return (offset - start) % 2 ? "|" : " |";
    });
    const cells = row.split(other.splitPipe);
    if (!other.tableContent.test(cells[0])) {
      cells.shift();
    }
    if (cells.length > 0 && !other.tableContent.test(cells[cells.length - 1])) {
      cells.pop();
    }
    if (count) {
      if (cells.length > count) cells.length = count;
      while (cells.length < count) cells.push("");
    }
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const start = cell.search(other.tableContent);
      if (start === -1) {
        cells[i] = "";
        continue;
      }
      let end = cell.length;
      while (!other.tableContent.test(cell[end - 1])) {
        end--;
      }
      cells[i] = cell.slice(start, end).replace(other.slashPipe, "|");
    }
    return cells;
  }
  function rtrim(str, c) {
    let end = str.length;
    while (end > 0 && str[end - 1] === c) end--;
    return str.slice(0, end);
  }
  function trimTrailingSpaceTabNewline(str) {
    let end = str.length;
    while (end > 0) {
      const c = str.charCodeAt(end - 1);
      if (c !== 32 && c !== 9 && c !== 10) {
        break;
      }
      end--;
    }
    return str.slice(0, end);
  }
  function trimTrailingBlankLines(str) {
    const lines = str.split("\n");
    let end = lines.length - 1;
    while (end >= 0 && other.blankLine.test(lines[end])) {
      end--;
    }
    if (lines.length - end <= 2) {
      return str;
    }
    return lines.slice(0, end + 1).join("\n");
  }
  function normalizeLabel(label, pedantic = false) {
    const spaces = pedantic ? other.multipleSpaceGlobal : other.multipleSpaceTabGlobal;
    const lowered = label.trim().replace(spaces, " ").toLowerCase();
    if (lowered.includes("ı")) {
      return lowered.split("ı").map((part) => part.toUpperCase().toLowerCase()).join("ı");
    }
    return lowered.toUpperCase().toLowerCase();
  }
  function findClosingBracket(str, b) {
    if (str.indexOf(b[0]) === -1 && str.indexOf(b[1]) === -1) {
      return -1;
    }
    let level = 0;
    for (let i = 0; i < str.length; i++) {
      if (str[i] === "\\") {
        i++;
      } else if (str[i] === b[0]) {
        level++;
      } else if (str[i] === b[1]) {
        level--;
        if (level < 0) {
          return i;
        }
      }
    }
    if (level > 0) {
      return -2;
    }
    return -1;
  }
  var autolinkTrailingPunctuation = `?!.,:*_'"~`;
  function isAsciiAlphanumeric(code) {
    return code >= 48 && code <= 57 || code >= 65 && code <= 90 || code >= 97 && code <= 122;
  }
  function findAutolinkEnd(link2) {
    let end = link2.length;
    let unmatchedClosing;
    while (end > 0) {
      const char = link2[end - 1];
      if (char === ")") {
        if (unmatchedClosing === void 0) {
          unmatchedClosing = 0;
          for (let i = 0; i < end; i++) {
            if (link2[i] === "(") {
              unmatchedClosing--;
            } else if (link2[i] === ")") {
              unmatchedClosing++;
            }
          }
        }
        if (unmatchedClosing <= 0) {
          break;
        }
        unmatchedClosing--;
        end--;
      } else if (char === ";") {
        let start = end - 2;
        while (start >= 0 && isAsciiAlphanumeric(link2.charCodeAt(start))) {
          start--;
        }
        end = start >= 0 && start < end - 2 && link2[start] === "&" ? start : end - 1;
      } else if (autolinkTrailingPunctuation.includes(char)) {
        end--;
      } else {
        break;
      }
    }
    return end;
  }
  var inlineCloserHintStacks =   new WeakMap();
  function scanLastPossibleEmStrongDelClosers(src) {
    const lastPossibleEmStrongCloserIndex = { "*": -1, _: -1 };
    let lastPossibleDelCloserIndex = -1;
    const len = src.length;
    for (let i = 0; i < len; i++) {
      const ch = src[i];
      if (ch !== "*" && ch !== "_" && ch !== "~") {
        continue;
      }
      const prev = i === 0 ? "\n" : src[i - 1];
      let j = i + 1;
      while (j < len && src[j] === ch) {
        j++;
      }
      if (prev !== " " && prev !== "	" && prev !== "\n" && prev !== "\r" && prev !== "\f") {
        if (ch === "~") {
          lastPossibleDelCloserIndex = i;
        } else {
          lastPossibleEmStrongCloserIndex[ch] = i;
        }
      }
      i = j - 1;
    }
    return {
      maskedSrc: src,
      lastPossibleEmStrongCloserIndex,
      lastPossibleDelCloserIndex
    };
  }
  function buildCloserRunIndex(src) {
    const closerRunStarts = { "*": [], _: [] };
    const closerRunLengths = { "*": [], _: [] };
    const len = src.length;
    for (let i = 0; i < len; i++) {
      const ch = src[i];
      if (ch !== "*" && ch !== "_") {
        continue;
      }
      const prev = i === 0 ? "\n" : src[i - 1];
      let j = i + 1;
      while (j < len && src[j] === ch) {
        j++;
      }
      if (prev !== " " && prev !== "	" && prev !== "\n" && prev !== "\r" && prev !== "\f") {
        closerRunStarts[ch].push(i);
        closerRunLengths[ch].push(j - i);
      }
      i = j - 1;
    }
    const closerCharSuffix = { "*": [], _: [] };
    for (const ch of ["*", "_"]) {
      const lengths = closerRunLengths[ch];
      const suffix = new Array(lengths.length);
      let acc = 0;
      for (let k = lengths.length - 1; k >= 0; k--) {
        acc += lengths[k];
        suffix[k] = acc;
      }
      closerCharSuffix[ch] = suffix;
    }
    return { closerRunStarts, closerCharSuffix };
  }
  function beginInlineCloserScan(tokenizer, maskedSrc, tag2) {
    const frame = maskedSrc === void 0 ? {} : scanLastPossibleEmStrongDelClosers(maskedSrc);
    if (tag2) frame.tag = tag2;
    const stack = inlineCloserHintStacks.get(tokenizer);
    if (stack) {
      stack.push(frame);
    } else {
      inlineCloserHintStacks.set(tokenizer, [frame]);
    }
  }
  function endInlineCloserScan(tokenizer) {
    const stack = inlineCloserHintStacks.get(tokenizer);
    if (!stack) {
      return;
    }
    stack.pop();
    if (stack.length === 0) {
      inlineCloserHintStacks.delete(tokenizer);
    }
  }
  function cachedLastPossibleEmStrongCloserIndex(tokenizer, maskedSrc, delim) {
    const frame = inlineCloserHintStacks.get(tokenizer)?.at(-1);
    if (frame?.maskedSrc === maskedSrc) {
      return frame.lastPossibleEmStrongCloserIndex[delim];
    }
    return scanLastPossibleEmStrongDelClosers(maskedSrc).lastPossibleEmStrongCloserIndex[delim];
  }
  function cachedCloseableEmStrongCharsAfter(tokenizer, maskedSrc, delim, index) {
    const frame = inlineCloserHintStacks.get(tokenizer)?.at(-1);
    let runIndex;
    if (frame && frame.maskedSrc === maskedSrc) {
      if (!frame.closerRunIndex) {
        frame.closerRunIndex = buildCloserRunIndex(maskedSrc);
      }
      runIndex = frame.closerRunIndex;
    } else {
      runIndex = buildCloserRunIndex(maskedSrc);
    }
    const starts = runIndex.closerRunStarts[delim];
    let lo = 0;
    let hi = starts.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (starts[mid] < index) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    return lo < starts.length ? runIndex.closerCharSuffix[delim][lo] : 0;
  }
  function cachedLastPossibleDelCloserIndex(tokenizer, maskedSrc) {
    const frame = inlineCloserHintStacks.get(tokenizer)?.at(-1);
    if (frame?.maskedSrc === maskedSrc) {
      return frame.lastPossibleDelCloserIndex;
    }
    return scanLastPossibleEmStrongDelClosers(maskedSrc).lastPossibleDelCloserIndex;
  }
  function activeTagCloserHintFrame(tokenizer, src) {
    const tag2 = inlineCloserHintStacks.get(tokenizer)?.at(-1)?.tag;
    return tag2 && tag2.currentSrc === src ? tag2 : void 0;
  }
  function hasPossibleTagCloser(frame, pos) {
    const lastGt = frame.lastGt ??= frame.src.lastIndexOf(">");
    if (lastGt <= pos) {
      return false;
    }
    const src = frame.src;
    const next = src.charCodeAt(pos + 1);
    if (next === 63) {
      const lastPiEnd = frame.lastPiEnd ??= src.lastIndexOf("?>");
      return lastPiEnd >= pos + 2;
    }
    if (next === 33) {
      if (src.charCodeAt(pos + 2) === 45 && src.charCodeAt(pos + 3) === 45) {
        const lastCommentEnd = frame.lastCommentEnd ??= src.lastIndexOf("-->");
        return lastCommentEnd >= pos + 2;
      }
      if (src.startsWith("<![CDATA[", pos)) {
        const lastCdataEnd = frame.lastCdataEnd ??= src.lastIndexOf("]]>");
        return lastCdataEnd >= pos + 9;
      }
      return lastGt >= pos + 3;
    }
    return true;
  }
  function expandTabs(line, indent = 0) {
    let col = indent;
    let expanded = "";
    for (const char of line) {
      if (char === "	") {
        const added = 4 - col % 4;
        expanded += " ".repeat(added);
        col += added;
      } else {
        expanded += char;
        col++;
      }
    }
    return expanded;
  }
  function closesFence(line, fence, rules) {
    const close = rules.blockquoteFenceClose.exec(line)?.[1];
    return close && close[0] === fence[0] && close.length >= fence.length;
  }
  function dedentColumns(line, indent) {
    let col = 0;
    let i = 0;
    while (line[i] === " " || line[i] === "	") {
      const width = line[i] === "	" ? 4 - col % 4 : 1;
      if (col + width > indent) {
        return col < indent ? " ".repeat(col + width - indent) + line.slice(i + 1) : line.slice(i);
      }
      col += width;
      i++;
    }
    return line.slice(i);
  }
  function expandBlockquoteTabs(lines) {
    let fence = "";
    let fenceDepth = 0;
    for (let n = 0; n < lines.length; n++) {
      const line = lines[n];
      let prefix = "";
      let depth = 0;
      let start = 0;
      let col = 0;
      let content = 0;
      let i = 0;
      for (; i < line.length && col < content + 4; i++) {
        if (line[i] === " " || line[i] === "	") {
          col += line[i] === " " ? 1 : 4 - col % 4;
        } else if (line[i] === ">" && (!fence || depth < fenceDepth)) {
          prefix += " ".repeat(col - prefix.length) + ">";
          col++;
          depth++;
          start = i + 1;
          content = col + Number(line[start] === " " || line[start] === "	");
        } else {
          break;
        }
      }
      if (depth !== fenceDepth) fence = "";
      const expanded = depth ? prefix + " ".repeat(col - prefix.length) + line.slice(i) : line;
      const text = expanded.slice(content);
      if (fence) {
        if (!closesFence(text, fence, other)) {
          if (line[start] === "	" && prefix.length % 4 !== 3) {
            prefix += " ".repeat(4 - prefix.length % 4);
            start++;
          }
          lines[n] = prefix + line.slice(start);
          continue;
        }
        fence = "";
      } else {
        if (other.blockquoteListItemStart.test(text)) break;
        fence = other.blockquoteFenceOpen.exec(text)?.[1] ?? "";
        fenceDepth = depth;
      }
      lines[n] = expanded;
    }
  }
  var defaultInlineTag = inline.normal.tag;
  var defaultInlineAutolink = inline.normal.autolink;
  function unescapeLinkLabel(label, rules) {
    let result = "";
    for (let i = 0; i < label.length; i++) {
      if (label[i] === "`") {
        const code = rules.inline.code.exec(label.slice(i));
        if (code) {
          result += code[0];
          i += code[0].length - 1;
          continue;
        }
      }
      if (label[i] === "\\" && (label[i + 1] === "[" || label[i + 1] === "]")) {
        result += label[i + 1];
        i++;
        continue;
      }
      result += label[i];
    }
    return result;
  }
  function outputLink(cap, link2, raw, lexer2, rules) {
    const href = link2.href;
    const title = link2.title || null;
    const text = unescapeLinkLabel(cap[1], rules);
    const isImage = cap[0].charAt(0) === "!";
    const outerInLink = lexer2.state.inLink;
    const outerLinkEmitted = lexer2.state.linkEmitted;
    const outerInRawBlock = lexer2.state.inRawBlock;
    lexer2.state.inLink = true;
    lexer2.state.linkEmitted = false;
    const tokens = lexer2.inlineTokens(cap[1]);
    const textHasLink = lexer2.state.linkEmitted;
    lexer2.state.linkEmitted = outerLinkEmitted;
    lexer2.state.inLink = outerInLink;
    if (!isImage) {
      if (textHasLink) {
        lexer2.state.inRawBlock = outerInRawBlock;
        return;
      }
      lexer2.state.linkEmitted = true;
    }
    return {
      type: isImage ? "image" : "link",
      raw,
      href,
      title,
      text,
      tokens
    };
  }
  function indentCodeCompensation(raw, text, rules, canExpandTabs) {
    const matchIndentToCode = rules.other.indentCodeCompensation.exec(raw);
    if (matchIndentToCode === null) {
      return text;
    }
    const indent = matchIndentToCode[1].length;
    return text.split("\n").map((node) => {
      const matchIndentInNode = rules.other.beginningSpace.exec(node);
      if (matchIndentInNode === null) {
        return node;
      }
      const [indentInNode] = matchIndentInNode;
      const tab = indentInNode.indexOf("	");
      if (tab !== -1 && tab < indent) {
        if (canExpandTabs) {
          return " ".repeat(4 - indent) + node.slice(tab + 1);
        }
        if (raw[indent] === "~") {
          return node;
        }
      }
      return node.slice(Math.min(indentInNode.length, indent));
    }).join("\n");
  }
  function expandIndent(line, column, other2) {
    return line.includes("	") ? line.replace(other2.leadingSpaceTab, (ws) => expandTabs(ws, column)) : line;
  }
  function firstLine(src) {
    const end = src.indexOf("\n");
    return end < 0 ? src : src.slice(0, end);
  }
  function isListText(text, other2, lazyTable) {
    const interrupt = other2.listTextInterrupt.exec(text);
    return !interrupt || lazyTable && interrupt[0] === "|";
  }
  function trackFence(fence, line, { other: other2 }) {
    if (fence === "?") {
      return fence;
    }
    if (fence) {
      return closesFence(line, fence, other2) ? "" : fence;
    }
    let i = 0;
    while (i < 3 && line[i] === " ") {
      i++;
    }
    if (line[i] === "<" || line[i] === ">" || other2.blockquoteListItemStart.test(line)) {
      return "?";
    }
    if (line[i] !== "`" && line[i] !== "~") return "";
    return other2.blockquoteFenceOpen.exec(line)?.[1] ?? "";
  }
  function restoreFenceTabs(tokens, text, itemRaw, itemIndent, other2) {
    const tabLines = itemRaw.split("\n");
    let cursor = 0;
    let cursorLine = 0;
    for (const token of tokens) {
      if (!text.startsWith(token.raw, cursor)) {
        return;
      }
      const startLine = cursorLine;
      const lines = token.raw.split("\n");
      cursor += token.raw.length;
      cursorLine += lines.length - 1;
      if (token.type !== "code" || token.codeBlockStyle === "indented") {
        continue;
      }
      const rawLines = lines.at(-1) ? lines : lines.slice(0, -1);
      const open = other2.blockquoteFenceOpen.exec(rawLines[0])?.[1];
      const close = other2.blockquoteFenceClose.exec(rawLines.at(-1))?.[1];
      if (!open) {
        continue;
      }
      const fenceIndent = other2.indentCodeCompensation.exec(token.raw)?.[1].length ?? 0;
      const content = tabLines.slice(
        startLine + 1,
        startLine + rawLines.length - (close?.[0] === open[0] && close.length >= open.length ? 1 : 0)
      );
      if (!content.some((line) => line.includes("	"))) {
        continue;
      }
      const restored = content.map((line) => dedentColumns(line, itemIndent + fenceIndent)).join("\n");
      token.text = !restored || restored.endsWith("\n") ? restored + "\n" : restored;
    }
  }
  function skipNestedMarkers(line, hr2, rules) {
    let block2 = line;
    let marker;
    while (!hr2.test(block2) && (marker = rules.other.nestedBlockMarker.exec(block2))) {
      block2 = block2.slice(marker[0].length);
    }
    return block2;
  }
  function isLabelEndInsideToken(src, label, labelStart, rules, tokenizer) {
    if (!label.includes("<")) {
      return false;
    }
    const defaultTag = rules.inline.tag === defaultInlineTag;
    const defaultAutolink = rules.inline.autolink === defaultInlineAutolink;
    const frame = defaultTag || defaultAutolink ? activeTagCloserHintFrame(tokenizer, src) ?? { src, currentSrc: src } : void 0;
    const baseOffset = frame ? frame.src.length - src.length : 0;
    const lastGt = frame ? frame.lastGt ??= frame.src.lastIndexOf(">") : 0;
    if (defaultTag && defaultAutolink && lastGt <= baseOffset + labelStart) {
      return false;
    }
    for (let i = 0; i < label.length; i++) {
      if (label[i] === "\\") {
        i++;
        continue;
      }
      if (label[i] === "`") {
        const code = rules.inline.code.exec(label.slice(i));
        if (code) {
          i += code[0].length - 1;
          continue;
        }
      }
      if (label[i] !== "<") {
        continue;
      }
      const pos = baseOffset + labelStart + i;
      if (defaultTag && defaultAutolink && lastGt <= pos) {
        return false;
      }
      const tokenSrc = src.slice(labelStart + i);
      const token = (!defaultTag || hasPossibleTagCloser(frame, pos) ? rules.inline.tag.exec(tokenSrc) : null) || (!defaultAutolink || lastGt > pos ? rules.inline.autolink.exec(tokenSrc) : null);
      if (!token) {
        continue;
      }
      if (token[0].length > label.length - i) {
        return true;
      }
      i += token[0].length - 1;
    }
    return false;
  }
  function endsInParagraph(tokens) {
    if (!tokens) {
      return false;
    }
    let i = tokens.length - 1;
    while (i >= 0 && tokens[i].type === "space") {
      if (tokens[i].raw.includes("\n")) {
        return false;
      }
      i--;
    }
    const token = tokens[i];
    if (!token || token.raw.endsWith("\n")) {
      return false;
    }
    if (token.type === "paragraph" || token.type === "text" || token.type === "def") {
      return true;
    }
    if (token.type === "list") {
      return endsInParagraph(token.items.at(-1)?.tokens);
    }
    if (token.type === "blockquote") {
      return endsInParagraph(token.tokens);
    }
    return false;
  }
  function isLazyDelimiter(src, state) {
    return state?.lineColumn?.(src.length - src.indexOf("\n") - 1) === -1;
  }
  function tableColumns(header, rules) {
    if (!header || !rules.other.tableDelimiter.test(header[2])) {
      return;
    }
    const headers = splitCells(header[1]);
    const aligns = splitCells(header[2]);
    if (headers.length === aligns.length) return [headers, aligns];
  }
  var quoteEnd =   new Set(["code", "heading", "hr", "html", "table"]);
  var _Tokenizer = class __Tokenizer {
    options;
    rules;

    lexer;

    constructor(options2) {
      this.options = options2 || _defaults;
    }
    space(src) {
      const cap = this.rules.block.newline.exec(src);
      if (cap && cap[0].length > 0) {
        return {
          type: "space",
          raw: cap[0]
        };
      }
    }
    code(src) {
      const last = this.lexer?.state.lastToken?.type;
      if (!this.options.pedantic && (last === "def" || this.options.gfm && (last === "paragraph" || last === "text"))) {
        return;
      }
      const cap = this.rules.block.code.exec(src);
      if (cap) {
        const raw = this.options.pedantic ? cap[0] : trimTrailingBlankLines(cap[0]);
        const text = raw.replace(this.rules.other.codeRemoveIndent, "");
        return {
          type: "code",
          raw,
          codeBlockStyle: "indented",
          text
        };
      }
    }
    fences(src) {
      const cap = this.rules.block.fences.exec(src);
      if (cap) {
        const raw = cap[0];
        let text = indentCodeCompensation(raw, cap[3] || "", this.rules, this.lexer.state.top && !this.lexer.state.inBlockquote);
        if (cap[3] !== void 0 && (text === "" || text.endsWith("\n"))) {
          text += "\n";
        }
        let lang = cap[2];
        if (lang) {
          let start = 0;
          let end = lang.length;
          while (start < end && (lang[start] === " " || lang[start] === "	")) start++;
          while (end > start && (lang[end - 1] === " " || lang[end - 1] === "	")) end--;
          lang = lang.slice(start, end).replace(this.rules.inline.anyPunctuation, "$1");
        }
        return {
          type: "code",
          raw,
          lang,
          text
        };
      }
    }
    heading(src) {
      const cap = this.rules.block.heading.exec(src);
      if (cap) {
        let text = cap[2].trim();
        if (this.rules.other.endingHash.test(text)) {
          const trimmed = rtrim(text, "#");
          if (this.options.pedantic) {
            text = trimmed.trim();
          } else if (!trimmed || this.rules.other.endingSpaceTabChar.test(trimmed)) {
            text = trimmed.trim();
          }
        }
        return {
          type: "heading",
          raw: rtrim(cap[0], "\n"),
          depth: cap[1].length,
          text,
          tokens: this.lexer.inline(text)
        };
      }
    }
    hr(src) {
      const cap = this.rules.block.hr.exec(src);
      if (cap) {
        return {
          type: "hr",
          raw: rtrim(cap[0], "\n")
        };
      }
    }
    blockquote(src) {
      const cap = this.rules.block.blockquote.exec(src);
      if (cap) {
        const lines = rtrim(cap[0], "\n").split("\n");
        const total = lines.length;
        const textParts = [];
        const tokens = [];
        const { pedantic, gfm } = this.options;
        const tables = gfm && !pedantic;
        const { state } = this.lexer;
        const { other: other2 } = this.rules;
        const { top, lineColumn, inBlockquote, lastToken } = state;
        const tabs = cap[0].includes("	");
        const columns = lineColumn && tabs ?   new Map() : void 0;
        let end = 0;
        let lineStart = 0;
        let offset = 0;
        let replay;
        let trailing = "";
        state.inBlockquote = true;
        state.lineColumn = columns && ((remaining) => columns.get(end - 1 - remaining) ?? 0);
        try {
          while (lineStart < total) {
            let i = replay ? total : lineStart;
            while (i < total && !other2.blockquoteStart.test(lines[i])) {
              if (i > lineStart && tables && other2.tableDelimiterRow.test(lines[i])) break;
              i++;
            }
            while (i < total && other2.blockquoteStart.test(lines[i])) i++;
            const chunk = lines.slice(lineStart, i);
            if (tabs && !replay && top && !inBlockquote) expandBlockquoteTabs(chunk);
            let source = offset;
            for (let j = 0; j < chunk.length; j++) {
              let line = chunk[j];
              if (line[0] === ">" || other2.blockquoteStart.test(line)) {
                const width = line.indexOf(">") + 1;
                line = line.slice(width);
                const space = line[0] === " " || line[0] === "	";
                if (tabs) {
                  const col = (lineColumn?.(src.length - source) ?? 0) + width;
                  if (line[0] === "	" && replay?.type !== "blockquote") line = expandIndent(line, col, other2);
                  columns?.set(end, col + Number(space));
                }
                if (space) line = line.slice(1);
              } else if (!replay && j && other2.listSetextUnderline.test(line)) {
                line = "    " + line.trimStart();
              } else if (replay?.type === "list" && tables && other2.tableDelimiterRow.test(line)) {
                line = line.trimStart();
              }
              source += lines[lineStart + j].length + 1;
              end += line.length + 1;
              chunk[j] = line;
            }
            const currentText = chunk.join("\n");
            if (replay) {
              const prefix = replay.raw + trailing;
              const newText = prefix + "\n" + currentText;
              state.lastToken = tokens.at(-1);
              state.top = top;
              const token = this[replay.type](newText);
              tokens.push(token);
              let count = token.raw.slice(prefix.length).split("\n").length - 1;
              if (replay.type === "blockquote") {
                if (newText.slice(token.raw.length) === "\n") count = chunk.length;
                const text = textParts.pop();
                textParts.push(text.slice(0, Math.max(0, text.length - trailing.length - replay.text.length)) + token.text);
              }
              for (let j = 0; j < count; j++) {
                const line = lines[lineStart++];
                offset += line.length + 1;
                if (replay.type === "list") textParts.push(other2.blockquoteStart.test(line) ? chunk[j] : line);
              }
              replay = void 0;
              if (lineStart === total || !other2.blockquoteStart.test(lines[lineStart])) break;
              continue;
            }
            lineStart = i;
            offset = source;
            textParts.push(currentText);
            state.top = true;
            state.lastToken = lastToken;
            this.lexer.blockTokens(currentText, tokens, true);
            if (i === total) break;
            let index = tokens.length - 1;
            trailing = "";
            if (!pedantic) {
              while (tokens[index]?.type === "space") trailing = tokens[index--].raw + trailing;
            }
            const type = tokens[index]?.type;
            if (quoteEnd.has(type)) break;
            if (type === "list" && !pedantic && !endsInParagraph(tokens[index].items.at(-1)?.tokens)) break;
            if (type === "blockquote" || type === "list") {
              replay = tokens[index];
              tokens.length = index;
            }
          }
        } finally {
          state.lineColumn = lineColumn;
          state.top = top;
          state.inBlockquote = inBlockquote;
          state.lastToken = lastToken;
        }
        return {
          type: "blockquote",
          raw: src.slice(0, offset - 1),
          tokens,
          text: textParts.join("\n")
        };
      }
    }
    list(src) {
      const { block: block2, other: other2 } = this.rules;
      let cap = block2.list.exec(src);
      if (cap) {
        const { state, inlineQueue } = this.lexer;
        const { pedantic, gfm } = this.options;
        const tables = gfm && !pedantic;
        if (!pedantic && state.lastToken?.type === "text" && !other2.listInterruptsParagraph.test(src)) {
          return;
        }
        const listSrc = src;
        const bull = cap[1].trim();
        const isOrdered = bull.length > 1;
        const list2 = {
          type: "list",
          raw: "",
          ordered: isOrdered,
          start: isOrdered ? +bull.slice(0, -1) : "",
          loose: false,
          items: []
        };
        const itemRegex = other2.listItemRegex(isOrdered ? "\\d{1,9}\\" + bull.slice(-1) : pedantic ? "[*+-]" : "\\" + bull);
        const { lineColumn, top } = state;
        const itemIndents = [];
        let endsWithBlankLine = false;
        const canRestoreTabs = !this.options.pedantic && this.fences === __Tokenizer.prototype.fences && !this.options.extensions?.block?.length;
        const fenceTabIndents = [];
        while (src && (cap = itemRegex.exec(src)) && !block2.hr.test(src)) {
          let itemContents = "";
          let lazyRows;
          const parentIndent = lineColumn?.(src.length) ?? 0;
          const itemSrc = src;
          src = src.slice(cap[0].length);
          const first = firstLine(cap[2]);
          const bulletIndent = cap[1].length;
          let line = pedantic ? expandTabs(first, bulletIndent) : expandIndent(first, parentIndent + bulletIndent, other2);
          let blankLine = other2.blankLine.test(line);
          let nextLine = blankLine ? firstLine(src) : "";
          let padding = blankLine ? 1 : line.search(other2.nonSpaceChar);
          if (padding > 4) padding = 1;
          const indent = pedantic ? 2 : bulletIndent + padding;
          if (pedantic) {
            itemContents = line.replace(other2.leadingSpaceTab, "");
          } else if (!blankLine) {
            line = line.slice(padding);
            itemContents = line;
          }
          if (blankLine && other2.blankLine.test(nextLine)) {
            do {
              src = src.slice(nextLine.length + 1);
              nextLine = firstLine(src);
            } while (src && other2.blankLine.test(nextLine));
          } else if (src) {
            const nextBulletRegex = other2.nextBulletRegex(indent);
            const hrRegex = other2.hrRegex(indent);
            const fencesBeginRegex = other2.fencesBeginRegex(indent);
            const headingBeginRegex = (pedantic ? other2.pedanticHeadingBeginRegex : other2.headingBeginRegex)(indent);
            const htmlBeginRegex = other2.htmlBeginRegex(indent);
            const blockquoteBeginRegex = other2.blockquoteBeginRegex(indent);
            let lineIsLazy = false;
            let textCol = pedantic ? -2 : -1;
            let textPad = 0;
            let textChecked = 0;
            let fence = "";
            while (src) {
              const rawLine = firstLine(src);
              nextLine = pedantic ? rawLine.replace(other2.listReplaceNesting, "  ") : rawLine;
              if (nextBulletRegex.test(nextLine) || blockquoteBeginRegex.test(nextLine) || fencesBeginRegex.test(nextLine) || headingBeginRegex.test(nextLine) || htmlBeginRegex.test(nextLine) || hrRegex.test(nextLine)) {
                break;
              }
              const nextLineWithoutTabs = pedantic ? nextLine : expandIndent(nextLine, 0, other2);
              if (nextLineWithoutTabs.search(other2.nonSpaceChar) >= indent || other2.blankLine.test(nextLine)) {
                itemContents += "\n" + nextLineWithoutTabs.slice(indent);
                lineIsLazy = false;
              } else {
                if (blankLine) {
                  break;
                }
                const tableContinuation = tables && other2.tableDelimiterRow.test(nextLine);
                if (!pedantic && !lineIsLazy) {
                  let betweenBlocks = false;
                  let nestedFence = "";
                  for (const added of itemContents.slice(textChecked).split("\n")) {
                    fence = trackFence(fence, added, this.rules);
                    if (textCol === -2) {
                      continue;
                    }
                    const addedIndent = added.search(other2.nonSpaceChar);
                    textChecked += added.length + 1;
                    if (nestedFence && (addedIndent < 0 || addedIndent >= textCol)) {
                      nestedFence = trackFence(nestedFence, added.slice(textCol), this.rules);
                      continue;
                    }
                    nestedFence = "";
                    if (tableContinuation && addedIndent < 0 && textCol > 0 && !textPad) {
                      betweenBlocks = true;
                      continue;
                    }
                    if (betweenBlocks && addedIndent >= textCol + 4) continue;
                    betweenBlocks = false;
                    if (textCol >= 0 && addedIndent >= 0) {
                      const content = added.slice(addedIndent);
                      if (addedIndent >= textCol + 4 || isListText(content, other2, tableContinuation) || tableContinuation && other2.blockquoteListItemStart.test(content) && !other2.listInterruptsParagraph.test(content)) {
                        continue;
                      }
                    }
                    textCol = -1;
                    const expanded = tableContinuation ? expandTabs(added, parentIndent + indent) : added;
                    const nested = expanded.includes("	") ? expanded : skipNestedMarkers(expanded, hrRegex, this.rules);
                    const blockIndent = nested.search(other2.nonSpaceChar);
                    if (blockIndent < 0) {
                      continue;
                    }
                    const text = nested.slice(blockIndent);
                    if (blockIndent < 4 && isListText(text, other2, tableContinuation)) {
                      textCol = expanded.length - text.length;
                      const quote = expanded.indexOf(">");
                      if (tableContinuation && quote >= 0 && quote < textCol) textCol = quote;
                      textPad = nested === expanded ? textCol + 4 : 0;
                    } else if (tableContinuation && nested !== expanded && !other2.blockquoteStart.test(expanded)) {
                      if (text[0] === "<") {
                        const rest = nested + itemContents.slice(textChecked - 1);
                        if (block2.html.exec(rest)?.[0] === rest) {
                          nestedFence = "?";
                        }
                      } else {
                        nestedFence = other2.blockquoteFenceOpen.exec(nested)?.[1] ?? "";
                      }
                      textCol = expanded.length - nested.length;
                      textPad = 0;
                      betweenBlocks = true;
                    } else if (blockIndent < 4 && "`~<".includes(text[0])) {
                      textCol = -2;
                    }
                  }
                  if (nestedFence || fence && fence !== "?") {
                    break;
                  }
                  if (betweenBlocks) {
                    textCol = -1;
                  }
                }
                let lastBlock = line;
                if (!pedantic && !itemContents.includes("\n") && !line.includes("	")) {
                  lastBlock = skipNestedMarkers(line, hrRegex, this.rules);
                  if (other2.blankLine.test(lastBlock)) {
                    break;
                  }
                }
                const indented = !lineIsLazy && lastBlock.replace(other2.tabCharGlobal, "    ").search(other2.nonSpaceChar) >= 4;
                if (!lineIsLazy) {
                  if (indented && textCol < 0 || fencesBeginRegex.test(lastBlock) || headingBeginRegex.test(lastBlock) || htmlBeginRegex.test(lastBlock) || hrRegex.test(lastBlock)) {
                    break;
                  }
                  if (!pedantic) {
                    const lastBlockLine = line.replace(other2.nestedContainerMarkers, "");
                    if (block2.fences.test(lastBlockLine) || block2.heading.test(lastBlockLine) || block2.hr.test(lastBlockLine)) {
                      break;
                    }
                  }
                }
                const setextContinuation = !pedantic && other2.listSetextUnderline.test(nextLine) && (indented || lineIsLazy || !nextLine.includes("	") && block2.lheading.test(`${line}
${nextLine}`));
                let continuation = setextContinuation ? " ".repeat(indented ? textPad : textCol >= 0 && !textPad ? 0 : 4) + nextLine.trimStart() : nextLine;
                if (tableContinuation) {
                  (lazyRows ??=   new Set()).add(itemContents.length + 1);
                  continuation = nextLine.trimStart();
                }
                const nestedItem = !pedantic && !lineIsLazy && nextLineWithoutTabs.startsWith("    ") ? block2.list.exec(line) : null;
                if (nestedItem?.[2]) {
                  const markerWidth = nestedItem[1].length;
                  const content = expandIndent(nestedItem[2], markerWidth, other2);
                  const padding2 = content.search(other2.nonSpaceChar);
                  if (padding2 > 0 && padding2 <= 4 && !other2.nestedBlockMarker.test(content.slice(padding2)) && nextLineWithoutTabs.search(other2.nonSpaceChar) >= markerWidth + padding2 && other2.listInterruptsParagraph.test(nextLineWithoutTabs.slice(markerWidth + padding2))) {
                    continuation = `    ${nextLineWithoutTabs}`;
                  }
                }
                itemContents += "\n" + continuation;
                textChecked = itemContents.length + 1;
                lineIsLazy = true;
              }
              blankLine = other2.blankLine.test(nextLine);
              src = src.slice(rawLine.length + 1);
              line = nextLineWithoutTabs.slice(indent);
            }
          }
          const raw = itemSrc.slice(0, itemSrc.length - src.length);
          if (!list2.loose) {
            list2.loose = endsWithBlankLine;
            endsWithBlankLine = other2.doubleBlankLine.test(raw);
          }
          if (lazyRows || tables && itemContents.includes("	") && itemContents.split("\n").some((line2) => other2.tableDelimiterRow.test(line2.trimStart().replace(other2.nestedContainerMarkers, "")))) {
            const index = list2.items.length;
            itemIndents[index] = (remaining) => lazyRows?.has(list2.items[index].text.length - remaining) ? -1 : parentIndent + indent;
          }
          list2.items.push({
            type: "list_item",
            raw,
            task: !!gfm && other2.listIsTask.test(itemContents),
            loose: false,
            text: itemContents,
            tokens: []
          });
          if (canRestoreTabs) {
            fenceTabIndents.push(indent);
          }
        }
        const lastItem = list2.items.at(-1);
        if (lastItem) {
          lastItem.raw = trimTrailingSpaceTabNewline(lastItem.raw);
          lastItem.text = trimTrailingSpaceTabNewline(lastItem.text);
        } else {
          return;
        }
        list2.raw = trimTrailingSpaceTabNewline(listSrc.slice(0, listSrc.length - src.length));
        const queueStarts = [];
        for (let i = 0; i < list2.items.length; i++) {
          const item = list2.items[i];
          state.top = false;
          queueStarts.push(inlineQueue.length);
          state.lineColumn = itemIndents[i];
          try {
            item.tokens = this.lexer.blockTokens(item.text, []);
          } finally {
            state.lineColumn = lineColumn;
            state.top = top;
          }
          if (canRestoreTabs && item.raw.includes("	") && item.tokens.some((t) => t.type === "code")) {
            restoreFenceTabs(item.tokens, item.text, item.raw, fenceTabIndents[i], other2);
          }
          if (!list2.loose) {
            for (const token of item.tokens) {
              if (token.type === "space" && other2.anyLine.test(token.raw)) {
                list2.loose = true;
                break;
              }
            }
          }
        }
        for (let i = 0; i < list2.items.length; i++) {
          const item = list2.items[i];
          const itemToken = item.tokens[0];
          if (item.task && (itemToken?.type === "text" || itemToken?.type === "paragraph")) {
            item.text = item.text.replace(other2.listReplaceTask, "");
            itemToken.raw = itemToken.raw.replace(other2.listReplaceTask, "");
            itemToken.text = itemToken.text.replace(other2.listReplaceTask, "");
            for (let j = queueStarts[i]; j < inlineQueue.length; j++) {
              if (inlineQueue[j].tokens === itemToken.tokens) {
                inlineQueue[j].src = inlineQueue[j].src.replace(other2.listReplaceTask, "");
                break;
              }
            }
            const taskRaw = other2.listTaskCheckbox.exec(item.raw);
            if (taskRaw) {
              const checkboxToken = {
                type: "checkbox",
                raw: taskRaw[0] + " ",
                checked: taskRaw[0][1] === "x" || taskRaw[0][1] === "X"
              };
              item.checked = checkboxToken.checked;
              if (list2.loose) {
                if (itemToken.tokens) {
                  itemToken.raw = checkboxToken.raw + itemToken.raw;
                  itemToken.text = checkboxToken.raw + itemToken.text;
                  itemToken.tokens.unshift(checkboxToken);
                } else {
                  item.tokens.unshift({
                    type: "paragraph",
                    raw: checkboxToken.raw,
                    text: checkboxToken.raw,
                    tokens: [checkboxToken]
                  });
                }
              } else {
                item.tokens.unshift(checkboxToken);
              }
            }
          } else if (item.task) {
            item.task = false;
          }
          if (list2.loose) {
            item.loose = true;
            for (const token of item.tokens) {
              if (token.type === "text") {
                token.type = "paragraph";
              }
            }
          }
        }
        return list2;
      }
    }
    html(src) {
      const cap = this.rules.block.html.exec(src);
      if (cap) {
        const lastTokenType = this.lexer.state.lastToken?.type;
        if (!this.options.pedantic && (lastTokenType === "paragraph" || lastTokenType === "text") && !this.rules.other.htmlBeginRegex(4).test(src)) {
          return;
        }
        const raw = trimTrailingBlankLines(cap[0]);
        const token = {
          type: "html",
          block: true,
          raw,
          pre: cap[1] === "pre" || cap[1] === "script" || cap[1] === "style",
          text: raw
        };
        return token;
      }
    }
    def(src) {
      const cap = this.rules.block.def.exec(src);
      if (cap) {
        if (!this.rules.other.startAngleBracket.test(cap[2]) && findClosingBracket(cap[2], "()") !== -1) {
          return;
        }
        const tag2 = normalizeLabel(cap[1], this.options.pedantic);
        const href = cap[2] ? cap[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "";
        const title = cap[3] ? cap[3].substring(1, cap[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : cap[3];
        return {
          type: "def",
          tag: tag2,
          raw: rtrim(cap[0], "\n"),
          href,
          title
        };
      }
    }
    table(src) {
      const { block: block2, other: other2 } = this.rules;
      let columns;
      if (this.options.gfm && !this.options.pedantic) {
        const header = src.includes("\n") && other2.tableHeader.exec(src);
        if (!header) return;
        columns = tableColumns(header, this.rules);
        if (!columns || isLazyDelimiter(src, this.lexer?.state)) {
          if (this.lexer) this.lexer.state.rejectedTable = header[0];
          return;
        }
      }
      const cap = block2.table.exec(src);
      if (!cap) return;
      columns ??= tableColumns(cap, this.rules);
      if (!columns) return;
      const [headers, aligns] = columns;
      const rows = cap[3] && other2.tableContent.test(cap[3]) ? cap[3].replace(other2.tableRowBlankLine, "").split("\n") : [];
      const align = aligns.map((cell) => {
        if (other2.tableAlignRight.test(cell)) return "right";
        if (other2.tableAlignCenter.test(cell)) return "center";
        if (other2.tableAlignLeft.test(cell)) return "left";
        return null;
      });
      const cells = (values, header) => values.map((text, i) => ({
        text,
        tokens: this.lexer.inline(text),
        header,
        align: align[i]
      }));
      return {
        type: "table",
        raw: rtrim(cap[0], "\n"),
        header: cells(headers, true),
        align,
        rows: rows.map((row) => cells(splitCells(row, headers.length), false))
      };
    }
    lheading(src) {
      const { block: block2, other: other2 } = this.rules;
      const rule = !this.options.pedantic && this.lexer?.state.lastToken?.type === "def" ? block2.lheadingAfterDef : block2.lheading;
      const cap = rule.exec(src);
      if (cap) {
        if (this.options.gfm && !this.options.pedantic && other2.tableDelimiter.test(cap[1])) {
          for (let start = 0, end; (end = cap[1].indexOf("\n", start)) >= 0; start = end + 1) {
            const header = other2.tableHeader.exec(cap[1].slice(start));
            if (header && !isLazyDelimiter(src.slice(start), this.lexer?.state)) {
              if (tableColumns(header, this.rules)) {
                if (this.lexer) this.lexer.state.lheadingTableStop = src.length - start;
                return;
              }
              break;
            }
          }
        }
        let text = cap[1].trim();
        if (!this.options.pedantic && text.includes("\n")) {
          text = text.replace(other2.setextContinuationIndent, "\n");
        }
        return {
          type: "heading",
          raw: rtrim(cap[0], "\n"),
          depth: cap[2].charAt(0) === "=" ? 1 : 2,
          text,
          tokens: this.lexer.inline(text)
        };
      }
    }
    paragraph(src) {
      const { block: block2, other: other2 } = this.rules;
      const rejected = this.lexer.state.rejectedTable;
      const rule = rejected && src.startsWith(rejected) ? getParagraphRule(block2.paragraph) : block2.paragraph;
      const cap = rule.exec(src);
      if (cap) {
        const line = cap[1].endsWith("\n") ? cap[1].slice(0, -1) : cap[1];
        const text = line.indexOf("\n") === -1 && line.charCodeAt(0) > 32 ? line : line.replace(other2.leadingSpaceTabGlobal, "");
        return {
          type: "paragraph",
          raw: cap[0],
          text,
          tokens: this.lexer.inline(text)
        };
      }
    }
    text(src) {
      const { block: block2, other: other2 } = this.rules;
      const cap = block2.text.exec(src);
      if (cap) {
        const state = this.lexer?.state;
        const gfm = this.options.gfm && !this.options.pedantic;
        const more = other2.textIndentedContinuation.exec(src.slice(cap[0].length))?.[0] ?? "";
        let raw = cap[0] + more;
        if (more && gfm) {
          const start = raw.lastIndexOf("\n");
          const tail = src.slice(start + 1);
          if (tableColumns(other2.tableHeader.exec(tail), this.rules) && !isLazyDelimiter(tail, state)) {
            raw = raw.slice(0, start);
          }
        }
        let text = raw;
        if (gfm && (more || isLazyDelimiter(src, state) || state?.inBlockquote && state.lastToken?.type === "text")) {
          text = raw.replace(other2.leadingSpaceTabGlobal, "");
        } else if (more) {
          text = cap[0] + more.replace(other2.codeRemoveIndent, "");
        }
        return {
          type: "text",
          raw,
          text,
          tokens: this.lexer.inline(text)
        };
      }
    }
    escape(src) {
      if (src.charCodeAt(0) !== 92) return;
      const cap = this.rules.inline.escape.exec(src);
      if (cap) {
        return {
          type: "escape",
          raw: cap[0],
          text: cap[1]
        };
      }
    }
    tag(src) {
      if (src.charCodeAt(0) !== 60) return;
      if (this.rules.inline.tag === defaultInlineTag) {
        const frame = activeTagCloserHintFrame(this, src);
        if (frame && !hasPossibleTagCloser(frame, frame.src.length - src.length)) {
          return;
        }
      }
      const cap = this.rules.inline.tag.exec(src);
      if (cap) {
        if (!this.lexer.state.inLink && this.rules.other.startATag.test(cap[0])) {
          this.lexer.state.inLink = true;
        } else if (this.lexer.state.inLink && this.rules.other.endATag.test(cap[0])) {
          this.lexer.state.inLink = false;
        }
        if (!this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(cap[0])) {
          this.lexer.state.inRawBlock = true;
        } else if (this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(cap[0])) {
          this.lexer.state.inRawBlock = false;
        }
        return {
          type: "html",
          raw: cap[0],
          inLink: this.lexer.state.inLink,
          inRawBlock: this.lexer.state.inRawBlock,
          block: false,
          text: cap[0]
        };
      }
    }
    link(src) {
      if (this.lexer.state.linkParenPossible === false) {
        return void 0;
      }
      const first = src.charCodeAt(0);
      if (first !== 91 && first !== 33) return;
      const cap = this.rules.inline.link.exec(src);
      if (cap) {
        const labelStart = cap[0].charAt(0) === "!" ? 2 : 1;
        if (!this.options.pedantic && isLabelEndInsideToken(src, cap[1], labelStart, this.rules, this)) {
          return;
        }
        const trimmedUrl = cap[2].trim();
        if (!this.options.pedantic && this.rules.other.startAngleBracket.test(trimmedUrl)) {
          if (!this.rules.other.endAngleBracket.test(trimmedUrl)) {
            return;
          }
          const rtrimSlash = rtrim(trimmedUrl.slice(0, -1), "\\");
          if ((trimmedUrl.length - rtrimSlash.length) % 2 === 0) {
            return;
          }
        } else {
          const lastParenIndex = findClosingBracket(cap[2], "()");
          if (lastParenIndex === -2) {
            return;
          }
          if (lastParenIndex > -1) {
            const start = cap[0].charAt(0) === "!" ? 5 : 4;
            const linkLen = start + cap[1].length + lastParenIndex;
            cap[2] = cap[2].substring(0, lastParenIndex);
            cap[0] = cap[0].substring(0, linkLen).trim();
            cap[3] = "";
          }
        }
        const unescaped = rtrim(cap[0].slice(0, -1), "\\");
        if ((cap[0].length - unescaped.length) % 2 === 0) {
          return;
        }
        let href = cap[2];
        let title = "";
        if (this.options.pedantic) {
          const link2 = this.rules.other.pedanticHrefTitle.exec(href);
          if (link2) {
            href = link2[1];
            title = link2[3];
          }
        } else {
          title = cap[3] ? cap[3].slice(1, -1) : "";
        }
        if (this.options.pedantic) {
          href = href.trim();
        }
        if (this.rules.other.startAngleBracket.test(href)) {
          if (this.options.pedantic && !this.rules.other.endAngleBracket.test(trimmedUrl)) {
            href = href.slice(1);
          } else {
            href = href.slice(1, -1);
          }
        }
        return outputLink(cap, {
          href: href ? href.replace(this.rules.inline.anyPunctuation, "$1") : href,
          title: title ? title.replace(this.rules.inline.anyPunctuation, "$1") : title
        }, cap[0], this.lexer, this.rules);
      }
    }
    reflink(src, links) {
      const first = src.charCodeAt(0);
      if (first !== 91 && first !== 33) return;
      let cap;
      if ((cap = this.rules.inline.reflink.exec(src)) || (cap = this.rules.inline.nolink.exec(src))) {
        const labelStart = cap[0].charAt(0) === "!" ? 2 : 1;
        if (!this.options.pedantic && isLabelEndInsideToken(src, cap[1], labelStart, this.rules, this)) {
          return;
        }
        const link2 = links[normalizeLabel(cap[2] || cap[1], this.options.pedantic)];
        if (!link2) {
          const text = cap[0].charAt(0);
          return {
            type: "text",
            raw: text,
            text
          };
        }
        return outputLink(cap, link2, cap[0], this.lexer, this.rules);
      }
    }
    emStrong(src, maskedSrc, prevChar = "") {
      const delimChar = src[0];
      if (delimChar !== "*" && delimChar !== "_") return;
      const srcStart = maskedSrc.length - src.length;
      const lastPossibleEmStrongCloserIndex = cachedLastPossibleEmStrongCloserIndex(this, maskedSrc, delimChar);
      if (lastPossibleEmStrongCloserIndex <= srcStart) return;
      let match = this.rules.inline.emStrongLDelim.exec(src);
      if (!match) return;
      if (!match[1] && !match[2] && !match[3] && !match[4]) return;
      const midRun = prevChar === delimChar;
      let runStart = srcStart;
      while (!this.options.pedantic && runStart > 0 && maskedSrc[runStart - 1] === delimChar) {
        runStart--;
      }
      const runPrevChar = [...maskedSrc.slice(Math.max(0, runStart - 2), runStart)].at(-1) ?? "";
      const runPrevPunct = runPrevChar === "*" || runPrevChar === "_" || this.rules.inline.punctuation.test(runPrevChar);
      if (runStart < srcStart) {
        prevChar = runPrevChar;
      }
      const prevPunct = runStart < srcStart ? runPrevPunct : prevChar === "*" || prevChar === "_" || this.rules.inline.punctuation.test(prevChar);
      if (match[4] && this.rules.other.unicodeAlphaNumeric.test(prevChar)) return;
      const nextChar = match[1] || match[3] || "";
      if (!nextChar || !prevChar || prevPunct) {
        const lLength = [...match[0]].length - 1;
        let rDelim, rLength, delimTotal = lLength, midDelimTotal = 0, midOpenTotal = 0, midOpenLength = 0, otherDelimIndex = 0;
        const otherDelim = delimChar === "*" ? "_" : "*";
        const runLength = srcStart - runStart + lLength;
        const openerCanClose = !this.options.pedantic && !!runPrevChar.trim() && (!!nextChar || delimChar === "*" && !runPrevPunct);
        const endReg = delimChar === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
        const emStrongCloserWindowStart = srcStart + lLength;
        if (lastPossibleEmStrongCloserIndex < emStrongCloserWindowStart) return;
        maskedSrc = maskedSrc.slice(-1 * src.length + lLength);
        let lastPossibleEmStrongCloserIndexInWindow = lastPossibleEmStrongCloserIndex - emStrongCloserWindowStart;
        endReg.lastIndex = 0;
        while ((match = endReg.exec(maskedSrc)) !== null) {
          if (match.index > lastPossibleEmStrongCloserIndexInWindow) break;
          rDelim = match[1] || match[2] || match[3] || match[4] || match[5] || match[6];
          if (!rDelim) continue;
          rLength = [...rDelim].length;
          const closesRun = rLength > delimTotal - lLength;
          let closesMid = rLength <= midOpenTotal && !!((midOpenLength + rLength) % 3 || !(midOpenLength % 3 || rLength % 3));
          if (closesMid) {
            while (otherDelimIndex < match.index && maskedSrc[otherDelimIndex] !== otherDelim) otherDelimIndex++;
            closesMid = otherDelimIndex >= match.index;
          }
          if (match[3] || match[4]) {
            delimTotal += rLength;
            continue;
          } else if (match[5] || match[6] || openerCanClose && closesRun) {
            if (runLength % 3 && !((runLength + rLength) % 3)) {
              if (midRun && (match[5] || match[6])) {
                break;
              }
              if (closesMid) {
                midDelimTotal -= rLength;
                midOpenTotal -= rLength;
              } else {
                midDelimTotal += rLength;
                if (!this.options.pedantic && (match[5] || match[6])) {
                  midOpenTotal += rLength;
                  midOpenLength = rLength;
                }
              }
              continue;
            }
          }
          if (closesMid && delimTotal <= rLength) {
            if (rLength !== midOpenTotal || endReg.lastIndex > lastPossibleEmStrongCloserIndexInWindow) break;
            midOpenTotal = 0;
            midDelimTotal -= rLength;
            lastPossibleEmStrongCloserIndexInWindow = maskedSrc.indexOf(delimChar, endReg.lastIndex);
            continue;
          }
          delimTotal -= rLength;
          if (closesRun) midOpenTotal = 0;
          if (delimTotal > 0) continue;
          rLength = Math.min(rLength, rLength + delimTotal + midDelimTotal);
          const lastCharLength = [...match[0]][0].length;
          const raw = src.slice(0, lLength + match.index + lastCharLength + rLength);
          if (Math.min(lLength, rLength) % 2) {
            const text2 = raw.slice(1, -1);
            return {
              type: "em",
              raw,
              text: text2,
              tokens: this.lexer.inlineTokens(text2)
            };
          }
          const text = raw.slice(2, -2);
          return {
            type: "strong",
            raw,
            text,
            tokens: this.lexer.inlineTokens(text)
          };
        }
      }
    }
    codespan(src) {
      if (src.charCodeAt(0) !== 96) return;
      const cap = this.rules.inline.code.exec(src);
      if (cap) {
        let text = cap[2].replace(this.rules.other.newLineCharGlobal, " ");
        const hasNonSpaceChars = this.rules.other.nonSpaceChar.test(text);
        const hasSpaceCharsOnBothEnds = this.rules.other.startingSpaceChar.test(text) && this.rules.other.endingSpaceChar.test(text);
        if (hasNonSpaceChars && hasSpaceCharsOnBothEnds) {
          text = text.substring(1, text.length - 1);
        }
        return {
          type: "codespan",
          raw: cap[0],
          text
        };
      }
    }
    br(src) {
      const first = src.charCodeAt(0);
      if (first !== 32 && first !== 92 && first !== 10) return;
      const cap = this.rules.inline.br.exec(src);
      if (cap) {
        return {
          type: "br",
          raw: cap[0]
        };
      }
    }
    del(src, maskedSrc, prevChar = "") {
      if (src.charCodeAt(0) !== 126) return;
      const srcStart = maskedSrc.length - src.length;
      const lastPossibleDelCloserIndex = cachedLastPossibleDelCloserIndex(this, maskedSrc);
      if (lastPossibleDelCloserIndex <= srcStart) return;
      let match = this.rules.inline.delLDelim.exec(src);
      if (!match) return;
      const nextChar = match[1] || "";
      if (!nextChar || !prevChar || prevChar === "*" || prevChar === "_" || srcStart > 0 && maskedSrc[srcStart - 1] === "_" || this.rules.inline.punctuation.test(prevChar)) {
        const lLength = [...match[0]].length - 1;
        let rDelim, rLength, delimTotal = lLength;
        const endReg = this.rules.inline.delRDelim;
        const delCloserWindowStart = srcStart + lLength;
        if (lastPossibleDelCloserIndex < delCloserWindowStart) return;
        maskedSrc = maskedSrc.slice(-1 * src.length + lLength);
        const lastPossibleDelCloserIndexInWindow = lastPossibleDelCloserIndex - delCloserWindowStart;
        endReg.lastIndex = 0;
        while ((match = endReg.exec(maskedSrc)) !== null) {
          if (match.index > lastPossibleDelCloserIndexInWindow) break;
          rDelim = match[1] || match[2] || match[3] || match[4] || match[5] || match[6];
          if (!rDelim) continue;
          rLength = [...rDelim].length;
          if (rLength !== lLength) continue;
          if (match[3] || match[4]) {
            delimTotal += rLength;
            continue;
          }
          delimTotal -= rLength;
          if (delimTotal > 0) continue;
          rLength = Math.min(rLength, rLength + delimTotal);
          const lastCharLength = [...match[0]][0].length;
          const raw = src.slice(0, lLength + match.index + lastCharLength + rLength);
          const text = raw.slice(lLength, -lLength);
          return {
            type: "del",
            raw,
            text,
            tokens: this.lexer.inlineTokens(text)
          };
        }
      }
    }
    autolink(src) {
      if (src.charCodeAt(0) !== 60) return;
      const cap = this.rules.inline.autolink.exec(src);
      if (cap) {
        let text, href;
        if (cap[2] === "@") {
          text = cap[1];
          href = "mailto:" + text;
        } else {
          text = cap[1];
          href = text;
        }
        return {
          type: "link",
          raw: cap[0],
          text,
          href,
          autolink: true,
          tokens: [
            {
              type: "text",
              raw: text,
              text
            }
          ]
        };
      }
    }
    url(src) {
      let cap;
      if (cap = this.rules.inline.url.exec(src)) {
        let text, href;
        if (cap[2] === "@") {
          text = cap[0];
          href = "mailto:" + text;
        } else {
          text = cap[0].slice(0, findAutolinkEnd(cap[0]));
          if (cap[1] === "www.") {
            href = "http://" + text;
          } else {
            href = text;
          }
        }
        return {
          type: "link",
          raw: text,
          text,
          href,
          autolink: true,
          tokens: [
            {
              type: "text",
              raw: text,
              text
            }
          ]
        };
      }
    }
    inlineText(src) {
      return tokenizeText(src, this.rules.inline.text, this.lexer.state.inRawBlock);
    }
  };
  function tokenizeText(src, rule, escaped) {
    const cap = rule.exec(src);
    if (cap) {
      return {
        type: "text",
        raw: cap[0],

        text: escaped ? cap[0] : decodeNumericCharacterReferences(cap[0]),
        escaped
      };
    }
  }
  var _Lexer = class __Lexer {
    tokens;
    options;
    state;
    inlineQueue;
    tokenizer;
    #useLheadingSkip;

    #lastRawToken;
    #lastRawEndsWithNewline = false;
    constructor(options2) {
      this.tokens = [];
      this.tokens.links =   Object.create(null);
      this.options = options2 || _defaults;
      this.options.tokenizer = this.options.tokenizer || new _Tokenizer();
      this.tokenizer = this.options.tokenizer;
      this.tokenizer.options = this.options;
      this.tokenizer.lexer = this;
      this.inlineQueue = [];
      this.state = {
        inLink: false,
        inRawBlock: false,
        linkEmitted: false,
        linkParenPossible: true,
        top: true,
        inBlockquote: false
      };
      const rules = {
        other,
        block: block.normal,
        inline: inline.normal
      };
      if (this.options.pedantic) {
        rules.block = block.pedantic;
        rules.inline = inline.pedantic;
      } else if (this.options.gfm) {
        rules.block = block.gfm;
        if (this.options.breaks) {
          rules.inline = inline.breaks;
        } else {
          rules.inline = inline.gfm;
        }
      }
      this.tokenizer.rules = rules;
    }

    #appendRaw(lastToken, tokenRaw) {
      const endsWithNewline = lastToken === this.#lastRawToken ? this.#lastRawEndsWithNewline : lastToken.raw.endsWith("\n");
      lastToken.raw += (endsWithNewline ? "" : "\n") + tokenRaw;
      this.#lastRawToken = lastToken;
      this.#lastRawEndsWithNewline = tokenRaw.length > 0 ? tokenRaw.endsWith("\n") : true;
    }

    static get rules() {
      return {
        block,
        inline
      };
    }

    static lex(src, options2) {
      const lexer2 = new __Lexer(options2);
      return lexer2.lex(src);
    }

    static lexInline(src, options2) {
      const lexer2 = new __Lexer(options2);
      if (src.includes("\r")) {
        src = src.replace(other.carriageReturn, "\n");
      }
      return lexer2.inlineTokens(src);
    }

    lex(src) {
      src = src.replace(other.carriageReturn, "\n");
      this.blockTokens(src, this.tokens);
      for (let i = 0; i < this.inlineQueue.length; i++) {
        const next = this.inlineQueue[i];
        this.state.inRawBlock = false;
        this.inlineTokens(next.src, next.tokens);
      }
      this.inlineQueue = [];
      return this.tokens;
    }
    blockTokens(src, tokens = [], lastParagraphClipped = false) {
      this.tokenizer.lexer = this;
      const outerLastToken = this.state.lastToken;
      if (this.options.pedantic) {
        src = src.replace(other.tabCharGlobal, "    ").replace(other.spaceLine, "");
      }
      let lheadingBlocked = false;
      let lheadingTableStop = 0;
      let srcLength = Infinity;
      let lastParagraph;
      const mergeAdjacentParagraphs = this.options.gfm && !this.options.pedantic && this.tokenizer.paragraph === _Tokenizer.prototype.paragraph;
      while (src) {
        if (src.length < srcLength) {
          srcLength = src.length;
        } else {
          this.#infiniteLoopError(src.charCodeAt(0));
          break;
        }
        this.state.lastToken = tokens.at(-1);
        let token;
        if (this.options.extensions?.block?.some((extTokenizer) => {
          if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
            src = src.substring(token.raw.length);
            tokens.push(token);
            lheadingBlocked = false;
            return true;
          }
          return false;
        })) {
          continue;
        }
        if (token = this.tokenizer.space(src)) {
          src = src.substring(token.raw.length);
          const lastToken = tokens.at(-1);
          if (token.raw.length === 1 && lastToken !== void 0) {
            lastToken.raw += token.raw;
            if (lastToken === this.#lastRawToken) {
              this.#lastRawEndsWithNewline = token.raw === "\n";
            }
          } else {
            tokens.push(token);
            lheadingBlocked = false;
          }
          continue;
        }
        if (token = this.tokenizer.code(src)) {
          src = src.substring(token.raw.length);
          const lastToken = tokens.at(-1);
          if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
            this.#appendRaw(lastToken, token.raw);
            lastToken.text += "\n" + token.text;
            this.inlineQueue.at(-1).src = lastToken.text;
            if (lheadingBlocked && token.raw.includes("\n") && other.lheadingContInterrupt.test(token.raw)) {
              lheadingBlocked = false;
            }
          } else {
            tokens.push(token);
            lheadingBlocked = false;
          }
          continue;
        }
        if (token = this.tokenizer.fences(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          lheadingBlocked = false;
          continue;
        }
        if (token = this.tokenizer.heading(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          lheadingBlocked = false;
          continue;
        }
        if (token = this.tokenizer.hr(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          lheadingBlocked = false;
          continue;
        }
        if (token = this.tokenizer.blockquote(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          lheadingBlocked = false;
          continue;
        }
        if (token = this.tokenizer.list(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          lheadingBlocked = false;
          continue;
        }
        if (token = this.tokenizer.html(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          lheadingBlocked = false;
          continue;
        }
        if (token = this.tokenizer.def(src)) {
          src = src.substring(token.raw.length);
          const lastToken = tokens.at(-1);
          if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
            this.#appendRaw(lastToken, token.raw);
            lastToken.text += "\n" + token.raw;
            this.inlineQueue.at(-1).src = lastToken.text;
            if (lheadingBlocked && token.raw.includes("\n") && other.lheadingContInterrupt.test(token.raw)) {
              lheadingBlocked = false;
            }
          } else {
            if (!this.tokens.links[token.tag]) {
              this.tokens.links[token.tag] = {
                href: token.href,
                title: token.title
              };
            }
            tokens.push(token);
            lheadingBlocked = false;
          }
          continue;
        }
        if (token = this.tokenizer.table(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          lheadingBlocked = false;
          continue;
        }
        if (lheadingBlocked && src.length < lheadingTableStop) {
          lheadingBlocked = false;
          lheadingTableStop = 0;
        }
        if (!lheadingBlocked) {
          if (token = this.tokenizer.lheading(src)) {
            src = src.substring(token.raw.length);
            tokens.push(token);
            lheadingTableStop = 0;
            continue;
          }
          if (this.state.lheadingTableStop) {
            lheadingTableStop = this.state.lheadingTableStop;
            this.state.lheadingTableStop = void 0;
          } else {
            lheadingTableStop = 0;
          }
        }
        let cutSrc = src;
        if (this.options.extensions?.startBlock) {
          let startIndex = Infinity;
          const tempSrc = src.slice(1);
          let tempStart;
          this.options.extensions.startBlock.forEach((getStartIndex) => {
            tempStart = getStartIndex.call({ lexer: this }, tempSrc);
            if (typeof tempStart === "number" && tempStart >= 0) {
              startIndex = Math.min(startIndex, tempStart);
            }
          });
          if (startIndex < Infinity && startIndex >= 0) {
            cutSrc = src.substring(0, startIndex + 1);
          }
        }
        if (this.state.top && (token = this.tokenizer.paragraph(cutSrc))) {
          const lastToken = tokens.at(-1);
          if ((lastParagraphClipped || lastToken === lastParagraph && mergeAdjacentParagraphs) && lastToken?.type === "paragraph") {
            this.#appendRaw(lastToken, token.raw);
            lastToken.text += "\n" + token.text;
            this.inlineQueue.pop();
            this.inlineQueue.at(-1).src = lastToken.text;
            lastParagraph = lastToken;
          } else {
            tokens.push(token);
            lastParagraph = token;
          }
          lastParagraphClipped = cutSrc.length !== src.length;
          src = src.substring(token.raw.length);
          lheadingBlocked = false;
          continue;
        }
        if (token = this.tokenizer.text(src)) {
          src = src.substring(token.raw.length);
          if (src.indexOf("\n", 1) !== -1) {
            this.#useLheadingSkip ??= !this.options.pedantic && this.tokenizer.lheading === _Tokenizer.prototype.lheading && this.tokenizer.space === _Tokenizer.prototype.space && this.tokenizer.code === _Tokenizer.prototype.code && this.tokenizer.hr === _Tokenizer.prototype.hr && this.tokenizer.list === _Tokenizer.prototype.list && this.tokenizer.html === _Tokenizer.prototype.html && this.tokenizer.def === _Tokenizer.prototype.def && this.tokenizer.table === _Tokenizer.prototype.table && this.tokenizer.text === _Tokenizer.prototype.text;
            if (this.#useLheadingSkip) {
              if (lheadingBlocked) {
                if (other.lheadingLineInterrupt.test(token.raw)) {
                  lheadingBlocked = false;
                }
              } else if (!other.lheadingStartBlocker.test(token.raw) && !other.lheadingLineInterrupt.test(token.raw)) {
                lheadingBlocked = true;
              }
            }
          }
          const lastToken = tokens.at(-1);
          if (lastToken?.type === "text") {
            this.#appendRaw(lastToken, token.raw);
            lastToken.text += "\n" + token.text;
            this.inlineQueue.pop();
            this.inlineQueue.at(-1).src = lastToken.text;
          } else {
            tokens.push(token);
          }
          continue;
        }
        if (src) {
          this.#infiniteLoopError(src.charCodeAt(0));
          break;
        }
      }
      this.state.top = true;
      this.state.rejectedTable = void 0;
      this.state.lastToken = outerLastToken;
      return tokens;
    }
    inline(src, tokens = []) {
      this.inlineQueue.push({ src, tokens });
      return tokens;
    }

    #linkInText(text) {
      if (!text.includes("[")) {
        return false;
      }
      const linkRule = this.tokenizer.rules.inline.link;
      for (const match of text.matchAll(this.tokenizer.rules.inline.blockSkip)) {
        if (linkRule.test(match[0]) && text.charAt(match.index - 1) !== "!") {
          return true;
        }
      }
      for (const match of text.matchAll(this.tokenizer.rules.inline.reflinkSearch)) {
        const match0 = match[0];
        const refStart = match0.lastIndexOf("[");
        if (match0.charAt(0) === "!" || !Object.hasOwn(this.tokens.links, normalizeLabel(match0.slice(refStart + 1, -1), this.options.pedantic))) {
          continue;
        }
        if (refStart > 1 && this.#linkInText(match0.slice(1, refStart - 1))) {
          continue;
        }
        return true;
      }
      return false;
    }

    inlineTokens(src, tokens = []) {
      this.tokenizer.lexer = this;
      const prevLinkParenPossible = this.state.linkParenPossible;
      this.state.linkParenPossible = src.includes(")");
      try {
        return this.#inlineTokensInner(src, tokens);
      } finally {
        this.state.linkParenPossible = prevLinkParenPossible;
      }
    }
    #inlineTokensInner(src, tokens) {
      const hasDelimiter = src.includes("*") || src.includes("_") || src.includes("~");
      const firstLt = src.indexOf("<");
      const tagCloserFrame = firstLt !== -1 && src.indexOf("<", firstLt + 1) !== -1 ? { src, currentSrc: src } : void 0;
      const hasDefaultDelimiterTokenizers = this.tokenizer.emStrong === _Tokenizer.prototype.emStrong && this.tokenizer.del === _Tokenizer.prototype.del;
      const maskedSrc = hasDelimiter || this.options.hooks?.emStrongMask || !hasDefaultDelimiterTokenizers ? this.#maskSrc(src, tagCloserFrame) : src;
      if (!hasDelimiter && !tagCloserFrame) {
        return this.#tokenizeInlines(src, maskedSrc, tokens, false);
      }
      const canSkipUnmatchedDelimiters = hasDelimiter && hasDefaultDelimiterTokenizers && !this.options.extensions?.inline?.length && this.tokenizer.escape === _Tokenizer.prototype.escape && this.tokenizer.tag === _Tokenizer.prototype.tag && this.tokenizer.link === _Tokenizer.prototype.link && this.tokenizer.reflink === _Tokenizer.prototype.reflink && this.tokenizer.codespan === _Tokenizer.prototype.codespan && this.tokenizer.br === _Tokenizer.prototype.br && this.tokenizer.autolink === _Tokenizer.prototype.autolink && this.tokenizer.url === _Tokenizer.prototype.url && this.tokenizer.inlineText === _Tokenizer.prototype.inlineText;
      const tokenizer = this.tokenizer;
      beginInlineCloserScan(tokenizer, hasDelimiter ? maskedSrc : void 0, tagCloserFrame);
      try {
        return this.#tokenizeInlines(src, maskedSrc, tokens, canSkipUnmatchedDelimiters, tagCloserFrame);
      } finally {
        endInlineCloserScan(tokenizer);
      }
    }

    #pushLiteralText(tokens, raw) {
      const lastToken = tokens.at(-1);
      if (lastToken?.type === "text" && Boolean(lastToken.escaped) === this.state.inRawBlock) {
        lastToken.raw += raw;
        lastToken.text += raw;
      } else {
        tokens.push({ type: "text", raw, text: raw, escaped: this.state.inRawBlock });
      }
    }
    #tokenizeInlines(src, maskedSrc, tokens, skipUnmatchedDelimiters, tagCloserFrame) {
      const emailRules = this.tokenizer.url === _Tokenizer.prototype.url && this.tokenizer.inlineText === _Tokenizer.prototype.inlineText && getEmailRules(this.tokenizer.rules.inline);
      const sourceLength = src.length;
      const emails = emailRules && src.includes("@") ? src.matchAll(emailRules.bare) : void 0;
      let email = emails?.next().value;
      let keepPrevChar = false;
      let prevChar = "";
      let srcLength = Infinity;
      let surplusCheckedUntil = -1;
      while (src) {
        if (tagCloserFrame) {
          tagCloserFrame.currentSrc = src;
        }
        if (src.length < srcLength) {
          srcLength = src.length;
        } else {
          this.#infiniteLoopError(src.charCodeAt(0));
          break;
        }
        if (!keepPrevChar) {
          prevChar = "";
        }
        keepPrevChar = false;
        let token;
        if (this.options.extensions?.inline?.some((extTokenizer) => {
          if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
            src = src.substring(token.raw.length);
            tokens.push(token);
            return true;
          }
          return false;
        })) {
          continue;
        }
        if (token = this.tokenizer.escape(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        if (token = this.tokenizer.tag(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        if (token = this.tokenizer.link(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        if (token = this.tokenizer.reflink(src, this.tokens.links)) {
          src = src.substring(token.raw.length);
          const lastToken = tokens.at(-1);
          if (token.type === "text" && lastToken?.type === "text") {
            lastToken.raw += token.raw;
            lastToken.text += token.text;
          } else {
            tokens.push(token);
          }
          continue;
        }
        const firstChar = skipUnmatchedDelimiters ? src[0] : "";
        if (firstChar === "*" || firstChar === "_") {
          const pos = maskedSrc.length - src.length;
          const lastCloser = cachedLastPossibleEmStrongCloserIndex(this.tokenizer, maskedSrc, firstChar);
          if (lastCloser <= pos) {
            let runEnd = 1;
            while (runEnd < src.length && src.charCodeAt(runEnd) === firstChar.charCodeAt(0)) runEnd++;
            this.#pushLiteralText(tokens, src.substring(0, runEnd));
            src = src.substring(runEnd);
            prevChar = firstChar;
            keepPrevChar = true;
            continue;
          } else if (pos >= surplusCheckedUntil) {
            let emailCoversPos = false;
            if (firstChar === "_" && emails && !this.state.inLink) {
              while (email && email.index + email[0].length <= pos) {
                email = emails.next().value;
              }
              emailCoversPos = !!email && email.index + email[1].length <= pos;
            }
            if (!emailCoversPos) {
              let runEnd = 1;
              while (runEnd < src.length && src.charCodeAt(runEnd) === firstChar.charCodeAt(0)) runEnd++;
              surplusCheckedUntil = pos + runEnd;
              if (runEnd > 2) {
                const closeableAhead = cachedCloseableEmStrongCharsAfter(this.tokenizer, maskedSrc, firstChar, pos + runEnd);
                const literalLead = runEnd - closeableAhead;
                if (literalLead > 0) {
                  this.#pushLiteralText(tokens, src.slice(0, literalLead));
                  src = src.slice(literalLead);
                  if (firstChar !== "_") {
                    prevChar = firstChar;
                  }
                  keepPrevChar = true;
                  continue;
                }
              }
            }
          }
        } else if (firstChar === "~") {
          const pos = maskedSrc.length - src.length;
          const lastCloser = cachedLastPossibleDelCloserIndex(this.tokenizer, maskedSrc);
          if (lastCloser <= pos) {
            let runEnd = 1;
            while (runEnd < src.length && src.charCodeAt(runEnd) === 126) runEnd++;
            this.#pushLiteralText(tokens, src.substring(0, runEnd));
            src = src.substring(runEnd);
            prevChar = firstChar;
            keepPrevChar = true;
            continue;
          }
        }
        if (token = this.tokenizer.emStrong(src, maskedSrc, prevChar)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        if (token = this.tokenizer.codespan(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        if (token = this.tokenizer.br(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        if (token = this.tokenizer.del(src, maskedSrc, prevChar)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        if (token = this.tokenizer.autolink(src)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        let emailStart = Infinity;
        let emailAt = Infinity;
        if (emails && !this.state.inLink) {
          const pos = sourceLength - src.length;
          while (email && email.index + email[0].length <= pos) {
            email = emails.next().value;
          }
          if (email) {
            emailStart = email.index + email[1].length - pos;
            emailAt = email.index + email[0].length - pos;
          }
        }
        if (!this.state.inLink && (!emailRules || emailStart <= 0 || emailRules.urlStart.test(src)) && (token = this.tokenizer.url(src))) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          continue;
        }
        let cutSrc = src;
        if (this.options.extensions?.startInline) {
          let startIndex = Infinity;
          const tempSrc = src.slice(1);
          let tempStart;
          this.options.extensions.startInline.forEach((getStartIndex) => {
            tempStart = getStartIndex.call({ lexer: this }, tempSrc);
            if (typeof tempStart === "number" && tempStart >= 0) {
              startIndex = Math.min(startIndex, tempStart);
            }
          });
          if (startIndex < Infinity && startIndex >= 0) {
            cutSrc = src.substring(0, startIndex + 1);
          }
        }
        if (emailStart > 0 && emailAt < cutSrc.length) {
          cutSrc = cutSrc.slice(0, emailStart);
        }
        token = emailRules ? tokenizeText(cutSrc, emailRules.text, this.state.inRawBlock) : this.tokenizer.inlineText(cutSrc);
        if (token) {
          src = src.substring(token.raw.length);
          if (token.raw.slice(-1) !== "_") {
            const raw = token.raw;
            const lastCode = raw.charCodeAt(raw.length - 1);
            prevChar = lastCode >= 56320 && lastCode <= 57343 && raw.length >= 2 && raw.charCodeAt(raw.length - 2) >= 55296 && raw.charCodeAt(raw.length - 2) <= 56319 ? raw.slice(-2) : raw.slice(-1);
          }
          keepPrevChar = true;
          const lastToken = tokens.at(-1);
          if (lastToken?.type === "text") {
            lastToken.raw += token.raw;
            lastToken.text += token.text;
          } else {
            tokens.push(token);
          }
          continue;
        }
        if (src) {
          this.#infiniteLoopError(src.charCodeAt(0));
          break;
        }
      }
      return tokens;
    }

    #maskBlocks(src, originalSrc, tagCloserFrame) {
      const { blockSkip: blockSkip2, tag: tag2, autolink: autolink2 } = this.tokenizer.rules.inline;
      const defaultTag = tag2 === defaultInlineTag;
      const defaultAutolink = autolink2 === defaultInlineAutolink;
      const hasMasks = tagCloserFrame && src !== originalSrc;
      let masked = "";
      let last = 0;
      let match;
      blockSkip2.lastIndex = 0;
      while (match = blockSkip2.exec(src)) {
        const start = match.index + (match[2] ? match[2].length : 0);
        let end = match.index + match[0].length;
        if (src.charAt(start) === "<") {
          const canBeTag = !defaultTag || !tagCloserFrame || hasPossibleTagCloser(tagCloserFrame, start);
          const canBeAutolink = !defaultAutolink || !tagCloserFrame || match[0] !== "<" || hasMasks && (tagCloserFrame.lastGt ??= originalSrc.lastIndexOf(">")) > start;
          if (!canBeTag && !canBeAutolink) {
            blockSkip2.lastIndex = start + 1;
            continue;
          }
          const rest = originalSrc.slice(start);
          const html2 = canBeTag && tag2.exec(rest) || canBeAutolink && autolink2.exec(rest);
          if (!html2) {
            blockSkip2.lastIndex = start + 1;
            continue;
          }
          end = start + html2[0].length;
          blockSkip2.lastIndex = end;
        }
        masked += src.slice(last, start) + "[" + "a".repeat(end - start - 2) + "]";
        last = end;
      }
      return masked + src.slice(last);
    }

    #maskSrc(src, tagCloserFrame) {
      let maskedSrc = src;
      if (this.tokens.links && src.includes("[")) {
        const reflinkSearch2 = this.tokenizer.rules.inline.reflinkSearch;
        const maskReflink = (match0) => {
          const refStart = match0.lastIndexOf("[");
          if (!Object.hasOwn(this.tokens.links, normalizeLabel(match0.slice(refStart + 1, -1), this.options.pedantic))) {
            return match0;
          }
          if (refStart > 1 && match0.charAt(0) !== "!") {
            const text = match0.slice(1, refStart - 1);
            if (this.#linkInText(text)) {
              return "[" + text.replace(reflinkSearch2, maskReflink) + "][" + "a".repeat(match0.length - refStart - 2) + "]";
            }
          }
          return "[" + "a".repeat(match0.length - 2) + "]";
        };
        maskedSrc = maskedSrc.replace(reflinkSearch2, maskReflink);
      }
      maskedSrc = maskedSrc.replace(this.tokenizer.rules.inline.anyPunctuationOutsideCode, (match0, code, punct) => {
        if (punct) {
          return "+".repeat(match0.length);
        }
        if (code) {
          return code + match0.slice(code.length, -code.length).replaceAll("`", "+") + code;
        }
        return match0;
      });
      maskedSrc = this.#maskBlocks(maskedSrc, src, tagCloserFrame);
      maskedSrc = this.options.hooks?.emStrongMask?.call({ lexer: this }, maskedSrc) ?? maskedSrc;
      return maskedSrc;
    }
    #infiniteLoopError(byte) {
      const errMsg = "Infinite loop on byte: " + byte;
      if (this.options.silent) {
        console.error(errMsg);
      } else {
        throw new Error(errMsg);
      }
    }
  };
  function imageTextTokens(tokens, literal = false) {
    let copy;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      let next = token;
      if (token.type === "codespan" || token.type === "escape" || literal && token.type === "text") {
        const text = escapeHtmlEntities(token.text, true);
        if (text !== token.text) {
          next = { ...token, text };
        }
      } else if (token.type === "link" && token.autolink) {
        const text = escapeHtmlEntities(token.text, true);
        const children = token.tokens;
        const nextChildren = children ? children.length === 1 && children[0].type === "text" && children[0].text === token.text ? text !== token.text ? [{ ...children[0], text }] : children : imageTextTokens(children, true) : children;
        if (text !== token.text || nextChildren !== children) {
          next = nextChildren !== children ? { ...token, text, tokens: nextChildren } : { ...token, text };
        }
      } else if ("tokens" in token && token.tokens) {
        const nextChildren = imageTextTokens(token.tokens, literal);
        if (nextChildren !== token.tokens) {
          next = { ...token, tokens: nextChildren };
        }
      }
      if (next !== token) {
        if (!copy) {
          copy = tokens.slice(0, i);
        }
        copy.push(next);
      } else if (copy) {
        copy.push(token);
      }
    }
    return copy || tokens;
  }
  var _Renderer = class {
    options;
    parser;

    constructor(options2) {
      this.options = options2 || _defaults;
    }
    space(token) {
      return "";
    }
    code({ text, lang, escaped }) {
      const langString = (lang || "").trim().match(other.notSpaceStart)?.[0];
      const code = text ? text.replace(other.endingNewline, "") + "\n" : "";
      if (!langString) {
        return "<pre><code>" + (escaped ? code : escapeHtmlEntities(code, true)) + "</code></pre>\n";
      }
      return '<pre><code class="language-' + escapeHtmlEntities(langString) + '">' + (escaped ? code : escapeHtmlEntities(code, true)) + "</code></pre>\n";
    }
    blockquote({ tokens }) {
      const body = this.parser.parse(tokens);
      return `<blockquote>
${body}</blockquote>
`;
    }
    html({ text }) {
      return text;
    }
    def(token) {
      return "";
    }
    heading({ tokens, depth }) {
      return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>
`;
    }
    hr(token) {
      return "<hr>\n";
    }
    list(token) {
      const ordered = token.ordered;
      const start = token.start;
      let body = "";
      for (let j = 0; j < token.items.length; j++) {
        const item = token.items[j];
        body += this.listitem(item);
      }
      const type = ordered ? "ol" : "ul";
      const startAttr = ordered && start !== 1 ? ' start="' + start + '"' : "";
      return "<" + type + startAttr + ">\n" + body + "</" + type + ">\n";
    }
    listitem(item) {
      return `<li>${this.parser.parse(item.tokens)}</li>
`;
    }
    checkbox({ checked }) {
      return "<input " + (checked ? 'checked="" ' : "") + 'disabled="" type="checkbox"> ';
    }
    paragraph({ tokens }) {
      return `<p>${this.parser.parseInline(tokens)}</p>
`;
    }
    table(token) {
      let header = "";
      let cell = "";
      for (let j = 0; j < token.header.length; j++) {
        cell += this.tablecell(token.header[j]);
      }
      header += this.tablerow({ text: cell });
      let body = "";
      for (let j = 0; j < token.rows.length; j++) {
        const row = token.rows[j];
        cell = "";
        for (let k = 0; k < row.length; k++) {
          cell += this.tablecell(row[k]);
        }
        body += this.tablerow({ text: cell });
      }
      if (body) body = `<tbody>${body}</tbody>`;
      return "<table>\n<thead>\n" + header + "</thead>\n" + body + "</table>\n";
    }
    tablerow({ text }) {
      return `<tr>
${text}</tr>
`;
    }
    tablecell(token) {
      const content = this.parser.parseInline(token.tokens);
      const type = token.header ? "th" : "td";
      const tag2 = token.align ? `<${type} align="${token.align}">` : `<${type}>`;
      return tag2 + content + `</${type}>
`;
    }

    strong({ tokens }) {
      return `<strong>${this.parser.parseInline(tokens)}</strong>`;
    }
    em({ tokens }) {
      return `<em>${this.parser.parseInline(tokens)}</em>`;
    }
    codespan({ text }) {
      return `<code>${escapeHtmlEntities(text, true)}</code>`;
    }
    br(token) {
      return "<br>";
    }
    del({ tokens }) {
      return `<del>${this.parser.parseInline(tokens)}</del>`;
    }
    link({ href, title, text, tokens, autolink: autolink2 }) {
      const parsedText = autolink2 ? escapeHtmlEntities(text, true) : this.parser.parseInline(tokens);
      const cleanHref = cleanUrl(href);
      if (cleanHref === null) {
        return parsedText;
      }
      href = escapeHtmlEntities(cleanHref, autolink2);
      let out = '<a href="' + href + '"';
      if (title) {
        out += ' title="' + escapeHtmlEntities(title) + '"';
      }
      out += ">" + parsedText + "</a>";
      return out;
    }
    image({ href, title, text, tokens }) {
      if (tokens) {
        text = this.parser.parseInline(imageTextTokens(tokens), this.parser.textRenderer);
      }
      const cleanHref = cleanUrl(href);
      if (cleanHref === null) {
        return escapeHtmlEntities(text);
      }
      href = cleanHref;
      let out = `<img src="${escapeHtmlEntities(href)}" alt="${escapeHtmlEntities(text)}"`;
      if (title) {
        out += ` title="${escapeHtmlEntities(title)}"`;
      }
      out += ">";
      return out;
    }
    text(token) {
      return "tokens" in token && token.tokens ? this.parser.parseInline(token.tokens) : "escaped" in token && token.escaped ? token.text : escapeHtmlEntities(token.text);
    }
  };
  var _TextRenderer = class {
    parser;

    strong({ text, tokens }) {
      return tokens ? this.parser.parseInline(tokens, this) : text;
    }
    em({ text, tokens }) {
      return tokens ? this.parser.parseInline(tokens, this) : text;
    }
    codespan({ text }) {
      return text;
    }
    del({ text, tokens }) {
      return tokens ? this.parser.parseInline(tokens, this) : text;
    }
    html({ text }) {
      return text;
    }
    text({ text }) {
      return text;
    }
    link({ text, tokens }) {
      return tokens ? this.parser.parseInline(tokens, this) : text;
    }
    image({ text, tokens }) {
      return tokens ? this.parser.parseInline(tokens, this) : text;
    }
    br() {
      return "\n";
    }
    checkbox({ raw }) {
      return raw;
    }
  };
  var _Parser = class __Parser {
    options;
    renderer;
    textRenderer;
    constructor(options2) {
      this.options = options2 || _defaults;
      this.options.renderer = this.options.renderer || new _Renderer();
      this.renderer = this.options.renderer;
      this.renderer.options = this.options;
      this.renderer.parser = this;
      this.textRenderer = new _TextRenderer();
      this.textRenderer.parser = this;
    }

    static parse(tokens, options2) {
      const parser2 = new __Parser(options2);
      return parser2.parse(tokens);
    }

    static parseInline(tokens, options2) {
      const parser2 = new __Parser(options2);
      return parser2.parseInline(tokens);
    }

    parse(tokens) {
      this.renderer.parser = this;
      let out = "";
      for (let i = 0; i < tokens.length; i++) {
        const anyToken = tokens[i];
        const rendererExt = this.options.extensions?.renderers;
        if (rendererExt && Object.hasOwn(rendererExt, anyToken.type) && rendererExt[anyToken.type]) {
          const genericToken = anyToken;
          const ret = rendererExt[genericToken.type].call({ parser: this }, genericToken);
          if (ret !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "checkbox", "html", "def", "paragraph", "text"].includes(genericToken.type)) {
            out += ret === false ? "" : ret ?? "";
            continue;
          }
        }
        const token = anyToken;
        switch (token.type) {
          case "space": {
            out += this.renderer.space(token);
            break;
          }
          case "hr": {
            out += this.renderer.hr(token);
            break;
          }
          case "heading": {
            out += this.renderer.heading(token);
            break;
          }
          case "code": {
            out += this.renderer.code(token);
            break;
          }
          case "table": {
            out += this.renderer.table(token);
            break;
          }
          case "blockquote": {
            out += this.renderer.blockquote(token);
            break;
          }
          case "list": {
            out += this.renderer.list(token);
            break;
          }
          case "checkbox": {
            out += this.renderer.checkbox(token);
            break;
          }
          case "html": {
            out += this.renderer.html(token);
            break;
          }
          case "def": {
            out += this.renderer.def(token);
            break;
          }
          case "paragraph": {
            out += this.renderer.paragraph(token);
            break;
          }
          case "text": {
            out += this.renderer.text(token);
            break;
          }
          default: {
            const errMsg = 'Token with "' + token.type + '" type was not found.';
            if (this.options.silent) {
              console.error(errMsg);
              return "";
            } else {
              throw new Error(errMsg);
            }
          }
        }
      }
      return out;
    }

    parseInline(tokens, renderer = this.renderer) {
      renderer.parser = this;
      let out = "";
      for (let i = 0; i < tokens.length; i++) {
        const anyToken = tokens[i];
        const rendererExt = this.options.extensions?.renderers;
        if (rendererExt && Object.hasOwn(rendererExt, anyToken.type) && rendererExt[anyToken.type]) {
          const ret = rendererExt[anyToken.type].call({ parser: this }, anyToken);
          if (ret !== false || !["escape", "html", "link", "image", "checkbox", "strong", "em", "codespan", "br", "del", "text"].includes(anyToken.type)) {
            out += ret === false ? "" : ret ?? "";
            continue;
          }
        }
        const token = anyToken;
        switch (token.type) {
          case "escape": {
            out += renderer.text(token);
            break;
          }
          case "html": {
            out += renderer.html(token);
            break;
          }
          case "link": {
            out += renderer.link(token);
            break;
          }
          case "image": {
            out += renderer.image(token);
            break;
          }
          case "checkbox": {
            out += renderer.checkbox(token);
            break;
          }
          case "strong": {
            out += renderer.strong(token);
            break;
          }
          case "em": {
            out += renderer.em(token);
            break;
          }
          case "codespan": {
            out += renderer.codespan(token);
            break;
          }
          case "br": {
            out += renderer.br(token);
            break;
          }
          case "del": {
            out += renderer.del(token);
            break;
          }
          case "text": {
            out += renderer.text(token);
            break;
          }
          default: {
            const errMsg = 'Token with "' + token.type + '" type was not found.';
            if (this.options.silent) {
              console.error(errMsg);
              return "";
            } else {
              throw new Error(errMsg);
            }
          }
        }
      }
      return out;
    }
  };
  var _Hooks = class {
    options;
    block;
    constructor(options2) {
      this.options = options2 || _defaults;
    }
    static passThroughHooks =   new Set([
      "preprocess",
      "postprocess",
      "processAllTokens",
      "emStrongMask"
    ]);
    static passThroughHooksRespectAsync =   new Set([
      "preprocess",
      "postprocess",
      "processAllTokens"
    ]);

    preprocess(markdown) {
      return markdown;
    }

    postprocess(html2) {
      return html2;
    }

    processAllTokens(tokens) {
      return tokens;
    }

    emStrongMask(src) {
      return src;
    }

    provideLexer(block2 = this.block) {
      return block2 ? _Lexer.lex : _Lexer.lexInline;
    }

    provideParser(block2 = this.block) {
      return block2 ? _Parser.parse : _Parser.parseInline;
    }
  };
  var IGNORED_RENDERER_PROPS =   new Set(["options", "parser"]);
  var IGNORED_TOKENIZER_PROPS =   new Set(["options", "rules", "lexer"]);
  var IGNORED_HOOKS_PROPS =   new Set(["options", "block"]);
  function pushValues(values, value) {
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        values.push(value[i]);
      }
    } else {
      values.push(value);
    }
  }
  var Marked = class {
    #syncHookDepth = 0;
    defaults = _getDefaults();
    options = this.setOptions;

    parse = this.#parseMarkdown(true);

    parseInline = this.#parseMarkdown(false);
    Parser = _Parser;
    Renderer = _Renderer;
    TextRenderer = _TextRenderer;
    Lexer = _Lexer;
    Tokenizer = _Tokenizer;
    Hooks = _Hooks;
    constructor(...args) {
      this.use(...args);
    }

    walkTokens(tokens, callback) {
      return this.walkTokensWithExtensions(tokens, callback, this.defaults.extensions);
    }
    walkTokensWithExtensions(tokens, callback, extensions) {
      const values = [];
      for (const token of tokens) {
        pushValues(values, callback.call(this, token));
        switch (token.type) {
          case "table": {
            const tableToken = token;
            for (const cell of tableToken.header) {
              pushValues(values, this.walkTokensWithExtensions(cell.tokens, callback, extensions));
            }
            for (const row of tableToken.rows) {
              for (const cell of row) {
                pushValues(values, this.walkTokensWithExtensions(cell.tokens, callback, extensions));
              }
            }
            break;
          }
          case "list": {
            const listToken = token;
            pushValues(values, this.walkTokensWithExtensions(listToken.items, callback, extensions));
            break;
          }
          default: {
            const genericToken = token;
            const children = extensions?.childTokens && Object.hasOwn(extensions.childTokens, genericToken.type) ? extensions.childTokens[genericToken.type] : void 0;
            if (children) {
              children.forEach((childTokens) => {
                if (genericToken[childTokens]) {
                  const tokens2 = genericToken[childTokens].flat(Infinity);
                  pushValues(values, this.walkTokensWithExtensions(tokens2, callback, extensions));
                }
              });
            } else if (genericToken.tokens) {
              pushValues(values, this.walkTokensWithExtensions(genericToken.tokens, callback, extensions));
            }
          }
        }
      }
      return values;
    }

    use(...args) {
      const extensions = this.defaults.extensions || { renderers:   Object.create(null), childTokens:   Object.create(null) };
      args.forEach((pack) => {
        const opts = { ...pack };
        opts.async = this.defaults.async || opts.async || false;
        if (pack.extensions) {
          pack.extensions.forEach((ext) => {
            if (!ext.name) {
              throw new Error("extension name required");
            }
            if ("renderer" in ext && ext.renderer) {
              const extRenderer = ext.renderer;
              const prevRenderer = extensions.renderers[ext.name];
              if (prevRenderer) {
                extensions.renderers[ext.name] = function(...args2) {
                  let ret = extRenderer.apply(this, args2);
                  if (ret === false) {
                    ret = prevRenderer.apply(this, args2);
                  }
                  return ret;
                };
              } else {
                extensions.renderers[ext.name] = extRenderer;
              }
            }
            if ("tokenizer" in ext && ext.tokenizer) {
              if (!ext.level || ext.level !== "block" && ext.level !== "inline") {
                throw new Error("extension level must be 'block' or 'inline'");
              }
              const extLevel = extensions[ext.level];
              if (extLevel) {
                extLevel.unshift(ext.tokenizer);
              } else {
                extensions[ext.level] = [ext.tokenizer];
              }
              if (ext.start) {
                if (ext.level === "block") {
                  if (extensions.startBlock) {
                    extensions.startBlock.push(ext.start);
                  } else {
                    extensions.startBlock = [ext.start];
                  }
                } else if (ext.level === "inline") {
                  if (extensions.startInline) {
                    extensions.startInline.push(ext.start);
                  } else {
                    extensions.startInline = [ext.start];
                  }
                }
              }
            }
            if ("childTokens" in ext && ext.childTokens) {
              extensions.childTokens[ext.name] = ext.childTokens;
            }
          });
          opts.extensions = extensions;
        }
        if (pack.renderer) {
          const renderer = this.defaults.renderer || new _Renderer(this.defaults);
          for (const prop in pack.renderer) {
            if (!(prop in renderer) || prop in Object.prototype) {
              throw new Error(`renderer '${prop}' does not exist`);
            }
            if (IGNORED_RENDERER_PROPS.has(prop)) {
              continue;
            }
            const rendererProp = prop;
            const rendererFunc = pack.renderer[rendererProp];
            if (rendererFunc === void 0) {
              continue;
            }
            const prevRenderer = renderer[rendererProp];
            renderer[rendererProp] = (...args2) => {
              let ret = rendererFunc.apply(renderer, args2);
              if (ret === false) {
                ret = prevRenderer.apply(renderer, args2);
              }
              return ret === false ? "" : ret ?? "";
            };
          }
          opts.renderer = renderer;
        }
        if (pack.tokenizer) {
          const tokenizer = this.defaults.tokenizer || new _Tokenizer(this.defaults);
          for (const prop in pack.tokenizer) {
            if (!(prop in tokenizer) || prop in Object.prototype) {
              throw new Error(`tokenizer '${prop}' does not exist`);
            }
            if (IGNORED_TOKENIZER_PROPS.has(prop)) {
              continue;
            }
            const tokenizerProp = prop;
            const tokenizerFunc = pack.tokenizer[tokenizerProp];
            if (tokenizerFunc === void 0) {
              continue;
            }
            const prevTokenizer = tokenizer[tokenizerProp];
            tokenizer[tokenizerProp] = (...args2) => {
              let ret = tokenizerFunc.apply(tokenizer, args2);
              if (ret === false) {
                ret = prevTokenizer.apply(tokenizer, args2);
              }
              return ret;
            };
          }
          opts.tokenizer = tokenizer;
        }
        if (pack.hooks) {
          const hooks = this.defaults.hooks || new _Hooks();
          for (const prop in pack.hooks) {
            if (!(prop in hooks) || prop in Object.prototype) {
              throw new Error(`hook '${prop}' does not exist`);
            }
            if (IGNORED_HOOKS_PROPS.has(prop)) {
              continue;
            }
            const hooksProp = prop;
            const hooksFunc = pack.hooks[hooksProp];
            if (hooksFunc === void 0) {
              continue;
            }
            const prevHook = hooks[hooksProp];
            if (_Hooks.passThroughHooks.has(prop)) {
              const respectAsync = _Hooks.passThroughHooksRespectAsync.has(prop);
              hooks[hooksProp] = function(arg) {
                const context = (this && typeof this === "object" ? "options" in this && this.options ? this : "lexer" in this ? this.lexer?.options?.hooks : void 0 : void 0) ?? hooks;
                if (respectAsync && context.options.async) {
                  return (async () => {
                    const ret2 = await hooksFunc.call(context, arg);
                    return prevHook.call(context, ret2);
                  })();
                }
                const ret = hooksFunc.call(context, arg);
                return prevHook.call(context, ret);
              };
            } else {
              hooks[hooksProp] = function(...args2) {
                const context = this && typeof this === "object" && this.options ? this : hooks;
                if (context.options.async) {
                  return (async () => {
                    let ret2 = await hooksFunc.apply(context, args2);
                    if (ret2 === false) {
                      ret2 = await prevHook.apply(context, args2);
                    }
                    return ret2;
                  })();
                }
                let ret = hooksFunc.apply(context, args2);
                if (ret === false) {
                  ret = prevHook.apply(context, args2);
                }
                return ret;
              };
            }
          }
          opts.hooks = hooks;
        }
        if (pack.walkTokens) {
          const walkTokens2 = this.defaults.walkTokens;
          const packWalkTokens = pack.walkTokens;
          opts.walkTokens = function(token) {
            const values = [];
            pushValues(values, packWalkTokens.call(this, token));
            if (walkTokens2) {
              pushValues(values, walkTokens2.call(this, token));
            }
            return values;
          };
        }
        this.defaults = { ...this.defaults, ...opts };
      });
      return this;
    }
    setOptions(opt) {
      this.defaults = { ...this.defaults, ...opt };
      return this;
    }
    lexer(src, options2) {
      return _Lexer.lex(src, options2 ?? this.defaults);
    }
    parser(tokens, options2) {
      return _Parser.parse(tokens, options2 ?? this.defaults);
    }
    #parseMarkdown(blockType) {
      const parse2 = (src, options2) => {
        const origOpt = { ...options2 };
        const opt = { ...this.defaults, ...origOpt };
        const throwError = this.#onError(!!opt.silent, !!opt.async);
        if (this.defaults.async === true && origOpt.async === false) {
          return throwError(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
        }
        if (typeof src === "undefined" || src === null) {
          return throwError(new Error("marked(): input parameter is undefined or null"));
        }
        if (typeof src !== "string") {
          return throwError(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(src) + ", string expected"));
        }
        if (opt.hooks) {
          if ((opt.async || this.#syncHookDepth || opt.hooks !== this.defaults.hooks) && Object.getPrototypeOf(opt.hooks) === _Hooks.prototype) {
            opt.hooks = Object.assign(Object.create(_Hooks.prototype), opt.hooks);
          }
          opt.hooks.options = opt;
          opt.hooks.block = blockType;
        }
        if (opt.async) {
          return (async () => {
            const processedSrc = opt.hooks ? await opt.hooks.preprocess(src) : src;
            const lexer2 = opt.hooks ? await opt.hooks.provideLexer(blockType) : blockType ? _Lexer.lex : _Lexer.lexInline;
            const tokens = await lexer2(processedSrc, opt);
            const processedTokens = opt.hooks ? await opt.hooks.processAllTokens(tokens) : tokens;
            if (opt.walkTokens) {
              await Promise.all(this.walkTokensWithExtensions(processedTokens, opt.walkTokens, opt.extensions));
            }
            const parser2 = opt.hooks ? await opt.hooks.provideParser(blockType) : blockType ? _Parser.parse : _Parser.parseInline;
            const html2 = await parser2(processedTokens, opt);
            return opt.hooks ? await opt.hooks.postprocess(html2) : html2;
          })().catch(throwError);
        }
        const hooks = opt.hooks;
        try {
          if (hooks) {
            this.#syncHookDepth++;
            src = hooks.preprocess(src);
          }
          const lexer2 = opt.hooks ? opt.hooks.provideLexer(blockType) : blockType ? _Lexer.lex : _Lexer.lexInline;
          let tokens = lexer2(src, opt);
          if (opt.hooks) {
            tokens = opt.hooks.processAllTokens(tokens);
          }
          if (opt.walkTokens) {
            this.walkTokensWithExtensions(tokens, opt.walkTokens, opt.extensions);
          }
          const parser2 = opt.hooks ? opt.hooks.provideParser(blockType) : blockType ? _Parser.parse : _Parser.parseInline;
          let html2 = parser2(tokens, opt);
          if (opt.hooks) {
            html2 = opt.hooks.postprocess(html2);
          }
          return html2;
        } catch (e) {
          return throwError(e);
        } finally {
          if (hooks) {
            this.#syncHookDepth--;
          }
        }
      };
      return parse2;
    }
    #onError(silent, async) {
      return (error) => {
        const e = error instanceof Error ? error : new Error(String(error));
        const message = e.message + "\nPlease report this to https://github.com/markedjs/marked.";
        if (silent) {
          const msg = "<p>An error occurred:</p><pre>" + escapeHtmlEntities(message, true) + "</pre>";
          if (async) {
            return Promise.resolve(msg);
          }
          return msg;
        }
        try {
          e.message = message;
        } catch {
        }
        if (async) {
          return Promise.reject(e);
        }
        throw e;
      };
    }
  };
  var markedInstance = new Marked();
  function marked2(src, opt) {
    return markedInstance.parse(src, opt);
  }
  function parseInlineMarkdown(src, opt) {
    return markedInstance.parseInline(src, opt);
  }
  marked2.options = marked2.setOptions = function(options2) {
    markedInstance.setOptions(options2);
    marked2.defaults = markedInstance.defaults;
    changeDefaults(marked2.defaults);
    return marked2;
  };
  marked2.getDefaults = _getDefaults;
  marked2.defaults = _defaults;
  function useExtension(...args) {
    markedInstance.use(...args);
    marked2.defaults = markedInstance.defaults;
    changeDefaults(marked2.defaults);
    return marked2;
  }
  marked2.use = useExtension;
  marked2.walkTokens = function(tokens, callback) {
    return markedInstance.walkTokens(tokens, callback);
  };
  marked2.parseInline = parseInlineMarkdown;
  marked2.Parser = _Parser;
  marked2.parser = _Parser.parse;
  marked2.Renderer = _Renderer;
  marked2.TextRenderer = _TextRenderer;
  marked2.Lexer = _Lexer;
  marked2.lexer = _Lexer.lex;
  marked2.Tokenizer = _Tokenizer;
  marked2.Hooks = _Hooks;
  marked2.parse = marked2;
  var options = marked2.options;
  var setOptions = marked2.setOptions;
  var walkTokens = marked2.walkTokens;
  var parseInline = marked2.parseInline;
  var parse = marked2;
  var parser = _Parser.parse;
  var lexer = _Lexer.lex;
  return __toCommonJS(marked_exports);
})();
(function(global, factory) {
  typeof exports === "object" && typeof module !== "undefined" ? module.exports = factory() : typeof define === "function" && define.amd ? define([], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, global.DOMPurify = factory());
})(this, function() {
  "use strict";
  function _OverloadYield(e, d) {
    this.v = e, this.k = d;
  }
  function _arrayLikeToArray(r, a) {
    (null == a || a > r.length) && (a = r.length);
    for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
    return n;
  }
  function _iterableToArrayLimit(r, l) {
    var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
    if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r;
    if (null != t) {
      var e, n, i, a, o = [], u = true, f = false;
      try {
        if (i = (t = t.call(r)).next, 0 === l) {
          if (Object(t) !== t) return;
          u = false;
        } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = true) ;
      } catch (r2) {
        f = true, n = r2;
      } finally {
        try {
          if (!u && null != (a = t.return) && (a = a.call(t), Object(a) !== a)) return;
        } finally {
          if (f) throw n;
        }
      }
      return o;
    }
  }
  function _nonIterableRest() {
    throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }
  function _slicedToArray(r, e) {
    return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
  }
  function _unsupportedIterableToArray(r, a) {
    if (r) {
      if ("string" == typeof r) return _arrayLikeToArray(r, a);
      var t = {}.toString.call(r).slice(8, -1);
      return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
    }
  }
  function AsyncGenerator(e) {
    var t, n;
    function resume(t2, n2) {
      try {
        var r = e[t2](n2), o = r.value, u = o instanceof _OverloadYield;
        Promise.resolve(u ? o.v : o).then(function(n3) {
          if (u) {
            var i = "return" === t2 && o.k ? t2 : "next";
            if (!o.k || n3.done) return resume(i, n3);
            n3 = e[i](n3).value;
          }
          settle(!!r.done, n3);
        }, function(e2) {
          resume("throw", e2);
        });
      } catch (e2) {
        settle(2, e2);
      }
    }
    function settle(e2, r) {
      2 === e2 ? t.reject(r) : t.resolve({
        value: r,
        done: e2
      }), (t = t.next) ? resume(t.key, t.arg) : n = null;
    }
    this._invoke = function(e2, r) {
      return new Promise(function(o, u) {
        var i = {
          key: e2,
          arg: r,
          resolve: o,
          reject: u,
          next: null
        };
        n ? n = n.next = i : (t = n = i, resume(e2, r));
      });
    }, "function" != typeof e.return && (this.return = void 0);
  }
  AsyncGenerator.prototype["function" == typeof Symbol && Symbol.asyncIterator || "@@asyncIterator"] = function() {
    return this;
  }, AsyncGenerator.prototype.next = function(e) {
    return this._invoke("next", e);
  }, AsyncGenerator.prototype.throw = function(e) {
    return this._invoke("throw", e);
  }, AsyncGenerator.prototype.return = function(e) {
    return this._invoke("return", e);
  };
  const entries = Object.entries;
  const objectKeys = Object.keys;
  const setPrototypeOf = Object.setPrototypeOf;
  const getPrototypeOf = Object.getPrototypeOf;
  const getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  const freeze = Object.freeze;
  const seal = Object.seal;
  const create = Object.create;
  const apply = Reflect.apply;
  const construct = Reflect.construct;
  const NODE_TYPE = {
    element: 1,
    text: 3,
    processingInstruction: 7,
    comment: 8,
    document: 9,
    documentFragment: 11
  };
  const arrayForEach = unapply(Array.prototype.forEach);
  const arrayLastIndexOf = unapply(Array.prototype.lastIndexOf);
  const arrayPop = unapply(Array.prototype.pop);
  const arrayPush = unapply(Array.prototype.push);
  const arraySlice = unapply(Array.prototype.slice);
  const arraySplice = unapply(Array.prototype.splice);
  const arrayIsArray = Array.isArray;
  const setCreate = unconstruct(Set);
  const setAdd = unapply(Set.prototype.add);
  const setHas = unapply(Set.prototype.has);
  const setDelete = unapply(Set.prototype.delete);
  const mapCreate = unconstruct(Map);
  const mapGet = unapply(Map.prototype.get);
  const mapSet = unapply(Map.prototype.set);
  const stringToLowerCase = unapply(String.prototype.toLowerCase);
  const stringToString = unapply(String.prototype.toString);
  const stringMatch = unapply(String.prototype.match);
  const stringReplace = unapply(String.prototype.replace);
  const stringIndexOf = unapply(String.prototype.indexOf);
  const stringTrim = unapply(String.prototype.trim);
  const numberToString = unapply(Number.prototype.toString);
  const booleanToString = unapply(Boolean.prototype.toString);
  const bigintToString = typeof BigInt === "undefined" ? null : unapply(BigInt.prototype.toString);
  const symbolToString = typeof Symbol === "undefined" ? null : unapply(Symbol.prototype.toString);
  const objectHasOwnProperty = unapply(Object.prototype.hasOwnProperty);
  const objectToString = unapply(Object.prototype.toString);
  const regExpTestRaw = RegExp.prototype.test;
  const regExpTest = function regExpTest2(regExp, value) {
    if (regExp instanceof RegExp) regExp.lastIndex = 0;
    return apply(regExpTestRaw, regExp, [value]);
  };
  const typeErrorCreate = unconstruct(TypeError);
  function unapply(func) {
    return function(thisArg) {
      for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) args[_key - 1] = arguments[_key];
      return apply(func, thisArg, args);
    };
  }
  function unconstruct(Func) {
    return function() {
      for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) args[_key2] = arguments[_key2];
      return construct(Func, args);
    };
  }
  function addToSet(set, array) {
    let transformCaseFunc = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : stringToLowerCase;
    setPrototypeOf(set, null);
    if (!arrayIsArray(array)) return set;
    let l = array.length;
    while (l--) {
      const element = array[l];
      set[typeof element === "string" ? transformCaseFunc(element) : element] = true;
    }
    return set;
  }
  function cleanArray(array) {
    const copy = [];
    for (let index = 0; index < array.length; index++) copy[index] = objectHasOwnProperty(array, index) ? array[index] : null;
    return copy;
  }
  function clone(object) {
    const newObject = create(null);
    for (const _ref of entries(object)) {
      var _ref2 = _slicedToArray(_ref, 2);
      const property = _ref2[0];
      const value = _ref2[1];
      if (arrayIsArray(value)) newObject[property] = cleanArray(value);
      else if (value && typeof value === "object" && value.constructor === Object) newObject[property] = clone(value);
      else newObject[property] = value;
    }
    return newObject;
  }
  function cloneSet(set) {
    const newSet = create(null);
    const keys = objectKeys(set);
    let l = keys.length;
    while (l--) newSet[keys[l]] = set[keys[l]];
    return newSet;
  }
  function stringifyValue(value) {
    switch (typeof value) {
      case "string":
        return value;
      case "number":
        return numberToString(value);
      case "boolean":
        return booleanToString(value);
      case "bigint":
        return bigintToString ? bigintToString(value) : "0";
      case "symbol":
        return symbolToString ? symbolToString(value) : "Symbol()";
      case "undefined":
        return objectToString(value);
      case "function":
      case "object": {
        if (value === null) return objectToString(value);
        const valueAsRecord = value;
        const valueToString = lookupGetter(valueAsRecord, "toString");
        if (typeof valueToString === "function") {
          const stringified = valueToString(valueAsRecord);
          return typeof stringified === "string" ? stringified : objectToString(stringified);
        }
        return objectToString(value);
      }
      default:
        return objectToString(value);
    }
  }
  function lookupGetter(object, prop) {
    while (object !== null) {
      const desc = getOwnPropertyDescriptor(object, prop);
      if (desc) {
        if (desc.get) return unapply(desc.get);
        if (typeof desc.value === "function") return unapply(desc.value);
      }
      object = getPrototypeOf(object);
    }
    function fallbackValue() {
      return null;
    }
    return fallbackValue;
  }
  function lookupAccessor(object, prop) {
    while (object !== null) {
      const desc = getOwnPropertyDescriptor(object, prop);
      if (desc) return desc.get ? unapply(desc.get) : null;
      object = getPrototypeOf(object);
    }
    return null;
  }
  function isRegex(value) {
    if (!value) return false;
    try {
      regExpTest(value, "");
      return true;
    } catch (_unused) {
      return false;
    }
  }
  const html$1 = freeze([
    "a",
    "abbr",
    "acronym",
    "address",
    "area",
    "article",
    "aside",
    "audio",
    "b",
    "bdi",
    "bdo",
    "big",
    "blink",
    "blockquote",
    "body",
    "br",
    "button",
    "canvas",
    "caption",
    "center",
    "cite",
    "code",
    "col",
    "colgroup",
    "content",
    "data",
    "datalist",
    "dd",
    "decorator",
    "del",
    "details",
    "dfn",
    "dialog",
    "dir",
    "div",
    "dl",
    "dt",
    "element",
    "em",
    "fieldset",
    "figcaption",
    "figure",
    "font",
    "footer",
    "form",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "head",
    "header",
    "hgroup",
    "hr",
    "html",
    "i",
    "img",
    "input",
    "ins",
    "kbd",
    "label",
    "legend",
    "li",
    "main",
    "map",
    "mark",
    "marquee",
    "menu",
    "menuitem",
    "meter",
    "nav",
    "nobr",
    "ol",
    "optgroup",
    "option",
    "output",
    "p",
    "picture",
    "pre",
    "progress",
    "q",
    "rp",
    "rt",
    "ruby",
    "s",
    "samp",
    "search",
    "section",
    "select",
    "shadow",
    "slot",
    "small",
    "source",
    "spacer",
    "span",
    "strike",
    "strong",
    "style",
    "sub",
    "summary",
    "sup",
    "table",
    "tbody",
    "td",
    "template",
    "textarea",
    "tfoot",
    "th",
    "thead",
    "time",
    "tr",
    "track",
    "tt",
    "u",
    "ul",
    "var",
    "video",
    "wbr"
  ]);
  const svg$1 = freeze([
    "svg",
    "a",
    "altglyph",
    "altglyphdef",
    "altglyphitem",
    "animatecolor",
    "animatemotion",
    "animatetransform",
    "circle",
    "clippath",
    "defs",
    "desc",
    "ellipse",
    "filter",
    "font",
    "g",
    "glyph",
    "glyphref",
    "hkern",
    "image",
    "line",
    "lineargradient",
    "marker",
    "mask",
    "metadata",
    "mpath",
    "path",
    "pattern",
    "polygon",
    "polyline",
    "radialgradient",
    "rect",
    "stop",
    "style",
    "switch",
    "symbol",
    "text",
    "textpath",
    "title",
    "tref",
    "tspan",
    "view",
    "vkern"
  ]);
  const svgFilters = freeze([
    "feBlend",
    "feColorMatrix",
    "feComponentTransfer",
    "feComposite",
    "feConvolveMatrix",
    "feDiffuseLighting",
    "feDisplacementMap",
    "feDistantLight",
    "feDropShadow",
    "feFlood",
    "feFuncA",
    "feFuncB",
    "feFuncG",
    "feFuncR",
    "feGaussianBlur",
    "feImage",
    "feMerge",
    "feMergeNode",
    "feMorphology",
    "feOffset",
    "fePointLight",
    "feSpecularLighting",
    "feSpotLight",
    "feTile",
    "feTurbulence"
  ]);
  const svgDisallowed = freeze([
    "animate",
    "color-profile",
    "cursor",
    "discard",
    "font-face",
    "font-face-format",
    "font-face-name",
    "font-face-src",
    "font-face-uri",
    "foreignobject",
    "hatch",
    "hatchpath",
    "mesh",
    "meshgradient",
    "meshpatch",
    "meshrow",
    "missing-glyph",
    "script",
    "set",
    "solidcolor",
    "unknown",
    "use"
  ]);
  const mathMl$1 = freeze([
    "math",
    "menclose",
    "merror",
    "mfenced",
    "mfrac",
    "mglyph",
    "mi",
    "mlabeledtr",
    "mmultiscripts",
    "mn",
    "mo",
    "mover",
    "mpadded",
    "mphantom",
    "mroot",
    "mrow",
    "ms",
    "mspace",
    "msqrt",
    "mstyle",
    "msub",
    "msup",
    "msubsup",
    "mtable",
    "mtd",
    "mtext",
    "mtr",
    "munder",
    "munderover",
    "mprescripts"
  ]);
  const mathMlDisallowed = freeze([
    "maction",
    "maligngroup",
    "malignmark",
    "mlongdiv",
    "mscarries",
    "mscarry",
    "msgroup",
    "mstack",
    "msline",
    "msrow",
    "semantics",
    "annotation",
    "annotation-xml",
    "none"
  ]);
  const text = freeze(["#text"]);
  const html = freeze([
    "accept",
    "action",
    "align",
    "alt",
    "autocapitalize",
    "autocomplete",
    "autopictureinpicture",
    "autoplay",
    "background",
    "bgcolor",
    "border",
    "capture",
    "cellpadding",
    "cellspacing",
    "checked",
    "cite",
    "class",
    "clear",
    "color",
    "cols",
    "colspan",
    "command",
    "commandfor",
    "controls",
    "controlslist",
    "coords",
    "crossorigin",
    "datetime",
    "decoding",
    "default",
    "dir",
    "disabled",
    "disablepictureinpicture",
    "disableremoteplayback",
    "download",
    "draggable",
    "enctype",
    "enterkeyhint",
    "exportparts",
    "face",
    "for",
    "headers",
    "height",
    "hidden",
    "high",
    "href",
    "hreflang",
    "id",
    "inert",
    "inputmode",
    "integrity",
    "ismap",
    "kind",
    "label",
    "lang",
    "list",
    "loading",
    "loop",
    "low",
    "max",
    "maxlength",
    "media",
    "method",
    "min",
    "minlength",
    "multiple",
    "muted",
    "name",
    "nonce",
    "noshade",
    "novalidate",
    "nowrap",
    "open",
    "optimum",
    "part",
    "pattern",
    "placeholder",
    "playsinline",
    "popover",
    "popovertarget",
    "popovertargetaction",
    "poster",
    "preload",
    "pubdate",
    "radiogroup",
    "readonly",
    "rel",
    "required",
    "rev",
    "reversed",
    "role",
    "rows",
    "rowspan",
    "spellcheck",
    "scope",
    "selected",
    "shape",
    "size",
    "sizes",
    "slot",
    "span",
    "srclang",
    "start",
    "src",
    "srcset",
    "step",
    "style",
    "summary",
    "tabindex",
    "title",
    "translate",
    "type",
    "usemap",
    "valign",
    "value",
    "width",
    "wrap",
    "xmlns"
  ]);
  const svg = freeze([
    "accent-height",
    "accumulate",
    "additive",
    "alignment-baseline",
    "amplitude",
    "ascent",
    "attributename",
    "attributetype",
    "azimuth",
    "basefrequency",
    "baseline-shift",
    "begin",
    "bias",
    "by",
    "class",
    "clip",
    "clippathunits",
    "clip-path",
    "clip-rule",
    "color",
    "color-interpolation",
    "color-interpolation-filters",
    "color-profile",
    "color-rendering",
    "cx",
    "cy",
    "d",
    "dx",
    "dy",
    "diffuseconstant",
    "direction",
    "display",
    "divisor",
    "dominant-baseline",
    "dur",
    "edgemode",
    "elevation",
    "end",
    "exponent",
    "fill",
    "fill-opacity",
    "fill-rule",
    "filter",
    "filterunits",
    "flood-color",
    "flood-opacity",
    "font-family",
    "font-size",
    "font-size-adjust",
    "font-stretch",
    "font-style",
    "font-variant",
    "font-weight",
    "fx",
    "fy",
    "g1",
    "g2",
    "glyph-name",
    "glyphref",
    "gradientunits",
    "gradienttransform",
    "height",
    "href",
    "id",
    "image-rendering",
    "in",
    "in2",
    "intercept",
    "k",
    "k1",
    "k2",
    "k3",
    "k4",
    "kerning",
    "keypoints",
    "keysplines",
    "keytimes",
    "lang",
    "lengthadjust",
    "letter-spacing",
    "kernelmatrix",
    "kernelunitlength",
    "lighting-color",
    "local",
    "marker-end",
    "marker-mid",
    "marker-start",
    "markerheight",
    "markerunits",
    "markerwidth",
    "maskcontentunits",
    "maskunits",
    "max",
    "mask",
    "mask-type",
    "media",
    "method",
    "mode",
    "min",
    "name",
    "numoctaves",
    "offset",
    "operator",
    "opacity",
    "order",
    "orient",
    "orientation",
    "origin",
    "overflow",
    "paint-order",
    "path",
    "pathlength",
    "patterncontentunits",
    "patterntransform",
    "patternunits",
    "pointer-events",
    "points",
    "preservealpha",
    "preserveaspectratio",
    "primitiveunits",
    "r",
    "rx",
    "ry",
    "radius",
    "refx",
    "refy",
    "repeatcount",
    "repeatdur",
    "restart",
    "result",
    "rotate",
    "scale",
    "seed",
    "shape-rendering",
    "slope",
    "specularconstant",
    "specularexponent",
    "spreadmethod",
    "startoffset",
    "stddeviation",
    "stitchtiles",
    "stop-color",
    "stop-opacity",
    "stroke-dasharray",
    "stroke-dashoffset",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-miterlimit",
    "stroke-opacity",
    "stroke",
    "stroke-width",
    "style",
    "surfacescale",
    "systemlanguage",
    "tabindex",
    "tablevalues",
    "targetx",
    "targety",
    "transform",
    "transform-origin",
    "text-anchor",
    "text-decoration",
    "text-orientation",
    "text-rendering",
    "textlength",
    "type",
    "u1",
    "u2",
    "unicode",
    "values",
    "vector-effect",
    "viewbox",
    "visibility",
    "version",
    "vert-adv-y",
    "vert-origin-x",
    "vert-origin-y",
    "width",
    "word-spacing",
    "wrap",
    "writing-mode",
    "xchannelselector",
    "ychannelselector",
    "x",
    "x1",
    "x2",
    "xmlns",
    "y",
    "y1",
    "y2",
    "z",
    "zoomandpan"
  ]);
  const mathMl = freeze([
    "accent",
    "accentunder",
    "align",
    "bevelled",
    "close",
    "columnalign",
    "columnlines",
    "columnspacing",
    "columnspan",
    "denomalign",
    "depth",
    "dir",
    "display",
    "displaystyle",
    "encoding",
    "fence",
    "frame",
    "height",
    "href",
    "id",
    "largeop",
    "length",
    "linethickness",
    "lquote",
    "lspace",
    "mathbackground",
    "mathcolor",
    "mathsize",
    "mathvariant",
    "maxsize",
    "minsize",
    "movablelimits",
    "notation",
    "numalign",
    "open",
    "rowalign",
    "rowlines",
    "rowspacing",
    "rowspan",
    "rspace",
    "rquote",
    "scriptlevel",
    "scriptminsize",
    "scriptsizemultiplier",
    "selection",
    "separator",
    "separators",
    "stretchy",
    "subscriptshift",
    "supscriptshift",
    "symmetric",
    "voffset",
    "width",
    "xmlns"
  ]);
  const xml = freeze([
    "xlink:href",
    "xml:id",
    "xlink:title",
    "xml:space",
    "xmlns:xlink"
  ]);
  const MUSTACHE_EXPR = seal(/{{[\w\W]*|^[\w\W]*}}/g);
  const ERB_EXPR = seal(/<%[\w\W]*|^[\w\W]*%>/g);
  const TMPLIT_EXPR = seal(/\${[\w\W]*/g);
  const TMPL_MARKER = seal(/{{|}}|\${|<%|%>/);
  const TMPL_MARKER_TRAILING = seal(/[{}%$<]+$/g);
  const NON_WHITESPACE = seal(/[^\t\n\f\r ]/);
  const NUL = seal(/\u0000/g);
  const DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/);
  const ARIA_ATTR = seal(/^aria-[\-\w]+$/);
  const IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i);
  const IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);
  const ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g);
  const DOCTYPE_NAME = seal(/^html$/i);
  const CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);
  const ELEMENT_MARKUP_PROBE = seal(/<[/\w!]/g);
  const COMMENT_MARKUP_PROBE = seal(/<[/\w]/g);
  const COMMENT_UNSAFE = seal(/<[/\w]|^-?>|--!?>|<!-$/g);
  const FALLBACK_TAG_CLOSE = seal(/<\/no(script|embed|frames)/i);
  const SELF_CLOSING_TAG = seal(/\/>/i);
  const ATTR_VALUE_BREAKOUT = seal(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i);
  const LEADING_WHITESPACE = seal(/^[\r\n\t ]+/);
  function createInPlaceSanitizer(env) {
    const getAttributes = env.getAttributes, getChildNodes = env.getChildNodes, getParentNode = env.getParentNode, getShadowRoot = env.getShadowRoot, removeChild = env.removeChild, MutationObserver = env.MutationObserver, readNodeType = env.readNodeType, readNodeName = env.readNodeName, isDocumentFragment = env.isDocumentFragment, stripAttributeNode = env.stripAttributeNode, isPatchLinkageAttribute = env.isPatchLinkageAttribute, transformCase = env.transformCase, isAllowedAttribute = env.isAllowedAttribute, isSafeForXml = env.isSafeForXml, getRemoved = env.getRemoved, createNodeIterator = env.createNodeIterator, sanitizeNode = env.sanitizeNode, runShadowNodeHooks = env.runShadowNodeHooks;
    let visitedNodes = null;
    let returnCounts = null;
    const saveTracking = function saveTracking2() {
      return {
        visitedNodes,
        returnCounts
      };
    };
    const startTracking = function startTracking2() {
      visitedNodes = setCreate();
      returnCounts = mapCreate();
    };
    const restoreTracking = function restoreTracking2(saved) {
      visitedNodes = saved.visitedNodes;
      returnCounts = saved.returnCounts;
    };
    const walkTree = function walkTree2(root, visit) {
      let intoShadow = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : false;
      const stack = [root];
      while (stack.length > 0) {
        const node = stack.pop();
        if (visit(node) === false) continue;
        if (intoShadow && readNodeType(node) === NODE_TYPE.element) {
          const shadowRoot = getShadowRoot(node);
          if (isDocumentFragment(shadowRoot)) stack.push(shadowRoot);
        }
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push(childNodes[i]);
      }
    };
    const stripAttributes = function stripAttributes2(element, keepAllowed) {
      const attributes = getAttributes(element);
      if (!attributes) return;
      for (let i = attributes.length - 1; i >= 0; --i) {
        const attribute = attributes[i];
        const name = attribute && attribute.name;
        if (typeof name === "string" && !(keepAllowed && isAllowedAttribute(name))) stripAttributeNode(element, attribute, name);
      }
    };
    const neutralizeSubtree = function neutralizeSubtree2(root) {
      walkTree(root, (node) => {
        if (readNodeType(node) === NODE_TYPE.element) stripAttributes(node, true);
      });
    };
    const neutralizeRoot = function neutralizeRoot2(root) {
      neutralizeSubtree(root);
      const childNodes = getChildNodes(root);
      if (childNodes) arrayForEach(arraySlice(childNodes), (child) => {
        try {
          removeChild(root, child);
        } catch (_) {
        }
      });
      if (readNodeType(root) === NODE_TYPE.element) stripAttributes(root, false);
    };
    const collectLiveNodes = function collectLiveNodes2(root) {
      const nodes = [];
      walkTree(root, (node) => {
        nodes.push(node);
      }, true);
      return nodes;
    };
    const observeMirrorTargets = function observeMirrorTargets2(before) {
      let observer = null;
      if (!MutationObserver) return observer;
      arrayForEach(before, (node) => {
        if (readNodeType(node) === NODE_TYPE.element && transformCase(readNodeName(node)) === "selectedcontent") {
          observer = observer || new MutationObserver(() => void 0);
          observer.observe(node, { childList: true });
        }
      });
      return observer;
    };
    const neutralizeMirrorCopies = function neutralizeMirrorCopies2(observer) {
      arrayForEach(observer.takeRecords(), (record) => {
        arrayForEach(record.addedNodes, neutralizeSubtree);
        arrayForEach(record.removedNodes, neutralizeSubtree);
      });
      observer.disconnect();
    };
    const neutralizeEscapedElements = function neutralizeEscapedElements2(root, before) {
      const reachable = setCreate();
      arrayForEach(collectLiveNodes(root), (node) => {
        if (readNodeType(node) === NODE_TYPE.element) setAdd(reachable, node);
      });
      arrayForEach(before, (node) => {
        if (readNodeType(node) === NODE_TYPE.element && !setHas(reachable, node)) stripAttributes(node, true);
      });
    };
    const neutralizeDiscarded = function neutralizeDiscarded2(root, before) {
      let rootRemoved = false;
      arrayForEach(getRemoved(), (entry) => {
        if (entry.element) {
          rootRemoved = rootRemoved || entry.element === root;
          neutralizeSubtree(entry.element);
        }
      });
      neutralizeEscapedElements(root, before);
      return rootRemoved;
    };
    const failClosed = function failClosed2(root, before) {
      neutralizeRoot(root);
      neutralizeDiscarded(root, before);
    };
    const MAX_UNVISITED_ROUNDS = 8;
    const TREE_KEPT_CHANGING = "the tree kept changing during in-place sanitization; refusing to return it";
    const markVisited = function markVisited2(node) {
      if (!visitedNodes) return;
      setAdd(visitedNodes, node);
      const returns = mapGet(returnCounts, node);
      if (returns === void 0) return;
      if (returns >= MAX_UNVISITED_ROUNDS) throw typeErrorCreate(TREE_KEPT_CHANGING);
      mapSet(returnCounts, node, returns + 1);
    };
    const unmarkVisited = function unmarkVisited2(node) {
      if (!visitedNodes) return;
      setDelete(visitedNodes, node);
      if (mapGet(returnCounts, node) === void 0) mapSet(returnCounts, node, 0);
    };
    const sanitizeUnvisitedIn = function sanitizeUnvisitedIn2(container, inShadow, root, original) {
      const iterator = createNodeIterator(container);
      let node;
      while (node = iterator.nextNode()) {
        if (!setHas(original, node) || setHas(visitedNodes, node)) continue;
        if (inShadow) runShadowNodeHooks(node);
        sanitizeNode(node, root);
      }
    };
    return {
      saveTracking,
      startTracking,
      restoreTracking,
      markVisited,
      unmarkVisited,
      neutralizeSubtree,
      neutralizePatchLinkage: function neutralizePatchLinkage(root) {
        if (!isSafeForXml()) return;
        walkTree(root, (node) => {
          const nodeType = readNodeType(node);
          if (nodeType === NODE_TYPE.processingInstruction || nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, node.data)) {
            const parentNode = node === root ? null : getParentNode(node);
            if (parentNode) {
              arrayPush(getRemoved(), { element: node });
              removeChild(parentNode, node);
            }
            return false;
          }
          if (nodeType === NODE_TYPE.element) {
            const element = node;
            const lcTag = transformCase(readNodeName(node));
            try {
              if (element.hasAttribute && element.hasAttribute("patchsrc")) element.removeAttribute("patchsrc");
              if (element.hasAttribute && element.hasAttribute("for") && isPatchLinkageAttribute("for", lcTag)) element.removeAttribute("for");
            } catch (_) {
            }
          }
          return true;
        });
      },
      collectLiveNodes,
      observeMirrorTargets,
      neutralizeMirrorCopies,
      sanitizeUnvisitedNodes: function sanitizeUnvisitedNodes(root, before) {
        const visited = visitedNodes;
        let original = null;
        const getOriginal = () => {
          if (!original) {
            original = setCreate();
            arrayForEach(before, (beforeNode) => {
              setAdd(original, beforeNode);
            });
          }
          return original;
        };
        for (let round = 0; ; round++) {
          const live = collectLiveNodes(root);
          const containers = [root];
          let pending = false;
          arrayForEach(live, (node) => {
            if (readNodeType(node) === NODE_TYPE.documentFragment) arrayPush(containers, node);
            else if (!pending && !setHas(visited, node)) pending = setHas(getOriginal(), node);
          });
          if (!pending) return;
          if (round >= MAX_UNVISITED_ROUNDS) throw typeErrorCreate(TREE_KEPT_CHANGING);
          arrayForEach(containers, (container, index) => {
            sanitizeUnvisitedIn(container, index > 0, root, getOriginal());
          });
        }
      },
      neutralizeDiscarded,
      failClosed
    };
  }
  const LITERAL_TEXT_ELEMENTS = freeze(addToSet({}, [
    "style",
    "script",
    "xmp",
    "iframe",
    "noembed",
    "noframes",
    "plaintext",
    "noscript"
  ]));
  const ESCAPABLE_TEXT_ELEMENTS = freeze(addToSet({}, ["textarea", "title"]));
  const VOID_ELEMENTS = freeze(addToSet({}, [
    "area",
    "base",
    "basefont",
    "bgsound",
    "br",
    "col",
    "embed",
    "frame",
    "hr",
    "img",
    "input",
    "keygen",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr"
  ]));
  const getGlobal = function getGlobal2() {
    return typeof window === "undefined" ? null : window;
  };
  const _createTrustedTypesPolicy = function _createTrustedTypesPolicy2(trustedTypes, purifyHostElement) {
    if (typeof trustedTypes !== "object" || typeof trustedTypes.createPolicy !== "function") return null;
    let suffix = null;
    const ATTR_NAME = "data-tt-policy-suffix";
    if (purifyHostElement && purifyHostElement.hasAttribute(ATTR_NAME)) suffix = purifyHostElement.getAttribute(ATTR_NAME);
    const policyName = "dompurify" + (suffix ? "#" + suffix : "");
    try {
      return trustedTypes.createPolicy(policyName, {
        createHTML(html2) {
          return html2;
        },
        createScriptURL(scriptUrl) {
          return scriptUrl;
        }
      });
    } catch (_) {
      console.warn("TrustedTypes policy " + policyName + " could not be created.");
      return null;
    }
  };
  const _createHooksMap = function _createHooksMap2() {
    return {
      afterSanitizeAttributes: [],
      afterSanitizeElements: [],
      afterSanitizeShadowDOM: [],
      beforeSanitizeAttributes: [],
      beforeSanitizeElements: [],
      beforeSanitizeShadowDOM: [],
      uponSanitizeAttribute: [],
      uponSanitizeElement: [],
      uponSanitizeShadowNode: []
    };
  };
  const _resolveSetOption = function _resolveSetOption2(cfg, key, fallback, options) {
    return objectHasOwnProperty(cfg, key) && arrayIsArray(cfg[key]) ? addToSet(options.base ? cloneSet(options.base) : {}, cfg[key], options.transform) : fallback;
  };
  const _resolveObjectOption = function _resolveObjectOption2(cfg, key, fallback) {
    const value = objectHasOwnProperty(cfg, key) ? cfg[key] : void 0;
    return value && typeof value === "object" ? clone(value) : fallback;
  };
  function createDOMPurify() {
    let window2 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : getGlobal();
    const DOMPurify = (root) => createDOMPurify(root);
    DOMPurify.version = "3.5.2";
    DOMPurify.removed = [];
    if (!window2 || !window2.document || window2.document.nodeType !== NODE_TYPE.document || !window2.Element) {
      DOMPurify.isSupported = false;
      return DOMPurify;
    }
    let document = window2.document;
    const originalDocument = document;
    const HTMLTemplateElement = window2.HTMLTemplateElement, Node = window2.Node, Element = window2.Element, NodeFilter = window2.NodeFilter, DOMParser = window2.DOMParser, MutationObserver = window2.MutationObserver, trustedTypes = window2.trustedTypes;
    const ElementPrototype = Element.prototype;
    const removeChild = lookupGetter(ElementPrototype, "removeChild");
    const removeAttributeNode = lookupGetter(ElementPrototype, "removeAttributeNode");
    const getNextSibling = lookupGetter(ElementPrototype, "nextSibling");
    const closest = lookupGetter(ElementPrototype, "closest");
    const getChildNodes = lookupGetter(ElementPrototype, "childNodes");
    const getParentNode = lookupGetter(ElementPrototype, "parentNode");
    const getShadowRoot = lookupGetter(ElementPrototype, "shadowRoot");
    const getAttributes = lookupGetter(ElementPrototype, "attributes");
    const getNodeType = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeType") : null;
    const getNodeName = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeName") : null;
    const getOwnerDocument = Node && Node.prototype ? lookupGetter(Node.prototype, "ownerDocument") : null;
    const _readNodeType = function _readNodeType2(node) {
      return getNodeType ? getNodeType(node) : node.nodeType;
    };
    const _readNodeName = function _readNodeName2(node) {
      return getNodeName ? getNodeName(node) : node.nodeName;
    };
    const hostScript = originalDocument.currentScript;
    const currentScript = hostScript && getNodeName && stringToLowerCase(getNodeName(hostScript)) === "script" ? hostScript : null;
    const getNamespaceURI = lookupAccessor(ElementPrototype, "namespaceURI");
    const _readNamespaceURI = function _readNamespaceURI2(element) {
      return getNamespaceURI ? getNamespaceURI(element) : element.namespaceURI;
    };
    const _readAttributes = function _readAttributes2(node) {
      return _readNodeType(node) === NODE_TYPE.element ? getAttributes(node) : null;
    };
    if (typeof HTMLTemplateElement === "function") {
      const template = document.createElement("template");
      if (template.content && template.content.ownerDocument) document = template.content.ownerDocument;
    }
    let trustedTypesPolicy;
    let emptyHTML = "";
    let defaultTrustedTypesPolicy;
    let defaultTrustedTypesPolicyResolved = false;
    let IN_TRUSTED_TYPES_POLICY = 0;
    const _assertNotInTrustedTypesPolicy = function _assertNotInTrustedTypesPolicy2() {
      if (IN_TRUSTED_TYPES_POLICY > 0) throw typeErrorCreate('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.');
    };
    const _callTrustedTypesPolicy = function _callTrustedTypesPolicy2(method, value) {
      _assertNotInTrustedTypesPolicy();
      IN_TRUSTED_TYPES_POLICY++;
      try {
        return trustedTypesPolicy[method](value);
      } finally {
        IN_TRUSTED_TYPES_POLICY--;
      }
    };
    const _createTrustedHTML = function _createTrustedHTML2(html2) {
      return _callTrustedTypesPolicy("createHTML", html2);
    };
    const _createTrustedScriptURL = function _createTrustedScriptURL2(scriptUrl) {
      return _callTrustedTypesPolicy("createScriptURL", scriptUrl);
    };
    const _signOutput = function _signOutput2(html2) {
      return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(html2) : html2;
    };
    const _getDefaultTrustedTypesPolicy = function _getDefaultTrustedTypesPolicy2() {
      if (!defaultTrustedTypesPolicyResolved) {
        defaultTrustedTypesPolicy = _createTrustedTypesPolicy(trustedTypes, currentScript);
        defaultTrustedTypesPolicyResolved = true;
      }
      return defaultTrustedTypesPolicy;
    };
    const _document = document, implementation = _document.implementation, createNodeIterator = _document.createNodeIterator, createDocumentFragment = _document.createDocumentFragment, getElementsByTagName = _document.getElementsByTagName;
    const importNode = originalDocument.importNode;
    let hooks = _createHooksMap();
    DOMPurify.isSupported = Boolean(implementation) && typeof implementation.createDocument === "function";
    const MUSTACHE_EXPR$1 = MUSTACHE_EXPR, ERB_EXPR$1 = ERB_EXPR, TMPLIT_EXPR$1 = TMPLIT_EXPR, DATA_ATTR$1 = DATA_ATTR, ARIA_ATTR$1 = ARIA_ATTR, IS_SCRIPT_OR_DATA$1 = IS_SCRIPT_OR_DATA, ATTR_WHITESPACE$1 = ATTR_WHITESPACE, CUSTOM_ELEMENT$1 = CUSTOM_ELEMENT;
    let IS_ALLOWED_URI$1 = IS_ALLOWED_URI;
    let ALLOWED_TAGS = null;
    const DEFAULT_ALLOWED_TAGS = addToSet({}, [
      ...html$1,
      ...svg$1,
      ...svgFilters,
      ...mathMl$1,
      ...text
    ]);
    let ALLOWED_ATTR = null;
    const DEFAULT_ALLOWED_ATTR = addToSet({}, [
      ...html,
      ...svg,
      ...mathMl,
      ...xml
    ]);
    let CUSTOM_ELEMENT_HANDLING = null;
    let FORBID_TAGS = null;
    let FORBID_ATTR = null;
    let extraTagCheck = null;
    let extraAttrCheck = null;
    let ALLOW_ARIA_ATTR = true;
    let ALLOW_DATA_ATTR = true;
    let ALLOW_UNKNOWN_PROTOCOLS = false;
    let ALLOW_SELF_CLOSE_IN_ATTR = true;
    let SAFE_FOR_TEMPLATES = false;
    let SAFE_FOR_XML = true;
    let WHOLE_DOCUMENT = false;
    let SET_CONFIG = false;
    let SET_CONFIG_ALLOWED_TAGS = null;
    let SET_CONFIG_ALLOWED_ATTR = null;
    let FORCE_BODY = false;
    let RETURN_DOM = false;
    let RETURN_DOM_FRAGMENT = false;
    let RETURN_TRUSTED_TYPE = false;
    let SANITIZE_DOM = true;
    let SANITIZE_NAMED_PROPS = false;
    const SANITIZE_NAMED_PROPS_PREFIX = "user-content-";
    let KEEP_CONTENT = true;
    let IN_PLACE = false;
    let SANITIZED_SHADOW_ROOTS = null;
    let USE_PROFILES = false;
    let FORBID_CONTENTS = null;
    const DEFAULT_FORBID_CONTENTS = addToSet({}, [
      "annotation-xml",
      "audio",
      "colgroup",
      "desc",
      "foreignobject",
      "head",
      "iframe",
      "math",
      "mi",
      "mn",
      "mo",
      "ms",
      "mtext",
      "noembed",
      "noframes",
      "noscript",
      "plaintext",
      "script",
      "selectedcontent",
      "style",
      "svg",
      "template",
      "thead",
      "title",
      "video",
      "xmp"
    ]);
    let DATA_URI_TAGS = null;
    const DEFAULT_DATA_URI_TAGS = addToSet({}, [
      "audio",
      "video",
      "img",
      "source",
      "image",
      "track"
    ]);
    let URI_SAFE_ATTRIBUTES = null;
    const DEFAULT_URI_SAFE_ATTRIBUTES = addToSet({}, [
      "alt",
      "class",
      "for",
      "id",
      "label",
      "name",
      "pattern",
      "placeholder",
      "role",
      "summary",
      "title",
      "value",
      "style",
      "xmlns"
    ]);
    const MATHML_NAMESPACE = "http://www.w3.org/1998/Math/MathML";
    const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
    const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
    let NAMESPACE = HTML_NAMESPACE;
    let ALLOWED_NAMESPACES = null;
    const DEFAULT_ALLOWED_NAMESPACES = addToSet({}, [
      MATHML_NAMESPACE,
      SVG_NAMESPACE,
      HTML_NAMESPACE
    ], stringToString);
    const DEFAULT_MATHML_TEXT_INTEGRATION_POINTS = freeze(addToSet({}, [
      "mi",
      "mo",
      "mn",
      "ms",
      "mtext"
    ]));
    let MATHML_TEXT_INTEGRATION_POINTS = null;
    const DEFAULT_HTML_INTEGRATION_POINTS = freeze(addToSet({}, ["annotation-xml"]));
    let HTML_INTEGRATION_POINTS = null;
    const DEFAULT_CUSTOM_ELEMENT_HANDLING = freeze(create(null));
    const COMMON_SVG_AND_HTML_ELEMENTS = addToSet({}, [
      "title",
      "style",
      "font",
      "a",
      "script"
    ]);
    let PARSER_MEDIA_TYPE = null;
    const SUPPORTED_PARSER_MEDIA_TYPES = ["application/xhtml+xml", "text/html"];
    const DEFAULT_PARSER_MEDIA_TYPE = "text/html";
    let transformCaseFunc = null;
    let CONFIG = null;
    let ACTIVE_CONFIG = null;
    const formElement = document.createElement("form");
    const isRegexOrFunction = function isRegexOrFunction2(testValue) {
      return testValue instanceof RegExp || testValue instanceof Function;
    };
    const _parseConfig = function _parseConfig2() {
      let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      if (!cfg || typeof cfg !== "object") cfg = {};
      cfg = clone(cfg);
      PARSER_MEDIA_TYPE = SUPPORTED_PARSER_MEDIA_TYPES.indexOf(cfg.PARSER_MEDIA_TYPE) === -1 ? DEFAULT_PARSER_MEDIA_TYPE : cfg.PARSER_MEDIA_TYPE;
      transformCaseFunc = PARSER_MEDIA_TYPE === "application/xhtml+xml" ? stringToString : stringToLowerCase;
      ALLOWED_TAGS = _resolveSetOption(cfg, "ALLOWED_TAGS", DEFAULT_ALLOWED_TAGS, { transform: transformCaseFunc });
      ALLOWED_ATTR = _resolveSetOption(cfg, "ALLOWED_ATTR", DEFAULT_ALLOWED_ATTR, { transform: transformCaseFunc });
      ALLOWED_NAMESPACES = _resolveSetOption(cfg, "ALLOWED_NAMESPACES", DEFAULT_ALLOWED_NAMESPACES, { transform: stringToString });
      URI_SAFE_ATTRIBUTES = _resolveSetOption(cfg, "ADD_URI_SAFE_ATTR", DEFAULT_URI_SAFE_ATTRIBUTES, {
        transform: transformCaseFunc,
        base: DEFAULT_URI_SAFE_ATTRIBUTES
      });
      DATA_URI_TAGS = _resolveSetOption(cfg, "ADD_DATA_URI_TAGS", DEFAULT_DATA_URI_TAGS, {
        transform: transformCaseFunc,
        base: DEFAULT_DATA_URI_TAGS
      });
      FORBID_CONTENTS = _resolveSetOption(cfg, "FORBID_CONTENTS", DEFAULT_FORBID_CONTENTS, { transform: transformCaseFunc });
      FORBID_TAGS = _resolveSetOption(cfg, "FORBID_TAGS", create(null), { transform: transformCaseFunc });
      FORBID_ATTR = _resolveSetOption(cfg, "FORBID_ATTR", create(null), { transform: transformCaseFunc });
      USE_PROFILES = objectHasOwnProperty(cfg, "USE_PROFILES") ? cfg.USE_PROFILES && typeof cfg.USE_PROFILES === "object" ? clone(cfg.USE_PROFILES) : cfg.USE_PROFILES : false;
      ALLOW_ARIA_ATTR = cfg.ALLOW_ARIA_ATTR !== false;
      ALLOW_DATA_ATTR = cfg.ALLOW_DATA_ATTR !== false;
      ALLOW_UNKNOWN_PROTOCOLS = cfg.ALLOW_UNKNOWN_PROTOCOLS || false;
      ALLOW_SELF_CLOSE_IN_ATTR = cfg.ALLOW_SELF_CLOSE_IN_ATTR !== false;
      SAFE_FOR_TEMPLATES = cfg.SAFE_FOR_TEMPLATES || false;
      SAFE_FOR_XML = cfg.SAFE_FOR_XML !== false;
      WHOLE_DOCUMENT = cfg.WHOLE_DOCUMENT || false;
      RETURN_DOM = cfg.RETURN_DOM || false;
      RETURN_DOM_FRAGMENT = cfg.RETURN_DOM_FRAGMENT || false;
      RETURN_TRUSTED_TYPE = cfg.RETURN_TRUSTED_TYPE || false;
      FORCE_BODY = cfg.FORCE_BODY || false;
      SANITIZE_DOM = cfg.SANITIZE_DOM !== false;
      SANITIZE_NAMED_PROPS = cfg.SANITIZE_NAMED_PROPS || false;
      KEEP_CONTENT = cfg.KEEP_CONTENT !== false;
      IN_PLACE = cfg.IN_PLACE || false;
      IS_ALLOWED_URI$1 = isRegex(cfg.ALLOWED_URI_REGEXP) ? cfg.ALLOWED_URI_REGEXP : IS_ALLOWED_URI;
      NAMESPACE = typeof cfg.NAMESPACE === "string" ? cfg.NAMESPACE : HTML_NAMESPACE;
      MATHML_TEXT_INTEGRATION_POINTS = _resolveObjectOption(cfg, "MATHML_TEXT_INTEGRATION_POINTS", DEFAULT_MATHML_TEXT_INTEGRATION_POINTS);
      HTML_INTEGRATION_POINTS = _resolveObjectOption(cfg, "HTML_INTEGRATION_POINTS", DEFAULT_HTML_INTEGRATION_POINTS);
      const customElementHandling = _resolveObjectOption(cfg, "CUSTOM_ELEMENT_HANDLING", DEFAULT_CUSTOM_ELEMENT_HANDLING);
      CUSTOM_ELEMENT_HANDLING = create(null);
      if (objectHasOwnProperty(customElementHandling, "tagNameCheck") && isRegexOrFunction(customElementHandling.tagNameCheck)) CUSTOM_ELEMENT_HANDLING.tagNameCheck = customElementHandling.tagNameCheck;
      if (objectHasOwnProperty(customElementHandling, "attributeNameCheck") && isRegexOrFunction(customElementHandling.attributeNameCheck)) CUSTOM_ELEMENT_HANDLING.attributeNameCheck = customElementHandling.attributeNameCheck;
      if (objectHasOwnProperty(customElementHandling, "allowCustomizedBuiltInElements") && typeof customElementHandling.allowCustomizedBuiltInElements === "boolean") CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = customElementHandling.allowCustomizedBuiltInElements;
      seal(CUSTOM_ELEMENT_HANDLING);
      if (SAFE_FOR_TEMPLATES) ALLOW_DATA_ATTR = false;
      if (RETURN_DOM_FRAGMENT) RETURN_DOM = true;
      if (USE_PROFILES) {
        if ((objectHasOwnProperty(cfg, "ALLOWED_TAGS") || objectHasOwnProperty(cfg, "ALLOWED_ATTR")) && typeof console !== "undefined" && typeof console.warn === "function") console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together.");
        ALLOWED_TAGS = addToSet({}, text);
        ALLOWED_ATTR = create(null);
        if (USE_PROFILES.html === true) {
          addToSet(ALLOWED_TAGS, html$1);
          addToSet(ALLOWED_ATTR, html);
        }
        if (USE_PROFILES.svg === true) {
          addToSet(ALLOWED_TAGS, svg$1);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.svgFilters === true) {
          addToSet(ALLOWED_TAGS, svgFilters);
          addToSet(ALLOWED_ATTR, svg);
          addToSet(ALLOWED_ATTR, xml);
        }
        if (USE_PROFILES.mathMl === true) {
          addToSet(ALLOWED_TAGS, mathMl$1);
          addToSet(ALLOWED_ATTR, mathMl);
          addToSet(ALLOWED_ATTR, xml);
        }
      }
      extraTagCheck = null;
      extraAttrCheck = null;
      if (objectHasOwnProperty(cfg, "ADD_TAGS")) {
        if (typeof cfg.ADD_TAGS === "function") extraTagCheck = cfg.ADD_TAGS;
        else if (arrayIsArray(cfg.ADD_TAGS)) {
          if (ALLOWED_TAGS === DEFAULT_ALLOWED_TAGS) ALLOWED_TAGS = cloneSet(ALLOWED_TAGS);
          addToSet(ALLOWED_TAGS, cfg.ADD_TAGS, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg, "ADD_ATTR")) {
        if (typeof cfg.ADD_ATTR === "function") extraAttrCheck = cfg.ADD_ATTR;
        else if (arrayIsArray(cfg.ADD_ATTR)) {
          if (ALLOWED_ATTR === DEFAULT_ALLOWED_ATTR) ALLOWED_ATTR = cloneSet(ALLOWED_ATTR);
          addToSet(ALLOWED_ATTR, cfg.ADD_ATTR, transformCaseFunc);
        }
      }
      if (objectHasOwnProperty(cfg, "ADD_FORBID_CONTENTS") && arrayIsArray(cfg.ADD_FORBID_CONTENTS)) {
        if (FORBID_CONTENTS === DEFAULT_FORBID_CONTENTS) FORBID_CONTENTS = cloneSet(FORBID_CONTENTS);
        addToSet(FORBID_CONTENTS, cfg.ADD_FORBID_CONTENTS, transformCaseFunc);
      }
      if (KEEP_CONTENT) ALLOWED_TAGS["#text"] = true;
      if (WHOLE_DOCUMENT) addToSet(ALLOWED_TAGS, [
        "html",
        "head",
        "body"
      ]);
      if (ALLOWED_TAGS.table) {
        ALLOWED_TAGS.tbody = true;
        delete FORBID_TAGS.tbody;
      }
      if (cfg.TRUSTED_TYPES_POLICY) {
        if (typeof cfg.TRUSTED_TYPES_POLICY.createHTML !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');
        if (typeof cfg.TRUSTED_TYPES_POLICY.createScriptURL !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');
        const previousTrustedTypesPolicy = trustedTypesPolicy;
        trustedTypesPolicy = cfg.TRUSTED_TYPES_POLICY;
        try {
          emptyHTML = _createTrustedHTML("");
        } catch (error) {
          trustedTypesPolicy = previousTrustedTypesPolicy;
          throw error;
        }
      } else if (cfg.TRUSTED_TYPES_POLICY === null) {
        trustedTypesPolicy = void 0;
        emptyHTML = "";
      } else {
        if (trustedTypesPolicy === void 0) trustedTypesPolicy = _getDefaultTrustedTypesPolicy();
        if (trustedTypesPolicy && typeof emptyHTML === "string") emptyHTML = _createTrustedHTML("");
      }
      CONFIG = freeze(cfg);
    };
    const ALL_SVG_TAGS = addToSet({}, [
      ...svg$1,
      ...svgFilters,
      ...svgDisallowed
    ]);
    const ALL_MATHML_TAGS = addToSet({}, [...mathMl$1, ...mathMlDisallowed]);
    const _checkSvgNamespace = function _checkSvgNamespace2(tagName, parentNamespace, parentTagName) {
      if (parentNamespace === HTML_NAMESPACE) return tagName === "svg";
      if (parentNamespace === MATHML_NAMESPACE) return tagName === "svg" && (parentTagName === "annotation-xml" || MATHML_TEXT_INTEGRATION_POINTS[parentTagName]);
      return Boolean(ALL_SVG_TAGS[tagName]);
    };
    const _checkMathMlNamespace = function _checkMathMlNamespace2(tagName, parentNamespace, parentTagName) {
      if (parentNamespace === HTML_NAMESPACE) return tagName === "math";
      if (parentNamespace === SVG_NAMESPACE) return tagName === "math" && HTML_INTEGRATION_POINTS[parentTagName];
      return Boolean(ALL_MATHML_TAGS[tagName]);
    };
    const _checkHtmlNamespace = function _checkHtmlNamespace2(tagName, parentNamespace, parentTagName) {
      if (parentNamespace === SVG_NAMESPACE && !HTML_INTEGRATION_POINTS[parentTagName]) return false;
      if (parentNamespace === MATHML_NAMESPACE && !MATHML_TEXT_INTEGRATION_POINTS[parentTagName]) return false;
      return !ALL_MATHML_TAGS[tagName] && (COMMON_SVG_AND_HTML_ELEMENTS[tagName] || !ALL_SVG_TAGS[tagName]);
    };
    const _checkValidNamespace = function _checkValidNamespace2(element) {
      const elementNamespace = _readNamespaceURI(element);
      const tagName = stringToLowerCase(_readNodeName(element));
      const parentNode = getParentNode(element);
      let parentNamespace = NAMESPACE;
      let parentTagName = "template";
      if (parentNode && _readNodeType(parentNode) === NODE_TYPE.element) {
        parentNamespace = _readNamespaceURI(parentNode);
        parentTagName = stringToLowerCase(_readNodeName(parentNode));
      }
      if (!ALLOWED_NAMESPACES[elementNamespace]) return false;
      if (elementNamespace === SVG_NAMESPACE) return _checkSvgNamespace(tagName, parentNamespace, parentTagName);
      if (elementNamespace === MATHML_NAMESPACE) return _checkMathMlNamespace(tagName, parentNamespace, parentTagName);
      if (elementNamespace === HTML_NAMESPACE) return _checkHtmlNamespace(tagName, parentNamespace, parentTagName);
      return PARSER_MEDIA_TYPE === "application/xhtml+xml";
    };
    const _forceRemove = function _forceRemove2(node) {
      arrayPush(DOMPurify.removed, { element: node });
      inPlaceTree.unmarkVisited(node);
      const parentNode = node ? getParentNode(node) : null;
      if (!parentNode) throw typeErrorCreate("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
      removeChild(parentNode, node);
    };
    const _stripAttributeNode = function _stripAttributeNode2(element, attribute, name) {
      try {
        removeAttributeNode(element, attribute);
      } catch (_) {
        try {
          element.removeAttribute(name);
        } catch (_2) {
        }
      }
    };
    const _removeAttribute = function _removeAttribute2(name, element, attr) {
      if (!attr) try {
        attr = element.getAttributeNode(name);
      } catch (_) {
        attr = null;
      }
      arrayPush(DOMPurify.removed, {
        attribute: attr || null,
        from: element
      });
      if (attr) _stripAttributeNode(element, attr, name);
      else try {
        element.removeAttribute(name);
      } catch (_) {
      }
      if (name === "is") {
        if (RETURN_DOM || RETURN_DOM_FRAGMENT) try {
          _forceRemove(element);
        } catch (_) {
        }
        else try {
          element.setAttribute(name, "");
        } catch (_) {
        }
      }
    };
    const _isPatchLinkageAttribute = function _isPatchLinkageAttribute2(lcName, lcTag) {
      if (!SAFE_FOR_XML) return false;
      if (lcName === "patchsrc") return true;
      return lcName === "for" && lcTag !== "label" && lcTag !== "output";
    };
    const inPlaceTree = createInPlaceSanitizer({
      getAttributes,
      getChildNodes,
      getParentNode,
      getShadowRoot,
      removeChild,
      MutationObserver,
      readNodeType: _readNodeType,
      readNodeName: _readNodeName,
      isDocumentFragment: (value) => _isDocumentFragment(value),
      stripAttributeNode: _stripAttributeNode,
      isPatchLinkageAttribute: _isPatchLinkageAttribute,
      transformCase: (name) => transformCaseFunc(name),
      isAllowedAttribute: (name) => Boolean(ALLOWED_ATTR[transformCaseFunc(name)]),
      isSafeForXml: () => SAFE_FOR_XML,
      getRemoved: () => DOMPurify.removed,
      createNodeIterator: (root) => _createNodeIterator(root),
      sanitizeNode(node, root) {
        _sanitizeNode(node, root);
      },
      runShadowNodeHooks(node) {
        _executeHooks(hooks.uponSanitizeShadowNode, node, null);
      }
    });
    const _removeForceBodyMarker = function _removeForceBodyMarker2(body) {
      const marker = getChildNodes(body)[0];
      if (marker && stringToLowerCase(_readNodeName(marker)) === "remove") _forceRemove(marker);
    };
    const _initDocument = function _initDocument2(dirty) {
      let doc = null;
      let leadingWhitespace = null;
      if (FORCE_BODY) dirty = "<remove></remove>" + dirty;
      else {
        const matches = stringMatch(dirty, LEADING_WHITESPACE);
        leadingWhitespace = matches && matches[0];
      }
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && NAMESPACE === HTML_NAMESPACE) dirty = '<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>' + dirty + "</body></html>";
      const dirtyPayload = trustedTypesPolicy ? _createTrustedHTML(dirty) : dirty;
      if (NAMESPACE === HTML_NAMESPACE) try {
        doc = new DOMParser().parseFromString(dirtyPayload, PARSER_MEDIA_TYPE);
      } catch (_) {
      }
      if (!doc || !doc.documentElement) {
        doc = implementation.createDocument(NAMESPACE, "template", null);
        try {
          doc.documentElement.innerHTML = dirtyPayload;
        } catch (_) {
        }
      }
      const body = doc.body || doc.documentElement;
      if (FORCE_BODY) _removeForceBodyMarker(body);
      if (dirty && leadingWhitespace) body.insertBefore(document.createTextNode(leadingWhitespace), body.childNodes[0] || null);
      if (NAMESPACE === HTML_NAMESPACE) return getElementsByTagName.call(doc, WHOLE_DOCUMENT ? "html" : "body")[0];
      return WHOLE_DOCUMENT ? doc.documentElement : body;
    };
    const _createNodeIterator = function _createNodeIterator2(root) {
      let characterDataOnly = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : false;
      const doc = getOwnerDocument ? getOwnerDocument(root) : root.ownerDocument;
      return createNodeIterator.call(doc || root, root, (characterDataOnly ? 0 : NodeFilter.SHOW_ELEMENT) | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT | NodeFilter.SHOW_PROCESSING_INSTRUCTION | NodeFilter.SHOW_CDATA_SECTION, null);
    };
    const _stripTemplateExpressions = function _stripTemplateExpressions2(value) {
      value = stringReplace(value, MUSTACHE_EXPR$1, " ");
      value = stringReplace(value, ERB_EXPR$1, " ");
      value = stringReplace(value, TMPLIT_EXPR$1, " ");
      return value;
    };
    const _scrubTemplateExpressions2 = function _scrubTemplateExpressions(node) {
      var _node$querySelectorAl;
      _scrubOwnCharacterData(node);
      const templates = (_node$querySelectorAl = node.querySelectorAll) === null || _node$querySelectorAl === void 0 ? void 0 : _node$querySelectorAl.call(node, "template");
      if (templates) arrayForEach(templates, (tmpl) => {
        if (_isDocumentFragment(tmpl.content)) _scrubTemplateExpressions2(tmpl.content);
      });
    };
    const TABLE_STRUCTURE = "table,tbody,thead,tfoot,tr,colgroup";
    const TABLE_REORDERING_PARTS = "caption caption,caption col,caption colgroup,caption tbody,caption td,caption tfoot,caption th,caption thead,caption tr,td caption,td col,td colgroup,td tbody,td td,td tfoot,td th,td thead,td tr,th caption,th col,th colgroup,th tbody,th td,th tfoot,th th,th thead,th tr";
    const TABLE_CONTENT = addToSet({}, [
      "caption",
      "colgroup",
      "col",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "td",
      "th",
      "style",
      "script",
      "template"
    ]);
    const _fosterTableContent = function _fosterTableContent2(root) {
      var _root$querySelectorAl;
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml") return;
      const structures = (_root$querySelectorAl = root.querySelectorAll) === null || _root$querySelectorAl === void 0 ? void 0 : _root$querySelectorAl.call(root, TABLE_STRUCTURE);
      if (!structures || structures.length === 0) return;
      arrayForEach(structures, (structure) => {
        arrayForEach(arraySlice(getChildNodes(structure)), (child) => {
          const nodeType = _readNodeType(child);
          if (!(nodeType === NODE_TYPE.text ? regExpTest(NON_WHITESPACE, child.data) : nodeType === NODE_TYPE.element && !TABLE_CONTENT[stringToLowerCase(_readNodeName(child))])) return;
          let table = structure;
          while (table && stringToLowerCase(_readNodeName(table)) !== "table") table = table === root ? null : getParentNode(table);
          const tableParent = table && table !== root ? getParentNode(table) : null;
          if (tableParent) try {
            tableParent.insertBefore(child, table);
          } catch (_) {
          }
        });
      });
    };
    const _tablePartReorders = function _tablePartReorders2(root) {
      var _root$querySelectorAl2;
      if (PARSER_MEDIA_TYPE === "application/xhtml+xml") return false;
      const parts = (_root$querySelectorAl2 = root.querySelectorAll) === null || _root$querySelectorAl2 === void 0 ? void 0 : _root$querySelectorAl2.call(root, TABLE_REORDERING_PARTS);
      if (!parts || parts.length === 0) return false;
      let reorders = false;
      arrayForEach(parts, (part) => {
        if (reorders) return;
        const parent = getParentNode(part);
        const nearest = parent && _readNodeType(parent) === NODE_TYPE.element ? closest(parent, "table,caption,td,th") : null;
        if (nearest && stringToLowerCase(_readNodeName(nearest)) !== "table") reorders = true;
      });
      return reorders;
    };
    const MARKER_TAIL_CHARS = "{}%$<";
    const MARKER_HEAD_CHARS = "{}%>";
    const _mayFormMarker = function _mayFormMarker2(trailing, leading) {
      return stringIndexOf(trailing, "{") !== -1 && stringIndexOf(leading, "{") !== -1 || stringIndexOf(trailing, "}") !== -1 && stringIndexOf(leading, "}") !== -1 || stringIndexOf(trailing, "$") !== -1 && stringIndexOf(leading, "{") !== -1 || stringIndexOf(trailing, "<") !== -1 && stringIndexOf(leading, "%") !== -1 || stringIndexOf(trailing, "%") !== -1 && stringIndexOf(leading, ">") !== -1;
    };
    const _scrubOwnCharacterData = function _scrubOwnCharacterData2(node) {
      _fosterTableContent(node);
      node.normalize();
      const walker = _createNodeIterator(node, true);
      let previousText = null;
      const trailingHalfNodes = [];
      let trailingChars = "";
      let leadingChars = "";
      let currentNode = walker.nextNode();
      while (currentNode) {
        let data = currentNode.data;
        if (regExpTest(NUL, data)) {
          data = stringReplace(data, NUL, "");
          currentNode.data = data;
        }
        if (regExpTest(TMPL_MARKER, data)) {
          data = _stripTemplateExpressions(data);
          currentNode.data = data;
        }
        if (data && _readNodeType(currentNode) === NODE_TYPE.text) {
          const first = data[0];
          const last = data.slice(-1);
          if (stringIndexOf(MARKER_TAIL_CHARS, last) !== -1) {
            trailingChars += last;
            arrayPush(trailingHalfNodes, currentNode);
          }
          if (stringIndexOf(MARKER_HEAD_CHARS, first) !== -1) leadingChars += first;
          if (previousText) {
            const tail = previousText.data;
            const boundary = tail[tail.length - 1] + data[0];
            if (regExpTest(TMPL_MARKER, boundary)) previousText.data = _stripTemplateExpressions(tail + data[0]);
          }
          previousText = currentNode;
        }
        currentNode = walker.nextNode();
      }
      if (_mayFormMarker(trailingChars, leadingChars) && _tablePartReorders(node)) arrayForEach(trailingHalfNodes, (textNode) => {
        textNode.data = stringReplace(textNode.data, TMPL_MARKER_TRAILING, "");
      });
    };
    const _isClobbered = function _isClobbered2(element) {
      const realTagName = getNodeName ? getNodeName(element) : null;
      if (typeof realTagName !== "string") return false;
      if (transformCaseFunc(realTagName) !== "form") return false;
      return typeof element.nodeName !== "string" || typeof element.textContent !== "string" || typeof element.removeChild !== "function" || element.attributes !== getAttributes(element) || typeof element.removeAttribute !== "function" || typeof element.removeAttributeNode !== "function" || typeof element.getAttributeNode !== "function" || typeof element.setAttribute !== "function" || typeof element.namespaceURI !== "string" || typeof element.insertBefore !== "function" || typeof element.hasChildNodes !== "function" || element.nodeType !== getNodeType(element) || element.childNodes !== getChildNodes(element);
    };
    const _nodeTypeOf = function _nodeTypeOf2(value) {
      if (!getNodeType || typeof value !== "object" || value === null) return null;
      try {
        const nodeType = getNodeType(value);
        return typeof nodeType === "number" ? nodeType : null;
      } catch (_) {
        return null;
      }
    };
    const _isDocumentFragment = function _isDocumentFragment2(value) {
      return _nodeTypeOf(value) === NODE_TYPE.documentFragment;
    };
    const _isNode = function _isNode2(value) {
      return _nodeTypeOf(value) !== null;
    };
    function _executeHooks(hooks2, currentNode, data) {
      if (hooks2.length === 0) return;
      arrayForEach(hooks2, (hook) => {
        hook.call(DOMPurify, currentNode, data, CONFIG);
      });
    }
    const _isMalformedElement = function _isMalformedElement2(currentNode, tagName) {
      const isVoid = Boolean(VOID_ELEMENTS[tagName]);
      const literal = Boolean(LITERAL_TEXT_ELEMENTS[tagName]);
      if (!isVoid && !literal && !ESCAPABLE_TEXT_ELEMENTS[tagName]) return false;
      if (_readNamespaceURI(currentNode) !== HTML_NAMESPACE) return false;
      if (isVoid) return currentNode.hasChildNodes();
      if (_isNode(currentNode.firstElementChild)) return true;
      return literal && typeof currentNode.textContent === "string" && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent);
    };
    const _isUnsafeNode = function _isUnsafeNode2(currentNode, tagName, nodeType, root) {
      if (SAFE_FOR_XML && nodeType === NODE_TYPE.element && !(tagName === "body" && getParentNode(currentNode) === root) && currentNode.hasChildNodes() && !_isNode(currentNode.firstElementChild) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.innerHTML)) return true;
      if (SAFE_FOR_XML && nodeType === NODE_TYPE.element && _isMalformedElement(currentNode, tagName)) return true;
      if (nodeType === NODE_TYPE.processingInstruction) return true;
      if (SAFE_FOR_XML && nodeType === NODE_TYPE.comment && regExpTest(COMMENT_UNSAFE, currentNode.data)) return true;
      return false;
    };
    const _matchesNameCheck = function _matchesNameCheck2(check, name) {
      if (check instanceof RegExp) return regExpTest(check, name);
      if (check instanceof Function) {
        for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
        return Boolean(check(name, ...args));
      }
      return false;
    };
    const _sanitizeDisallowedNode = function _sanitizeDisallowedNode2(currentNode, tagName, root) {
      if (!FORBID_TAGS[tagName] && _isBasicCustomElement(tagName) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName)) return false;
      if (KEEP_CONTENT && !FORBID_CONTENTS[tagName] && !FORBID_CONTENTS[stringToLowerCase(tagName)]) {
        const parentNode = getParentNode(currentNode);
        const childNodes = getChildNodes(currentNode);
        if (childNodes && parentNode && currentNode !== root) {
          const childCount = childNodes.length;
          for (let i = childCount - 1; i >= 0; --i) parentNode.insertBefore(childNodes[i], getNextSibling(currentNode));
        }
      }
      _forceRemove(currentNode);
      return true;
    };
    const _forkSharedAllowlist = function _forkSharedAllowlist2(hookList, set, defaultSet, setConfigSet) {
      if (hookList.length === 0) return set;
      return set === defaultSet || set === setConfigSet ? cloneSet(set) : set;
    };
    const _handleHookDetachedNode = function _handleHookDetachedNode2(currentNode, root) {
      if (currentNode === root || getParentNode(currentNode) !== null) return false;
      if (IN_PLACE) inPlaceTree.neutralizeSubtree(currentNode);
      inPlaceTree.unmarkVisited(currentNode);
      return true;
    };
    const _sanitizeElements = function _sanitizeElements2(currentNode, root) {
      inPlaceTree.markVisited(currentNode);
      _executeHooks(hooks.beforeSanitizeElements, currentNode, null);
      if (_handleHookDetachedNode(currentNode, root)) return true;
      if (_isClobbered(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      const tagName = transformCaseFunc(_readNodeName(currentNode));
      const nodeType = _readNodeType(currentNode);
      ALLOWED_TAGS = _forkSharedAllowlist(hooks.uponSanitizeElement, ALLOWED_TAGS, DEFAULT_ALLOWED_TAGS, SET_CONFIG_ALLOWED_TAGS);
      _executeHooks(hooks.uponSanitizeElement, currentNode, {
        tagName,
        allowedTags: ALLOWED_TAGS
      });
      if (_handleHookDetachedNode(currentNode, root)) return true;
      if (_isUnsafeNode(currentNode, tagName, nodeType, root)) {
        _forceRemove(currentNode);
        return true;
      }
      if ((FORBID_TAGS[tagName] || !ALLOWED_TAGS[tagName] && !(extraTagCheck && extraTagCheck(tagName))) && _sanitizeDisallowedNode(currentNode, tagName, root)) return true;
      if (nodeType === NODE_TYPE.element && !_checkValidNamespace(currentNode)) {
        _forceRemove(currentNode);
        return true;
      }
      if ((tagName === "noscript" || tagName === "noembed" || tagName === "noframes") && regExpTest(FALLBACK_TAG_CLOSE, currentNode.innerHTML)) {
        _forceRemove(currentNode);
        return true;
      }
      if (SAFE_FOR_TEMPLATES && nodeType === NODE_TYPE.text) {
        const text2 = currentNode.textContent;
        const content = _stripTemplateExpressions(text2);
        if (text2 !== content) {
          arrayPush(DOMPurify.removed, { element: currentNode.cloneNode() });
          currentNode.textContent = content;
        }
      }
      _executeHooks(hooks.afterSanitizeElements, currentNode, null);
      return _handleHookDetachedNode(currentNode, root);
    };
    const _isValidAttribute = function _isValidAttribute2(lcTag, lcName, value) {
      if (FORBID_ATTR[lcName]) return false;
      if (_isPatchLinkageAttribute(lcName, lcTag)) return false;
      if (SANITIZE_DOM && (lcName === "id" || lcName === "name") && (value in document || value in formElement)) return false;
      if (ALLOW_DATA_ATTR && regExpTest(DATA_ATTR$1, lcName)) return true;
      if (ALLOW_ARIA_ATTR && regExpTest(ARIA_ATTR$1, lcName)) return true;
      if (!(ALLOWED_ATTR[lcName] || extraAttrCheck && extraAttrCheck(lcName, lcTag))) return _isBasicCustomElement(lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, lcName, lcTag) || lcName === "is" && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, value);
      if (URI_SAFE_ATTRIBUTES[lcName]) return true;
      const compactValue = stringReplace(value, ATTR_WHITESPACE$1, "");
      if (regExpTest(IS_ALLOWED_URI$1, compactValue)) return true;
      if ((lcName === "src" || lcName === "xlink:href" || lcName === "href") && lcTag !== "script" && stringIndexOf(value, "data:") === 0 && DATA_URI_TAGS[lcTag]) return true;
      if (ALLOW_UNKNOWN_PROTOCOLS && !regExpTest(IS_SCRIPT_OR_DATA$1, compactValue)) return true;
      return !value;
    };
    const RESERVED_CUSTOM_ELEMENT_NAMES = addToSet({}, [
      "annotation-xml",
      "color-profile",
      "font-face",
      "font-face-format",
      "font-face-name",
      "font-face-src",
      "font-face-uri",
      "missing-glyph"
    ]);
    const _isBasicCustomElement = function _isBasicCustomElement2(tagName) {
      return !RESERVED_CUSTOM_ELEMENT_NAMES[stringToLowerCase(tagName)] && regExpTest(CUSTOM_ELEMENT$1, tagName);
    };
    const _applyTrustedTypesToAttribute = function _applyTrustedTypesToAttribute2(lcTag, lcName, namespaceURI, value) {
      if (trustedTypesPolicy && typeof trustedTypes === "object" && typeof trustedTypes.getAttributeType === "function" && !namespaceURI) switch (trustedTypes.getAttributeType(lcTag, lcName)) {
        case "TrustedHTML":
          return _createTrustedHTML(value);
        case "TrustedScriptURL":
          return _createTrustedScriptURL(value);
      }
      return value;
    };
    const _setAttributeValue = function _setAttributeValue2(currentNode, name, namespaceURI, value) {
      try {
        if (namespaceURI) currentNode.setAttributeNS(namespaceURI, name, value);
        else currentNode.setAttribute(name, value);
        if (_isClobbered(currentNode)) {
          _forceRemove(currentNode);
          return false;
        }
        return true;
      } catch (_) {
        _removeAttribute(name, currentNode);
        return false;
      }
    };
    const _isUnsafeAttributeValue = function _isUnsafeAttributeValue2(name, value) {
      if (SAFE_FOR_XML && regExpTest(ATTR_VALUE_BREAKOUT, value)) return true;
      return stringToLowerCase(name) === "attributename" && stringIndexOf(value, "href") !== -1;
    };
    const _sanitizeAttributes = function _sanitizeAttributes2(currentNode, root) {
      _executeHooks(hooks.beforeSanitizeAttributes, currentNode, null);
      if (_handleHookDetachedNode(currentNode, root)) return;
      const attributes = _readAttributes(currentNode);
      if (!attributes || _isClobbered(currentNode)) return;
      ALLOWED_ATTR = _forkSharedAllowlist(hooks.uponSanitizeAttribute, ALLOWED_ATTR, DEFAULT_ALLOWED_ATTR, SET_CONFIG_ALLOWED_ATTR);
      const hookEvent = {
        attrName: "",
        attrValue: "",
        keepAttr: true,
        allowedAttributes: ALLOWED_ATTR,
        forceKeepAttr: void 0
      };
      let l = attributes.length;
      const lcTag = transformCaseFunc(_readNodeName(currentNode));
      while (l--) {
        const attr = attributes[l];
        if (!attr) continue;
        const name = attr.name, namespaceURI = attr.namespaceURI, attrValue = attr.value;
        const lcName = transformCaseFunc(name);
        const initValue = attrValue;
        let value = name === "value" ? initValue : stringTrim(initValue);
        let recreatedNamedProp = false;
        hookEvent.attrName = lcName;
        hookEvent.attrValue = value;
        hookEvent.keepAttr = true;
        hookEvent.forceKeepAttr = void 0;
        _executeHooks(hooks.uponSanitizeAttribute, currentNode, hookEvent);
        value = hookEvent.attrValue;
        if (SANITIZE_NAMED_PROPS && (lcName === "id" || lcName === "name") && stringIndexOf(value, SANITIZE_NAMED_PROPS_PREFIX) !== 0) {
          _removeAttribute(name, currentNode, attr);
          value = SANITIZE_NAMED_PROPS_PREFIX + value;
          recreatedNamedProp = true;
        }
        if (_isUnsafeAttributeValue(name, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (hookEvent.forceKeepAttr) continue;
        if (!hookEvent.keepAttr) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (!ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        if (SAFE_FOR_TEMPLATES) value = _stripTemplateExpressions(value);
        if (!_isValidAttribute(lcTag, lcName, value)) {
          _removeAttribute(name, currentNode, attr);
          continue;
        }
        value = _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value);
        if (value !== initValue) {
          if (_setAttributeValue(currentNode, name, namespaceURI, value) && recreatedNamedProp) arrayPop(DOMPurify.removed);
        }
      }
      _executeHooks(hooks.afterSanitizeAttributes, currentNode, null);
      _handleHookDetachedNode(currentNode, root);
    };
    const _sanitizeNode = function _sanitizeNode2(node, root) {
      _sanitizeElements(node, root);
      _sanitizeAttributes(node, root);
      if (_isDocumentFragment(node.content)) _sanitizeShadowDOM2(node.content);
    };
    const _sanitizeMirrorCopies = function _sanitizeMirrorCopies2(root) {
      var _root$querySelectorAl3;
      if (!ALLOWED_TAGS.selectedcontent && !extraTagCheck) return;
      const mirrors = (_root$querySelectorAl3 = root.querySelectorAll) === null || _root$querySelectorAl3 === void 0 ? void 0 : _root$querySelectorAl3.call(root, "selectedcontent");
      if (!mirrors || mirrors.length === 0) return;
      arrayForEach(arraySlice(mirrors), (mirror) => {
        const iterator = _createNodeIterator(mirror);
        let node = iterator.nextNode();
        while (node = iterator.nextNode()) _sanitizeNode(node, mirror);
      });
    };
    const _isSanitizedShadowRoot = function _isSanitizedShadowRoot2(shadowRoot) {
      return SANITIZED_SHADOW_ROOTS !== null && setHas(SANITIZED_SHADOW_ROOTS, shadowRoot);
    };
    const _sanitizeShadowDOM2 = function _sanitizeShadowDOM(fragment) {
      if (SANITIZED_SHADOW_ROOTS) setAdd(SANITIZED_SHADOW_ROOTS, fragment);
      let shadowNode = null;
      const shadowIterator = _createNodeIterator(fragment);
      _executeHooks(hooks.beforeSanitizeShadowDOM, fragment, null);
      while (shadowNode = shadowIterator.nextNode()) {
        _executeHooks(hooks.uponSanitizeShadowNode, shadowNode, null);
        _sanitizeNode(shadowNode, fragment);
        if (_readNodeType(shadowNode) === NODE_TYPE.element) {
          const innerSr = getShadowRoot(shadowNode);
          if (_isDocumentFragment(innerSr) && !_isSanitizedShadowRoot(innerSr)) {
            _sanitizeAttachedShadowRoots(innerSr);
            _sanitizeShadowDOM2(innerSr);
          }
        }
      }
      _sanitizeMirrorCopies(fragment);
      if (SAFE_FOR_TEMPLATES) _scrubOwnCharacterData(fragment);
      _executeHooks(hooks.afterSanitizeShadowDOM, fragment, null);
    };
    const _sanitizeAttachedShadowRoots = function _sanitizeAttachedShadowRoots2(root) {
      const stack = [{
        node: root,
        shadow: null
      }];
      while (stack.length > 0) {
        const item = stack.pop();
        if (item.shadow) {
          if (!_isSanitizedShadowRoot(item.shadow)) _sanitizeShadowDOM2(item.shadow);
          continue;
        }
        const node = item.node;
        const isElement = _readNodeType(node) === NODE_TYPE.element;
        const childNodes = getChildNodes(node);
        if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push({
          node: childNodes[i],
          shadow: null
        });
        if (isElement) {
          const rootName = getNodeName ? getNodeName(node) : null;
          if (typeof rootName === "string" && transformCaseFunc(rootName) === "template") {
            const content = node.content;
            if (_isDocumentFragment(content)) stack.push({
              node: content,
              shadow: null
            });
          }
        }
        if (isElement) {
          const sr = getShadowRoot(node);
          if (_isDocumentFragment(sr)) stack.push({
            node: null,
            shadow: sr
          }, {
            node: sr,
            shadow: null
          });
        }
      }
    };
    const _sanitize = function _sanitize2(dirty) {
      let cfg = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
      let body = null;
      let importedNode = null;
      let currentNode = null;
      let returnNode = null;
      if (!dirty) dirty = "";
      if (typeof dirty !== "string" && !_isNode(dirty)) {
        dirty = stringifyValue(dirty);
        if (typeof dirty !== "string") throw typeErrorCreate("dirty is not a string, aborting");
      }
      if (!DOMPurify.isSupported) return dirty;
      if (SET_CONFIG) {
        ALLOWED_TAGS = SET_CONFIG_ALLOWED_TAGS;
        ALLOWED_ATTR = SET_CONFIG_ALLOWED_ATTR;
      } else _parseConfig(cfg);
      ACTIVE_CONFIG = CONFIG;
      DOMPurify.removed = [];
      const inPlace = IN_PLACE && typeof dirty !== "string" && _isNode(dirty);
      let inPlaceNodes = [];
      const outerTracking = inPlaceTree.saveTracking();
      SANITIZED_SHADOW_ROOTS = _isNode(dirty) ? setCreate() : null;
      if (inPlace) {
        inPlaceTree.neutralizePatchLinkage(dirty);
        inPlaceNodes = inPlaceTree.collectLiveNodes(dirty);
        const nn = _readNodeName(dirty);
        if (typeof nn === "string") {
          const tagName = transformCaseFunc(nn);
          if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
            inPlaceTree.failClosed(dirty, inPlaceNodes);
            throw typeErrorCreate("root node is forbidden and cannot be sanitized in-place");
          }
        }
        if (_isClobbered(dirty)) {
          inPlaceTree.failClosed(dirty, inPlaceNodes);
          throw typeErrorCreate("root node is clobbered and cannot be sanitized in-place");
        }
        inPlaceTree.startTracking();
      } else if (_isNode(dirty)) {
        body = _initDocument("<!---->");
        const scratchDocument = body.ownerDocument;
        importedNode = scratchDocument.importNode(dirty, true);
        const isHtmlElement = importedNode.nodeType === NODE_TYPE.element && _readNamespaceURI(importedNode) === HTML_NAMESPACE;
        if (isHtmlElement && scratchDocument.body && importedNode.nodeName === "BODY") {
          scratchDocument.documentElement.replaceChild(importedNode, scratchDocument.body);
          body = importedNode;
        } else if (isHtmlElement && importedNode.nodeName === "HTML") {
          scratchDocument.replaceChild(importedNode, scratchDocument.documentElement);
          body = importedNode;
        } else body.appendChild(importedNode);
        _sanitizeAttachedShadowRoots(body);
      } else {
        if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT && dirty.indexOf("<") === -1) return _signOutput(dirty);
        body = _initDocument(dirty);
        if (!body) return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? emptyHTML : "";
      }
      const walkRoot = inPlace ? dirty : body;
      let mirrorObserver = null;
      try {
        if (inPlace) {
          mirrorObserver = inPlaceTree.observeMirrorTargets(inPlaceNodes);
          _sanitizeAttachedShadowRoots(dirty);
        }
        const nodeIterator = _createNodeIterator(walkRoot);
        while (currentNode = nodeIterator.nextNode()) _sanitizeNode(currentNode, walkRoot);
        if (inPlace) inPlaceTree.sanitizeUnvisitedNodes(dirty, inPlaceNodes);
        else _sanitizeMirrorCopies(body);
      } catch (error) {
        if (inPlace) inPlaceTree.failClosed(dirty, inPlaceNodes);
        throw error;
      } finally {
        if (mirrorObserver) inPlaceTree.neutralizeMirrorCopies(mirrorObserver);
        inPlaceTree.restoreTracking(outerTracking);
      }
      if (inPlace) {
        if (inPlaceTree.neutralizeDiscarded(dirty, inPlaceNodes)) throw typeErrorCreate("a node selected for removal could not be safely returned; refusing to sanitize in place");
        if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(dirty);
        return dirty;
      }
      if (RETURN_DOM) {
        if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(body);
        if (RETURN_DOM_FRAGMENT) {
          returnNode = createDocumentFragment.call(body.ownerDocument);
          while (body.firstChild) returnNode.appendChild(body.firstChild);
        } else returnNode = body;
        if (ALLOWED_ATTR.shadowroot || ALLOWED_ATTR.shadowrootmode) returnNode = importNode.call(originalDocument, returnNode, true);
        return returnNode;
      }
      if (SAFE_FOR_TEMPLATES) _scrubOwnCharacterData(body);
      let serializedHTML = WHOLE_DOCUMENT ? body.outerHTML : body.innerHTML;
      if (WHOLE_DOCUMENT && ALLOWED_TAGS["!doctype"] && body.ownerDocument && body.ownerDocument.doctype && body.ownerDocument.doctype.name && regExpTest(DOCTYPE_NAME, body.ownerDocument.doctype.name)) serializedHTML = "<!DOCTYPE " + body.ownerDocument.doctype.name + ">\n" + serializedHTML;
      return _signOutput(serializedHTML);
    };
    DOMPurify.sanitize = function(dirty) {
      let cfg = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
      const outerConfig = ACTIVE_CONFIG;
      const outerTags = ALLOWED_TAGS;
      const outerAttr = ALLOWED_ATTR;
      const outerRemoved = DOMPurify.removed;
      const outerShadowRoots = SANITIZED_SHADOW_ROOTS;
      ACTIVE_CONFIG = null;
      try {
        return _sanitize(dirty, cfg);
      } finally {
        ACTIVE_CONFIG = outerConfig;
        SANITIZED_SHADOW_ROOTS = outerShadowRoots;
        if (outerConfig) {
          if (!SET_CONFIG) _parseConfig(outerConfig);
          ALLOWED_TAGS = outerTags;
          ALLOWED_ATTR = outerAttr;
          DOMPurify.removed = outerRemoved;
        }
      }
    };
    DOMPurify.setConfig = function() {
      let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      _parseConfig(cfg);
      SET_CONFIG = true;
      SET_CONFIG_ALLOWED_TAGS = ALLOWED_TAGS;
      SET_CONFIG_ALLOWED_ATTR = ALLOWED_ATTR;
    };
    DOMPurify.clearConfig = function() {
      CONFIG = null;
      SET_CONFIG = false;
      SET_CONFIG_ALLOWED_TAGS = null;
      SET_CONFIG_ALLOWED_ATTR = null;
      trustedTypesPolicy = defaultTrustedTypesPolicy;
      emptyHTML = "";
    };
    DOMPurify.isValidAttribute = function(tag, attr, value) {
      if (!CONFIG) _parseConfig({});
      const lcTag = transformCaseFunc(tag);
      const lcName = transformCaseFunc(attr);
      if (typeof value === "string" && (_isUnsafeAttributeValue(attr, value) || !ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value))) return false;
      return _isValidAttribute(lcTag, lcName, value);
    };
    DOMPurify.addHook = function(entryPoint, hookFunction) {
      if (typeof hookFunction !== "function") return;
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      arrayPush(hooks[entryPoint], hookFunction);
    };
    DOMPurify.removeHook = function(entryPoint, hookFunction) {
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      if (hookFunction !== void 0) {
        const index = arrayLastIndexOf(hooks[entryPoint], hookFunction);
        return index === -1 ? void 0 : arraySplice(hooks[entryPoint], index, 1)[0];
      }
      return arrayPop(hooks[entryPoint]);
    };
    DOMPurify.removeHooks = function(entryPoint) {
      if (!objectHasOwnProperty(hooks, entryPoint)) return;
      hooks[entryPoint] = [];
    };
    DOMPurify.removeAllHooks = function() {
      hooks = _createHooksMap();
    };
    return DOMPurify;
  }
  return createDOMPurify();
});
