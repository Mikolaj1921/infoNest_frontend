// search light
// ua: розширення для пошуку та візуального підсвічування тексту в редакторі

import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

// ua: сегмент тексту з його позиціями в документі
interface TextSegment {
  from: number;
  to: number;
  text: string;
}

// ua: стан плагіна пошукового підсвічування
interface SearchHighlightState {
  query: string;
  decorations: DecorationSet;
}

// ua: ключ для доступу до стану плагіна
export const searchHighlightPluginKey = new PluginKey<SearchHighlightState>(
  'searchHighlight',
);

// ua: екранування спеціальних символів регулярного виразу
const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ua: створення декорацій для всіх входжень пошукового запиту
const createSearchDecorations = (
  doc: Parameters<typeof DecorationSet.create>[0],
  query: string,
): DecorationSet => {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    return DecorationSet.empty;
  }

  const decorations: Decoration[] = [];
  const searchRegex = new RegExp(escapeRegExp(normalizedQuery), 'giu');

  doc.descendants((node, position) => {
    if (!node.isTextblock) {
      return;
    }

    let textSegments: TextSegment[] = [];
    let combinedText = '';

    const processTextGroup = () => {
      if (!combinedText || textSegments.length === 0) {
        return;
      }

      searchRegex.lastIndex = 0;

      let match: RegExpExecArray | null;

      while ((match = searchRegex.exec(combinedText)) !== null) {
        const matchStart = match.index;
        const matchEnd = matchStart + match[0].length;

        for (const segment of textSegments) {
          const segmentStart = segment.from - (position + 1);
          const segmentEnd = segmentStart + segment.text.length;

          const overlapStart = Math.max(matchStart, segmentStart);
          const overlapEnd = Math.min(matchEnd, segmentEnd);

          if (overlapStart >= overlapEnd) {
            continue;
          }

          const from = segment.from + (overlapStart - segmentStart);
          const to = segment.from + (overlapEnd - segmentStart);

          decorations.push(
            Decoration.inline(from, to, {
              class:
                'search-match-highlight rounded-sm bg-yellow-300/70 text-black ring-1 ring-yellow-500/50 dark:bg-yellow-400/40 dark:text-inherit',
            }),
          );
        }
      }

      textSegments = [];
      combinedText = '';
    };

    // ua: текстові вузли абзацу
    node.forEach((child, offset) => {
      if (child.isText && child.text) {
        const from = position + 1 + offset;

        textSegments.push({
          from,
          to: from + child.text.length,
          text: child.text,
        });

        combinedText += child.text;
      } else {
        // ua: нетекстовий вузол розділяє групи тексту
        processTextGroup();
      }
    });

    processTextGroup();

    // ua: не обходимо дочірні вузли повторно
    return false;
  });

  return DecorationSet.create(doc, decorations);
};

// ua: розширення пошукового підсвічування
export const SearchHighlight = Extension.create({
  name: 'searchHighlight',

  addProseMirrorPlugins() {
    return [
      new Plugin<SearchHighlightState>({
        key: searchHighlightPluginKey,

        state: {
          // ua: початковий стан без пошукового запиту
          init: () => ({
            query: '',
            decorations: DecorationSet.empty,
          }),

          // ua: оновлення декорацій при зміні запиту або вмісту документа
          apply: (transaction, previousState) => {
            const nextQuery = transaction.getMeta(searchHighlightPluginKey) as
              | string
              | undefined;

            const query =
              typeof nextQuery === 'string' ? nextQuery : previousState.query;

            if (!transaction.docChanged && nextQuery === undefined) {
              return previousState;
            }

            return {
              query,
              decorations: createSearchDecorations(transaction.doc, query),
            };
          },
        },

        props: {
          // ua: перед декорації редактору для візуального відображення
          decorations: (state) =>
            searchHighlightPluginKey.getState(state)?.decorations ??
            DecorationSet.empty,
        },
      }),
    ];
  },
});
