(function (wp) {
  const { createElement } = wp.element;
  const { registerPlugin } = wp.plugins;
  const { PluginDocumentSettingPanel } = wp.editor;
  const { TextControl } = wp.components;
  const { useDispatch, useSelect } = wp.data;

  const META_KEY = 'sentiment_authors';

  function AuthorsPanel() {
    const authors = useSelect(
      (select) =>
        select('core/editor').getEditedPostAttribute('meta')?.[META_KEY] ?? '',
      [],
    );
    const { editPost } = useDispatch('core/editor');

    return createElement(
      PluginDocumentSettingPanel,
      { name: 'sentiment-authors', title: 'Authors' },
      createElement(TextControl, {
        label: 'Displayed authors',
        help: 'Comma-separated, e.g. "Dr. Jessica Szczuka, Lisa Mühl".',
        value: authors,
        onChange: (value) => editPost({ meta: { [META_KEY]: value } }),
        __next40pxDefaultSize: true,
        __nextHasNoMarginBottom: true,
      }),
    );
  }

  registerPlugin('sentiment-authors', { render: AuthorsPanel });
})(window.wp);
