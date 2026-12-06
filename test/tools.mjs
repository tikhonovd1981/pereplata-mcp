// The six read-only tools the server must expose. Shared by the offline and the live tests.
export const EXPECTED_TOOLS = [
  'search_prices',
  'product_by_barcode',
  'get_product',
  'get_staple_prices',
  'get_best_deals',
  'list_cities',
];

export const ENDPOINT = process.env.PEREPLATA_MCP_URL || 'https://pereplata.com.ua/mcp';
