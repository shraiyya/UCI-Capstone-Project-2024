export function portfolioDocument(sections) {
  return { content: sections.slice(0, 100).flatMap(section => [
    { text: String(section.type || '').slice(0, 200), bold: true },
    { text: String(section.content || '').slice(0, 50000) },
    ...(section.type === 'Image' ? (section.media || []).filter(url => typeof url === 'string' && url.length < 3000000 && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(url)).slice(0, 10).map(image => ({ image, width: 400 })) : [])
  ]) };
}
