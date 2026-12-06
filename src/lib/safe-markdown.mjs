// The original Markdown remains intact. Published HTML only uses Markdown nodes
// and safe links. Image files are attached through validated review metadata.
export default function safeMarkdown() {
  function clean(node) {
    if (!node.children) return;
    node.children = node.children.flatMap(child => {
      if (child.type === 'html') return [];
      if (child.type === 'image' || child.type === 'imageReference') {
        return child.alt ? [{type: 'text', value: child.alt}] : [];
      }
      clean(child);
      if (child.type === 'link' || child.type === 'definition') {
        const target = (child.url ?? '').trim();
        const allowed = /^https?:\/\/[^\s]+$/i.test(target) || /^#[^\s]*$/.test(target);
        if (!allowed) return child.children ?? [];
      }
      return [child];
    });
  }
  return clean;
}
