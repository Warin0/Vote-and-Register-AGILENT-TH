// Runs the real apps-script/Code.gs against in-memory sheets, for tests and local development.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export const REG_HEADERS = ['Timestamp', 'Full Name', 'Character Name', 'AGILENT EMAIL (Required for Vote)', 'Selfie Filename (Optional)', 'Photo URL'];
export const VOTE_HEADERS = ['Timestamp', 'AGILENT EMAIL', 'Vote for the Most Popular Character'];

export function createBackend({ registrations = [], votes = [], secret = 'dev-secret', regHeaders = REG_HEADERS } = {}) {
  const sheets = {
    'Form Responses 1': [regHeaders, ...registrations],
    'Form Responses 2': [VOTE_HEADERS, ...votes],
  };
  const sheet = (rows) => ({
    getDataRange: () => ({ getValues: () => rows.map((r) => [...r]) }),
    getRange: () => ({ getValues: () => [[...rows[0]]] }),
    getLastColumn: () => rows[0].length,
    appendRow: (row) => rows.push([...row]),
  });
  const context = vm.createContext({
    console: { error() {} },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: (n) => (sheets[n] ? sheet(sheets[n]) : null) }),
      flush() {},
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => secret }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: (text) => ({ setMimeType: () => text }) },
  });
  vm.runInContext(readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8'), context);
  return {
    sheets,
    get: (parameter = { secret }) => JSON.parse(context.doGet({ parameter })),
    post: (body) => JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ secret, ...body }) } })),
  };
}
