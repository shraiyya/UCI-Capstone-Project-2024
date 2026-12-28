import { portfolioDocument } from './components/CreatePortfolio/PortfolioTemplates/custom portfolio/exportDocument.mjs';
test('PDF export treats markup as text and rejects remote resources', () => {
  const doc = portfolioDocument([{ type: 'Image', content: '<img src="https://example.test">', media: ['https://example.test/private', 'data:image/svg+xml;base64,AAA'] }]);
  expect(doc.content).toEqual([{ text: 'Image', bold: true }, { text: '<img src="https://example.test">' }]);
});
