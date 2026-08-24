// CodingJem — Transform Supabase snake_case rows → camelCase API responses

const toCamel = str => str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

/** Convert a single Supabase row to API format (camelCase + _id alias) */
const toApi = (row) => {
  if (!row) return null;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) {
      out[toCamel(k)] = toApi(v);      // recursively transform nested objects
    } else {
      out[toCamel(k)] = v;
    }
  }
  if (out.id && !out._id) out._id = out.id;
  return out;
};

/** Convert array of rows */
const toApiList = (rows) => (rows || []).map(toApi);

module.exports = { toApi, toApiList };
