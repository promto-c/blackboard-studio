import React from 'react';
import { ScrollArea } from './ScrollArea';
import { highlightCode } from './codeHighlighting';
import { MONO_FONT_FAMILY } from './typography';
import { cn } from './cn';

export interface CodeBlockProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children' | 'defaultValue'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  language?: string;
  readOnly?: boolean;
  viewportClassName?: string;
  textareaRef?: React.Ref<HTMLTextAreaElement>;
  editorLabel?: string;
  fontSize?: number;
  showLineNumbers?: boolean;
  wordWrap?: boolean;
  spellCheck?: boolean;
}

const CONTENT_PADDING_CLASS = 'px-2 py-3';
const CODE_PRE_CLASS = cn('m-0 min-w-0 text-gray-100', CONTENT_PADDING_CLASS);

/**
 * Syntax-highlighted code display with an optional controlled or uncontrolled editing surface.
 *
 * @example
 * ```tsx
 * <CodeBlock value={source} language="typescript" />
 * <CodeBlock value={source} onValueChange={setSource} language="typescript" />
 * ```
 */
export const CodeBlock = React.forwardRef<HTMLDivElement, CodeBlockProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      language,
      readOnly,
      className = '',
      viewportClassName = '',
      textareaRef,
      editorLabel,
      fontSize = 13,
      showLineNumbers = true,
      wordWrap = false,
      spellCheck = false,
      ...rootProps
    },
    forwardedRef,
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue ?? '');
    const code = value ?? uncontrolledValue;
    const lineCount = React.useMemo(() => (code.match(/\n/g) || []).length + 1, [code]);
    const highlightedCode = React.useMemo(() => highlightCode(code, language), [code, language]);
    const resolvedReadOnly =
      readOnly ?? (onValueChange === undefined && defaultValue === undefined);
    const lineNumberColumnWidth = `${Math.max(3, String(lineCount).length)}ch`;
    const resolvedEditorLabel = editorLabel ?? `${language || 'Code'} editor`;

    const sharedStyles = React.useMemo<React.CSSProperties & { MozTabSize?: number }>(
      () => ({
        fontFamily: MONO_FONT_FAMILY,
        fontSize,
        lineHeight: '1.5rem',
        whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
        wordBreak: wordWrap ? 'break-word' : 'normal',
        tabSize: 4,
        MozTabSize: 4,
      }),
      [fontSize, wordWrap],
    );

    const handleValueChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      const nextValue = event.currentTarget.value;
      if (value === undefined) setUncontrolledValue(nextValue);
      onValueChange?.(nextValue);
    };

    return (
      <div
        {...rootProps}
        ref={forwardedRef}
        data-editable={resolvedReadOnly ? undefined : ''}
        data-readonly={resolvedReadOnly ? '' : undefined}
        data-text-selection-scope
        className={cn(
          'overflow-hidden rounded-md border border-white/10 bg-gray-950/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)]',
          className,
        )}
      >
        <ScrollArea axis="both" viewportClassName={viewportClassName}>
          <div className={cn('relative flex', wordWrap ? 'min-w-full' : 'w-max min-w-full')}>
            {showLineNumbers ? (
              <div
                aria-hidden="true"
                className={cn(
                  'sticky left-0 z-10 shrink-0 select-none rounded-l-md border-r border-white/10 bg-gray-950/45 pl-4 text-right text-[11px] leading-6 text-gray-500 backdrop-blur-md',
                  CONTENT_PADDING_CLASS,
                )}
                style={{ ...sharedStyles, width: lineNumberColumnWidth }}
              >
                {Array.from({ length: lineCount }, (_, index) => (
                  <div key={index}>{index + 1}</div>
                ))}
              </div>
            ) : null}

            {resolvedReadOnly ? (
              <pre data-selectable-text className={CODE_PRE_CLASS} style={sharedStyles}>
                <code
                  className="bb-code-token-root"
                  dangerouslySetInnerHTML={{ __html: highlightedCode + '\n' }}
                />
              </pre>
            ) : (
              <div className="relative min-w-0">
                <pre
                  aria-hidden="true"
                  data-selectable-text
                  className={CODE_PRE_CLASS}
                  style={sharedStyles}
                >
                  <code
                    className="bb-code-token-root"
                    dangerouslySetInnerHTML={{ __html: highlightedCode + '\n' }}
                  />
                </pre>
                <textarea
                  ref={textareaRef}
                  aria-label={resolvedEditorLabel}
                  value={code}
                  onChange={handleValueChange}
                  spellCheck={spellCheck}
                  wrap={wordWrap ? 'soft' : 'off'}
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  data-selectable-text
                  className={cn(
                    'absolute inset-0 resize-none overflow-hidden bg-transparent text-transparent focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-primary-400/35',
                    CONTENT_PADDING_CLASS,
                  )}
                  style={{
                    ...sharedStyles,
                    caretColor: 'rgb(var(--bb-color-accent-400))',
                  }}
                />
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    );
  },
);

CodeBlock.displayName = 'CodeBlock';
